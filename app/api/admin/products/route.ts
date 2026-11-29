import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { saveProduct, deleteProduct, listProducts, addLog, getProduct } from '@/lib/store';
import { generateId } from '@/lib/utils';

export const runtime = 'nodejs';

function clampImages(arr: string[]): string[] {
  const out: string[] = [];
  let total = 0;
  for (const raw of arr) {
    const s = String(raw || '').trim();
    if (!s) continue;
    // data URLs: keep small only (Vercel body limit)
    if (s.startsWith('data:')) {
      if (s.length > 80000) continue;
      total += s.length;
      if (total > 200000) break;
    } else {
      if (s.length > 800) continue;
    }
    out.push(s);
    if (out.length >= 6) break;
  }
  return out;
}

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ products: await listProducts() });
  } catch {
    return NextResponse.json({ error: 'forbidden', message: 'Нет прав админа' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'bad_json', message: 'Тело запроса слишком большое или битое. Убери тяжёлые data:URL — используй https-ссылки на картинки.' }, { status: 400 });
    }

    const id = body.id || generateId('p');
    const existing = body.id ? await getProduct(id) : null;
    const rawImages = Array.isArray(body.images)
      ? body.images.map((x: any) => String(x))
      : body.image
        ? [String(body.image)]
        : existing?.images || [];
    const images = clampImages(rawImages);

    const product = {
      id,
      title: String(body.title || '').trim().slice(0, 120) || 'Товар',
      description: String(body.description || '').slice(0, 2000),
      price: Math.max(0, Number(body.price) || 0),
      discountPercent: Math.min(100, Math.max(0, Number(body.discountPercent) || 0)),
      image: images[0] || '',
      images,
      videoUrl: String(body.videoUrl || '').slice(0, 500),
      reviewUrl: String(body.reviewUrl || '').slice(0, 500),
      instruction: String(body.instruction || '').slice(0, 4000),
      enabled: body.enabled !== false,
      category: String(body.category || '').slice(0, 64),
      stockStatus: (['in_stock', 'preorder', 'out'].includes(body.stockStatus) ? body.stockStatus : 'in_stock') as any,
      notifyTgId: String(body.notifyTgId || '').replace(/\D/g, ''),
      sellerNick: String(body.sellerNick || '').slice(0, 64),
      sellerTgId: String(body.sellerTgId || body.notifyTgId || '').replace(/\D/g, ''),
      createdAt: existing?.createdAt || Date.now(),
      updatedAt: Date.now(),
      sales: existing?.sales || 0,
      views: existing?.views || 0,
      viewsToday: existing?.viewsToday || 0,
      salesToday: existing?.salesToday || 0,
      viewsTodayDate: existing?.viewsTodayDate
    };

    await saveProduct(product as any);
    await addLog({ actor: 'owner', action: 'product_save', meta: { id, title: product.title } });
    return NextResponse.json({ ok: true, product });
  } catch (e: any) {
    console.error('product_save', e);
    const msg = String(e?.message || e);
    if (/forbidden|admin/i.test(msg)) {
      return NextResponse.json({ error: 'forbidden', message: 'Сессия админа истекла — перелогинься' }, { status: 403 });
    }
    return NextResponse.json({ error: 'server', message: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const id = String(req.nextUrl.searchParams.get('id') || '');
    if (!id) return NextResponse.json({ error: 'id' }, { status: 400 });
    await deleteProduct(id);
    await addLog({ actor: 'owner', action: 'product_delete', meta: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
