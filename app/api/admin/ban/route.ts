import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getUser, saveUser, addLog } from '@/lib/store';
import { redis } from '@/lib/redis';
import { sendTelegram } from '@/lib/telegram';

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

    const user = await getUser(tgId);
    if (!user) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    user.banned = banned;
    user.banReason = banned ? reason : undefined;
    await saveUser(user);

    // persistent ban keys — survive IP/browser change if same digital key or tgId
    if (banned) {
      await redis('sadd', 'banned_tg', tgId);
      if (digitalKey) await redis('sadd', 'banned_keys', digitalKey);
      if (user.digitalKey) await redis('sadd', 'banned_keys', user.digitalKey);
      await sendTelegram(tgId, '⛔ <b>Блокировка</b>\n\n' + reason);
    } else {
      await redis('srem', 'banned_tg', tgId);
      if (user.digitalKey) await redis('srem', 'banned_keys', user.digitalKey);
      await sendTelegram(tgId, '✅ Блокировка снята.');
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
