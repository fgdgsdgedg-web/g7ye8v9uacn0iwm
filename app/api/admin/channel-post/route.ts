import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getSettings, addLog } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const text = String(body.text || '').slice(0, 4000);
    if (!text.trim()) return NextResponse.json({ error: 'empty' }, { status: 400 });

    const sett = (await getSettings()) as any;
    const chatId = sett.statsChatId || sett.channelId;
    if (!chatId) {
      return NextResponse.json({ error: 'no_chat', message: 'Укажи statsChatId в настройках' }, { status: 400 });
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN || '';
    const r = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      })
    });
    const j = await r.json();
    if (!j.ok) {
      return NextResponse.json({ error: 'tg', message: j.description || 'TG error' }, { status: 502 });
    }

    await addLog({ actor: 'owner', action: 'channel_post', meta: { chatId, len: text.length } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
