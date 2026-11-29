import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { redis } from '@/lib/redis';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const s = await requireUser();
    const { sellerTgId, stars } = await req.json();
    const st = Math.min(5, Math.max(1, Number(stars) || 5));
    await redis('hincrby', 'seller_rep:' + sellerTgId, 'sum', st);
    await redis('hincrby', 'seller_rep:' + sellerTgId, 'count', 1);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}

export async function GET(req: NextRequest) {
  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ avg: 0, count: 0 });
  const raw = await redis('hgetall', 'seller_rep:' + id);
  const sum = Number((raw as any)?.sum) || 0;
  const count = Number((raw as any)?.count) || 0;
  return NextResponse.json({ avg: count ? +(sum / count).toFixed(1) : 0, count });
}
