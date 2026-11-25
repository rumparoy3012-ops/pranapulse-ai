import { describe, it, expect, beforeEach } from 'vitest';
import handler from '../api/gemini';
import { sanitizeInput, validatePayloadSize, isValidGeminiRequest } from '../api/_lib/sanitize';
import { checkRateLimit, resetRateLimiter } from '../api/_lib/rateLimiter';
import { LRUCache, responseCache } from '../api/_lib/lruCache';
import { generateDeterministicFallback } from '../api/_lib/fallback';

describe('Tier 5: Serverless API Security, Caching & Resilience', () => {
  beforeEach(() => {
    resetRateLimiter();
    responseCache.clear();
    delete process.env.GEMINI_API_KEY;
  });

  it('sanitizes malicious control characters and trims input', () => {
    const malicious = 'Test\x00\x08Payload\x0BWith\x1FControl\nChars\tKept';
    const clean = sanitizeInput(malicious);
    expect(clean).toBe('TestPayloadWithControl\nChars\tKept');
    expect(clean).not.toContain('\x00');
    expect(clean).not.toContain('\x1F');
  });

  it('enforces 15 KB maximum payload size cap', () => {
    const smallPayload = { prompt: 'Small valid prompt', persona: 'asthmaticChild' };
    expect(validatePayloadSize(smallPayload, 15360)).toBe(true);

    const oversizedPayload = { prompt: 'A'.repeat(16000), persona: 'asthmaticChild' };
    expect(validatePayloadSize(oversizedPayload, 15360)).toBe(false);
  });

  it('validates GeminiRequest schema strictly', () => {
    expect(isValidGeminiRequest(null)).toBe(false);
    expect(isValidGeminiRequest({})).toBe(false);
    expect(isValidGeminiRequest({ prompt: 'hi', persona: 'invalidPersona', corridor: 'Delhi', currentAQI: 100 })).toBe(false);
    expect(isValidGeminiRequest({ prompt: 'hi', persona: 'asthmaticChild', corridor: 'Delhi', currentAQI: 100 })).toBe(true);
  });

  it('enforces 30 requests/minute IP rate-limiting with token bucket', () => {
    const testIp = '192.168.1.100';
    for (let i = 0; i < 30; i++) {
      expect(checkRateLimit(testIp)).toBe(true);
    }
    // 31st request in the same window must be rejected
    expect(checkRateLimit(testIp)).toBe(false);
  });

  it('provides sub-10ms repeat responses via SHA-256 LRU cache', () => {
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

  it('executes serverless handler returning deterministic fallback and 200 OK without API key', async () => {
    let statusCode = 0;
    let jsonResult: unknown = null;

    const mockReq = {
      method: 'POST',
      headers: { 'x-forwarded-for': '127.0.0.1' },
      body: {
        prompt: 'Daily routine advice',
        persona: 'asthmaticChild',
        corridor: 'Delhi Anand Vihar',
        currentAQI: 220,
      },
    };

    const mockRes = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: unknown) {
        jsonResult = data;
      },
      setHeader() {
        return this;
      },
    };

    await handler(mockReq, mockRes);

    expect(statusCode).toBe(200);
    const resp = jsonResult as { isFallback: boolean; schedule: unknown[] };
    expect(resp.isFallback).toBe(true);
    expect(resp.schedule).toHaveLength(24);
  });

  it('rejects invalid HTTP methods with 405 Method Not Allowed', async () => {
    let statusCode = 0;
    const mockRes = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json() {},
      setHeader() {
        return this;
      },
    };

    await handler({ method: 'GET', headers: {} }, mockRes);
    expect(statusCode).toBe(405);
  });

  it('generates complete fallback schedule tailored to persona constraints', () => {
    const fallback = generateDeterministicFallback('asthmaticChild', 'Delhi Anand Vihar', 220);
    expect(fallback.isFallback).toBe(true);
    expect(fallback.schedule).toHaveLength(24);
    expect(fallback.summary).toContain('Asthmatic Child');
    expect(fallback.summary).toContain('1:00 PM and 4:00 PM');
  });
});
