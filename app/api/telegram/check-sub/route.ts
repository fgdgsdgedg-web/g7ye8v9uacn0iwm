import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { getSettings } from '@/lib/store';
import { redis } from '@/lib/redis';

export const runtime = 'nodejs';

async function isMember(botToken: string, chatId: string, userId: string): Promise<boolean> {
  try {
    const r = await fetch(
      `https://api.telegram.org/bot${botToken}/getChatMember?chat_id=${encodeURIComponent(chatId)}&user_id=${userId}`
    );
    const j = await r.json();
    if (!j.ok) return false;
    const status = j.result?.status;
    return ['creator', 'administrator', 'member', 'restricted'].includes(status);
  } catch {
    return false;
  }
}

export async function GET() {
  try {
    const session = await requireUser();
    const sett = (await getSettings()) as any;
    const channels: string[] = Array.isArray(sett.requiredChannels) ? sett.requiredChannels : [];
    if (channels.length === 0) {
      return NextResponse.json({ subscribed: true, missing: [] });
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN || '';
    if (!botToken) {
      return NextResponse.json({ subscribed: true, missing: [], note: 'no bot token' });
    }

    const missing: string[] = [];
    for (const ch of channels) {
      const ok = await isMember(botToken, ch, session.tgId);
      if (!ok) missing.push(ch);
    }

    // cache result briefly
    await redis('set', 'subcheck_' + session.tgId, missing.length === 0 ? '1' : '0', 'EX', '300');

    return NextResponse.json({
      subscribed: missing.length === 0,
      missing,
      channels
    });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
