import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const s = await requireUser();
    const { amount } = await req.json();
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt < 1) return NextResponse.json({ error: 'bad_amount' }, { status: 400 });

    const token = process.env.CRYPTOBOT_TOKEN;
    if (!token) return NextResponse.json({ error: 'no_token' }, { status: 500 });

    const payload = JSON.stringify({ tgId: s.tgId, amount: amt });
    const r = await fetch('https://pay.crypt.bot/api/createInvoice', {
      method: 'POST',
      headers: { 'Crypto-Pay-API-Token': token, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        asset: 'USDT',
        amount: String(amt),
        description: 'Пополнение Furry Market',
        payload,
        paid_btn_name: 'callback',
        paid_btn_url: 'https://furry-market.new.tg/profile'
      })
    });
    const j = await r.json();
    if (!j.ok) return NextResponse.json({ error: j.error || 'cryptobot' }, { status: 400 });
    return NextResponse.json({ ok: true, payUrl: j.result.pay_url, invoiceId: j.result.invoice_id });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
