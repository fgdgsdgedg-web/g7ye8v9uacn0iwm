function env() {
  const url =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL_KV ||
    '';
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN_KV ||
    '';
  if (!url || !token) return null;
  return { url: url.trim().replace(/\/$/, ''), token: token.trim() };
}

export function hasRedis(): boolean {
  return !!env();
}

export async function redis(cmd: string, ...args: (string | number)[]): Promise<any> {
  const cfg = env();
  if (!cfg) return null;

  const command = [String(cmd).toUpperCase(), ...args.map(a => String(a))];

  try {
    const r = await fetch(cfg.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(command),
      cache: 'no-store'
    });
    if (r.ok) {
      const j = await r.json();
      if (!j.error) return j.result;
      console.error('redis post err', j.error);
    } else {
      console.error('redis post http', r.status);
    }
  } catch (e) {
    console.error('redis post fail', e);
  }

  try {
    const path = command.map(c => encodeURIComponent(c)).join('/');
    const r = await fetch(`${cfg.url}/${path}`, {
      headers: { Authorization: `Bearer ${cfg.token}` },
      cache: 'no-store'
    });
    if (r.ok) {
      const j = await r.json();
      if (!j.error) return j.result;
    }
  } catch (e) {
    console.error('redis path fail', e);
  }

  return null;
}

export async function redisJson(cmd: string, ...args: any[]): Promise<any> {
  return redis(cmd, ...args);
}
