import { NextResponse } from 'next/server';
import { getSession, isAdmin } from '@/lib/auth';
import { getUser } from '@/lib/store';

export const runtime = 'nodejs';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ auth: false }, { status: 401 });
  const user = await getUser(session.tgId);
  if (!user) return NextResponse.json({ auth: false }, { status: 401 });
  if (user.banned) {
    return NextResponse.json({
      auth: true,
      banned: true,
      banReason: user.banReason || 'Заблокирован'
    });
  }
  return NextResponse.json({
    auth: true,
    banned: false,
    tgId: user.tgId,
    nick: user.nick,
    balance: user.balance,
    deposit: user.deposit,
    isAdmin: await isAdmin(),
    role: user.role || null
  });
}
