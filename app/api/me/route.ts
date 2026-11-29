import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getUser, saveUser } from '@/lib/store';
import { redis } from '@/lib/redis';
import { adminTgId } from '@/lib/telegram';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getSession();
  if (!session) const today = new Date().toISOString().slice(0, 10);
  if (user && user.lastSeen) {
    const last = new Date(user.lastSeen).toISOString().slice(0, 10);
    if (last !== today) {
      (user as any).streak = ((user as any).streak || 0) + 1;
      await saveUser(user);
    }
  }
  return NextResponse.json({ user: null, banned: false });

  let user = await getUser(session.tgId);
  const adminId = String(adminTgId() || process.env.TELEGRAM_ADMIN_ID || '');

  // owner never stays banned
  if (user && adminId && user.tgId === adminId) {
    if (user.banned) {
      user.banned = false;
      user.banReason = undefined;
      await saveUser(user);
      await redis('srem', 'banned_tg', user.tgId);
      if (user.digitalKey) await redis('srem', 'banned_keys', user.digitalKey);
    }
  }

  // also check redis ban sets (hardware / key)
  let keyBanned = false;
  if (user?.digitalKey) {
    const m = await redis('sismember', 'banned_keys', user.digitalKey);
    keyBanned = m === 1 || m === true || String(m) === '1';
  }
  const tgBanned = await redis('sismember', 'banned_tg', session.tgId);
  const setBanned = tgBanned === 1 || tgBanned === true || String(tgBanned) === '1';

  if (user && (user.banned || keyBanned || setBanned) && !(adminId && user.tgId === adminId)) {
    if (!user.banned) {
      user.banned = true;
      user.banReason = user.banReason || 'Бан (ключ/устройство)';
      await saveUser(user);
    }
    const today = new Date().toISOString().slice(0, 10);
  if (user && user.lastSeen) {
    const last = new Date(user.lastSeen).toISOString().slice(0, 10);
    if (last !== today) {
      (user as any).streak = ((user as any).streak || 0) + 1;
      await saveUser(user);
    }
  }
  return NextResponse.json({
      banned: true,
      banReason: user.banReason || 'Заблокирован',
      user: {
        tgId: user.tgId,
        nick: user.nick,
        banned: true,
        banReason: user.banReason || 'Заблокирован',
        balance: user.balance,
        deposit: user.deposit
      }
    });
  }

  if (!user) {
    const today = new Date().toISOString().slice(0, 10);
  if (user && user.lastSeen) {
    const last = new Date(user.lastSeen).toISOString().slice(0, 10);
    if (last !== today) {
      (user as any).streak = ((user as any).streak || 0) + 1;
      await saveUser(user);
    }
  }
  return NextResponse.json({
      banned: false,
      isAdmin: !!(adminId && session.tgId === adminId),
      user: {
        tgId: session.tgId,
        nick: session.nick,
        avatar: session.avatar,
        balance: 0,
        deposit: 0,
        banned: false
      }
    });
  }

  const today = new Date().toISOString().slice(0, 10);
  if (user && user.lastSeen) {
    const last = new Date(user.lastSeen).toISOString().slice(0, 10);
    if (last !== today) {
      (user as any).streak = ((user as any).streak || 0) + 1;
      await saveUser(user);
    }
  }
  return NextResponse.json({
    banned: false,
    isAdmin: !!(adminId && user.tgId === adminId),
    user: {
      tgId: user.tgId,
      nick: user.nick,
      avatar: user.avatar || user.avatarUrl,
      balance: user.balance,
      deposit: user.deposit,
      role: user.role,
      banned: false,
      banReason: undefined,
      hideFromTop: !!user.hideFromTop,
      refCode: user.refCode,
      refCount: user.refCount,
      refEarned: user.refEarned
    }
  });
}
