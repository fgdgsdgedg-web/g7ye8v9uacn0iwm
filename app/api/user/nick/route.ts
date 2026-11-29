import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { getUser, saveUser, addLog, isNickTaken } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const nick = String(body.nick || '').trim().slice(0, 24);
    if (!nick || nick.length < 2) {
      return NextResponse.json({ error: 'too_short', message: 'Слишком короткий ник' }, { status: 400 });
    }
    if (await isNickTaken(nick, session.tgId)) {
      return NextResponse.json({ error: 'taken', message: 'Ник уже занят' }, { status: 409 });
    }
    const user = await getUser(session.tgId);
    if (!user) return NextResponse.json({ error: 'no_user' }, { status: 404 });
    const u = user as any; if (!u.nickHistory) u.nickHistory = []; u.nickHistory.push({ from: user.nick, at: Date.now() }); user.nick = nick;
    await saveUser(user);
    await addLog({ actor: session.tgId, action: 'nick_change', meta: { nick } });
    return NextResponse.json({ ok: true, nick });
  } catch {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
}
