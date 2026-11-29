import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listWithdrawals, saveWithdrawal, getUser, updateBalance, setDeposit, addLog } from '@/lib/store';
import { sendTelegram } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ withdrawals: await listWithdrawals() });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  // 2FA gate placeholder — full check in next layer
  try {
    await requireAdmin();
    const body = await req.json();
    const id = String(body.id || '');
    const action = body.action;
    const list = await listWithdrawals();
    const w = list.find(x => x.id === id);
    if (!w || w.status !== 'pending') return NextResponse.json({ error: 'nf' }, { status: 404 });

    if (action === 'approve') {
      const user = await getUser(w.tgId);
      if (!user) return NextResponse.json({ error: 'user' }, { status: 404 });
      if (w.kind === 'balance') {
        if (user.balance < w.amount) return NextResponse.json({ error: 'insufficient' }, { status: 400 });
        await updateBalance(w.tgId, -w.amount, 'owner');
      } else {
        if (user.deposit < w.amount) return NextResponse.json({ error: 'insufficient' }, { status: 400 });
        await setDeposit(w.tgId, user.deposit - w.amount, 'owner');
      }
      w.status = 'approved';
      await sendTelegram(w.tgId, '✅ Вывод $' + w.amount.toFixed(2) + ' (' + w.kind + ') одобрен.');
    } else {
      w.status = 'rejected';
      await sendTelegram(w.tgId, '❌ Вывод $' + w.amount.toFixed(2) + ' отклонён.');
    }
    await saveWithdrawal(w);
    await addLog({ actor: 'owner', action: 'withdraw_' + w.status, meta: { id } });
    return NextResponse.json({ ok: true, withdrawal: w });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
