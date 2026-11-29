import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listTickets, getTicket, saveTicket, deleteTicket, getSettings, addLog } from '@/lib/store';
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
    const tk = await getTicket(id);
    if (!tk) return NextResponse.json({ error: 'nf' }, { status: 404 });

    const sett = await getSettings();
    const supportName = sett.supportNick || 'Support';

    if (body.action === 'close') {
      tk.status = 'closed';
      tk.updatedAt = Date.now();
      await saveTicket(tk);
      await sendTelegram(tk.tgId, `Тикет «${tk.subject}» закрыт.`);
      return NextResponse.json({ ok: true, ticket: tk });
    }
    if (body.action === 'open') {
      tk.status = 'open';
      tk.updatedAt = Date.now();
      await saveTicket(tk);
      return NextResponse.json({ ok: true, ticket: tk });
    }
    if (body.action === 'pause') {
      tk.status = 'paused';
      tk.updatedAt = Date.now();
      await saveTicket(tk);
      return NextResponse.json({ ok: true, ticket: tk });
    }
    if (body.action === 'delete') {
      await deleteTicket(id);
      await addLog({ actor: 'owner', action: 'ticket_delete', meta: { id } });
      return NextResponse.json({ ok: true });
    }

    const text = String(body.reply || body.text || '').trim().slice(0, 2000);
    if (!text) return NextResponse.json({ error: 'empty' }, { status: 400 });
    tk.messages = tk.messages || [];
    tk.messages.push({ from: 'support', text, at: Date.now(), name: supportName });
    tk.updatedAt = Date.now();
    if (tk.status === 'closed') tk.status = 'open';
    await saveTicket(tk);
    await sendTelegram(tk.tgId, `${supportName}:\n${text}`);
    await addLog({ actor: 'owner', action: 'ticket_reply', meta: { id } });
    return NextResponse.json({ ok: true, ticket: tk });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
