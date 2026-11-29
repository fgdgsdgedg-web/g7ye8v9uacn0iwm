import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { saveProduct, deleteProduct, listProducts, addLog, getProduct } from '@/lib/store';
import { generateId } from '@/lib/utils';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ products: await listProducts() });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const id = body.id || generateId('p');
    const existing = body.id ? await getProduct(id) : null;
    const images = Array.isArray(body.images)
      ? body.images.map((x: any) => String(x).slice(0, 2000)).filter(Boolean).slice(0, 8)
      : body.image
        ? [String(body.image).slice(0, 2000)]
        : existing?.images || [];
    const product = {
      id,
      title: String(body.title || 'Товар').slice(0, 120),
      description: String(body.description || '').slice(0, 2000),
      price: Math.max(0, Number(body.price) || 0),
      image: images[0] || '',
      images,
      reviewUrl: String(body.reviewUrl || '').slice(0, 500),
      instruction: String(body.instruction || '').slice(0, 4000),
      enabled: body.enabled !== false,
      category: String(body.category || '').slice(0, 64),
      stockStatus: (['in_stock', 'preorder', 'out'].includes(body.stockStatus) ? body.stockStatus : 'in_stock') as any,
      notifyTgId: String(body.notifyTgId || '').replace(/\D/g, ''),
      sellerNick: String(body.sellerNick || '').slice(0, 64),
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
  } catch (e) {
    console.error('product_save', e);
    return NextResponse.json({ error: 'server', message: String(e) }, { status: 500 });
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
