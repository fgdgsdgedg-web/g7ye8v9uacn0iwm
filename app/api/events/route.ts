import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

export const runtime = 'nodejs';

export async function GET() {
  const raw = await redis('hgetall', 'events');
  const list: any[] = [];
  if (raw && typeof raw === 'object') {
    for (const v of Object.values(raw)) {
      try { list.push(typeof v === 'string' ? JSON.parse(v) : v); } catch {}
    }
  }
  return NextResponse.json({ events: list.filter(e => e.enabled) });
}
