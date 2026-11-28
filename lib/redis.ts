/**
 * Free DB: Upstash Redis (REST)
 * Add to Vercel Environment Variables:
 *   UPSTASH_REDIS_REST_URL
 *   UPSTASH_REDIS_REST_TOKEN
 */

const WHITELIST = new Set([
  'get', 'set', 'del', 'incr', 'incrbyfloat',
  'hget', 'hset', 'hgetall', 'hdel', 'hincrby', 'hincrbyfloat',
  'lpush', 'rpush', 'lrange', 'ltrim',
  'sadd', 'srem', 'smembers', 'sismember',
  'zadd', 'zrange', 'zrevrange', 'zrem', 'zscore',
  'expire', 'ttl', 'keys', 'ping'
]);

function env() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ''), token };
}

export function hasRedis(): boolean {
  return !!env();
}

export async function redis(cmd: string, ...args: (string | number)[]): Promise<any> {
  const cfg = env();
  if (!cfg) return null;
  const c = String(cmd || '').toLowerCase();
  if (!WHITELIST.has(c)) return null;

  const path = [c, ...args.map(a => encodeURIComponent(String(a)))].join('/');
  try {
    const r = await fetch(`${cfg.url}/${path}`, {
      headers: { Authorization: `Bearer ${cfg.token}` },
      cache: 'no-store'
    });
    if (!r.ok) return null;
    const j = await r.json();
    return j.result;
  } catch {
    return null;
  }
}

/** Pipeline-style multi (limited) */
export async function redisJson(cmd: string, ...args: any[]): Promise<any> {
  return redis(cmd, ...args);
}
