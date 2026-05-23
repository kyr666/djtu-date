type RateLimitBucket = {
  count: number;
  resetAt: number;
};

type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
};

const globalForRateLimit = globalThis as typeof globalThis & {
  djtuRateLimitBuckets?: Map<string, RateLimitBucket>;
};

const buckets = globalForRateLimit.djtuRateLimitBuckets ?? new Map<string, RateLimitBucket>();

if (!globalForRateLimit.djtuRateLimitBuckets) {
  globalForRateLimit.djtuRateLimitBuckets = buckets;
}

export function consumeRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      retryAfterMs: 0,
    };
  }

  if (current.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterMs: current.resetAt - now,
    };
  }

  current.count += 1;
  buckets.set(key, current);

  return {
    allowed: true,
    remaining: Math.max(0, limit - current.count),
    retryAfterMs: 0,
  };
}
