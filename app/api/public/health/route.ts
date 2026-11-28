import { NextResponse } from 'next/server';
import { redisPing, redisEnvHint } from '@/lib/redis';
import { botToken, getBotUsername } from '@/lib/telegram';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const env = redisEnvHint();
  const redis = await redisPing();
  const bot = !!botToken();
  let botUser: string | null = null;
  if (bot) {
    try { botUser = await getBotUsername(); } catch {}
  }
  return NextResponse.json({
    ok: redis.ok && bot,
    redis: redis.ok,
    redisEnv: env.hasUrl && env.hasToken,
    redisReason: redis.ok ? undefined : redis.reason,
    bot,
    botUser: botUser ? '@' + botUser : null
  });
}
