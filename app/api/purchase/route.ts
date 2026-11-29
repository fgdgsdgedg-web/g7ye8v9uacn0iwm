import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import {
  getUser,
  getProduct,
  updateBalance,
  recordPurchase,
  applyPromo,
  addLog,
  getSettings,
  saveUser
} from '@/lib/store';
import { sendTelegram } from '@/lib/telegram';
import { rateLimit } from '@/lib/ratelimit';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const rl = await rateLimit('buy:' + session.tgId, 5, 60);
    if (!rl.ok) return NextResponse.json({ error: 'rate' }, { status: 429 });
    const body = await req.json();
    const productId = String(body.productId || '');
    const promoCode = String(body.promo || body.promoCode || '').trim();

    const user = await getUser(session.tgId);
    if (!user) return NextResponse.json({ error: 'nf' }, { status: 404 });
    if (user.banned) {
      return NextResponse.json({ error: 'banned', message: user.banReason || 'Бан' }, { status: 403 });
    }

    const product = await getProduct(productId);
    if (!product || !product.enabled) {
      return NextResponse.json({ error: 'product', message: 'Товар недоступен' }, { status: 404 });
    }

    let price = Number(product.price) || 0;
    if (product.discountPercent) {
      price = +(price * (1 - product.discountPercent / 100)).toFixed(2);
    }

    if (promoCode) {
      const pr = await applyPromo(promoCode);
      if (pr.ok && pr.percent) {
        // if promo tied to product
        const promos = await (await import('@/lib/store')).getPromos();
        const p = promos[promoCode.toLowerCase()];
        if (!p?.productId || p.productId === productId) {
          price = +(price * (1 - (pr.percent || 0) / 100)).toFixed(2);
        }
      } else if (!pr.ok) {
        return NextResponse.json({ error: 'promo', message: 'Промокод недействителен' }, { status: 400 });
      }
    }

    if (price > 0 && user.balance < price) {
      return NextResponse.json({ error: 'balance', message: 'Недостаточно средств' }, { status: 400 });
    }

    if (price > 0) {
      await updateBalance(session.tgId, -price, session.tgId);
    }

    const order = await recordPurchase(session.tgId, productId, price);

    if (product.notifyTgId) {
      await sendTelegram(
        product.notifyTgId,
        `Покупка: ${product.title}\nПокупатель: ${user.nick} (${session.tgId})\nЦена: $${price}`
      );
    }

    const sett = await getSettings();
    // optional owner notify via crypto settings ignore

    
    // auto loyalty badge
    try {
      const spent = (user as any).totalSpent || 0;
      let badge = 'newbie';
      if (spent >= 500) badge = 'gold';
      else if (spent >= 200) badge = 'silver';
      else if (spent >= 50) badge = 'bronze';
      if (!(user.role?.icons || []).includes(badge)) {
        user.role = user.role || { icons: [] };
        user.role.icons = [...(user.role.icons || []), badge];
        await saveUser(user);
      }
    } catch {}
    await addLog({
      actor: session.tgId,
      action: 'purchase',
      meta: { productId, price, promo: promoCode || null, orderId: order.id }
    });

    return NextResponse.json({
      ok: true,
      order,
      instruction: product.instruction,
      title: product.title
    });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
