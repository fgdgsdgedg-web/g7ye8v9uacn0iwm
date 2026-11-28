import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { getProduct, getUser, addLog } from '@/lib/store';
import { sendTelegram, adminTgId } from '@/lib/telegram';
import { rateLimit } from '@/lib/ratelimit';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    if (!rateLimit('contact:' + session.tgId, 5, 300000)) {
      return NextResponse.json({ error: 'rate', message: 'Подожди' }, { status: 429 });
    }
    const body = await req.json();
    const productId = String(body.productId || '');
    const p = await getProduct(productId);
    if (!p) return NextResponse.json({ error: 'nf' }, { status: 404 });
    const buyer = await getUser(session.tgId);
    const text =
      '📩 <b>Связь по товару</b>\n\n' +
      'Товар: <b>' + p.title + '</b> (#' + p.id + ')\n' +
      'Цена: $' + p.price + '\n' +
      'От: ' + (buyer?.nick || session.nick) + ' · <code>' + session.tgId + '</code>\n' +
      'Хочет обсудить / скидку.';
    const target = p.notifyTgId || adminTgId();
    if (target) await sendTelegram(target, text);
    await addLog({ actor: session.tgId, action: 'contact_seller', meta: { productId, to: target } });
    return NextResponse.json({ ok: true, message: 'Сообщение отправлено. Ожидайте ответа в Telegram.' });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
