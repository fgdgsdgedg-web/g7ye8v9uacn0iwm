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
  if (url.includes('xxxxx') || token.includes('AXxxxx')) return null;
  return { url, token };
}

export function hasRedis(): boolean {
  return !!env();
}

export function redisEnvHint(): { hasUrl: boolean; hasToken: boolean } {
  const url = !!(process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL);
  const token = !!(process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN);
  return { hasUrl: url, hasToken: token };
}

async function postCmd(cfg: { url: string; token: string }, parts: string[]): Promise<any> {
  const r = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + cfg.token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(parts),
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

async function pathCmd(cfg: { url: string; token: string }, parts: string[]): Promise<any> {
  const path = parts.map(p => encodeURIComponent(p)).join('/');
  const r = await fetch(cfg.url + '/' + path, {
    headers: { Authorization: 'Bearer ' + cfg.token },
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
  const parts = [String(cmd).toUpperCase(), ...args.map(a => String(a))];
  try {
    return await postCmd(cfg, parts);
  } catch (e1) {
    try {
      return await pathCmd(cfg, parts);
    } catch (e2) {
      console.error('redis fail', String(e1), String(e2));
      return null;
    }
  }
}

export async function redisPing(): Promise<{ ok: boolean; reason?: string }> {
  const hint = redisEnvHint();
  if (!hint.hasUrl || !hint.hasToken) {
    return { ok: false, reason: 'missing_env' };
  }
  try {
    const pong = await redis('ping');
    if (String(pong).toUpperCase() === 'PONG' || pong === true) return { ok: true };
    const k = 'probe_' + Date.now();
    const s = await redis('set', k, '1', 'EX', '10');
    if (s === 'OK' || String(s).toUpperCase() === 'OK') {
      await redis('del', k);
      return { ok: true };
    }
    return { ok: false, reason: 'cmd_failed' };
  } catch {
    return { ok: false, reason: 'error' };
  }
}
