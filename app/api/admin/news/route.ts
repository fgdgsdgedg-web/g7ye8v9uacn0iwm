import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { redis } from '@/lib/redis';
import { generateId } from '@/lib/utils';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    const raw = await redis('hgetall', 'news');
    const list: any[] = [];
    if (raw && typeof raw === 'object') {
      for (const v of Object.values(raw)) {
        try { list.push(typeof v === 'string' ? JSON.parse(v) : v); } catch {}
      }
    }
    return NextResponse.json({ news: list.sort((a, b) => (b.at || 0) - (a.at || 0)) });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const id = body.id || generateId('news');
    const n = {
      id,
      title: String(body.title || '').slice(0, 120),
      text: String(body.text || '').slice(0, 2000),
      at: Date.now()
    };
    await redis('hset', 'news', id, JSON.stringify(n));
    return NextResponse.json({ ok: true, news: n });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const id = new URL(req.url).searchParams.get('id');
    if (id) await redis('hdel', 'news', id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
