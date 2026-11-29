import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { redis } from '@/lib/redis';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const s = await requireUser();
    const id = new URL(req.url).searchParams.get('id');
    if (!id) return NextResponse.json({ messages: [] });
    const raw = await redis('hget', 'tickets', id);
    const t = raw ? (typeof raw === 'string' ? JSON.parse(raw) : raw) : null;
    if (!t || t.tgId !== s.tgId) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    return NextResponse.json({ messages: t.messages || [] });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
