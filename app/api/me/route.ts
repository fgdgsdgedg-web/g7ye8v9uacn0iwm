import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getUser, saveUser } from '@/lib/store';
import { redis } from '@/lib/redis';
import { adminTgId } from '@/lib/telegram';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ user: null });

  let user = await getUser(session.tgId);
  const adminId = String(adminTgId() || process.env.TELEGRAM_ADMIN_ID || '');

  // owner can never stay banned
  if (user && adminId && user.tgId === adminId && user.banned) {
    user.banned = false;
    user.banReason = undefined;
    await saveUser(user);
    await redis('srem', 'banned_tg', user.tgId);
    if (user.digitalKey) await redis('srem', 'banned_keys', user.digitalKey);
  }

  if (!user) {
    return NextResponse.json({
      user: {
        tgId: session.tgId,
        nick: session.nick,
        avatar: session.avatar,
        balance: 0,
        deposit: 0
      }
    });
  }

  return NextResponse.json({
    user: {
      tgId: user.tgId,
      nick: user.nick,
      avatar: user.avatar || user.avatarUrl,
      balance: user.balance,
      deposit: user.deposit,
      role: user.role,
      banned: !!user.banned,
      banReason: user.banReason,
      hideFromTop: !!user.hideFromTop,
      refCode: user.refCode,
      refCount: user.refCount,
      refEarned: user.refEarned
    }
  });
}
