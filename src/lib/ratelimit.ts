type Bucket = { tokens: number; lastRefillMs: number };

const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, ratePerMin: number): boolean {
  const now = Date.now();
  const refillIntervalMs = 60_000;
  let bucket = buckets.get(key);
  if (!bucket) {
    bucket = { tokens: ratePerMin, lastRefillMs: now };
    buckets.set(key, bucket);
  }
  const elapsed = now - bucket.lastRefillMs;
  if (elapsed >= refillIntervalMs) {
    bucket.tokens = ratePerMin;
    bucket.lastRefillMs = now;
  }
  if (bucket.tokens <= 0) return false;
  bucket.tokens -= 1;
  return true;
}
