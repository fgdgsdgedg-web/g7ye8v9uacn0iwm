import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { redis } from '@/lib/redis';

export const runtime = 'nodejs';

export async function GET() {
  const raw = await redis('hgetall', 'sounds');
  return NextResponse.json({ sounds: raw || {} });
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const { name, url } = await req.json();
    if (name && url) await redis('hset', 'sounds', name, url);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
