import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { redis } from '@/lib/redis';
import { addLog, getLogs } from '@/lib/store';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    const logs = await getLogs(300);
    const security = logs.filter(l =>
      ['devtools_suspect', 'devtools_hotkey', 'admin_login_attempt', 'honeypot', 'fraud_flag', 'rate_limit'].includes(l.action) ||
      String(l.action || '').includes('devtools') ||
      String(l.action || '').includes('fraud')
    );
    return NextResponse.json({ logs: security, all: logs.slice(0, 100) });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function DELETE() {
  try {
    await requireAdmin();
    await redis('del', 'logs');
    await addLog({ actor: 'owner', action: 'logs_cleared', meta: {} });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
