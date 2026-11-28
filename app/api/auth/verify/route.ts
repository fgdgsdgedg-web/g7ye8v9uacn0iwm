import { NextRequest, NextResponse } from 'next/server';
import { getLoginChallenge, clearLoginChallenge, getUser, saveUser, addLog, hasRedis, getUserByRef } from '@/lib/store';
import { createSession, createAdminSession, adminTgId } from '@/lib/auth';
import { fetchTgProfile } from '@/lib/telegram';
import { isPasswordAllowed, hashPassword, verifyPassword } from '@/lib/password';
import { rateLimit } from '@/lib/ratelimit';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'x';
    if (!rateLimit('auth:verify:' + ip, 20, 60_000)) {
      return NextResponse.json({ error: 'rate', message: 'Слишком много попыток' }, { status: 429 });
    }
    if (!hasRedis()) {
      return NextResponse.json({ error: 'service', message: 'Сервис временно недоступен' }, { status: 503 });
    }

    const body = await req.json();
    const tgId = String(body.tgId || '').replace(/\D/g, '');
    const code = String(body.code || '').trim().replace(/\s/g, '');
    const password = String(body.password || '');
    const mode = body.mode === 'register' ? 'register' : 'login';
    const refCode = String(body.ref || body.refCode || '').trim();

    if (!tgId || !code) {
      return NextResponse.json({ error: 'invalid', message: 'Введи ID и ключ' }, { status: 400 });
    }

    const expected = await getLoginChallenge(tgId);
    const codeNorm = String(code).trim();
    const expNorm = expected == null ? '' : String(expected).trim();
    if (!expNorm || expNorm !== codeNorm) {
      return NextResponse.json({ error: 'bad_code', message: 'Неверный или устаревший ключ' }, { status: 400 });
    }

    let user = await getUser(tgId);
    if (user?.banned) {
      return NextResponse.json({ error: 'banned', message: user.banReason || 'Аккаунт заблокирован' }, { status: 403 });
    }

    if (mode === 'login') {
      if (!user || !user.secretHash) {
        return NextResponse.json({ error: 'not_registered', message: 'Аккаунта нет', redirect: 'register' }, { status: 404 });
      }
      const ok = await verifyPassword(password, user.secretHash);
      if (!ok) {
        return NextResponse.json({ error: 'bad_password', message: 'Неверный пароль' }, { status: 401 });
      }
      user.lastSeen = Date.now();
      await saveUser(user);
    } else {
      const check = isPasswordAllowed(password);
      if (!check.ok) {
        return NextResponse.json({ error: 'weak_password', message: check.error }, { status: 400 });
      }
      const hash = await hashPassword(password);
      if (!user) {
        user = {
          tgId,
          nick: 'user_' + tgId.slice(-4),
          balance: 0,
          deposit: 0,
          createdAt: Date.now(),
          lastSeen: Date.now()
        };
        if (refCode) {
          const referrer = await getUserByRef(refCode);
          if (referrer && referrer.tgId !== tgId) {
            user.referredBy = referrer.tgId;
            referrer.refCount = (referrer.refCount || 0) + 1;
            await saveUser(referrer);
            await addLog({ actor: 'system', action: 'ref_register', meta: { newUser: tgId, by: referrer.tgId, code: refCode } });
          }
        }
      }
      user.secretHash = hash;
      user.needsPassword = false;
      user.lastSeen = Date.now();
      await saveUser(user);
    }

    try {
      const prof = await fetchTgProfile(tgId);
      if (prof.avatar) user!.avatar = prof.avatar;
      if (prof.username && (!user!.nick || user!.nick.startsWith('user_'))) {
        user!.nick = prof.username;
      }
      if (prof.first_name && (!user!.nick || user!.nick.startsWith('user_'))) {
        user!.nick = prof.first_name;
      }
      await saveUser(user!);
    } catch {}

    await clearLoginChallenge(tgId);

    await createSession({
      tgId: user!.tgId,
      nick: user!.nick,
      avatar: user!.avatar,
      role: user!.role ? JSON.stringify(user!.role) : undefined
    });

    if (tgId === adminTgId()) {
      await createAdminSession(tgId);
      await addLog({ actor: 'owner', action: mode === 'register' ? 'admin_register' : 'admin_login', meta: { tgId } });
    } else {
      await addLog({ actor: tgId, action: mode === 'register' ? 'user_register' : 'user_login', meta: { tgId } });
    }

    return NextResponse.json({ ok: true, isAdmin: tgId === adminTgId() });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'server', message: 'Ошибка сервера' }, { status: 500 });
  }
}
