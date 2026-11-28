/**
 * Upstash Redis REST (POST command array)
 * Env: UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 * (also accepts KV_REST_API_URL / KV_REST_API_TOKEN)
 */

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
  const body = [String(cmd).toUpperCase(), ...args.map(a => String(a))];
  try {
    const r = await fetch(cfg.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body),
      cache: 'no-store'
    });
    if (!r.ok) {
      console.error('redis http', r.status, await r.text().catch(() => ''));
      return null;
    }
    const j = await r.json();
    if (j.error) {
      console.error('redis err', j.error);
      return null;
    }
    return j.result;
  } catch (e) {
    console.error('redis fetch', e);
    return null;
  }
}

export async function redisJson(cmd: string, ...args: any[]): Promise<any> {
  return redis(cmd, ...args);
}
