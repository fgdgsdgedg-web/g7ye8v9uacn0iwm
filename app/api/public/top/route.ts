import { NextResponse } from 'next/server';
import { listUsers, getSettings } from '@/lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const users = await listUsers();
  const sett = await getSettings();
  const ranked = [...users]
    .filter(u => !u.banned && !u.hideFromTop)
    .sort((a, b) => (b.deposit || 0) - (a.deposit || 0) || (b.balance || 0) - (a.balance || 0))
    .slice(0, 50)
    .map((u, i) => ({
      rank: i + 1,
      nick: u.nick,
      avatar: u.avatar || u.avatarUrl || null,
      balance: Math.round((u.balance || 0) / 10) * 10,
      deposit: Math.round((u.deposit || 0) / 10) * 10,
      role: u.role || null,
      tgHalf: u.tgId ? u.tgId.slice(0, 3) + '•••' + u.tgId.slice(-2) : null
    }));
  return NextResponse.json({
    users: ranked,
    top: sett.top || { showAvatars: true, starFirst: true, liveMs: 8000 }
  });
}
