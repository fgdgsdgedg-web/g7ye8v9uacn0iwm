import { NextResponse } from 'next/server';
import { getSettings } from '@/lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const s = await getSettings();
  return NextResponse.json({
    siteTitle: s.siteTitle || 'Furry Market',
    theme: s.theme || 'default',
    banner: s.banner,
    refPercent: s.refPercent ?? 10,
    maintenance: s.maintenance || { enabled: false, title: '', body: '' },
    particles: (s as any).particles !== false
  });
}
