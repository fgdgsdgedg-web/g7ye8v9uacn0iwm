import { NextRequest, NextResponse } from 'next/server';
import { getProduct, saveProduct } from '@/lib/store';

export const runtime = 'nodejs';

function today() {
  return new Date().toISOString().slice(0, 10);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body.id || '');
    const p = await getProduct(id);
    if (!p) return NextResponse.json({ error: 'nf' }, { status: 404 });
    const d = today();
    if (p.viewsTodayDate !== d) {
      p.viewsToday = 0;
      p.salesToday = 0;
      p.viewsTodayDate = d;
    }
    p.views = (p.views || 0) + 1;
    p.viewsToday = (p.viewsToday || 0) + 1;
    await saveProduct(p);
    return NextResponse.json({ ok: true, views: p.views, viewsToday: p.viewsToday });
  } catch {
    return NextResponse.json({ error: 'err' }, { status: 500 });
  }
}
