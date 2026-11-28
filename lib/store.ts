import { redis, hasRedis } from './redis';
import { generateId } from './utils';
import type { DeviceInfo } from './fingerprint';

export type User = {
  tgId: string;
  nick: string;
  avatar?: string;
  balance: number;
  deposit: number;
  role?: {
    color?: string;
    font?: string;
    crown?: boolean;
  };
  banned?: boolean;
  banReason?: string;
  createdAt: number;
  lastSeen: number;
  digitalKey?: string;
  device?: Partial<DeviceInfo>;
};

export type Product = {
  id: string;
  title: string;
  description: string;
  price: number; // 0 = free
  image?: string; // url or base64
  instruction: string; // shown after purchase
  enabled: boolean;
  category?: string;
  stockStatus?: 'in_stock' | 'preorder' | 'out';
  createdAt: number;
  updatedAt: number;
  sales: number;
};

export type Promo = {
  code: string;
  percent: number;
  enabled: boolean;
  maxUses?: number;
  used?: number;
};

export type LogEntry = {
  id: string;
  at: number;
  actor: string; // "owner" | tgId | "system" | digitalKey
  action: string;
  meta?: Record<string, any>;
};

export type SiteSettings = {
  cryptoBotLink: string;
  cryptoAddresses: { network: string; address: string; note?: string }[];
  banner?: { enabled: boolean; text: string; link?: string };
};

const DEFAULT_SETTINGS: SiteSettings = {
  cryptoBotLink: '',
  cryptoAddresses: [],
  banner: { enabled: false, text: '' }
};

// ─── Users ───────────────────────────────────────────────

export async function getUser(tgId: string): Promise<User | null> {
  const raw = await redis('hget', 'users', tgId);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export async function saveUser(user: User): Promise<void> {
  await redis('hset', 'users', user.tgId, JSON.stringify(user));
}

export async function listUsers(): Promise<User[]> {
  const all = await redis('hgetall', 'users');
  if (!all || typeof all !== 'object') return [];
  const out: User[] = [];
  // Upstash returns flat [k,v,k,v] or object depending on client; handle both
  if (Array.isArray(all)) {
    for (let i = 0; i < all.length; i += 2) {
      try { out.push(JSON.parse(all[i + 1])); } catch {}
    }
  } else {
    for (const v of Object.values(all)) {
      try { out.push(JSON.parse(v as string)); } catch {}
    }
  }
  return out.sort((a, b) => b.lastSeen - a.lastSeen);
}

export async function updateBalance(tgId: string, delta: number, actor: string): Promise<User | null> {
  const u = await getUser(tgId);
  if (!u) return null;
  u.balance = Math.max(0, +(u.balance + delta).toFixed(2));
  u.lastSeen = Date.now();
  await saveUser(u);
  await addLog({
    actor,
    action: delta >= 0 ? 'balance_add' : 'balance_sub',
    meta: { tgId, delta, newBalance: u.balance }
  });
  return u;
}

export async function setDeposit(tgId: string, amount: number, actor: string): Promise<User | null> {
  const u = await getUser(tgId);
  if (!u) return null;
  u.deposit = Math.max(0, +amount.toFixed(2));
  await saveUser(u);
  await addLog({ actor, action: 'deposit_set', meta: { tgId, deposit: u.deposit } });
  return u;
}

// ─── Visitors (anonymous + fingerprint) ──────────────────

export async function upsertVisitor(key: string, info: Partial<DeviceInfo> & { lastPath?: string }) {
  const raw = await redis('hget', 'visitors', key);
  let v: any = raw ? JSON.parse(raw) : { digitalKey: key, firstSeen: Date.now() };
  v = { ...v, ...info, lastSeen: Date.now() };
  await redis('hset', 'visitors', key, JSON.stringify(v));
  return v;
}

export async function listVisitors(): Promise<any[]> {
  const all = await redis('hgetall', 'visitors');
  if (!all) return [];
  const out: any[] = [];
  if (Array.isArray(all)) {
    for (let i = 0; i < all.length; i += 2) {
      try { out.push(JSON.parse(all[i + 1])); } catch {}
    }
  } else {
    for (const v of Object.values(all)) {
      try { out.push(JSON.parse(v as string)); } catch {}
    }
  }
  return out.sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
}

// ─── Products ────────────────────────────────────────────

export async function listProducts(): Promise<Product[]> {
  const all = await redis('hgetall', 'products');
  if (!all) return [];
  const out: Product[] = [];
  if (Array.isArray(all)) {
    for (let i = 0; i < all.length; i += 2) {
      try { out.push(JSON.parse(all[i + 1])); } catch {}
    }
  } else {
    for (const v of Object.values(all)) {
      try { out.push(JSON.parse(v as string)); } catch {}
    }
  }
  return out.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getProduct(id: string): Promise<Product | null> {
  const raw = await redis('hget', 'products', id);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export async function saveProduct(p: Product): Promise<void> {
  await redis('hset', 'products', p.id, JSON.stringify(p));
}

export async function deleteProduct(id: string): Promise<void> {
  await redis('hdel', 'products', id);
}

// ─── Purchases ───────────────────────────────────────────

export async function recordPurchase(tgId: string, productId: string, price: number) {
  const id = generateId('ord');
  const order = { id, tgId, productId, price, at: Date.now() };
  await redis('lpush', `orders:${tgId}`, JSON.stringify(order));
  await redis('ltrim', `orders:${tgId}`, 0, 199);
  const p = await getProduct(productId);
  if (p) {
    p.sales = (p.sales || 0) + 1;
    await saveProduct(p);
  }
  await addLog({
    actor: tgId,
    action: 'purchase',
    meta: { productId, price, orderId: id }
  });
  return order;
}

// ─── Logs (append-only) ──────────────────────────────────

export async function addLog(entry: Omit<LogEntry, 'id' | 'at'>) {
  const full: LogEntry = {
    id: generateId('log'),
    at: Date.now(),
    ...entry
  };
  await redis('lpush', 'logs', JSON.stringify(full));
  await redis('ltrim', 'logs', 0, 1999); // keep last 2000
  return full;
}

export async function getLogs(limit = 200): Promise<LogEntry[]> {
  const rows = await redis('lrange', 'logs', 0, limit - 1);
  if (!Array.isArray(rows)) return [];
  return rows.map((r: string) => {
    try { return JSON.parse(r); } catch { return null; }
  }).filter(Boolean);
}

// ─── Settings ────────────────────────────────────────────

export async function getSettings(): Promise<SiteSettings> {
  const raw = await redis('get', 'settings');
  if (!raw) return { ...DEFAULT_SETTINGS };
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }; } catch { return { ...DEFAULT_SETTINGS }; }
}

export async function saveSettings(s: SiteSettings): Promise<void> {
  await redis('set', 'settings', JSON.stringify(s));
}

// ─── Login challenges (Telegram) ─────────────────────────

export async function setLoginChallenge(tgId: string, code: string) {
  await redis('set', `login:${tgId}`, code);
  await redis('expire', `login:${tgId}`, 300); // 5 min
}

export async function getLoginChallenge(tgId: string): Promise<string | null> {
  return redis('get', `login:${tgId}`);
}

export async function clearLoginChallenge(tgId: string) {
  await redis('del', `login:${tgId}`);
}

export { hasRedis };

// ─── Orders list for profile ─────────────────────────────

export async function listOrders(tgId: string, limit = 50): Promise<any[]> {
  const rows = await redis('lrange', `orders:${tgId}`, 0, limit - 1);
  if (!Array.isArray(rows)) return [];
  return rows.map((r: string) => {
    try { return JSON.parse(r); } catch { return null; }
  }).filter(Boolean);
}

// ─── Promos ──────────────────────────────────────────────

export async function getPromos(): Promise<Record<string, any>> {
  const raw = await redis('get', 'promos');
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}

export async function savePromos(promos: Record<string, any>) {
  await redis('set', 'promos', JSON.stringify(promos));
}

export async function applyPromo(code: string): Promise<{ ok: boolean; percent?: number; error?: string }> {
  const promos = await getPromos();
  const key = code.toLowerCase().trim();
  const p = promos[key];
  if (!p || !p.enabled) return { ok: false, error: 'invalid' };
  if (p.maxUses && (p.used || 0) >= p.maxUses) return { ok: false, error: 'exhausted' };
  p.used = (p.used || 0) + 1;
  promos[key] = p;
  await savePromos(promos);
  return { ok: true, percent: p.percent || 0 };
}

export async function setLoginChallenge(tgId: string, code: string) {
  await redis('set', `login:${tgId}`, code);
  await redis('expire', `login:${tgId}`, 300);
}

export async function getLoginChallenge(tgId: string): Promise<string | null> {
  return redis('get', `login:${tgId}`);
}

export async function clearLoginChallenge(tgId: string) {
  await redis('del', `login:${tgId}`);
}

export { hasRedis };
