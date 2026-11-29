import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listUsers, listVisitors } from '@/lib/store';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    const users = await listUsers();
    const visitors = await listVisitors();
    const byCountry: Record<string, number> = {};

    for (const u of users) {
      const c = (u.device as any)?.country || '??';
      byCountry[c] = (byCountry[c] || 0) + 1;
    }
    for (const v of visitors) {
      const c = v.country || '??';
      byCountry[c] = (byCountry[c] || 0) + 1;
    }

    const countries = Object.entries(byCountry)
      .map(([code, count]) => ({ code, count }))
      .sort((a, b) => b.count - a.count);

    return NextResponse.json({ countries, totalUsers: users.length, totalVisitors: visitors.length });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
