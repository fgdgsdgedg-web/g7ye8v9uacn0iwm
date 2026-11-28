import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { getUser, saveUser, addLog } from '@/lib/store';
import { createAdminSession, adminTgId } from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const password = String(body.password || '').trim();
    if (password.length < 4) {
      return NextResponse.json({ error: 'too_short' }, { status: 400 });
    }
    const user = await getUser(session.tgId);
    if (!user) return NextResponse.json({ error: 'no_user' }, { status: 404 });
    (user as any).secretHash = Buffer.from(password).toString('base64');
    (user as any).needsPassword = false;
    await saveUser(user);
    if (session.tgId === adminTgId()) {
      await createAdminSession(session.tgId);
    }
    await addLog({ actor: session.tgId, action: 'password_set', meta: {} });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
}
