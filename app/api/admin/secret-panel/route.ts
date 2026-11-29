import { NextResponse } from 'next/server';
import { addLog } from '@/lib/store';

export const runtime = 'nodejs';

export async function GET() {
  await addLog({ actor: 'unknown', action: 'honeypot', meta: { path: '/api/admin/secret-panel' } });
  return NextResponse.json({ error: 'not found' }, { status: 404 });
}

export async function POST() {
  await addLog({ actor: 'unknown', action: 'honeypot', meta: { path: '/api/admin/secret-panel' } });
  return NextResponse.json({ error: 'not found' }, { status: 404 });
}
