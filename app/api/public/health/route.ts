import { NextResponse } from 'next/server';
import { hasRedis, redisEnvDebug, redisPing } from '@/lib/redis';
import { botToken, getBotUsername } from '@/lib/telegram';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const env = redisEnvDebug();
  let ping = { ok: false as boolean, reason?: string };
  try {
    ping = await redisPing();
  } catch {
    ping = { ok: false, reason: 'exception' };
  }
  const bot = !!botToken();
  let username: string | null = null;
  try {
    username = await getBotUsername();
  } catch {}
  return NextResponse.json({
    redisEnv: env,
    redisOk: ping.ok,
    redisReason: ping.reason || null,
    botToken: bot,
    botUsername: username
  });
}
