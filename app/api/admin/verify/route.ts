import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getUser, saveUser, addLog, getSettings, saveSettings } from '@/lib/store';
import { redis } from '@/lib/redis';
import { sendTelegram } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await requireAdmin();
    const raw = await redis('hgetall', 'verify_apps');
    const apps: any[] = [];
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      for (const v of Object.values(raw)) {
        try {
          apps.push(typeof v === 'object' ? v : JSON.parse(String(v)));
        } catch {}
      }
    } else if (Array.isArray(raw)) {
      for (let i = 1; i < raw.length; i += 2) {
        try {
          apps.push(typeof raw[i] === 'object' ? raw[i] : JSON.parse(String(raw[i])));
        } catch {}
      }
    }
    const sett = (await getSettings()) as any;
    return NextResponse.json({ apps: apps.sort((a, b) => (b.at || 0) - (a.at || 0)), price: sett.verifyPrice ?? 15 });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();

    if (body.verifyPrice != null) {
      const s = (await getSettings()) as any;
      s.verifyPrice = Math.max(0, Number(body.verifyPrice) || 0);
      await saveSettings(s);
      return NextResponse.json({ ok: true, price: s.verifyPrice });
    }

    const tgId = String(body.tgId || '').replace(/\D/g, '');
    const action = body.action === 'reject' ? 'reject' : 'approve';
    const user = await getUser(tgId);
    if (!user) return NextResponse.json({ error: 'nf' }, { status: 404 });

    const raw = await redis('hget', 'verify_apps', tgId);
    let app: any = raw ? (typeof raw === 'object' ? raw : JSON.parse(String(raw))) : {};

    if (action === 'approve') {
      const icons = new Set([...(user.role?.icons || []), 'check', 'verified']);
      user.role = { ...(user.role || {}), icons: Array.from(icons), glow: true };
      await saveUser(user);
      app.status = 'approved';
      await redis('hset', 'verify_apps', tgId, JSON.stringify(app));
      await sendTelegram(tgId, 'Галочка выдана.');
      await addLog({ actor: 'owner', action: 'verify_approve', meta: { tgId } });
    } else {
      app.status = 'rejected';
      await redis('hset', 'verify_apps', tgId, JSON.stringify(app));
      await sendTelegram(tgId, 'Заявка на галочку отклонена.');
      await addLog({ actor: 'owner', action: 'verify_reject', meta: { tgId } });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
