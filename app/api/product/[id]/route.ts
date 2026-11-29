import { NextRequest, NextResponse } from 'next/server';
import { getProduct } from '@/lib/store';

export const runtime = 'nodejs';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const p = await getProduct(params.id);
  if (!p) return NextResponse.json({ error: 'nf' }, { status: 404 });
  return NextResponse.json({
    product: {
      id: p.id,
      title: p.title,
      description: p.description,
      price: p.price,
      instruction: p.instruction,
      images: p.images || (p.image ? [p.image] : []),
      videoUrl: (p as any).videoUrl,
      sellerNick: p.sellerNick,
      category: p.category,
      stockStatus: p.stockStatus
    }
  });
}
