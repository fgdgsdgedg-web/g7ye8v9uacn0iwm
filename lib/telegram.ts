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

export async function fetchTgProfile(tgId: string): Promise<{ username?: string; first_name?: string; avatar?: string }> {
  const token = botToken();
  if (!token) return {};
  try {
    const chatR = await fetch(`https://api.telegram.org/bot${token}/getChat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: tgId }),
      cache: 'no-store'
    });
    const chatJ = await chatR.json();
    const username = chatJ?.result?.username;
    const first_name = chatJ?.result?.first_name;
    let avatar: string | undefined;
    try {
      const ph = await fetch(`https://api.telegram.org/bot${token}/getUserProfilePhotos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: Number(tgId), limit: 1 }),
        cache: 'no-store'
      });
      const phJ = await ph.json();
      const fileId = phJ?.result?.photos?.[0]?.[0]?.file_id;
      if (fileId) {
        const fr = await fetch(`https://api.telegram.org/bot${token}/getFile`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ file_id: fileId }),
          cache: 'no-store'
        });
        const fj = await fr.json();
        const path = fj?.result?.file_path;
        if (path) avatar = `https://api.telegram.org/file/bot${token}/${path}`;
      }
    } catch {}
    return { username, first_name, avatar };
  } catch {
    return {};
  }
}
