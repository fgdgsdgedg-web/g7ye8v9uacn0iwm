import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { rateLimit } from '@/lib/ratelimit';
import { getUser, updateBalance, addLog } from '@/lib/store';
import { generateId } from '@/lib/utils';
import { redis } from '@/lib/redis';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const s = await requireUser();
    if (!rateLimit('gift:' + s.tgId, 5, 60)) return NextResponse.json({ error: 'rate' }, { status: 429 });
    const { toTgId, amount, note } = await req.json();
    const amt = Number(amount);
    if (!toTgId || !Number.isFinite(amt) || amt <= 0) {
      return NextResponse.json({ error: 'bad' }, { status: 400 });
    }
    const from = await getUser(s.tgId);
    if (!from || from.balance < amt) return NextResponse.json({ error: 'no_balance' }, { status: 400 });
    const to = await getUser(String(toTgId));
    if (!to) return NextResponse.json({ error: 'user_not_found' }, { status: 404 });

    await updateBalance(s.tgId, -amt, 'system');
    await updateBalance(to.tgId, amt, 'system');
    const gift = { id: generateId('gift'), from: s.tgId, to: to.tgId, amount: amt, note: String(note || '').slice(0, 200), at: Date.now() };
    await redis('lpush', 'gifts:' + to.tgId, JSON.stringify(gift));
    await addLog({ actor: s.tgId, action: 'gift', meta: { to: to.tgId, amount: amt } });
    return NextResponse.json({ ok: true, gift });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
