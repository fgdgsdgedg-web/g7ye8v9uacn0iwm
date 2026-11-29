import { NextRequest, NextResponse } from 'next/server';
import { getPromos } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const { code, productId } = await req.json();
  const promos = await getPromos();
  const p = promos[String(code || '').toLowerCase().trim()];
  if (!p || !p.enabled) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  if (p.productId && p.productId !== productId) return NextResponse.json({ error: 'wrong_product' }, { status: 400 });
  if (p.maxUses && p.used >= p.maxUses) return NextResponse.json({ error: 'expired' }, { status: 400 });
  return NextResponse.json({ ok: true, percent: p.percent });
}
