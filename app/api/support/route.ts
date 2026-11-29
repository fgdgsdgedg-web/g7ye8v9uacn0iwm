import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { listTickets, saveTicket, getUser, addLog } from '@/lib/store';
import { generateId } from '@/lib/utils';
import { sendTelegram, adminTgId } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const session = await requireUser();
    const all = await listTickets();
    return NextResponse.json({ tickets: all.filter(t => t.tgId === session.tgId) });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const user = await getUser(session.tgId);
    const subject = String(body.subject || 'Обращение').slice(0, 120);
    const text = String(body.text || '').slice(0, 2000);
    if (!text) return NextResponse.json({ error: 'empty' }, { status: 400 });

    const ticket = {
      id: generateId('tk'),
      tgId: session.tgId,
      nick: user?.nick || session.nick,
      status: 'open' as const,
      subject,
      messages: [{ from: 'user' as const, text, at: Date.now(), name: user?.nick }],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    await saveTicket(ticket);
    const admin = adminTgId();
    if (admin) await sendTelegram(admin, '🎫 Тикет от ' + ticket.nick + '\n' + subject + '\n' + text.slice(0, 200));
    await addLog({ actor: session.tgId, action: 'ticket_create', meta: { id: ticket.id } });
    return NextResponse.json({ ok: true, ticket });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
