import { NextResponse } from 'next/server';
import { getBotUsername } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function GET() {
  const username = await getBotUsername();
  if (!username) {
    return NextResponse.json({ ok: false });
  }
  return NextResponse.json({
    ok: true,
    username,
    link: 'https://t.me/' + username
  });
}
