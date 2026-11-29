import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getPromos, savePromos, addLog } from '@/lib/store';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ promos: await getPromos() });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const code = String(body.code || '').toLowerCase().trim().slice(0, 32);
    if (!code) return NextResponse.json({ error: 'code' }, { status: 400 });
    const promos = await getPromos();
    promos[code] = {
      code,
      percent: Math.min(100, Math.max(0, Number(body.percent) || 0)),
      maxUses: body.maxUses != null ? Number(body.maxUses) : 0,
      used: promos[code]?.used || 0,
      productId: body.productId ? String(body.productId) : '',
      enabled: body.enabled !== false
    };
    await savePromos(promos);
    await addLog({ actor: 'owner', action: 'promo_save', meta: { code } });
    return NextResponse.json({ ok: true, promos });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const code = String(req.nextUrl.searchParams.get('code') || '').toLowerCase();
    const promos = await getPromos();
    delete promos[code];
    await savePromos(promos);
    await addLog({ actor: 'owner', action: 'promo_del', meta: { code } });
    return NextResponse.json({ ok: true, promos });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
