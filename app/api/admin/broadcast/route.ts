import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listUsers, addLog } from '@/lib/store';
import { sendTelegram } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const text = String(body.text || '').trim().slice(0, 3500);
    const to = String(body.to || 'all'); // all or tgId
    if (!text) return NextResponse.json({ error: 'empty' }, { status: 400 });

    let sent = 0;
    if (to === 'all') {
      const users = await listUsers();
      for (const u of users) {
        if (u.banned) continue;
        const r = await sendTelegram(u.tgId, '📢 <b>Сообщение от администрации</b>\n\n' + text);
        if (r) sent++;
      }
    } else {
      const tgId = to.replace(/\D/g, '');
      await sendTelegram(tgId, '📢 <b>Сообщение от администрации</b>\n\n' + text);
      sent = 1;
    }

    await addLog({ actor: 'owner', action: 'broadcast', meta: { to, sent } });
    return NextResponse.json({ ok: true, sent });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
