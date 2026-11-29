'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export function Header({ nick, isAdmin }: { nick?: string; isAdmin?: boolean }) {
  const path = usePathname();
  const [liveNick, setLiveNick] = useState(nick);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setLiveNick(nick);
  }, [nick]);

  useEffect(() => {
    const id = setInterval(() => {
      fetch('/api/me', { cache: 'no-store' })
        .then(r => r.json())
        .then(j => {
          if (j.user?.nick) setLiveNick(j.user.nick);
        })
        .catch(() => {});
    }, 15000);
    return () => clearInterval(id);
  }, []);

  const links = [
    { href: '/', label: 'Каталог' },
    { href: '/top', label: 'Топ' },
    { href: '/partners', label: 'Партнёры' },
    { href: '/support', label: 'Поддержка' },
    { href: '/profile', label: 'Профиль' }
  ];

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="island mx-auto flex max-w-3xl items-center gap-2 px-3 py-2">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-purple-500/40 to-purple-700/20 text-xs font-bold text-purple-200">
            FM
          </div>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-1 sm:flex">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={
                'rounded-full px-3 py-1.5 text-xs font-medium transition ' +
                (path === l.href ? 'bg-purple-500/20 text-purple-200' : 'text-muted hover:bg-white/5')
              }
            >
              {l.label}
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin" className="rounded-full bg-purple-600/30 px-3 py-1.5 text-xs font-semibold text-purple-100">
              Админ
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {liveNick && (
            <span className="hidden max-w-[100px] truncate font-mono text-[11px] text-purple-300 sm:inline">{liveNick}</span>
          )}
          <button
            type="button"
            className="rounded-full border border-white/10 px-2.5 py-1 text-xs sm:hidden"
            onClick={() => setOpen(v => !v)}
            aria-label="меню"
          >
            ☰
          </button>
        </div>
      </div>

      {open && (
        <div className="mx-auto mt-2 max-w-3xl rounded-2xl border border-white/10 bg-[#0d0818]/95 p-2 sm:hidden">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm text-purple-100 hover:bg-white/5"
            >
              {l.label}
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-purple-200">
              Админ
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
