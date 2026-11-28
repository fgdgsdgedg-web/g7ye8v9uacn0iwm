import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getSettings, saveSettings, addLog } from '@/lib/store';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    const settings = await getSettings();
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const current = await getSettings();

    const settings = {
      cryptoBotLink: String(body.cryptoBotLink ?? current.cryptoBotLink).slice(0, 300),
      cryptoAddresses: Array.isArray(body.cryptoAddresses)
        ? body.cryptoAddresses.slice(0, 20).map((a: any) => ({
            network: String(a.network || '').slice(0, 40),
            address: String(a.address || '').slice(0, 120),
            note: String(a.note || '').slice(0, 100)
          }))
        : current.cryptoAddresses,
      banner: body.banner
        ? {
            enabled: !!body.banner.enabled,
            text: String(body.banner.text || '').slice(0, 300),
            link: String(body.banner.link || '').slice(0, 300)
          }
        : current.banner
    };

    await saveSettings(settings);
    await addLog({ actor: 'owner', action: 'settings_update', meta: {} });
    return NextResponse.json({ ok: true, settings });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
