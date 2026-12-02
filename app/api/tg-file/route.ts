import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const path = new URL(req.url).searchParams.get('path');
  if (!path || path.includes('..')) {
    return NextResponse.json({ error: 'bad' }, { status: 400 });
  }
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return NextResponse.json({ error: 'no' }, { status: 500 });
  
  const r = await fetch(`https://api.telegram.org/file/bot${token}/${path}`);
  if (!r.ok) return NextResponse.json({ error: 'fail' }, { status: 502 });
  
  const buf = await r.arrayBuffer();
  return new NextResponse(buf, {
    headers: {
      'Content-Type': r.headers.get('content-type') || 'image/jpeg',
      'Cache-Control': 'public, max-age=86400'
    }
  });
}
