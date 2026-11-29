import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { redis } from '@/lib/redis';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const s = await requireUser();
    const raw = await redis('hget', 'favorites', s.tgId);
    const list = raw ? (typeof raw === 'string' ? JSON.parse(raw) : raw) : [];
    return NextResponse.json({ favorites: Array.isArray(list) ? list : [] });
  } catch {
    return NextResponse.json({ favorites: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const s = await requireUser();
    const { productId, add } = await req.json();
    const raw = await redis('hget', 'favorites', s.tgId);
    let list: string[] = raw ? (typeof raw === 'string' ? JSON.parse(raw) : raw) : [];
    if (!Array.isArray(list)) list = [];
    if (add) {
      if (!list.includes(productId)) list.push(productId);
    } else {
      list = list.filter(x => x !== productId);
    }
    await redis('hset', 'favorites', s.tgId, JSON.stringify(list.slice(0, 100)));
    return NextResponse.json({ ok: true, favorites: list });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
