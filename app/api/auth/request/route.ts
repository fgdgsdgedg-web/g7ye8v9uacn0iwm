import { NextRequest, NextResponse } from 'next/server';
import { setLoginChallenge, addLog, getUser, hasRedis } from '@/lib/store';
import { sendTelegram, botToken } from '@/lib/telegram';
import { parseDevice, makeDigitalKey } from '@/lib/fingerprint';
import { rateLimit } from '@/lib/ratelimit';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const ip0 = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'x';
    if (!rateLimit('auth:req:' + ip0, 10, 60_000)) {
      return NextResponse.json({ error: 'rate', message: 'Слишком много запросов' }, { status: 429 });
    }
    if (!hasRedis() || !botToken()) {
      return NextResponse.json({ error: 'service', message: 'Сервис временно недоступен. Попробуй позже.' }, { status: 503 });
    }

    const body = await req.json();
    const tgId = String(body.tgId || '').replace(/\D/g, '');
    const mode = body.mode === 'register' ? 'register' : 'login';
    if (!tgId || tgId.length < 5) {
      return NextResponse.json({ error: 'invalid_id', message: 'Некорректный User ID' }, { status: 400 });
    }

    const existing = await getUser(tgId);
    if (mode === 'login' && !existing) {
      return NextResponse.json({ error: 'not_registered', message: 'Аккаунта нет — зарегистрируйся', redirect: 'register' }, { status: 404 });
    }
    if (mode === 'register' && existing && (existing as any).secretHash) {
      return NextResponse.json({ error: 'already_registered', message: 'Аккаунт уже есть — войди', redirect: 'login' }, { status: 409 });
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';
    const ua = req.headers.get('user-agent') || '';
    const country = req.headers.get('x-vercel-ip-country') || '';
    const city = req.headers.get('x-vercel-ip-city') || '';
    const info = parseDevice(ua, ip, { country, city, lang: req.headers.get('accept-language') || '' });
    const digitalKey = makeDigitalKey(info);

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const saved = await setLoginChallenge(tgId, code);
    if (!saved) {
      return NextResponse.json({ error: 'service', message: 'Не удалось сохранить код. Проверь Redis env.' }, { status: 503 });
    }

    const modeLabel = mode === 'register' ? 'Регистрация' : 'Вход';
    const text =
      '🔐 <b>' + modeLabel + ' · Furry Market</b>\n\n' +
      'Код: <code>' + code + '</code>\n\n' +
      'Введи его на сайте.\n' +
      'IP: <code>' + ip + '</code> · ' + (country || '—') + (city ? ', ' + city : '') + '\n' +
      'Устройство: ' + info.os + ' / ' + info.browser + '\n' +
      'Код действует 5 минут.';

    await sendTelegram(tgId, text);

    await addLog({
      actor: 'system',
      action: mode === 'register' ? 'register_request' : 'login_request',
      meta: { tgId, ip, country, city, digitalKey }
    });

    return NextResponse.json({ ok: true, mode });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'server', message: 'Ошибка сервера' }, { status: 500 });
  }
}
