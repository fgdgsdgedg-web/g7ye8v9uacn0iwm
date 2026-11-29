import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { getUser } from '@/lib/store';
import { redis } from '@/lib/redis';

export const runtime = 'nodejs';

const ACHIEVEMENTS = [
  { id: 'first_buy', label: 'Первая покупка', check: (u: any) => (u.purchaseCount || 0) >= 1 },
  { id: 'ten_buys', label: '10 покупок', check: (u: any) => (u.purchaseCount || 0) >= 10 },
  { id: 'ref5', label: '5 рефералов', check: (u: any) => (u.refCount || 0) >= 5 },
  { id: 'streak7', label: 'Стрик 7 дней', check: (u: any) => (u.streak || 0) >= 7 },
  { id: 'big_spender', label: 'Потратил $100+', check: (u: any) => (u.totalSpent || 0) >= 100 }
];

export async function GET() {
  try {
    const s = await requireUser();
    const user = await getUser(s.tgId);
    if (!user) return NextResponse.json({ achievements: [] });
    const list = ACHIEVEMENTS.map(a => ({
      id: a.id,
      label: a.label,
      unlocked: a.check(user)
    }));
    return NextResponse.json({ achievements: list });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
