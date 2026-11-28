import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getSettings, saveSettings, addLog } from '@/lib/store';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ settings: await getSettings() });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const current = await getSettings();
    const next = {
      ...current,
      cryptoBotLink: String(body.cryptoBotLink ?? current.cryptoBotLink ?? ''),
      cryptoAddresses: Array.isArray(body.cryptoAddresses) ? body.cryptoAddresses : current.cryptoAddresses,
      banner: body.banner ? { ...current.banner, ...body.banner } : current.banner,
      ad: body.ad ? { ...current.ad, ...body.ad } : current.ad
    };
    await saveSettings(next as any);
    await addLog({ actor: 'owner', action: 'settings_save', meta: {} });
    return NextResponse.json({ ok: true, settings: next });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
