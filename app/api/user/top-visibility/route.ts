import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { rateLimit } from '@/lib/ratelimit';
import { getUser, saveUser, addLog } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const user = await getUser(session.tgId);
    if (!user) return NextResponse.json({ error: 'nf' }, { status: 404 });
    user.hideFromTop = !!body.hide;
    await saveUser(user);
    await addLog({ actor: session.tgId, action: 'top_visibility', meta: { hide: user.hideFromTop } });
    return NextResponse.json({ ok: true, hideFromTop: user.hideFromTop });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
