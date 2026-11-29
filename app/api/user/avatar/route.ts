import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { getUser, saveUser, addLog } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const url = String(body.url || '').trim();
    if (!url || url.length > 1500) {
      return NextResponse.json({ error: 'bad', message: 'URL слишком длинный или пустой' }, { status: 400 });
    }
    if (!/^https?:\/\//i.test(url) && !url.startsWith('data:image/')) {
      return NextResponse.json({ error: 'bad', message: 'Только http(s) или data:image' }, { status: 400 });
    }
    if (url.startsWith('data:image/') && url.length > 120000) {
      return NextResponse.json({ error: 'too_big', message: 'Картинка слишком большая' }, { status: 400 });
    }
    const user = await getUser(session.tgId);
    if (!user) return NextResponse.json({ error: 'nf' }, { status: 404 });
    user.avatar = url;
    user.avatarUrl = url;
    await saveUser(user);
    await addLog({ actor: session.tgId, action: 'avatar_change', meta: {} });
    return NextResponse.json({ ok: true, avatar: url });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
