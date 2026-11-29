import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { getSettings } from '@/lib/store';
import { redis } from '@/lib/redis';

export const runtime = 'nodejs';

function normalizeChatId(input: string): string {
  const s = String(input || '').trim();
  if (!s) return '';
  // invite link t.me/+xxx — can't check directly, skip
  if (/t\.me\/\+/.test(s)) return '';
  // full URL → username
  const m = s.match(/(?:https?:\/\/)?(?:t\.me|telegram\.me)\/([a-zA-Z0-9_]+)/i);
  if (m) return '@' + m[1];
  if (s.startsWith('@') || s.startsWith('-')) return s;
  if (/^[a-zA-Z0-9_]+$/.test(s)) return '@' + s;
  return s;
}

async function isMember(botToken: string, chatId: string, userId: string): Promise<boolean> {
  try {
    const id = normalizeChatId(chatId);
    if (!id) return true; // skip invalid
    const r = await fetch(
      `https://api.telegram.org/bot${botToken}/getChatMember?chat_id=${encodeURIComponent(id)}&user_id=${userId}`
    );
    const j = await r.json();
    if (!j.ok) {
      // bot not admin or channel not found — don't block user
      console.log('subcheck fail', id, j.description);
      return true;
    }
    const status = j.result?.status;
    return ['creator', 'administrator', 'member', 'restricted'].includes(status);
  } catch {
    return true;
  }
}

export async function GET() {
  try {
    const session = await requireUser();
    const adminId = String(process.env.TELEGRAM_ADMIN_ID || '');
    if (adminId && session.tgId === adminId) {
      return NextResponse.json({ subscribed: true, missing: [], channels: [] });
    }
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

    await redis('set', 'subcheck_' + session.tgId, missing.length === 0 ? '1' : '0', 'EX', '120');

    return NextResponse.json({
      subscribed: missing.length === 0,
      missing,
      channels
    });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
