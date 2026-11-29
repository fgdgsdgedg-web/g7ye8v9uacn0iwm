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
  const adminId = String(process.env.TELEGRAM_ADMIN_ID || '');
  if (!adminId) return false;

  const adminToken = req.cookies.get(ADMIN_COOKIE)?.value;
  if (adminToken) {
    try {
      const { payload } = await jwtVerify(adminToken, secret());
      if ((payload as any).admin && String((payload as any).tgId) === adminId) return true;
    } catch {}
  }

  // fallback for page access: normal session matches admin ID
  const sess = req.cookies.get(SESSION_COOKIE)?.value;
  if (sess) {
    try {
      const { payload } = await jwtVerify(sess, secret());
      if (String((payload as any).tgId) === adminId) return true;
    } catch {}
  }
  return false;
}

function withSecurity(res: NextResponse) {
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.headers.set('X-DNS-Prefetch-Control', 'off');
  res.headers.delete('X-Powered-By');
  return res;
}

const PUBLIC = ['/login', '/api', '/404', '/_next', '/favicon'];

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  if (path === '/admin' || path.startsWith('/admin/')) {
    const ok = await isAdminRequest(req);
    if (!ok) {
      const url = req.nextUrl.clone();
      url.pathname = '/404';
      return withSecurity(NextResponse.rewrite(url));
    }
    return withSecurity(NextResponse.next());
  }

  const lower = path.toLowerCase();
  if (
    lower.includes('wp-admin') ||
    lower.includes('.env') ||
    lower.includes('phpmyadmin') ||
    lower.includes('xmlrpc') ||
    lower.endsWith('.php') ||
    lower.includes('actuator')
  ) {
    const url = req.nextUrl.clone();
    url.pathname = '/404';
    return withSecurity(NextResponse.rewrite(url));
  }

  if (path.startsWith('/api/admin')) {
    const ok = await isAdminRequest(req);
    if (!ok) {
      return withSecurity(NextResponse.json({ error: 'not_found' }, { status: 404 }));
    }
    return withSecurity(NextResponse.next());
  }

  if (PUBLIC.some(p => path === p || path.startsWith(p + '/') || path.startsWith(p))) {
    return withSecurity(NextResponse.next());
  }

  const ok = await hasSession(req);
  if (!ok) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    return withSecurity(NextResponse.redirect(url));
  }

  return withSecurity(NextResponse.next());
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
};
