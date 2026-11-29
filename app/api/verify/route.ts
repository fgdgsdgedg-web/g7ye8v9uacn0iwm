import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { getUser, saveUser, addLog, getSettings, updateBalance } from '@/lib/store';
import { redis } from '@/lib/redis';
import { generateId } from '@/lib/utils';
import { sendTelegram, adminTgId } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const session = await requireUser();
    const user = await getUser(session.tgId);
    const sett = (await getSettings()) as any;
    const raw = await redis('hget', 'verify_apps', session.tgId);
    let app = null;
    if (raw) {
      try { app = typeof raw === 'object' ? raw : JSON.parse(String(raw)); } catch {}
    }
    return NextResponse.json({
      verified: !!(user?.role?.icons || []).includes('check') || !!(user?.role?.icons || []).includes('verified'),
      price: sett.verifyPrice ?? 15,
      application: app
    });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const user = await getUser(session.tgId);
    if (!user) return NextResponse.json({ error: 'nf' }, { status: 404 });

    const sett = (await getSettings()) as any;
    const price = Number(sett.verifyPrice ?? 15);
    const mode = body.mode === 'celebrity' ? 'celebrity' : 'buy';

    if (mode === 'buy') {
      if (user.balance < price) {
        return NextResponse.json({ error: 'balance', message: 'Недостаточно средств' }, { status: 400 });
      }
      await updateBalance(session.tgId, -price, session.tgId);
      const icons = new Set([...(user.role?.icons || []), 'check', 'verified']);
      user.role = { ...(user.role || {}), icons: Array.from(icons), glow: true };
      await saveUser(user);
      await addLog({ actor: session.tgId, action: 'verify_buy', meta: { price } });
      return NextResponse.json({ ok: true, verified: true });
    }

    const links = String(body.links || '').slice(0, 1000);
    const reason = String(body.reason || '').slice(0, 1000);
    const message = String(body.message || '').slice(0, 1000);
    if (!links.trim() || !reason.trim()) {
      return NextResponse.json({ error: 'fields', message: 'Заполни ссылки и причину' }, { status: 400 });
    }

    const app = {
      id: generateId('vf'),
      tgId: session.tgId,
      nick: user.nick,
      links,
      reason,
      message,
      status: 'pending',
      at: Date.now()
    };
    await redis('hset', 'verify_apps', session.tgId, JSON.stringify(app));
    await addLog({ actor: session.tgId, action: 'verify_apply', meta: { id: app.id } });
    const admin = adminTgId();
    if (admin) {
      await sendTelegram(
        admin,
        `Заявка на галочку\n${user.nick} (${session.tgId})\n${links}\n${reason}`
      );
    }
    return NextResponse.json({ ok: true, application: app });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
