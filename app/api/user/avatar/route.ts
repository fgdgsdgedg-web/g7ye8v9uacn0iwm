import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { rateLimit } from '@/lib/ratelimit';
import { getUser, saveUser, addLog } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    if (!rateLimit('ava:' + session.tgId, 10, 60)) return NextResponse.json({ error: 'rate' }, { status: 429 });
    const body = await req.json();
    let url = String(body.url || '').trim();

    // allow empty → clear
    if (!url) {
      const user = await getUser(session.tgId);
      if (!user) return NextResponse.json({ error: 'nf' }, { status: 404 });
      user.avatar = undefined;
      user.avatarUrl = undefined;
      await saveUser(user);
      return NextResponse.json({ ok: true, avatar: null });
    }

    if (url.length > 350000) {
      return NextResponse.json({ error: 'too_big', message: 'Файл слишком большой. Сожми или дай https-ссылку' }, { status: 400 });
    }
    if (!/^https?:\/\//i.test(url) && !url.startsWith('data:image/')) {
      return NextResponse.json({ error: 'bad', message: 'Только http(s) или файл-картинка' }, { status: 400 });
    }

    const user = await getUser(session.tgId);
    if (!user) return NextResponse.json({ error: 'nf' }, { status: 404 });
    user.avatar = url;
    user.avatarUrl = url;
    await saveUser(user);
    await addLog({ actor: session.tgId, action: 'avatar_change', meta: {} });
    return NextResponse.json({ ok: true, avatar: url.slice(0, 40) + '…' });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
