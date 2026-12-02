import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { rateLimit } from '@/lib/ratelimit';
import { redis } from '@/lib/redis';
import { generateId } from '@/lib/utils';
import { addLog } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const s = await requireUser();
    if (!rateLimit('cmp:' + s.tgId, 5, 300)) return NextResponse.json({ error: 'rate' }, { status: 429 });
    const { productId, text } = await req.json();
    const c = {
      id: generateId('cmp'),
      tgId: s.tgId,
      productId,
      text: String(text || '').slice(0, 500),
      at: Date.now(),
      status: 'open'
    };
    await redis('hset', 'complaints', c.id, JSON.stringify(c));
    await addLog({ actor: s.tgId, action: 'complaint', meta: { productId } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
