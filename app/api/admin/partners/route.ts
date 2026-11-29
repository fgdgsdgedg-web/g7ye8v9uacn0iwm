import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getPartners, savePartners, addLog } from '@/lib/store';
import { generateId } from '@/lib/utils';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ partners: await getPartners() });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const list = await getPartners();
    const id = body.id || generateId('pr');
    const item = {
      id,
      name: String(body.name || body.partnerName || '').slice(0, 64),
      partnerName: String(body.partnerName || body.name || '').slice(0, 64),
      ownerName: String(body.ownerName || '').slice(0, 64),
      link: String(body.link || '').slice(0, 300),
      logo: String(body.logo || '').slice(0, 500),
      ownerLogo: String(body.ownerLogo || '').slice(0, 500),
      color: String(body.color || '#a78bfa').slice(0, 20),
      title: String(body.title || '').slice(0, 40),
      order: Number(body.order) || list.length
    };
    const idx = list.findIndex((p: any) => p.id === id);
    if (idx >= 0) list[idx] = { ...list[idx], ...item };
    else list.push(item);
    await savePartners(list);
    await addLog({ actor: 'owner', action: 'partner_save', meta: { id } });
    return NextResponse.json({ ok: true, partners: list });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id' }, { status: 400 });
    const list = (await getPartners()).filter((p: any) => p.id !== id);
    await savePartners(list);
    await addLog({ actor: 'owner', action: 'partner_del', meta: { id } });
    return NextResponse.json({ ok: true, partners: list });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
