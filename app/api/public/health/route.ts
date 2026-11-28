import { NextResponse } from 'next/server';
import { hasRedis, redis } from '@/lib/redis';
import { botToken, getBotUsername } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function GET() {
  const redisConfigured = hasRedis();
  let redisOk = false;
  if (redisConfigured) {
    try {
      const pong = await redis('ping');
      redisOk = pong === 'PONG' || pong === 'pong' || pong === true;
      if (!redisOk) {
        await redis('set', 'health_probe', '1', 'EX', '10');
        const v = await redis('get', 'health_probe');
        redisOk = v === '1' || v === 1;
      }
    } catch {
      redisOk = false;
    }
  }

  const botConfigured = !!botToken();
  let botUser: string | null = null;
  if (botConfigured) {
    botUser = await getBotUsername();
  }

  return NextResponse.json({
    ok: redisOk && botConfigured,
    redisConfigured,
    redisOk,
    botConfigured,
    botUser: botUser || null,
    sessionSecret: !!process.env.SESSION_SECRET,
    adminId: !!process.env.TELEGRAM_ADMIN_ID
  });
}
