import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const ADMIN_COOKIE = 'nw_admin';
const SESSION_COOKIE = 'nw_session';

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    return new TextEncoder().encode('dev-only-change-me-32chars-min!!');
  }
  return new TextEncoder().encode(s);
}

async function hasSession(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  try {
    await jwtVerify(token, secret());
    return true;
  } catch {
    return false;
  }
}

async function isAdminRequest(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secret());
    const adminId = String(process.env.TELEGRAM_ADMIN_ID || '');
    return !!(payload as any).admin && String((payload as any).tgId) === adminId;
  } catch {
    return false;
  }
}

const PUBLIC = ['/login', '/api', '/404', '/_next', '/favicon'];

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // hide admin
  if (path === '/admin' || path.startsWith('/admin/')) {
    const ok = await isAdminRequest(req);
    if (!ok) {
      const url = req.nextUrl.clone();
      url.pathname = '/404';
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  // probes
  const lower = path.toLowerCase();
  if (lower.includes('wp-admin') || lower.includes('.env') || lower.includes('phpmyadmin')) {
    const url = req.nextUrl.clone();
    url.pathname = '/404';
    return NextResponse.rewrite(url);
  }

  // public paths
  if (PUBLIC.some(p => path === p || path.startsWith(p + '/') || path.startsWith(p))) {
    return NextResponse.next();
  }

  // gate: must be logged in
  const ok = await hasSession(req);
  if (!ok) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
};
