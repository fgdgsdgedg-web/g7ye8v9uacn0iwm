import { redis } from './redis';

export async function rateLimit(key: string, limit: number, windowSec: number): Promise<boolean> {
  const k = 'rl:' + key;
  const n = await redis('incr', k);
  if (n === 1) await redis('expire', k, String(windowSec));
  return Number(n) <= limit;
}
