import { redis, hasRedis } from './redis';
import { generateId } from './utils';
import type { DeviceInfo } from './fingerprint';

export type User = {
  nickHistory?: { from: string; at: number }[];
  tgId: string;
  nick: string;
  avatar?: string;
  avatarUrl?: string;
  balance: number;
  deposit: number;
  role?: {
    color?: string;
    font?: string;
    crown?: boolean;
    glow?: boolean;
    title?: string;
    icon?: string;
    icons?: string[];
  };
  banned?: boolean;
  banReason?: string;
  createdAt: number;
  lastSeen: number;
  digitalKey?: string;
  device?: Partial<DeviceInfo>;
  prevIps?: string[];
  refCode?: string;
  referredBy?: string;
  refCount?: number;
  refEarned?: number;
  secretHash?: string;
  needsPassword?: boolean;
  totpSecret?: string;
  totpEnabled?: boolean;
  tags?: string[];
  pinned?: boolean;
  hideFromTop?: boolean;
  adminNote?: string;
};

export type Product = {
  id: string;
  title: string;
  description: string;
  price: number;
  discountPercent?: number;
  image?: string;
  images?: string[];
  videoUrl?: string;
  reviewUrl?: string;
  instruction: string;
  enabled: boolean;
  category?: string;
  stockStatus?: 'in_stock' | 'preorder' | 'out';
  notifyTgId?: string;
  sellerNick?: string;
  sellerTgId?: string;
  createdAt: number;
  updatedAt: number;
  sales: number;
  views?: number;
  viewsToday?: number;
  salesToday?: number;
  viewsTodayDate?: string;
};

export type LogEntry = {
  id: string;
  at: number;
  actor: string;
  action: string;
  meta?: Record<string, any>;
};

export type SiteSettings = {
  cryptoBotLink: string;
  cryptoAddresses: { network: string; address: string; note?: string }[];
  banner?: { enabled: boolean; text: string; link?: string };
  ad?: {
    enabled: boolean;
    title: string;
    description: string;
    image: string;
    durationSec: number;
    buttons: { text: string; url: string }[];
  };
  ads?: any[];
  siteTitle?: string;
  logo?: string;
  theme?: 'default' | 'newyear' | 'halloween' | 'dark' | 'blood' | 'glass' | 'modern' | 'brown' | 'femboy';
  style?: 'soft' | 'strict' | 'comic' | 'minecraft' | 'cyber';
  particles?: boolean;
  bgMode?: 'blobs' | 'stars' | 'photo';
  refPercent?: number;
  refBonusText?: string;
  messages?: {
    balanceUpdate?: string;
    balanceAdd?: string;
    balanceSub?: string;
    depositUpdate?: string;
    ban?: string;
    unban?: string;
    loginKey?: string;
    broadcast?: string;
  };
  maintenance?: { enabled: boolean; title: string; body: string };
  supportNick?: string;
  top?: { showAvatars?: boolean; starFirst?: boolean; liveMs?: number };
  requiredChannels?: string[];
  statsChatId?: string;
  verifyPrice?: number;
};

const DEFAULT_SETTINGS: SiteSettings = {
  cryptoBotLink: '',
  cryptoAddresses: [],
  banner: { enabled: false, text: '' },
  ad: { enabled: false, title: '', description: '', image: '', durationSec: 30, buttons: [] },
  ads: [],
  siteTitle: 'Furry Market',
  logo: '',
  theme: 'default',
  style: 'soft',
  particles: true,
  bgMode: 'blobs',
  refPercent: 10,
  refBonusText: 'Вас пригласил {nick}. На первое пополнение — бонус по реф-программе.',
  messages: {
    balanceUpdate: '<b>Баланс</b>\n{delta} → ${balance}\n{note}',
    balanceAdd: '<b>Пополнение</b>\n+{delta} USD\nБаланс: ${balance}\n{note}',
    balanceSub: '<b>Списание</b>\n{delta} USD\nБаланс: ${balance}\n{note}',
    depositUpdate: '<b>Депозит</b>\n${deposit}\n{note}',
    ban: '<b>Блокировка</b>\n{reason}',
    unban: 'Блокировка снята.',
    loginKey: '<b>{mode} · {title}</b>\n\nКлюч:\n<code>{key}</code>\n\nБот: @{bot}',
    broadcast: '<b>Администрация</b>\n\n{text}'
  },
  maintenance: { enabled: false, title: 'Технические работы', body: 'Сайт временно недоступен.' },
  supportNick: 'Support',
  top: { showAvatars: true, starFirst: true, liveMs: 8000 },
  requiredChannels: [],
  statsChatId: '',
  verifyPrice: 15
};

function parseVal(v: any): any | null {
  if (v == null) return null;
  if (typeof v === 'object') return v;
  if (typeof v === 'string') {
    try { return JSON.parse(v); } catch { return null; }
  }
  return null;
}

function parseHash(all: any): any[] {
  if (!all) return [];
  const out: any[] = [];
  if (Array.isArray(all)) {
    for (let i = 0; i < all.length; i += 2) {
      const parsed = parseVal(all[i + 1]);
      if (parsed) out.push(parsed);
    }
  } else if (typeof all === 'object') {
    for (const v of Object.values(all)) {
      const parsed = parseVal(v);
      if (parsed) out.push(parsed);
    }
  }
  return out;
}

export async function getUser(tgId: string): Promise<User | null> {
  const raw = await redis('hget', 'users', tgId);
  if (!raw) return null;
  if (typeof raw === 'object') return raw as User;
  try { return JSON.parse(String(raw)); } catch { return null; }
}

export async function saveUser(user: User): Promise<void> {
  if (!user.refCode) {
    user.refCode = 'r' + user.tgId.slice(-6) + generateId().slice(0, 4);
  }
  await redis('hset', 'users', user.tgId, JSON.stringify(user));
  if (user.refCode) {
    await redis('hset', 'refmap', user.refCode, user.tgId);
  }
}

export async function listUsers(): Promise<User[]> {
  return parseHash(await redis('hgetall', 'users')).sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return b.lastSeen - a.lastSeen;
  });
}

export async function getUserByRef(code: string): Promise<User | null> {
  const tgId = await redis('hget', 'refmap', code);
  if (!tgId) return null;
  return getUser(String(tgId));
}

export async function updateBalance(tgId: string, delta: number, actor: string): Promise<User | null> {
  const u = await getUser(tgId);
  if (!u) return null;
  u.balance = Math.max(0, +(u.balance + delta).toFixed(2));
  u.lastSeen = Date.now();
  await saveUser(u);
  if (delta > 0 && u.referredBy && actor === 'owner') {
    const ref = await getUser(u.referredBy);
    if (ref) {
      const sett = await getSettings();
      const pct = (sett.refPercent ?? 10) / 100;
      const bonus = +(delta * pct).toFixed(2);
      ref.balance = +(ref.balance + bonus).toFixed(2);
      ref.refEarned = +((ref.refEarned || 0) + bonus).toFixed(2);
      await saveUser(ref);
      await addLog({ actor: 'system', action: 'ref_bonus', meta: { to: ref.tgId, from: tgId, bonus } });
    }
  }
  await addLog({ actor, action: delta >= 0 ? 'balance_add' : 'balance_sub', meta: { tgId, delta, newBalance: u.balance } });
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

export async function upsertVisitor(key: string, info: Partial<DeviceInfo> & { lastPath?: string }) {
  const raw = await redis('hget', 'visitors', key);
  let v: any = raw ? (typeof raw === 'object' ? raw : JSON.parse(String(raw))) : { digitalKey: key, firstSeen: Date.now() };
  v = { ...v, ...info, lastSeen: Date.now() };
  await redis('hset', 'visitors', key, JSON.stringify(v));
  return v;
}

export async function listVisitors(): Promise<any[]> {
  return parseHash(await redis('hgetall', 'visitors')).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
}

export async function listProducts(): Promise<Product[]> {
  return parseHash(await redis('hgetall', 'products')).sort((a, b) => b.createdAt - a.createdAt);
}

export async function getProduct(id: string): Promise<Product | null> {
  const raw = await redis('hget', 'products', id);
  if (!raw) return null;
  if (typeof raw === 'object') return raw as Product;
  try { return JSON.parse(String(raw)); } catch { return null; }
}

export async function saveProduct(p: Product): Promise<void> {
  await redis('hset', 'products', p.id, JSON.stringify(p));
}

export async function deleteProduct(id: string): Promise<void> {
  await redis('hdel', 'products', id);
}

export async function recordPurchase(tgId: string, productId: string, price: number) {
  const id = generateId('ord');
  const order = { id, tgId, productId, price, at: Date.now() };
  await redis('lpush', `orders:${tgId}`, JSON.stringify(order));
  await redis('ltrim', `orders:${tgId}`, 0, 199);
  const p = await getProduct(productId);
  if (p) {
    const d = new Date().toISOString().slice(0, 10);
    if (p.viewsTodayDate !== d) {
      p.salesToday = 0;
      p.viewsToday = p.viewsToday || 0;
      p.viewsTodayDate = d;
    }
    p.sales = (p.sales || 0) + 1;
    // loyalty tick
    try { const u = await getUser(tgId); if (u) { const spent = (u as any).totalSpent = ((u as any).totalSpent || 0) + price; await saveUser(u); } } catch {}
    p.salesToday = (p.salesToday || 0) + 1;
    await saveProduct(p);
  }
  await addLog({ actor: tgId, action: 'purchase', meta: { productId, price, orderId: id } });
  return order;
}

export async function listOrders(tgId: string, limit = 50): Promise<any[]> {
  const rows = await redis('lrange', `orders:${tgId}`, 0, limit - 1);
  if (!Array.isArray(rows)) return [];
  return rows.map((r: any) => {
    if (typeof r === 'object') return r;
    try { return JSON.parse(String(r)); } catch { return null; }
  }).filter(Boolean);
}

export async function addLog(entry: Omit<LogEntry, 'id' | 'at'>) {
  const full: LogEntry = { id: generateId('log'), at: Date.now(), ...entry };
  await redis('lpush', 'logs', JSON.stringify(full));
  await redis('ltrim', 'logs', 0, 1999);
  return full;
}

export async function getLogs(limit = 200): Promise<LogEntry[]> {
  const rows = await redis('lrange', 'logs', 0, limit - 1);
  if (!Array.isArray(rows)) return [];
  return rows.map((r: any) => {
    if (typeof r === 'object') return r;
    try { return JSON.parse(String(r)); } catch { return null; }
  }).filter(Boolean) as LogEntry[];
}

export async function getSettings(): Promise<SiteSettings> {
  const raw = await redis('get', 'settings');
  if (!raw) return { ...DEFAULT_SETTINGS };
  if (typeof raw === 'object') return { ...DEFAULT_SETTINGS, ...(raw as any) };
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(String(raw)) }; } catch { return { ...DEFAULT_SETTINGS }; }
}

export async function saveSettings(s: SiteSettings): Promise<void> {
  await redis('set', 'settings', JSON.stringify(s));
}

export function makeLoginKey(len = 12): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789abcdefghjkmnpqrstuvwxyz';
  let out = '';
  for (let i = 0; i < len; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

export async function setLoginChallenge(tgId: string, code: string): Promise<boolean> {
  const key = 'login_' + tgId;
  const r = await redis('set', key, code, 'EX', '300');
  if (r === 'OK' || r === true || String(r).toUpperCase() === 'OK') return true;
  const r2 = await redis('set', key, code);
  if (r2 === 'OK' || r2 === true || String(r2).toUpperCase() === 'OK') {
    await redis('expire', key, '300');
    return true;
  }
  await redis('set', key, code);
  const check = await redis('get', key);
  return check != null && String(check) === code;
}

export async function getLoginChallenge(tgId: string): Promise<string | null> {
  const v = await redis('get', 'login_' + tgId);
  if (v === null || v === undefined) return null;
  return String(v);
}

export async function clearLoginChallenge(tgId: string) {
  await redis('del', 'login_' + tgId);
}

export async function getPromos(): Promise<Record<string, any>> {
  const raw = await redis('get', 'promos');
  if (!raw) return {};
  if (typeof raw === 'object') return raw as any;
  try { return JSON.parse(String(raw)); } catch { return {}; }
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

export async function getPartners(): Promise<any[]> {
  const raw = await redis('get', 'partners');
  if (!raw) return [];
  if (typeof raw === 'object' && Array.isArray(raw)) return raw;
  try { return JSON.parse(String(raw)); } catch { return []; }
}

export async function savePartners(list: any[]) {
  await redis('set', 'partners', JSON.stringify(list));
}

export type Ticket = {
  id: string;
  tgId: string;
  nick: string;
  status: 'open' | 'closed' | 'paused';
  subject: string;
  messages: { from: 'user' | 'support'; text: string; at: number; name?: string }[];
  createdAt: number;
  updatedAt: number;
};

export type Withdrawal = {
  id: string;
  tgId: string;
  nick: string;
  amount: number;
  kind: 'balance' | 'deposit';
  status: 'pending' | 'approved' | 'rejected';
  note?: string;
  createdAt: number;
};

export async function listTickets(): Promise<Ticket[]> {
  return parseHash(await redis('hgetall', 'tickets')).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getTicket(id: string): Promise<Ticket | null> {
  const raw = await redis('hget', 'tickets', id);
  if (!raw) return null;
  if (typeof raw === 'object') return raw as Ticket;
  try { return JSON.parse(String(raw)); } catch { return null; }
}

export async function saveTicket(tk: Ticket) {
  await redis('hset', 'tickets', tk.id, JSON.stringify(tk));
}

export async function deleteTicket(id: string) {
  await redis('hdel', 'tickets', id);
}

export async function listWithdrawals(): Promise<Withdrawal[]> {
  return parseHash(await redis('hgetall', 'withdrawals')).sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveWithdrawal(w: Withdrawal) {
  await redis('hset', 'withdrawals', w.id, JSON.stringify(w));
}

export async function isNickTaken(nick: string, exceptTgId?: string): Promise<boolean> {
  const users = await listUsers();
  const n = nick.toLowerCase().trim();
  return users.some(u => u.nick.toLowerCase() === n && u.tgId !== exceptTgId);
}

export { hasRedis };


export function loyaltyLevel(totalSpent: number): { name: string; icon: string } {
  if (totalSpent >= 500) return { name: 'Золото', icon: 'gold' };
  if (totalSpent >= 200) return { name: 'Серебро', icon: 'silver' };
  if (totalSpent >= 50) return { name: 'Бронза', icon: 'bronze' };
  if (totalSpent >= 10) return { name: 'Новичок', icon: 'newbie' };
  return { name: 'Нуб', icon: 'noob' };
}
