import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

export const runtime = 'nodejs';

export async function GET() {
  const raw = await redis('hgetall', 'auctions');
  const list: any[] = [];
  if (raw && typeof raw === 'object') {
    for (const v of Object.values(raw)) {
      try {
        const a = typeof v === 'string' ? JSON.parse(v) : v;
        if (a.enabled) list.push(a);
      } catch {}
    }
  }
  return NextResponse.json({ auctions: list.sort((a, b) => (b.endsAt || 0) - (a.endsAt || 0)) });
}
