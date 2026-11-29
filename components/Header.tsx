'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { VerifyBadge } from './VerifyBadge';

export function Header({ nick, isAdmin, verified }: { nick?: string; isAdmin?: boolean; verified?: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [logo, setLogo] = useState('');
  const [title, setTitle] = useState('Furry');
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    fetch('/api/public/settings', { cache: 'no-store' })
      .then(r => r.json())
      .then(j => {
        if (j.logo) setLogo(j.logo);
        if (j.siteTitle) setTitle(String(j.siteTitle).slice(0, 18));
      })
      .catch(() => {});
    fetch('/api/news', { cache: 'no-store' })
      .then(r => r.json())
      .then(j => setUnread(j.unread || 0))
      .catch(() => {});
  }, []);

  const links = [
    { href: '/', label: 'Каталог' },
    { href: '/top', label: 'Топ' }, { href: '/auctions', label: 'Аукционы' },
    { href: '/partners', label: 'Партнёры' },
    { href: '/news', label: 'Новости' },
    { href: '/support', label: 'Чат' },
    { href: '/profile', label: 'Профиль' }
  ];

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="island mx-auto flex max-w-3xl items-center gap-2 px-3 py-2">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          {logo ? (
            <img src={logo} alt="" className="h-9 w-9 rounded-xl object-cover ring-1 ring-purple-400/30" />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500/50 to-fuchsia-600/30 text-sm font-bold text-purple-50 shadow-[0_0_16px_rgba(167,139,250,0.35)]">
              FM
            </div>
          )}
          <span className="hidden text-sm font-semibold tracking-wide text-purple-100 sm:inline">{title}</span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-0.5 md:flex">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={
                'relative rounded-full px-2.5 py-1.5 text-[11px] font-medium transition ' +
                (path === l.href ? 'bg-purple-500/20 text-purple-100' : 'text-muted hover:bg-white/5')
              }
            >
              {l.label}
              {l.href === '/news' && unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-purple-500 px-1 text-[9px] text-white">
                  {unread}
                </span>
              )}
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin" className="rounded-full bg-purple-600/30 px-2.5 py-1.5 text-[11px] font-semibold text-purple-100">
              Админ
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          {verified && <VerifyBadge size={14} />}
          <button
            type="button"
            className="rounded-full border border-white/10 px-2.5 py-1 text-xs md:hidden"
            onClick={() => setOpen(v => !v)}
          >
            ☰{unread > 0 ? ` ${unread}` : ''}
          </button>
        </div>
      </div>

      {open && (
        <div className="mx-auto mt-2 max-w-3xl rounded-2xl border border-white/10 bg-[#0d0818]/95 p-2 md:hidden">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm text-purple-100"
            >
              {l.label}
              {l.href === '/news' && unread > 0 ? ` (${unread})` : ''}
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-semibold">
              Админ
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
