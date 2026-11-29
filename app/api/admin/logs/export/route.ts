import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getLogs } from '@/lib/store';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    const logs = await getLogs(1000);
    const csv = ['at,actor,action,meta'];
    for (const l of logs) {
      csv.push([
        new Date(l.at).toISOString(),
        l.actor,
        l.action,
        JSON.stringify(l.meta || {}).replace(/"/g, '""')
      ].map(x => `"${x}"`).join(','));
    }
    return new NextResponse(csv.join('\n'), {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="logs.csv"'
      }
    });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
