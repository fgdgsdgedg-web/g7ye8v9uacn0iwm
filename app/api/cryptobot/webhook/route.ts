import { NextRequest, NextResponse } from 'next/server';
import { updateBalance, addLog } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // CryptoBot invoice paid webhook
    if (body.update_type === 'invoice_paid' && body.payload) {
      const payload = typeof body.payload === 'string' ? JSON.parse(body.payload) : body.payload;
      const tgId = String(payload.tgId || '');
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
