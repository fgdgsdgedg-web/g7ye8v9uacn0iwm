export function botToken(): string {
  return process.env.TELEGRAM_BOT_TOKEN || '';
}

export function adminTgId(): string {
  return String(process.env.TELEGRAM_ADMIN_ID || '');
}

let cachedBotUser: string | null | undefined;

export async function getBotUsername(): Promise<string | null> {
  if (cachedBotUser !== undefined) return cachedBotUser;
  const token = botToken();
  if (!token) {
    cachedBotUser = null;
    return null;
  }
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/getMe`, { cache: 'no-store' });
    const j = await r.json();
    cachedBotUser = j?.ok && j.result?.username ? String(j.result.username) : null;
    return cachedBotUser;
  } catch {
    cachedBotUser = null;
    return null;
  }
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
