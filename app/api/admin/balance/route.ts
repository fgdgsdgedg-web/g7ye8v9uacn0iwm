import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { updateBalance } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const tgId = String(body.tgId || '');
    const delta = Number(body.delta);
    if (!tgId || !Number.isFinite(delta)) {
      return NextResponse.json({ error: 'bad_request' }, { status: 400 });
    }
    const user = await updateBalance(tgId, delta, 'owner');
    if (!user) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    return NextResponse.json({ ok: true, balance: user.balance });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
