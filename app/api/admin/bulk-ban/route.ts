import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listUsers, saveUser, addLog, getSettings } from '@/lib/store';
import { sendTelegram } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const key = String(body.digitalKey || '').trim();
    const reason = String(body.reason || 'Массовый бан').slice(0, 300);
    if (!key) return NextResponse.json({ error: 'key' }, { status: 400 });

    const users = await listUsers();
    const matched = users.filter(
      u => u.digitalKey === key || (u.device as any)?.digitalKey === key
    );
    const s = await getSettings();
    const tpl = s.messages?.ban || '<b>Бан</b>\n{reason}';

    for (const u of matched) {
      u.banned = true;
      u.banReason = reason;
      await saveUser(u);
      await sendTelegram(u.tgId, tpl.replace('{reason}', reason));
    }
    await addLog({ actor: 'owner', action: 'bulk_ban', meta: { key, count: matched.length } });
    return NextResponse.json({ ok: true, banned: matched.length, ids: matched.map(u => u.tgId) });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
