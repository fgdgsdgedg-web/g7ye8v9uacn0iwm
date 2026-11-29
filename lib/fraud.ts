import { redis } from './redis';

export async function fraudScore(tgId: string, ip?: string): Promise<number> {
  let score = 0;
  const purchases = await redis('hget', 'purchase_count', tgId);
  const p = Number(purchases) || 0;
  if (p > 20) score += 30;
  const recent = await redis('get', 'rate:buy:' + tgId);
  if (Number(recent) > 5) score += 40;
  if (ip) {
    const ipCount = await redis('scard', 'ip_users:' + ip);
    if (Number(ipCount) > 3) score += 25;
  }
  return Math.min(100, score);
}
