import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { rateLimit } from '@/lib/ratelimit';
import { redis } from '@/lib/redis';
import { generateId } from '@/lib/utils';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const s = await requireUser();
    if (!rateLimit('rev:' + s.tgId, 10, 60)) return NextResponse.json({ error: 'rate' }, { status: 429 });
    const body = await req.json();
    const rev = {
      id: generateId('rev'),
      tgId: s.tgId,
      productId: body.productId,
      stars: Math.min(5, Math.max(1, Number(body.stars) || 5)),
      text: String(body.text || '').slice(0, 500),
      status: 'pending',
      at: Date.now()
    };
    await redis('hset', 'reviews', rev.id, JSON.stringify(rev));
    return NextResponse.json({ ok: true, review: rev });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}

export async function GET() {
  const raw = await redis('hgetall', 'reviews');
  const list: any[] = [];
  if (raw && typeof raw === 'object') {
    for (const v of Object.values(raw)) {
      try { list.push(typeof v === 'string' ? JSON.parse(v) : v); } catch {}
    }
  }
  return NextResponse.json({ reviews: list.filter(r => r.status === 'approved') });
}
