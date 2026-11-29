import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

const COOKIE = 'nw_session';
const ADMIN_COOKIE = 'nw_admin';

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    // fallback only for local dev — in production MUST set SESSION_SECRET
    return new TextEncoder().encode('dev-only-change-me-32chars-min!!');
  }
  return new TextEncoder().encode(s);
}

export type SessionUser = {
  tgId: string;
  nick: string;
  avatar?: string;
  role?: string;
  isAdmin?: boolean;
};

export async function createSession(user: SessionUser, maxAgeSec = 60 * 60 * 24 * 30) {
  const token = await new SignJWT({ ...user })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${maxAgeSec}s`)
    .sign(secret());

  cookies().set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: maxAgeSec
  });
  return token;
}

export async function getSession(): Promise<SessionUser | null> {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as unknown as SessionUser;
  } catch {
    return null;
  }
}

export async function destroySession() {
  cookies().set(COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
  cookies().set(ADMIN_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
}

/** Admin session — separate, short-lived, requires matching tgId from env */
export async function createAdminSession(tgId: string) {
  const adminId = String(process.env.TELEGRAM_ADMIN_ID || '');
  if (!adminId || tgId !== adminId) return false;

  const token = await new SignJWT({ tgId, admin: true })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('12h')
    .sign(secret());

  cookies().set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 12
  });
  return true;
}

export async function isAdmin(): Promise<boolean> {
  const adminId = String(process.env.TELEGRAM_ADMIN_ID || '');
  if (!adminId) return false;

  // primary: dedicated admin cookie
  const token = cookies().get(ADMIN_COOKIE)?.value;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, secret());
      if ((payload as any).admin && String((payload as any).tgId) === adminId) return true;
    } catch {}
  }

  // fallback: normal session matches admin TG ID (still requires full login)
  const sess = cookies().get(COOKIE)?.value;
  if (sess) {
    try {
      const { payload } = await jwtVerify(sess, secret());
      if (String((payload as any).tgId) === adminId) return true;
    } catch {}
  }
  return false;
}

export function getAdminIdFromEnv(): string {
  return String(process.env.TELEGRAM_ADMIN_ID || '');
}

/** Verify request comes from real browser session (no client secret storage) */
export async function requireUser(): Promise<SessionUser> {
  const u = await getSession();
  if (!u) throw new Error('unauthorized');
  return u;
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) throw new Error('forbidden');
}

/** Re-export for convenience (also in lib/telegram) */
export function adminTgId(): string {
  return String(process.env.TELEGRAM_ADMIN_ID || '');
}
