import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { rateLimit } from '@/lib/ratelimit';
import { getUser, saveUser, addLog } from '@/lib/store';
import { hashPassword, verifyPassword, isPasswordAllowed } from '@/lib/password';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    if (!rateLimit('pass:' + session.tgId, 5, 300)) return NextResponse.json({ error: 'rate' }, { status: 429 });
    const body = await req.json();
    const current = String(body.current || '');
    const next = String(body.next || '');
    const user = await getUser(session.tgId);
    if (!user?.secretHash) return NextResponse.json({ error: 'no_user' }, { status: 404 });
    const ok = await verifyPassword(current, user.secretHash);
    if (!ok) return NextResponse.json({ error: 'bad_current', message: 'Неверный текущий пароль' }, { status: 401 });
    const check = isPasswordAllowed(next);
    if (!check.ok) return NextResponse.json({ error: 'weak', message: check.error }, { status: 400 });
    user.secretHash = await hashPassword(next);
    await saveUser(user);
    await addLog({ actor: session.tgId, action: 'password_change', meta: {} });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
}
