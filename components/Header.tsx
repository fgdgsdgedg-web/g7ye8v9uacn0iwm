'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const links = [
  { href: '/', label: 'Каталог' },
  { href: '/top', label: 'Топ' },
  { href: '/partners', label: 'Партнёры' },
  { href: '/support', label: 'Поддержка' },
  { href: '/profile', label: 'Профиль' }
];

export function Header({ nick, isAdmin }: { nick?: string; isAdmin?: boolean }) {
  const path = usePathname();
  const [liveNick, setLiveNick] = useState(nick);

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

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="island mx-auto flex max-w-3xl items-center justify-between gap-2 px-2 py-1.5 sm:px-3 sm:py-2">
        <Link href="/" className="flex items-center gap-2 pl-1.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-purple-500/40 to-purple-700/20 text-xs font-bold text-purple-200">
            FM
          </div>
          <span className="hidden text-sm font-semibold tracking-wide sm:inline">Furry</span>
        </Link>

        <nav className="flex max-w-[55%] items-center gap-0.5 overflow-x-auto">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={
                'whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-medium transition sm:px-3 sm:text-xs ' +
                (path === l.href
                  ? 'bg-purple-500/20 text-purple-200'
                  : 'text-muted hover:bg-white/5')
              }
            >
              {l.label}
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin" className="ml-0.5 rounded-full bg-purple-600/25 px-2.5 py-1.5 text-[11px] font-semibold text-purple-200 sm:px-3 sm:text-xs">
              Админ
            </Link>
          )}
        </nav>

        <div className="max-w-[28%] truncate pr-1.5 text-[11px] text-muted sm:text-xs">
          {liveNick ? <span className="font-mono text-purple-300">{liveNick}</span> : null}
        </div>
      </div>
    </header>
  );
}
