import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const raw = await redis('get', 'categories');
  let categories: any[] = [{ id: 'free', name: 'Бесплатное', free: true }, { id: 'paid', name: 'Платное', free: false }];
  if (raw) {
    try {
      categories = typeof raw === 'object' && Array.isArray(raw) ? raw : JSON.parse(String(raw));
    } catch {}
  }
  return NextResponse.json({ categories });
}
