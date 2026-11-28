import { NextRequest, NextResponse } from 'next/server';
import { setLoginChallenge, addLog, getUser, hasRedis } from '@/lib/store';
import { sendTelegram, adminTgId, botToken } from '@/lib/telegram';
import { generateId } from '@/lib/utils';
import { parseDevice, makeDigitalKey } from '@/lib/fingerprint';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    if (!hasRedis()) {
      return NextResponse.json({ error: 'no_redis', message: 'Добавь UPSTASH_REDIS_REST_URL и TOKEN в Vercel' }, { status: 503 });
    }
    if (!botToken()) {
      return NextResponse.json({ error: 'no_bot', message: 'TELEGRAM_BOT_TOKEN не задан' }, { status: 503 });
    }

    const body = await req.json();
    const tgId = String(body.tgId || '').replace(/\D/g, '');
    const mode = body.mode === 'register' ? 'register' : 'login';
    if (!tgId || tgId.length < 5) {
      return NextResponse.json({ error: 'invalid_id' }, { status: 400 });
    }

    const existing = await getUser(tgId);
    if (mode === 'login' && !existing) {
      return NextResponse.json({ error: 'not_registered', message: 'Сначала зарегистрируйся' }, { status: 404 });
    }
    if (mode === 'register' && existing && !(existing as any).needsPassword) {
      return NextResponse.json({ error: 'already_registered', message: 'Аккаунт есть — нажми Вход' }, { status: 409 });
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';
    const ua = req.headers.get('user-agent') || '';
    const country = req.headers.get('x-vercel-ip-country') || '';
    const city = req.headers.get('x-vercel-ip-city') || '';
    const info = parseDevice(ua, ip, { country, city, lang: req.headers.get('accept-language') || '' });
    const digitalKey = makeDigitalKey(info);

    const code = generateId('c').slice(0, 8).toUpperCase();
    await setLoginChallenge(tgId, code);

    const modeLabel = mode === 'register' ? 'РЕГИСТРАЦИЯ' : 'ВХОД';
    const text =
      '🔐 <b>' + modeLabel + ' на Furry Market</b>\n\n' +
      'IP: <code>' + ip + '</code>\n' +
      'Страна: ' + (country || '—') + ' · Город: ' + (city || '—') + '\n' +
      'Устройство: ' + info.deviceType + ' · ' + info.os + ' · ' + info.browser + '\n' +
      'Ключ: <code>' + digitalKey + '</code>\n\n' +
      'Код: <code>' + code + '</code>\n\n' +
      'Это ты?';

    await sendTelegram(tgId, text, {
      reply_markup: {
        inline_keyboard: [[
          { text: '✅ Да, это я', callback_data: 'login_ok:' + code },
          { text: '❌ Нет', callback_data: 'login_no:' + code }
        ]]
      }
    });

    await addLog({
      actor: 'system',
      action: mode === 'register' ? 'register_request' : 'login_request',
      meta: { tgId, ip, country, city, digitalKey }
    });

    return NextResponse.json({ ok: true, mode });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'server' }, { status: 500 });
  }
}
