import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listProducts, getProduct, saveProduct, deleteProduct, addLog } from '@/lib/store';
import { generateId } from '@/lib/utils';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    const products = await listProducts();
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const id = body.id || generateId('prd');
    const existing = body.id ? await getProduct(body.id) : null;

    const product = {
      id,
      title: String(body.title || '').slice(0, 120),
      description: String(body.description || '').slice(0, 2000),
      price: Math.max(0, Number(body.price) || 0),
      image: String(body.image || '').slice(0, 600000), // base64 or url
      instruction: String(body.instruction || '').slice(0, 4000),
      enabled: body.enabled !== false,
      category: String(body.category || '').slice(0, 60),
      stockStatus: ['in_stock', 'preorder', 'out'].includes(body.stockStatus) ? body.stockStatus : 'in_stock',
      createdAt: existing?.createdAt || Date.now(),
      updatedAt: Date.now(),
      sales: existing?.sales || 0
    };

    if (!product.title) {
      return NextResponse.json({ error: 'title_required' }, { status: 400 });
    }

    await saveProduct(product);
    await addLog({
      actor: 'owner',
      action: existing ? 'product_update' : 'product_create',
      meta: { id: product.id, title: product.title }
    });
    return NextResponse.json({ ok: true, product });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id' }, { status: 400 });
    await deleteProduct(id);
    await addLog({ actor: 'owner', action: 'product_delete', meta: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
