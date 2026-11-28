/**
 * Telegram helpers
 * Env required:
 *   TELEGRAM_BOT_TOKEN
 *   TELEGRAM_ADMIN_ID   ← your numeric user id (7565340953)
 */

export function botToken(): string {
  return process.env.TELEGRAM_BOT_TOKEN || '';
}

export function adminTgId(): string {
  return String(process.env.TELEGRAM_ADMIN_ID || '');
}

export async function sendTelegram(chatId: string | number, text: string, extra: Record<string, any> = {}) {
  const token = botToken();
  if (!token) return null;
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        ...extra
      })
    });
    return r.json();
  } catch {
    return null;
  }
}

export async function getTelegramUser(tgId: string): Promise<{ id: string; first_name?: string; username?: string; photo_url?: string } | null> {
  // We can't freely get user profile without them starting the bot.
  // Avatar we store when they first login via bot webhook / start.
  return null;
}

/** Ask user to confirm login (sent to their TG) */
export async function sendLoginRequest(tgId: string, code: string) {
  const text =
    `🔐 <b>Вход на сайт</b>\n\n` +
    `Код подтверждения: <code>${code}</code>\n\n` +
    `Если это вы — просто нажмите кнопку ниже.`;
  return sendTelegram(tgId, text, {
    reply_markup: {
      inline_keyboard: [[
        { text: '✅ Разрешить вход', callback_data: `login_ok:${code}` },
        { text: '❌ Отклонить', callback_data: `login_no:${code}` }
      ]]
    }
  });
}
