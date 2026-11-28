import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { getUser, getProduct, updateBalance, recordPurchase } from '@/lib/store';
import { sendTelegram } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const productId = String(body.productId || '');
    if (!productId) return NextResponse.json({ error: 'productId' }, { status: 400 });

    const user = await getUser(session.tgId);
    if (!user) return NextResponse.json({ error: 'no_user' }, { status: 404 });
    if (user.banned) return NextResponse.json({ error: 'banned' }, { status: 403 });

    const product = await getProduct(productId);
    if (!product || !product.enabled) {
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    }

    const price = product.price;
    if (price > 0 && user.balance < price) {
      return NextResponse.json({ error: 'insufficient' }, { status: 400 });
    }

    if (price > 0) {
      await updateBalance(session.tgId, -price, session.tgId);
    }
    await recordPurchase(session.tgId, productId, price);

    await sendTelegram(
      session.tgId,
      `✅ <b>Покупка</b>\n\nТовар: <b>${product.title}</b>\nЦена: ${price <= 0 ? 'бесплатно' : '$' + price}\n\n${(product.instruction || 'Спасибо!').slice(0, 500)}`
    );

    return NextResponse.json({
      ok: true,
      instruction: product.instruction || 'Спасибо за покупку!'
    });
  } catch {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
}
