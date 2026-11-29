import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { redis } from '@/lib/redis';
import { addLog } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const { id } = await req.json();
    const raw = await redis('hget', 'auctions', id);
    if (!raw) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    const auc = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (auc.ended) return NextResponse.json({ error: 'already_ended' }, { status: 400 });

    auc.ended = true;
    auc.endsAt = Date.now();
    await addLog({ actor: 'owner', action: 'auction_end', meta: { id, winner: auc.lastBidder, amount: auc.currentBid } });
    await redis('hset', 'auctions', id, JSON.stringify(auc));
    return NextResponse.json({ ok: true, auction: auc });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
