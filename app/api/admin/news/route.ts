import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { redis } from '@/lib/redis';
import { generateId } from '@/lib/utils';

export const runtime = 'nodejs';

async function listNews(): Promise<any[]> {
  const raw = await redis('get', 'news');
  if (!raw) return [];
  try {
    return typeof raw === 'object' && Array.isArray(raw) ? raw : JSON.parse(String(raw));
  } catch {
    return [];
  }
}

async function saveNews(list: any[]) {
  await redis('set', 'news', JSON.stringify(list));
}

export async function GET() {
  try {
    await requireAdmin();
    const list = await listNews();
    return NextResponse.json({ news: list.sort((a, b) => (b.at || 0) - (a.at || 0)) });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const list = await listNews();
    if (body.id) {
      const idx = list.findIndex(n => n.id === body.id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], title: body.title || list[idx].title, text: body.text || list[idx].text };
      }
    } else {
      list.unshift({
        id: generateId('news'),
        title: String(body.title || '').slice(0, 120),
        text: String(body.text || '').slice(0, 2000),
        at: Date.now()
      });
    }
    await saveNews(list);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const id = new URL(req.url).searchParams.get('id');
    if (id) {
      const list = await listNews();
      await saveNews(list.filter(n => n.id !== id));
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
