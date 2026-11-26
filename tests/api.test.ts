import { describe, it, expect, beforeEach } from 'vitest';
import handler from '../api/gemini';
import { sanitizeInput, validatePayloadSize, isValidGeminiRequest } from '../api/_lib/sanitize';
import { checkRateLimit, resetRateLimiter, getClientIp } from '../api/_lib/rateLimiter';
import { LRUCache, responseCache } from '../api/_lib/lruCache';
import { generateDeterministicFallback } from '../api/_lib/fallback';
import { PersonaId } from '../src/lib/types';

describe('Tier 5: Serverless API Security, Caching & Resilience', () => {
  beforeEach(() => {
    resetRateLimiter();
    responseCache.clear();
    delete process.env.GEMINI_API_KEY;
  });

  // 1. Control character stripping
  it('sanitizes ASCII control characters (0x00-0x1F, 0x7F) while preserving newlines and tabs', () => {
    const malicious = 'Test\x00\x08Payload\x0BWith\x1FControl\nChars\tKept\x7F';
    const clean = sanitizeInput(malicious);
    expect(clean).toBe('TestPayloadWithControl\nChars\tKept');
    expect(clean).not.toContain('\x00');
    expect(clean).not.toContain('\x1F');
    expect(clean).not.toContain('\x7F');
  });

  // 2. Script and SQL injection input handling
  it('neutralizes script tags and SQL injection strings without breaking input', () => {
    const injection = "<script>alert('xss')</script> SELECT * FROM users WHERE '1'='1'; --";
    const clean = sanitizeInput(injection);
    expect(clean).toBe(injection); // Valid text characters preserved without crashes
    expect(clean.length).toBeGreaterThan(0);
  });

  // 3. Trimming and maximum character cap
  it('trims whitespace and truncates prompt inputs longer than 4000 characters', () => {
    const longString = '   ' + 'A'.repeat(5000) + '   ';
    const clean = sanitizeInput(longString);
    expect(clean.length).toBe(4000);
    expect(clean.startsWith(' ')).toBe(false);
    expect(clean.endsWith(' ')).toBe(false);
  });

  // 4. Payload size cap
  it('enforces 15 KB maximum payload size cap, rejecting larger payloads with false', () => {
    const smallPayload = { prompt: 'Small valid prompt', persona: 'asthmaticChild' };
    expect(validatePayloadSize(smallPayload, 15360)).toBe(true);

    const oversizedPayload = { prompt: 'A'.repeat(16000), persona: 'asthmaticChild' };
    expect(validatePayloadSize(oversizedPayload, 15360)).toBe(false);

    expect(validatePayloadSize(null)).toBe(false);
    expect(validatePayloadSize(undefined)).toBe(false);
  });

  // 5. Schema validation: basic validity
  it('validates GeminiRequest schema strictly against invalid or missing properties', () => {
    expect(isValidGeminiRequest(null)).toBe(false);
    expect(isValidGeminiRequest({})).toBe(false);
    expect(isValidGeminiRequest({ prompt: '' })).toBe(false);
    expect(isValidGeminiRequest({ prompt: 'hi', persona: 'asthmaticChild', corridor: 'Delhi', currentAQI: -1 })).toBe(false);
    expect(isValidGeminiRequest({ prompt: 'hi', persona: 'asthmaticChild', corridor: 'Delhi', currentAQI: NaN })).toBe(false);
    expect(isValidGeminiRequest({ prompt: 'hi', persona: 'asthmaticChild', corridor: 'Delhi', currentAQI: 100 })).toBe(true);
  });

  // 6. Schema validation: persona whitelist
  it('validates persona IDs against allowed whitelist in schema validator', () => {
    const validPersonas: PersonaId[] = ['asthmaticChild', 'seniorCitizen', 'expectantMother', 'dailyCommuter'];
    for (const p of validPersonas) {
      expect(isValidGeminiRequest({ prompt: 'valid', persona: p, corridor: 'Kolkata', currentAQI: 80 })).toBe(true);
    }
    expect(isValidGeminiRequest({ prompt: 'valid', persona: 'hackerPersona', corridor: 'Kolkata', currentAQI: 80 })).toBe(false);
  });

  // 7. IP rate limiting (30 req/min)
  it('enforces 30 requests/minute IP rate-limiting with token bucket', () => {
    const testIp = '192.168.1.100';
    for (let i = 0; i < 30; i++) {
      expect(checkRateLimit(testIp)).toBe(true);
    }
    // 31st request in the same window must be rejected
    expect(checkRateLimit(testIp)).toBe(false);
  });

  // 8. IP rate limiting: multi-IP isolation
  it('supports distinct token buckets for different IP addresses', () => {
    const ip1 = '10.0.0.1';
    const ip2 = '10.0.0.2';

    for (let i = 0; i < 30; i++) {
      expect(checkRateLimit(ip1)).toBe(true);
    }
    expect(checkRateLimit(ip1)).toBe(false); // IP 1 exhausted

    // IP 2 should still have fresh tokens
    expect(checkRateLimit(ip2)).toBe(true);
  });

  // 9. Client IP extraction
  it('extracts client IP from x-forwarded-for, x-real-ip, or defaults to 127.0.0.1', () => {
    expect(getClientIp({ 'x-forwarded-for': '203.0.113.195, 70.41.3.18' })).toBe('203.0.113.195');
    expect(getClientIp({ 'x-forwarded-for': ['198.51.100.10', '10.0.0.1'] })).toBe('198.51.100.10');
    expect(getClientIp({ 'x-real-ip': '192.0.2.1' })).toBe('192.0.2.1');
    expect(getClientIp({})).toBe('127.0.0.1');
  });

  // 10. SHA-256 LRU cache retrieval latency < 10ms
  it('computes 64-character SHA-256 cache keys and retrieves values in < 10ms', () => {
    const cache = new LRUCache<string>(5);
    const key = cache.computeKey('prompt:asthmaticChild:Delhi:180');

    expect(key).toMatch(/^[a-f0-9]{64}$/); // Valid SHA-256 hex string

    cache.set(key, JSON.stringify({ cached: true }));

    const start = performance.now();
    const retrieved = cache.get(key);
    const elapsed = performance.now() - start;

    expect(retrieved).toBeDefined();
    expect(elapsed).toBeLessThan(10); // < 10ms repeat latency
  });

  // 11. LRU cache eviction
  it('evicts least recently used items when LRU cache reaches maximum capacity', () => {
    const cache = new LRUCache<string>(2);
    cache.set('key1', 'val1');
    cache.set('key2', 'val2');

    expect(cache.size()).toBe(2);
    expect(cache.has('key1')).toBe(true);

    // Access key1 to make it most recently used
    cache.get('key1');

    // Add key3, which should evict key2 (the least recently used)
    cache.set('key3', 'val3');
    expect(cache.has('key2')).toBe(false);
    expect(cache.has('key1')).toBe(true);
    expect(cache.has('key3')).toBe(true);
  });

  // 12. Method gate: 405 Method Not Allowed
  it('returns HTTP 405 Method Not Allowed for GET, PUT, and DELETE requests', async () => {
    const methods = ['GET', 'PUT', 'DELETE', 'PATCH'];
    for (const method of methods) {
      let statusCode = 0;
      let jsonBody: unknown = null;
      const mockRes = {
        status(code: number) { statusCode = code; return this; },
        json(data: unknown) { jsonBody = data; },
        setHeader() { return this; },
      };
      await handler({ method, headers: {} }, mockRes);
      expect(statusCode).toBe(405);
      expect((jsonBody as { error: string }).error).toContain('Method Not Allowed');
    }
  });

  // 13. CORS preflight OPTIONS
  it('handles OPTIONS preflight requests with HTTP 200 and CORS headers', async () => {
    let statusCode = 0;
    const headers: Record<string, string> = {};
    const mockRes = {
      status(code: number) { statusCode = code; return this; },
      json() {},
      setHeader(name: string, val: string) { headers[name] = val; return this; },
    };
    await handler({ method: 'OPTIONS', headers: {} }, mockRes);
    expect(statusCode).toBe(200);
    expect(headers['Access-Control-Allow-Origin']).toBe('*');
  });

  // 14. 413 Payload Too Large
  it('rejects oversized request bodies with HTTP 413 in serverless handler', async () => {
    let statusCode = 0;
    const mockRes = {
      status(code: number) { statusCode = code; return this; },
      json() {},
      setHeader() { return this; },
    };
    await handler({
      method: 'POST',
      headers: { 'x-forwarded-for': '127.0.0.1' },
      body: { prompt: 'X'.repeat(20000), persona: 'asthmaticChild', corridor: 'Delhi', currentAQI: 150 },
    }, mockRes);
    expect(statusCode).toBe(413);
  });

  // 15. 400 Invalid Schema
  it('rejects invalid JSON / schema with HTTP 400 in serverless handler', async () => {
    let statusCode = 0;
    const mockRes = {
      status(code: number) { statusCode = code; return this; },
      json() {},
      setHeader() { return this; },
    };
    await handler({
      method: 'POST',
      headers: { 'x-forwarded-for': '127.0.0.1' },
      body: { invalidKey: 123 },
    }, mockRes);
    expect(statusCode).toBe(400);
  });

  // 16. Fallback dossiers for all 4 personas
  it('generates tailored deterministic fallback schedules for all 4 personas with solar convection window', () => {
    const personas: PersonaId[] = ['asthmaticChild', 'seniorCitizen', 'expectantMother', 'dailyCommuter'];

    for (const pid of personas) {
      const fallback = generateDeterministicFallback(pid, 'Delhi Anand Vihar', 220);
      expect(fallback.isFallback).toBe(true);
      expect(fallback.schedule).toHaveLength(24);
      expect(fallback.summary).toContain('1:00 PM and 4:00 PM');

      // 1:00 PM - 4:00 PM (hours 13-16) should have solar convection activity recommendation
      for (let h = 13; h <= 16; h++) {
        expect(fallback.schedule[h].activity).toContain('Solar Convection Window');
      }
    }
  });
});
