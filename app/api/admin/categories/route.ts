import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { redis } from '@/lib/redis';
import { addLog } from '@/lib/store';
import { generateId } from '@/lib/utils';

export const runtime = 'nodejs';

async function getCats(): Promise<any[]> {
  const raw = await redis('get', 'categories');
  if (!raw) return [{ id: 'free', name: 'Бесплатное', free: true }, { id: 'paid', name: 'Платное', free: false }];
  if (typeof raw === 'object' && Array.isArray(raw)) return raw;
  try { return JSON.parse(String(raw)); } catch { return []; }
}

async function saveCats(list: any[]) {
  await redis('set', 'categories', JSON.stringify(list));
}

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ categories: await getCats() });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const list = await getCats();
    const id = body.id || generateId('cat');
    const item = {
      id,
      name: String(body.name || '').slice(0, 48),
      free: !!body.free,
      order: Number(body.order) || list.length
    };
    if (!item.name) return NextResponse.json({ error: 'name' }, { status: 400 });
    const idx = list.findIndex((c: any) => c.id === id);
    if (idx >= 0) list[idx] = { ...list[idx], ...item };
    else list.push(item);
    await saveCats(list);
    await addLog({ actor: 'owner', action: 'category_save', meta: { id } });
    return NextResponse.json({ ok: true, categories: list });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id' }, { status: 400 });
    const list = (await getCats()).filter((c: any) => c.id !== id);
    await saveCats(list);
    await addLog({ actor: 'owner', action: 'category_del', meta: { id } });
    return NextResponse.json({ ok: true, categories: list });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
