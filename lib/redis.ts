function env() {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_URL ||
    ''
  ).trim().replace(/\/$/, '');
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_TOKEN ||
    ''
  ).trim();
  if (!url || !token) return null;
  if (!url.startsWith('http')) return null;
  return { url, token };
}

export function hasRedis(): boolean {
  return !!env();
}

export function redisEnvDebug(): { hasUrl: boolean; hasToken: boolean } {
  const url = !!(process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_URL);
  const token = !!(process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_TOKEN);
  return { hasUrl: url, hasToken: token };
}

async function redisPost(cfg: { url: string; token: string }, cmd: string, args: (string | number)[]) {
  const body = [String(cmd).toUpperCase(), ...args.map(a => String(a))];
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
    const t = await r.text().catch(() => '');
    throw new Error('post ' + r.status + ' ' + t.slice(0, 120));
  }
  const j = await r.json();
  if (j.error) throw new Error(String(j.error));
  return j.result;
}

async function redisPath(cfg: { url: string; token: string }, cmd: string, args: (string | number)[]) {
  const path = [cmd.toLowerCase(), ...args.map(a => encodeURIComponent(String(a)))].join('/');
  const r = await fetch(cfg.url + '/' + path, {
    headers: { Authorization: `Bearer ${cfg.token}` },
    cache: 'no-store'
  });
  if (!r.ok) {
    const t = await r.text().catch(() => '');
    throw new Error('path ' + r.status + ' ' + t.slice(0, 120));
  }
  const j = await r.json();
  if (j.error) throw new Error(String(j.error));
  return j.result;
}

export async function redis(cmd: string, ...args: (string | number)[]): Promise<any> {
  const cfg = env();
  if (!cfg) return null;
  try {
    return await redisPost(cfg, cmd, args);
  } catch (e1) {
    try {
      return await redisPath(cfg, cmd, args);
    } catch (e2) {
      console.error('redis fail', String(e1), String(e2));
      return null;
    }
  }
}

export async function redisPing(): Promise<{ ok: boolean; reason?: string }> {
  if (!hasRedis()) return { ok: false, reason: 'missing_env' };
  const key = 'ping_' + Date.now();
  const set = await redis('set', key, '1', 'EX', '10');
  if (set !== 'OK' && set !== true && String(set).toUpperCase() !== 'OK') {
    await redis('set', key, '1');
  }
  const g = await redis('get', key);
  if (g === '1' || g === 1) return { ok: true };
  return { ok: false, reason: 'write_read_fail' };
}

export async function redisJson(cmd: string, ...args: any[]): Promise<any> {
  return redis(cmd, ...args);
}
