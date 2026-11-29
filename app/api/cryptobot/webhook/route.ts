import { NextRequest, NextResponse } from 'next/server';
import { updateBalance, addLog, getSettings } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const settings = await getSettings() as any;
    const token = settings.cryptoBotToken;
    if (!token) return NextResponse.json({ error: 'no_token' }, { status: 400 });

    const body = await req.json();
    // basic check - CryptoBot sends invoice updates
    if (body.update_type === 'invoice_paid' || body.status === 'paid') {
      const payload = body.payload ? (typeof body.payload === 'string' ? JSON.parse(body.payload) : body.payload) : {};
      const tgId = String(payload.tgId || body.tgId || '');
      const amount = Number(payload.amount || body.amount || 0);
      if (tgId && amount > 0) {
        await updateBalance(tgId, amount, 'cryptobot');
        await addLog({ actor: 'cryptobot', action: 'deposit', meta: { tgId, amount } });
      }
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'bad' }, { status: 400 });
  }
}
