import { NextRequest, NextResponse } from 'next/server';
import { getLoginChallenge, getUser, saveUser, addLog, hasRedis } from '@/lib/store';
import type { User } from '@/lib/store';
import { createSession, createAdminSession, adminTgId } from '@/lib/auth';
import { redis } from '@/lib/redis';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  if (!hasRedis()) {
    return NextResponse.json({ error: 'no_redis', message: 'Upstash Redis не настроен' }, { status: 503 });
  }

  const tgId = String(req.nextUrl.searchParams.get('tgId') || '').replace(/\D/g, '');
  if (!tgId) return NextResponse.json({ error: 'invalid' }, { status: 400 });

  const approved = await redis('get', `login_ok:${tgId}`);
  if (approved === '1' || approved === 'reg') {
    await redis('del', `login_ok:${tgId}`);

    const existing = await getUser(tgId);
    const isNew = !existing || Boolean((existing as { needsPassword?: boolean }).needsPassword);

    let user: User;
    if (existing) {
      user = { ...existing, lastSeen: Date.now() };
    } else {
      user = {
        tgId,
        nick: 'user_' + tgId.slice(-4),
        balance: 0,
        deposit: 0,
        createdAt: Date.now(),
        lastSeen: Date.now()
      };
    }

    if (isNew) {
      (user as User & { needsPassword?: boolean }).needsPassword = true;
    }

    await saveUser(user);

    await createSession({
      tgId: user.tgId,
      nick: user.nick,
      avatar: user.avatar,
      role: user.role ? JSON.stringify(user.role) : undefined
    });

    if (isNew || (user as User & { needsPassword?: boolean }).needsPassword) {
      return NextResponse.json({
        ok: true,
        needsPassword: true,
        isNew: true,
        isAdmin: tgId === adminTgId()
      });
    }

    if (tgId === adminTgId()) {
      await createAdminSession(tgId);
      await addLog({ actor: 'owner', action: 'admin_login', meta: { tgId } });
    } else {
      await addLog({ actor: tgId, action: 'user_login', meta: { tgId } });
    }

    return NextResponse.json({ ok: true, needsPassword: false, isAdmin: tgId === adminTgId() });
  }

  const challenge = await getLoginChallenge(tgId);
  if (challenge) {
    return NextResponse.json({ pending: true });
  }

  return NextResponse.json({ error: 'expired' });
}
