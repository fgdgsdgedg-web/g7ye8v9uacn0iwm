import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { rateLimit } from '@/lib/ratelimit';
import { getUser, saveUser } from '@/lib/store';
import { generateTotpSecret, verifyTotp } from '@/lib/totp';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const s = await requireUser();
    if (!rateLimit('2fa:' + s.tgId, 5, 60)) return NextResponse.json({ error: 'rate' }, { status: 429 });
    const user = await getUser(s.tgId);
    if (!user) return NextResponse.json({ error: 'nf' }, { status: 404 });
    const body = await req.json().catch(() => ({}));
    if (body.code && user.totpSecret) {
      const ok = verifyTotp(user.totpSecret, body.code);
      if (ok) {
        (user as any).totpEnabled = true;
        await saveUser(user);
        return NextResponse.json({ ok: true, enabled: true });
      }
      return NextResponse.json({ error: 'bad_code' }, { status: 400 });
    }
    const secret = generateTotpSecret();
    (user as any).totpSecret = secret;
    await saveUser(user);
    return NextResponse.json({ ok: true, secret });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
