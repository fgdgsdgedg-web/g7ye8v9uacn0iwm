import { NextRequest, NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { clearLoginChallenge, getLoginChallenge, getUser, saveUser } from '@/lib/store';
import { sendTelegram, botToken } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret) {
    const hdr = req.headers.get('x-telegram-bot-api-secret-token');
    if (hdr !== secret) return NextResponse.json({ ok: false }, { status: 403 });
  }

  try {
    const update = await req.json();
    const cb = update.callback_query;

    if (cb?.data) {
      const data = String(cb.data);
      const tgId = String(cb.from?.id || '');

      if (data.startsWith('login_ok:')) {
        const code = data.slice('login_ok:'.length);
        const expected = await getLoginChallenge(tgId);
        if (expected && expected === code) {
          await clearLoginChallenge(tgId);
          const user = await getUser(tgId);
          const isNew = !user || !!(user as any).needsPassword;
          await redis('set', 'login_ok:' + tgId, isNew ? 'reg' : '1');
          await redis('expire', 'login_ok:' + tgId, 180);
          await sendTelegram(tgId, isNew
            ? '✅ Подтверждено! Вернись на сайт и задай секретный пароль.'
            : '✅ Вход разрешён. Вернись на сайт.');
        } else {
          await sendTelegram(tgId, '⚠️ Код устарел. Запроси вход заново на сайте.');
        }
        if (botToken()) {
          await fetch('https://api.telegram.org/bot' + botToken() + '/answerCallbackQuery', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ callback_query_id: cb.id, text: 'OK' })
          });
        }
      }

      if (data.startsWith('login_no:')) {
        await clearLoginChallenge(tgId);
        await sendTelegram(tgId, '❌ Вход отклонён.');
        if (botToken()) {
          await fetch('https://api.telegram.org/bot' + botToken() + '/answerCallbackQuery', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ callback_query_id: cb.id, text: 'Отклонено' })
          });
        }
      }
    }

    const msg = update.message;
    if (msg?.text?.startsWith('/start')) {
      const tgId = String(msg.from?.id);
      const name = msg.from?.first_name || '';
      await sendTelegram(tgId,
        '👋 Привет' + (name ? ', ' + name : '') + '!\n\nБот <b>Furry Market</b>\n\nТвой ID: <code>' + tgId + '</code>\n\n1. Открой сайт\n2. Регистрация или Вход\n3. Введи этот ID\n4. Подтверди здесь кнопкой'
      );
    }

    if (msg?.text?.startsWith('/pass ')) {
      const tgId = String(msg.from?.id);
      const word = msg.text.slice(6).trim().slice(0, 64);
      if (word.length < 4) {
        await sendTelegram(tgId, 'Пароль минимум 4 символа.\nПример: <code>/pass mysecret</code>');
      } else {
        const user = await getUser(tgId);
        if (user) {
          (user as any).secretHash = Buffer.from(word).toString('base64');
          (user as any).needsPassword = false;
          await saveUser(user);
          await sendTelegram(tgId, '✅ Секретный пароль сохранён.');
        } else {
          await sendTelegram(tgId, 'Сначала начни регистрацию на сайте.');
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
