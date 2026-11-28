import { NextRequest, NextResponse } from 'next/server';
import { setLoginChallenge, addLog, getUser, hasRedis, makeLoginKey } from '@/lib/store';
import { sendTelegram, botToken, getBotUsername } from '@/lib/telegram';
import { parseDevice, makeDigitalKey } from '@/lib/fingerprint';
import { rateLimit } from '@/lib/ratelimit';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const ip0 = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'x';
    if (!rateLimit('auth:req:' + ip0, 10, 60_000)) {
      return NextResponse.json({ error: 'rate', message: 'Подожди немного и попробуй снова' }, { status: 429 });
    }
    if (!hasRedis()) {
      return NextResponse.json({ error: 'service', message: 'Сервис временно недоступен' }, { status: 503 });
    }
    if (!botToken()) {
      return NextResponse.json({ error: 'service', message: 'Сервис временно недоступен' }, { status: 503 });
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
    if (mode === 'register' && existing && existing.secretHash) {
      return NextResponse.json({ error: 'already_registered', message: 'Аккаунт уже есть — войди', redirect: 'login' }, { status: 409 });
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';
    const ua = req.headers.get('user-agent') || '';
    const country = req.headers.get('x-vercel-ip-country') || '';
    const city = req.headers.get('x-vercel-ip-city') || '';
    const info = parseDevice(ua, ip, { country, city, lang: req.headers.get('accept-language') || '' });
    const digitalKey = makeDigitalKey(info);

    const code = makeLoginKey(12);
    const saved = await setLoginChallenge(tgId, code);
    if (!saved) {
      return NextResponse.json({ error: 'service', message: 'Сервис временно недоступен' }, { status: 503 });
    }

    const bot = await getBotUsername();
    const modeLabel = mode === 'register' ? 'Регистрация' : 'Вход';
    const text =
      '🔐 <b>' + modeLabel + ' · Furry Market</b>\n\n' +
      'Ключ:\n<code>' + code + '</code>\n\n' +
      'Скопируй и вставь на сайте.\n' +
      (bot ? 'Бот: @' + bot + '\n' : '') +
      'Действует 5 минут.';

    const sent = await sendTelegram(tgId, text);
    if (!sent || sent.ok === false) {
      return NextResponse.json({
        error: 'no_chat',
        message: bot
          ? 'Сначала открой бота @' + bot + ' и нажми Start'
          : 'Сначала открой бота сайта и нажми Start',
        bot: bot ? 'https://t.me/' + bot : null
      }, { status: 400 });
    }

    await addLog({
      actor: 'system',
      action: mode === 'register' ? 'register_request' : 'login_request',
      meta: { tgId, ip, country, city, digitalKey }
    });

    return NextResponse.json({ ok: true, mode, bot: bot ? 'https://t.me/' + bot : null });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'server', message: 'Ошибка сервера' }, { status: 500 });
  }
}
