import { NextResponse } from 'next/server';
import { getSettings } from '@/lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const s = (await getSettings()) as any;
  return NextResponse.json({
    siteTitle: s.siteTitle || 'Furry Market',
    theme: s.theme || 'default',
    style: s.style || 'soft',
    logo: s.logo || '',
    bgMode: s.bgMode || 'blobs',
    banner: s.banner,
    refPercent: s.refPercent ?? 10,
    maintenance: s.maintenance || { enabled: false, title: '', body: '' },
    particles: s.particles !== false,
    verifyPrice: s.verifyPrice ?? 15,
    requiredChannels: s.requiredChannels || [],
    statsChatId: s.statsChatId || ''
  });
}
