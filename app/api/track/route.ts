import { NextRequest, NextResponse } from 'next/server';
import { parseDevice, makeDigitalKey } from '@/lib/fingerprint';
import { upsertVisitor } from '@/lib/store';

export const runtime = 'nodejs';

const hitMap = new Map<string, { count: number; start: number }>();

function rateOk(key: string, max = 8, windowMs = 60000): boolean {
  const now = Date.now();
  const e = hitMap.get(key) || { count: 0, start: now };
  if (now - e.start > windowMs) {
    e.count = 0;
    e.start = now;
  }
  e.count += 1;
  hitMap.set(key, e);
  // avoid Map iterator (TS downlevelIteration) — simple reset
  if (hitMap.size > 5000) {
    hitMap.clear();
    hitMap.set(key, e);
  }
  return e.count <= max;
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'unknown';
    const ua = req.headers.get('user-agent') || '';
    const body = await req.json().catch(() => ({}));

    const extra = {
      lang: String(body.lang || req.headers.get('accept-language') || '').slice(0, 32),
      country: String(req.headers.get('x-vercel-ip-country') || body.country || ''),
      city: String(req.headers.get('x-vercel-ip-city') || body.city || ''),
      region: String(req.headers.get('x-vercel-ip-country-region') || body.region || '')
    };

    const info = parseDevice(ua, ip, extra);
    const clientHints = [
      String(body.screen || ''),
      String(body.tz || ''),
      String(body.platform || '')
    ];
    const digitalKey = makeDigitalKey(info, clientHints);

    if (!rateOk('track:' + digitalKey, 8, 60000)) {
      return NextResponse.json({ ok: true, throttled: true, digitalKey });
    }

    await upsertVisitor(digitalKey, {
      ...info,
      digitalKey,
      lastPath: String(body.path || '/').slice(0, 200)
    });

    return NextResponse.json({ ok: true, digitalKey });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
