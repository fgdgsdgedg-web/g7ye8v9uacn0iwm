import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { redis } from '@/lib/redis';
import { generateId } from '@/lib/utils';
import { addLog, getSettings } from '@/lib/store';
import { sendTelegram } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    const raw = await redis('hgetall', 'auctions');
    const list: any[] = [];
    if (raw && typeof raw === 'object') {
      for (const v of Object.values(raw)) {
        try { list.push(typeof v === 'string' ? JSON.parse(v) : v); } catch {}
      }
    }
    return NextResponse.json({ auctions: list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)) });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const id = body.id || generateId('auc');
    const auc = {
      id,
      title: String(body.title || '').slice(0, 120),
      description: String(body.description || '').slice(0, 2000),
      startPrice: Number(body.startPrice) || 0,
      currentBid: Number(body.startPrice) || 0,
      images: Array.isArray(body.images) ? body.images.slice(0, 8) : [],
      endsAt: Number(body.endsAt) || Date.now() + 86400000,
      enabled: body.enabled !== false,
      createdAt: Date.now()
    };
    await redis('hset', 'auctions', id, JSON.stringify(auc));
    try {
      const { sendTelegram, getSettings } = await import('@/lib/telegram');
      const s = await (await import('@/lib/store')).getSettings();
      const chat = s.statsChatId;
      if (chat) {
        await sendTelegram(chat, `Аукцион: ${auc.title}\nСтарт: $${auc.startPrice}\nhttps://furry-market.new.tg/auctions`);
      }
    } catch {}
    await addLog({ actor: 'owner', action: 'auction_save', meta: { id, title: auc.title } });
    return NextResponse.json({ ok: true, auction: auc });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const id = new URL(req.url).searchParams.get('id');
    if (id) await redis('hdel', 'auctions', id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
