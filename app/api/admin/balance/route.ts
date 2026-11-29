import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { updateBalance, setDeposit, getUser, getSettings } from '@/lib/store';
import { sendTelegram } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const tgId = String(body.tgId || '').replace(/\D/g, '');
    const delta = Number(body.delta);
    const deposit = body.deposit !== undefined ? Number(body.deposit) : undefined;
    const note = String(body.note || '').slice(0, 200);

    if (!tgId) return NextResponse.json({ error: 'bad_request' }, { status: 400 });

    const s = await getSettings();
    let user = null;

    if (Number.isFinite(delta) && delta !== 0) {
      user = await updateBalance(tgId, delta, 'owner');
      if (user) {
        const msgs = s.messages || {};
        const tpl =
          delta > 0
            ? msgs.balanceAdd ||
              msgs.balanceUpdate ||
              '<b>Пополнение</b>\n+{delta} USD\nБаланс: ${balance}\n{note}'
            : msgs.balanceSub ||
              '<b>Списание</b>\n{delta} USD\nБаланс: ${balance}\n{note}';
        const msg = tpl
          .replace(/\{delta\}/g, (delta > 0 ? '+' : '') + delta.toFixed(2))
          .replace(/\{balance\}/g, user.balance.toFixed(2))
          .replace(/\{note\}/g, note || '')
          .replace(/\{nick\}/g, user.nick || '');
        await sendTelegram(tgId, msg);
      }
    }

    if (deposit !== undefined && Number.isFinite(deposit)) {
      user = await setDeposit(tgId, deposit, 'owner');
      if (user) {
        const tpl =
          s.messages?.depositUpdate ||
          '<b>Депозит</b>\nУстановлен: ${deposit}\n{note}';
        await sendTelegram(
          tgId,
          tpl
            .replace(/\{deposit\}/g, user.deposit.toFixed(2))
            .replace(/\{note\}/g, note || '')
            .replace(/\{nick\}/g, user.nick || '')
        );
      }
    }

    if (!user) user = await getUser(tgId);
    if (!user) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    return NextResponse.json({ ok: true, balance: user.balance, deposit: user.deposit });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
