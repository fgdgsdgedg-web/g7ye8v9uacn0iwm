import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listVisitors } from '@/lib/store';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    const visitors = await listVisitors();
    const byCountry: Record<string, number> = {};
    for (const v of visitors) {
      const c = (v as any).country || 'Unknown';
      byCountry[c] = (byCountry[c] || 0) + 1;
    }
    return NextResponse.json({ byCountry, total: visitors.length });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
