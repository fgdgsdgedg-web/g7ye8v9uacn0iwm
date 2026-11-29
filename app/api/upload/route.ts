import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    await requireUser();
    const body = await req.json();
    const data = String(body.data || '');
    if (!data.startsWith('data:image/')) {
      return NextResponse.json({ error: 'only images' }, { status: 400 });
    }
    if (data.length > 1_500_000) {
      return NextResponse.json({ error: 'too large (max ~1MB)' }, { status: 400 });
    }
    return NextResponse.json({ url: data });
  } catch {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }
}
