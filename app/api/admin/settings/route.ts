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
    const current = (await getSettings()) as any;
    const next = {
      ...current,
      ...body,
      cryptoAddresses: Array.isArray(body.cryptoAddresses) ? body.cryptoAddresses : current.cryptoAddresses,
      banner: body.banner ? { ...current.banner, ...body.banner } : current.banner,
      ad: body.ad ? { ...current.ad, ...body.ad } : current.ad,
      messages: body.messages ? { ...current.messages, ...body.messages } : current.messages,
      maintenance: body.maintenance ? { ...current.maintenance, ...body.maintenance } : current.maintenance,
      refPercent: body.refPercent != null ? Number(body.refPercent) : current.refPercent,
      siteTitle: body.siteTitle != null ? String(body.siteTitle).slice(0, 64) : current.siteTitle,
      logo: body.logo != null ? String(body.logo).slice(0, 500) : current.logo,
      theme: ['default','newyear','halloween','dark','blood','glass','modern','brown','femboy','furros','cyber'].includes(body.theme) ? body.theme : current.theme,
      style: body.style || current.style || 'soft',
      particles: body.particles !== undefined ? !!body.particles : current.particles !== false,
      bgMode: body.bgMode || current.bgMode || 'blobs',
      supportNick: body.supportNick != null ? String(body.supportNick).slice(0, 32) : current.supportNick,
      top: body.top ? { ...current.top, ...body.top } : current.top,
      requiredChannels: Array.isArray(body.requiredChannels)
        ? body.requiredChannels.map((x: any) => String(x).trim()).filter(Boolean).slice(0, 10)
        : current.requiredChannels || [],
      statsChatId: body.statsChatId, discordWebhook: body.discordWebhook, cryptoBotToken: body.cryptoBotToken != null ? String(body.statsChatId).trim().slice(0, 64) : current.statsChatId,
      verifyPrice: body.verifyPrice != null ? Math.max(0, Number(body.verifyPrice) || 0) : current.verifyPrice
    };
    await saveSettings(next as any);
    await addLog({ actor: 'owner', action: 'settings_save', meta: { keys: Object.keys(body) } });
    return NextResponse.json({ ok: true, settings: next });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
