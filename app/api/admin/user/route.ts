import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getUser, saveUser, addLog, setDeposit } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const tgId = String(body.tgId || '');
    const action = String(body.action || '');
    if (!tgId) return NextResponse.json({ error: 'tgId' }, { status: 400 });

    const user = await getUser(tgId);
    if (!user) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    if (action === 'ban') {
      user.banned = true;
      user.banReason = String(body.reason || 'banned').slice(0, 200);
      await saveUser(user);
      await addLog({ actor: 'owner', action: 'ban', meta: { tgId, reason: user.banReason } });
      return NextResponse.json({ ok: true, user });
    }

    if (action === 'unban') {
      user.banned = false;
      user.banReason = undefined;
      await saveUser(user);
      await addLog({ actor: 'owner', action: 'unban', meta: { tgId } });
      return NextResponse.json({ ok: true, user });
    }

    if (action === 'role') {
      user.role = {
        color: body.color ? String(body.color).slice(0, 20) : user.role?.color,
        font: body.font ? String(body.font).slice(0, 40) : user.role?.font,
        crown: typeof body.crown === 'boolean' ? body.crown : user.role?.crown
      };
      await saveUser(user);
      await addLog({ actor: 'owner', action: 'role_set', meta: { tgId, role: user.role } });
      return NextResponse.json({ ok: true, user });
    }

    if (action === 'deposit') {
      const amount = Number(body.amount);
      if (!Number.isFinite(amount)) {
        return NextResponse.json({ error: 'amount' }, { status: 400 });
      }
      const updated = await setDeposit(tgId, amount, 'owner');
      return NextResponse.json({ ok: true, user: updated });
    }

    if (action === 'nick') {
      user.nick = String(body.nick || user.nick).slice(0, 24);
      await saveUser(user);
      await addLog({ actor: 'owner', action: 'admin_nick', meta: { tgId, nick: user.nick } });
      return NextResponse.json({ ok: true, user });
    }

    return NextResponse.json({ error: 'unknown_action' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}
