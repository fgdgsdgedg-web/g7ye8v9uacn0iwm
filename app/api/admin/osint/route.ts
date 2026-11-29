import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getUser, listVisitors } from '@/lib/store';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const tgId = String(req.nextUrl.searchParams.get('tgId') || '').replace(/\D/g, '');
    if (!tgId) return NextResponse.json({ error: 'tgId' }, { status: 400 });

    const user = await getUser(tgId);
    if (!user) return NextResponse.json({ error: 'nf' }, { status: 404 });

    const visitors = await listVisitors();
    const related = visitors.filter(
      (v: any) =>
        v.digitalKey === user.digitalKey ||
        (user.device as any)?.ip && v.ip === (user.device as any).ip ||
        String(v.tgId || '') === tgId
    );

    const tree = {
      root: user.digitalKey || user.tgId,
      user: {
        tgId: user.tgId,
        nick: user.nick,
        avatar: user.avatar,
        balance: user.balance,
        deposit: user.deposit,
        banned: user.banned,
        createdAt: user.createdAt,
        lastSeen: user.lastSeen,
        refCode: user.refCode,
        referredBy: user.referredBy
      },
      device: user.device || {},
      digitalKey: user.digitalKey,
      prevIps: user.prevIps || [],
      relatedVisitors: related.slice(0, 20).map((v: any) => ({
        digitalKey: v.digitalKey,
        ip: v.ip,
        country: v.country,
        city: v.city,
        deviceType: v.deviceType,
        os: v.os,
        browser: v.browser,
        screen: v.screen,
        lang: v.lang,
        ua: v.ua,
        lastSeen: v.lastSeen,
        lastPath: v.lastPath
      }))
    };

    return NextResponse.json({ tree });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
