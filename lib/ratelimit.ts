const buckets = new Map<string, { n: number; t: number }>();

export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b || now - b.t > windowMs) {
    b = { n: 0, t: now };
  }
  b.n += 1;
  buckets.set(key, b);
  if (buckets.size > 8000) buckets.clear();
  return b.n <= max;
}
