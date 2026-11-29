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
  const [admin, setAdmin] = useState(!!isAdmin);

  useEffect(() => {
    fetch('/api/public/settings', { cache: 'no-store' })
      .then(r => r.json())
      .then(j => {
        if (j.logo) {
          setLogo(j.logo);
          const setIcon = (rel: string) => {
            let link = document.querySelector(`link[rel='${rel}']`) as HTMLLinkElement;
            if (!link) { link = document.createElement('link'); link.rel = rel; document.head.appendChild(link); }
            link.href = j.logo + '?t=' + Date.now();
          };
          setIcon('icon');
          setIcon('apple-touch-icon');
        }
        if (j.siteTitle) setTitle(String(j.siteTitle).slice(0, 18));
      })
      .catch(() => {});
    fetch('/api/news', { cache: 'no-store' })
      .then(r => r.json())
      .then(j => setUnread(j.unread || 0))
      .catch(() => {});
    fetch('/api/me', { cache: 'no-store' })
      .then(r => r.json())
      .then(j => { if (j.isAdmin) setAdmin(true); })
      .catch(() => {});
  }, []);

  const links = [
    { href: '/', label: 'Каталог' },
    { href: '/top', label: 'Топ' },
    { href: '/auctions', label: 'Аукционы' },
    { href: '/partners', label: 'Партнёры' },
    { href: '/news', label: 'Новости' },
    { href: '/support', label: 'Чат' },
    { href: '/profile', label: 'Профиль' }
  ];

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="island mx-auto flex max-w-4xl items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)]/80 px-3 py-2 shadow-lg backdrop-blur-xl">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          {logo ? (
            <img src={logo} alt="" className="h-9 w-9 rounded-xl object-cover ring-1 ring-[var(--accent)]/40" />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--accent2)] text-sm font-bold text-white shadow-lg">
              FM
            </div>
          )}
          <span className="hidden text-sm font-semibold tracking-wide sm:inline">{title}</span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-0.5 md:flex">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={
                'relative rounded-full px-3 py-1.5 text-[11px] font-medium transition ' +
                (path === l.href
                  ? 'bg-[var(--accent)]/20 text-[var(--text)]'
                  : 'text-[var(--muted)] hover:bg-white/5 hover:text-[var(--text)]')
              }
            >
              {l.label}
              {l.href === '/news' && unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[9px] text-white">
                  {unread}
                </span>
              )}
            </Link>
          ))}
          {admin && (
            <Link href="/admin" className="rounded-full bg-[var(--accent)]/30 px-3 py-1.5 text-[11px] font-semibold text-[var(--text)]">
              Админ
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          {verified && <VerifyBadge size={14} />}
          <button
            type="button"
            className="rounded-full border border-[var(--border)] px-2.5 py-1 text-xs md:hidden"
            onClick={() => setOpen(v => !v)}
          >
            ☰{unread > 0 ? ` ${unread}` : ''}
          </button>
        </div>
      </div>

      {open && (
        <div className="mx-auto mt-2 max-w-4xl rounded-2xl border border-[var(--border)] bg-[var(--card)]/95 p-2 backdrop-blur md:hidden">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm"
            >
              {l.label}
              {l.href === '/news' && unread > 0 ? ` (${unread})` : ''}
            </Link>
          ))}
          {admin && (
            <Link href="/admin" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-semibold">
              Админ
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
