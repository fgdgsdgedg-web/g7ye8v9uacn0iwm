import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { redis } from '@/lib/redis';
import { generateId } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth';
import { addLog } from '@/lib/store';

export const runtime = 'nodejs';

async function listNews(): Promise<any[]> {
  const raw = await redis('get', 'news');
  if (!raw) return [];
  try {
    return typeof raw === 'object' && Array.isArray(raw) ? raw : JSON.parse(String(raw));
  } catch {
    return [];
  }
}

async function saveNews(list: any[]) {
  await redis('set', 'news', JSON.stringify(list));
}

export async function GET() {
  const list = await listNews();
  const session = await getSession();
  let read: string[] = [];
  if (session) {
    const r = await redis('get', 'news_read_' + session.tgId);
    try {
      read = r ? (typeof r === 'object' ? (r as any) : JSON.parse(String(r))) : [];
    } catch {
      read = [];
    }
  }
  const items = list.map((n: any) => ({
    ...n,
    read: read.includes(n.id),
    reads: n.reads || 0
  }));
  const unread = session ? items.filter((n: any) => !n.read).length : 0;
  return NextResponse.json({ news: items, unread });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));

  // mark read
  if (body.action === 'read' && body.id) {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'auth' }, { status: 401 });
    const key = 'news_read_' + session.tgId;
    const r = await redis('get', key);
    let read: string[] = [];
    try {
      read = r ? (typeof r === 'object' ? (r as any) : JSON.parse(String(r))) : [];
    } catch {}
    if (!read.includes(body.id)) {
      read.push(body.id);
      await redis('set', key, JSON.stringify(read));
      const list = await listNews();
      const n = list.find((x: any) => x.id === body.id);
      if (n) {
        n.reads = (n.reads || 0) + 1;
        await saveNews(list);
      }
    }
    return NextResponse.json({ ok: true });
  }

  // admin CRUD
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const list = await listNews();
  if (body.action === 'delete') {
    const next = list.filter((n: any) => n.id !== body.id);
    await saveNews(next);
    await addLog({ actor: 'owner', action: 'news_delete', meta: { id: body.id } });
    return NextResponse.json({ ok: true, news: next });
  }

  const id = body.id || generateId('nw');
  const item = {
    id,
    title: String(body.title || 'Апдейт').slice(0, 120),
    body: String(body.body || '').slice(0, 4000),
    at: body.at || Date.now(),
    from: '[root]',
    reads: list.find((x: any) => x.id === id)?.reads || 0
  };
  const idx = list.findIndex((n: any) => n.id === id);
  if (idx >= 0) list[idx] = { ...list[idx], ...item };
  else list.unshift(item);
  await saveNews(list);
  await addLog({ actor: 'owner', action: 'news_save', meta: { id } });
  return NextResponse.json({ ok: true, news: list });
}
