interface TokenBucket {
  tokens: number;
  lastRefill: number;
}

const BUCKET_CAPACITY = 30; // 30 requests
const REFILL_INTERVAL_MS = 60000; // 1 minute
const REFILL_RATE = BUCKET_CAPACITY / REFILL_INTERVAL_MS; // tokens per ms

const ipBuckets: Map<string, TokenBucket> = new Map();

export function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = ipBuckets.get(ip);

  if (!bucket) {
    ipBuckets.set(ip, { tokens: BUCKET_CAPACITY - 1, lastRefill: now });
    cleanStaleBuckets(now);
    return true;
  }

  const elapsed = now - bucket.lastRefill;
  const replenished = elapsed * REFILL_RATE;
  bucket.tokens = Math.min(BUCKET_CAPACITY, bucket.tokens + replenished);
  bucket.lastRefill = now;

  if (bucket.tokens >= 1) {
    bucket.tokens -= 1;
    return true;
  }

  return false;
}

export function getClientIp(headers: Record<string, string | string[] | undefined>): string {
  const forwarded = headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    const first = forwarded.split(',')[0].trim();
    if (first) return first;
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  const realIp = headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return '127.0.0.1';
}

function cleanStaleBuckets(now: number): void {
  if (ipBuckets.size > 2000) {
    for (const [ip, b] of ipBuckets.entries()) {
      if (now - b.lastRefill > REFILL_INTERVAL_MS * 5) {
        ipBuckets.delete(ip);
      }
    }
  }
}

export function resetRateLimiter(): void {
  ipBuckets.clear();
}
