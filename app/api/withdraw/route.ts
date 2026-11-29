import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { getUser, saveWithdrawal, addLog } from '@/lib/store';
import { generateId } from '@/lib/utils';
import { sendTelegram, adminTgId } from '@/lib/telegram';
import { rateLimit } from '@/lib/ratelimit';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const rl = await rateLimit('wd:' + session.tgId, 3, 300);
    if (!rl.ok) return NextResponse.json({ error: 'rate' }, { status: 429 });
    const body = await req.json();
    const amount = Number(body.amount);
    const kind = body.kind === 'deposit' ? 'deposit' : 'balance';
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: 'bad_amount' }, { status: 400 });
    }
    const user = await getUser(session.tgId);
    if (!user) return NextResponse.json({ error: 'nf' }, { status: 404 });
    if (user.totpEnabled && !body.totp) {
      return NextResponse.json({ error: 'need_2fa', message: 'Нужен код 2FA' }, { status: 403 });
    }
    const avail = kind === 'deposit' ? user.deposit : user.balance;
    if (amount > avail) return NextResponse.json({ error: 'insufficient', message: 'Недостаточно средств' }, { status: 400 });

    const w = {
      id: generateId('wd'),
      tgId: session.tgId,
      nick: user.nick,
      amount,
      kind: kind as 'balance' | 'deposit',
      status: 'pending' as const,
      note: String(body.note || '').slice(0, 200),
      createdAt: Date.now()
    };
    await saveWithdrawal(w);
    const admin = adminTgId();
    if (admin) {
      await sendTelegram(
        admin,
        '💸 <b>Заявка на вывод</b>\n\n' +
          user.nick + ' (<code>' + session.tgId + '</code>)\n' +
          kind + ': $' + amount.toFixed(2) + '\n' +
          (w.note || '')
      );
    }
    await addLog({ actor: session.tgId, action: 'withdraw_request', meta: { id: w.id, amount, kind } });
    return NextResponse.json({ ok: true, withdrawal: w });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
