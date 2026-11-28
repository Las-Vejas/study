import "server-only";

// In-memory fixed-window limiter for sign-in attempts. Fine for a single
// container; with several replicas each one keeps its own count.
const buckets = new Map<string, { count: number; resetAt: number }>();

export function tooManyAttempts(key: string, limit = 10): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt < now) return false;
  return b.count >= limit;
}

export function recordFailure(key: string, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt < now) buckets.set(key, { count: 1, resetAt: now + windowMs });
  else b.count++;
  if (buckets.size > 10_000) {
    for (const [k, v] of buckets) if (v.resetAt < now) buckets.delete(k);
  }
}

export function clearFailures(key: string) {
  buckets.delete(key);
}
