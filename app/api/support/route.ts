import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { getUser, listTickets, getTicket, saveTicket, addLog } from '@/lib/store';
import { generateId } from '@/lib/utils';
import { sendTelegram, adminTgId } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const session = await requireUser();
    const all = await listTickets();
    const mine = all.filter(t => t.tgId === session.tgId);
    return NextResponse.json({ tickets: mine });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const user = await getUser(session.tgId);
    if (!user) return NextResponse.json({ error: 'nf' }, { status: 404 });

    // reply to existing ticket
    if (body.ticketId) {
      const tk = await getTicket(String(body.ticketId));
      if (!tk || tk.tgId !== session.tgId) {
        return NextResponse.json({ error: 'nf', message: 'Тикет не найден' }, { status: 404 });
      }
      if (tk.status === 'closed') {
        return NextResponse.json({ error: 'closed', message: 'Тикет закрыт' }, { status: 400 });
      }
      const text = String(body.text || '').trim().slice(0, 2000);
      if (!text) return NextResponse.json({ error: 'empty' }, { status: 400 });
      tk.messages = tk.messages || [];
      tk.messages.push({ from: 'user', text, at: Date.now(), name: user.nick });
      tk.updatedAt = Date.now();
      if (tk.status === 'paused') tk.status = 'open';
      await saveTicket(tk);
      await addLog({ actor: session.tgId, action: 'ticket_reply', meta: { id: tk.id } });
      const admin = adminTgId();
      if (admin) await sendTelegram(admin, `Тикет ${tk.id}\n${user.nick}: ${text.slice(0, 200)}`);
      return NextResponse.json({ ok: true, ticket: tk });
    }

    // new ticket
    const subject = String(body.subject || 'Обращение').slice(0, 120);
    const text = String(body.text || '').trim().slice(0, 2000);
    if (!text) return NextResponse.json({ error: 'empty' }, { status: 400 });

    const tk = {
      id: generateId('tk'),
      tgId: session.tgId,
      nick: user.nick,
      status: 'open' as const,
      subject,
      messages: [{ from: 'user' as const, text, at: Date.now(), name: user.nick }],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    await saveTicket(tk);
    await addLog({ actor: session.tgId, action: 'ticket_create', meta: { id: tk.id } });
    const admin = adminTgId();
    if (admin) await sendTelegram(admin, `Новый тикет ${tk.id}\n${user.nick}: ${subject}`);
    return NextResponse.json({ ok: true, ticket: tk });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
