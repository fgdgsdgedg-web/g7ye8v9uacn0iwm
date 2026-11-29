import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getUser, saveUser, addLog, getSettings } from '@/lib/store';
import { redis } from '@/lib/redis';
import { sendTelegram, adminTgId } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const tgId = String(body.tgId || '').replace(/\D/g, '');
    const reason = String(body.reason || 'Нарушение правил').slice(0, 300);
    const banned = body.banned !== false;
    const digitalKey = String(body.digitalKey || '');

    if (!tgId) return NextResponse.json({ error: 'bad' }, { status: 400 });

    const adminId = String(adminTgId() || process.env.TELEGRAM_ADMIN_ID || '');
    if (banned && adminId && tgId === adminId) {
      return NextResponse.json(
        { error: 'self', message: 'Нельзя забанить владельца (себя)' },
        { status: 400 }
      );
    }

    const user = await getUser(tgId);
    if (!user) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    // force unban if somehow owner was banned
    if (adminId && tgId === adminId) {
      user.banned = false;
      user.banReason = undefined;
      await saveUser(user);
      await redis('srem', 'banned_tg', tgId);
      if (user.digitalKey) await redis('srem', 'banned_keys', user.digitalKey);
      return NextResponse.json({ ok: true, banned: false, message: 'Владелец всегда разбанен' });
    }

    user.banned = banned;
    user.banReason = banned ? reason : undefined;
    await saveUser(user);

    if (banned) {
      await redis('sadd', 'banned_tg', tgId);
      if (digitalKey) await redis('sadd', 'banned_keys', digitalKey);
      if (user.digitalKey) await redis('sadd', 'banned_keys', user.digitalKey);
      const s = await getSettings();
      const tpl = s.messages?.ban || '{reason}';
      await sendTelegram(tgId, tpl.replace('{reason}', reason));
    } else {
      await redis('srem', 'banned_tg', tgId);
      if (user.digitalKey) await redis('srem', 'banned_keys', user.digitalKey);
      const s2 = await getSettings();
      await sendTelegram(tgId, s2.messages?.unban || 'Блокировка снята.');
    }

    await addLog({
      actor: 'owner',
      action: banned ? 'ban' : 'unban',
      meta: { tgId, reason }
    });

    return NextResponse.json({ ok: true, banned });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
