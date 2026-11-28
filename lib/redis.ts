import { Redis } from '@upstash/redis';

let client: Redis | null | undefined;

function buildClient(): Redis | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ''
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ''
  ).trim();
  if (!url || !token) return null;
  if (url.includes('xxxxx')) return null;
  try {
    return new Redis({ url, token });
  } catch {
    return null;
  }
}

function getClient(): Redis | null {
  if (client === undefined) client = buildClient();
  return client;
}

export function hasRedis(): boolean {
  return !!getClient();
}

export function redisEnvHint(): { hasUrl: boolean; hasToken: boolean } {
  return {
    hasUrl: !!(process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL),
    hasToken: !!(process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN)
  };
}

export async function redis(cmd: string, ...args: (string | number)[]): Promise<any> {
  const c = getClient();
  if (!c) return null;
  const command = String(cmd).toLowerCase();
  try {
    switch (command) {
      case 'ping':
        return await c.ping();
      case 'get':
        return await c.get(String(args[0]));
      case 'set': {
        const key = String(args[0]);
        const val = String(args[1]);
        if (String(args[2]).toUpperCase() === 'EX' && args[3] != null) {
          return await c.set(key, val, { ex: Number(args[3]) });
        }
        return await c.set(key, val);
      }
      case 'del': {
        const keys = args.map(String);
        if (keys.length === 0) return 0;
        return await c.del(keys[0], ...keys.slice(1));
      }
      case 'expire':
        return await c.expire(String(args[0]), Number(args[1]));
      case 'ttl':
        return await c.ttl(String(args[0]));
      case 'incr':
        return await c.incr(String(args[0]));
      case 'hget':
        return await c.hget(String(args[0]), String(args[1]));
      case 'hset':
        if (args.length >= 3) {
          return await c.hset(String(args[0]), { [String(args[1])]: String(args[2]) });
        }
        return null;
      case 'hgetall':
        return await c.hgetall(String(args[0]));
      case 'hdel': {
        const fields = args.slice(1).map(String);
        if (fields.length === 0) return 0;
        return await c.hdel(String(args[0]), fields[0], ...fields.slice(1));
      }
      case 'lpush': {
        const vals = args.slice(1).map(String);
        if (vals.length === 0) return 0;
        return await c.lpush(String(args[0]), vals[0], ...vals.slice(1));
      }
      case 'lrange':
        return await c.lrange(String(args[0]), Number(args[1]), Number(args[2]));
      case 'ltrim':
        return await c.ltrim(String(args[0]), Number(args[1]), Number(args[2]));
      case 'sadd': {
        const members = args.slice(1).map(String);
        if (members.length === 0) return 0;
        return await c.sadd(String(args[0]), members[0], ...members.slice(1));
      }
      case 'srem': {
        const members = args.slice(1).map(String);
        if (members.length === 0) return 0;
        return await c.srem(String(args[0]), members[0], ...members.slice(1));
      }
      case 'smembers':
        return await c.smembers(String(args[0]));
      case 'sismember':
        return await c.sismember(String(args[0]), String(args[1]));
      default:
        console.error('redis unknown cmd', command);
        return null;
    }
  } catch (e) {
    console.error('redis sdk', command, e);
    return null;
  }
}

export async function redisPing(): Promise<{ ok: boolean; reason?: string }> {
  const hint = redisEnvHint();
  if (!hint.hasUrl || !hint.hasToken) return { ok: false, reason: 'missing_env' };
  const c = getClient();
  if (!c) return { ok: false, reason: 'no_client' };
  try {
    const pong = await c.ping();
    if (String(pong).toUpperCase() === 'PONG') return { ok: true };
    const k = 'probe_' + Date.now();
    const s = await c.set(k, '1', { ex: 10 });
    if (s === 'OK') {
      await c.del(k);
      return { ok: true };
    }
    return { ok: false, reason: 'cmd_failed' };
  } catch (e: any) {
    const msg = String(e?.message || e || '');
    console.error('redisPing', msg.slice(0, 200));
    if (/401|403|unauthorized|auth/i.test(msg)) return { ok: false, reason: 'unauthorized' };
    if (/ENOTFOUND|network|fetch/i.test(msg)) return { ok: false, reason: 'network' };
    return { ok: false, reason: 'error' };
  }
}
