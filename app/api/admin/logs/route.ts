import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getLogs } from '@/lib/store';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const limit = Math.min(2000, Number(req.nextUrl.searchParams.get('limit') || 500));
    const logs = await getLogs(limit);
    const format = req.nextUrl.searchParams.get('format');
    if (format === 'json') {
      return new NextResponse(JSON.stringify(logs, null, 2), {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': 'attachment; filename="logs.json"'
        }
      });
    }
    const csv = ['at,actor,action,meta']
      .concat(
        logs.map(l =>
          [
            new Date(l.at).toISOString(),
            JSON.stringify(l.actor),
            JSON.stringify(l.action),
            JSON.stringify(l.meta || {})
          ].join(',')
        )
      )
      .join('\n');
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="logs.csv"'
      }
    });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
