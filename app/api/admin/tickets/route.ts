import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listTickets, getTicket, saveTicket, deleteTicket, getSettings, addLog, saveSettings } from '@/lib/store';
import { sendTelegram } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ tickets: await listTickets() });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const id = String(body.id || '');
    const t = id ? await getTicket(id) : null;
    if (!t) return NextResponse.json({ error: 'nf' }, { status: 404 });

    if (body.status) t.status = body.status;
    if (body.reply) {
      const sett = await getSettings();
      t.messages.push({
        from: 'support',
        text: String(body.reply).slice(0, 2000),
        at: Date.now(),
        name: sett.supportNick || 'Support'
      });
      t.updatedAt = Date.now();
      await sendTelegram(t.tgId, '💬 <b>Ответ поддержки</b>\n\n' + String(body.reply).slice(0, 500));
    }
    if (body.supportNick != null) {
      const s = await getSettings();
      s.supportNick = String(body.supportNick).slice(0, 32);
      await saveSettings(s);
    }
    await saveTicket(t);
    await addLog({ actor: 'owner', action: 'ticket_update', meta: { id: t.id } });
    return NextResponse.json({ ok: true, ticket: t });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id' }, { status: 400 });
    await deleteTicket(id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
