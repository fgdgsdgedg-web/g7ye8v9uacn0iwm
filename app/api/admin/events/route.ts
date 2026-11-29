import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { redis } from '@/lib/redis';
import { generateId } from '@/lib/utils';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    const raw = await redis('hgetall', 'events');
    const list: any[] = [];
    if (raw && typeof raw === 'object') {
      for (const v of Object.values(raw)) {
        try { list.push(typeof v === 'string' ? JSON.parse(v) : v); } catch {}
      }
    }
    return NextResponse.json({ events: list });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const id = body.id || generateId('ev');
    const ev = {
      id,
      title: String(body.title || '').slice(0, 100),
      description: String(body.description || '').slice(0, 500),
      enabled: body.enabled !== false,
      startsAt: Number(body.startsAt) || Date.now(),
      endsAt: Number(body.endsAt) || Date.now() + 86400000 * 7
    };
    await redis('hset', 'events', id, JSON.stringify(ev));
    return NextResponse.json({ ok: true, event: ev });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
