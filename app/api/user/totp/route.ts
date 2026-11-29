import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { getUser, saveUser, addLog } from '@/lib/store';
import { generateTotpSecret, totpUri, verifyTotp } from '@/lib/totp';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const session = await requireUser();
    const user = await getUser(session.tgId);
    if (!user) return NextResponse.json({ error: 'nf' }, { status: 404 });
    if (user.totpEnabled) return NextResponse.json({ enabled: true });
    if (!user.totpSecret) {
      user.totpSecret = generateTotpSecret();
      await saveUser(user);
    }
    return NextResponse.json({
      enabled: false,
      secret: user.totpSecret,
      uri: totpUri(user.totpSecret, user.nick || user.tgId)
    });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const user = await getUser(session.tgId);
    if (!user?.totpSecret) return NextResponse.json({ error: 'no_secret' }, { status: 400 });
    const action = body.action;
    if (action === 'enable') {
      if (!verifyTotp(user.totpSecret, String(body.code || ''))) {
        return NextResponse.json({ error: 'bad_code', message: 'Неверный код' }, { status: 400 });
      }
      user.totpEnabled = true;
      await saveUser(user);
      await addLog({ actor: session.tgId, action: 'totp_enable', meta: {} });
      return NextResponse.json({ ok: true, enabled: true });
    }
    if (action === 'disable') {
      if (!verifyTotp(user.totpSecret, String(body.code || ''))) {
        return NextResponse.json({ error: 'bad_code' }, { status: 400 });
      }
      user.totpEnabled = false;
      user.totpSecret = undefined;
      await saveUser(user);
      await addLog({ actor: session.tgId, action: 'totp_disable', meta: {} });
      return NextResponse.json({ ok: true, enabled: false });
    }
    return NextResponse.json({ error: 'bad_action' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
