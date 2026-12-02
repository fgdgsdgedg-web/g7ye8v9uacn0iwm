import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { rateLimit } from '@/lib/ratelimit';
import { redis } from '@/lib/redis';
import { getUser, updateBalance, addLog } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    if (!rateLimit('bid:' + session.tgId, 10, 60)) return NextResponse.json({ error: 'rate' }, { status: 429 });
    const { id, amount } = await req.json();
    const bid = Number(amount);
    if (!id || !Number.isFinite(bid) || bid <= 0) {
      return NextResponse.json({ error: 'bad' }, { status: 400 });
    }

    const raw = await redis('hget', 'auctions', id);
    if (!raw) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    const auc = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!auc.enabled) return NextResponse.json({ error: 'disabled' }, { status: 400 });
    if (Date.now() > (auc.endsAt || 0)) return NextResponse.json({ error: 'ended' }, { status: 400 });
    if (bid <= (auc.currentBid || auc.startPrice || 0)) {
      return NextResponse.json({ error: 'too_low', current: auc.currentBid }, { status: 400 });
    }

    const user = await getUser(session.tgId);
    if (!user || user.balance < bid) {
      return NextResponse.json({ error: 'no_balance' }, { status: 400 });
    }

    if (auc.lastBidder && auc.lastBidder !== session.tgId) {
      await updateBalance(auc.lastBidder, auc.currentBid || 0, 'system');
    }

    await updateBalance(session.tgId, -bid, 'system');
    auc.currentBid = bid;
    auc.lastBidder = session.tgId;
    auc.lastBidderNick = user.nick;
    auc.bids = (auc.bids || 0) + 1;
    auc.history = auc.history || [];
    auc.history.push({ tgId: session.tgId, nick: user.nick, amount: bid, at: Date.now() });
    if (auc.history.length > 50) auc.history = auc.history.slice(-50);
    await redis('hset', 'auctions', id, JSON.stringify(auc));
    await addLog({ actor: session.tgId, action: 'auction_bid', meta: { id, bid } });

    return NextResponse.json({ ok: true, auction: auc });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
