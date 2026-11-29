import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listUsers, addLog, getSettings } from '@/lib/store';
import { sendTelegram } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const text = String(body.text || '').trim().slice(0, 3500);
    if (!text) return NextResponse.json({ error: 'empty' }, { status: 400 });

    const sett = await getSettings();
    const tpl = sett.messages?.broadcast || '📢 <b>Сообщение от администрации</b>\n\n{text}';
    const finalText = tpl.replace('{text}', text);

    let targets: string[] = [];
    if (Array.isArray(body.ids) && body.ids.length) {
      targets = body.ids.map((x: any) => String(x).replace(/\D/g, '')).filter(Boolean);
    } else if (body.to && body.to !== 'all') {
      targets = [String(body.to).replace(/\D/g, '')].filter(Boolean);
    } else {
      const users = await listUsers();
      targets = users.filter(u => !u.banned).map(u => u.tgId);
    }

    let sent = 0;
    for (const tgId of targets) {
      const r = await sendTelegram(tgId, finalText);
      if (r && r.ok !== false) sent++;
    }

    await addLog({ actor: 'owner', action: 'broadcast', meta: { count: targets.length, sent } });
    return NextResponse.json({ ok: true, sent, total: targets.length });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
