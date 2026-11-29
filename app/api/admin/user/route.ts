import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getUser, saveUser, addLog, setDeposit, isNickTaken } from '@/lib/store';
import { hashPassword, isPasswordAllowed } from '@/lib/password';
import { sendTelegram } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const tgId = String(body.tgId || '').replace(/\D/g, '');
    if (!tgId) return NextResponse.json({ error: 'bad_id' }, { status: 400 });

    const user = await getUser(tgId);
    if (!user) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    if (body.nick != null) {
      const nick = String(body.nick).trim().slice(0, 24);
      if (nick.length >= 2) {
        if (await isNickTaken(nick, tgId)) {
          return NextResponse.json({ error: 'taken', message: 'Ник занят' }, { status: 409 });
        }
        user.nick = nick;
      }
    }

    if (body.role != null) {
      const icons = Array.isArray(body.role.icons)
        ? body.role.icons.map((x: any) => String(x).slice(0, 20)).slice(0, 12)
        : user.role?.icons || [];
      user.role = {
        color: body.role.color ? String(body.role.color).slice(0, 20) : user.role?.color,
        font: body.role.font ? String(body.role.font).slice(0, 40) : user.role?.font,
        crown: !!body.role.crown,
        glow: !!body.role.glow,
        title: body.role.title != null ? String(body.role.title).slice(0, 32) : user.role?.title,
        icon: body.role.icon != null ? String(body.role.icon).slice(0, 16) : user.role?.icon,
        icons
      };
    }

    if (body.clearRole) user.role = undefined;

    if (body.adminNote !== undefined) user.adminNote = String(body.adminNote || '').slice(0, 500);

    if (body.password) {
      const check = isPasswordAllowed(String(body.password));
      if (!check.ok) return NextResponse.json({ error: check.error }, { status: 400 });
      user.secretHash = await hashPassword(String(body.password));
      await sendTelegram(tgId, '🔑 Пароль аккаунта изменён администратором.');
    }

    if (body.depositDelta !== undefined) {
      await setDeposit(tgId, (user.deposit || 0) + Number(body.depositDelta), 'owner');
    }
    if (body.deposit !== undefined && Number.isFinite(Number(body.deposit))) {
      await setDeposit(tgId, Number(body.deposit), 'owner');
      const refreshed = await getUser(tgId);
      if (refreshed) Object.assign(user, refreshed);
    }

    await saveUser(user);
    await addLog({ actor: 'owner', action: 'user_update', meta: { tgId } });
    return NextResponse.json({ ok: true, user: { ...user, secretHash: undefined, totpSecret: undefined } });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
