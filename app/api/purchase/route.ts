import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { getUser, saveUser, getProduct, recordPurchase, addLog } from '@/lib/store';
import { sendTelegram } from '@/lib/telegram';
import { rateLimit } from '@/lib/ratelimit';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    if (!rateLimit('buy:' + session.tgId, 15, 60_000)) {
      return NextResponse.json({ error: 'rate', message: 'Помедленнее' }, { status: 429 });
    }

    const body = await req.json();
    const productId = String(body.productId || '');
    if (!productId) return NextResponse.json({ error: 'no_product' }, { status: 400 });

    const user = await getUser(session.tgId);
    if (!user) return NextResponse.json({ error: 'no_user' }, { status: 404 });
    if (user.banned) {
      return NextResponse.json({ error: 'banned', message: user.banReason || 'Бан' }, { status: 403 });
    }

    const product = await getProduct(productId);
    if (!product || !product.enabled) {
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    }
    if ((product as any).stockStatus === 'out') {
      return NextResponse.json({ error: 'out_of_stock', message: 'Нет в наличии' }, { status: 400 });
    }

    const price = Number(product.price) || 0;
    if (price > 0 && user.balance < price) {
      return NextResponse.json({
        error: 'insufficient',
        message: 'Недостаточно средств на балансе. Напиши @NightWave_Coder для пополнения.'
      }, { status: 402 });
    }

    if (price > 0) {
      user.balance = +(user.balance - price).toFixed(2);
      await saveUser(user);
    }

    const order = await recordPurchase(session.tgId, productId, price);

    // notify seller / custom notify target (no IP)
    const notifyTo = String((product as any).notifyTgId || (product as any).sellerTgId || '').replace(/\D/g, '');
    if (notifyTo) {
      await sendTelegram(
        notifyTo,
        '🛒 <b>Покупка товара</b>\n\n' +
          'Товар: <b>' + product.title + '</b>\n' +
          'Покупатель: ' + (user.nick || session.nick) + ' (id …' + session.tgId.slice(-4) + ')\n' +
          'Сумма: ' + (price <= 0 ? 'бесплатно' : '$' + price) + '\n' +
          'Время: ' + new Date().toLocaleString('ru-RU')
      );
    }

    // buyer gets instruction
    await sendTelegram(
      session.tgId,
      '✅ <b>Покупка успешна</b>\n\n' +
        product.title + '\n\n' +
        (product.instruction || 'Спасибо за покупку!')
    );

    await addLog({
      actor: session.tgId,
      action: 'purchase',
      meta: { productId, price, orderId: order.id }
    });

    return NextResponse.json({
      ok: true,
      balance: user.balance,
      instruction: product.instruction || '',
      orderId: order.id
    });
  } catch {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
}
