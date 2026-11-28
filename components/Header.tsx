'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const links = [
  { href: '/', label: 'Каталог' },
  { href: '/top', label: 'Топ' },
  { href: '/partners', label: 'Партнёры' },
  { href: '/profile', label: 'Профиль' }
];

export function Header({ nick, isAdmin }: { nick?: string; isAdmin?: boolean }) {
  const path = usePathname();

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="island mx-auto flex max-w-3xl items-center justify-between gap-2 px-2 py-1.5 sm:px-3 sm:py-2">
        <Link href="/" className="flex items-center gap-2 pl-1.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-purple-500/40 to-purple-700/20 text-xs font-bold text-purple-200 shadow-glow">
            FM
          </div>
          <span className="hidden font-display text-sm font-semibold tracking-wide sm:inline">Furry</span>
        </Link>

        <nav className="flex items-center gap-0.5">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                'rounded-full px-2.5 py-1.5 text-[11px] font-medium transition sm:px-3 sm:text-xs',
                path === l.href
                  ? 'bg-purple-500/20 text-purple-200 shadow-[0_0_12px_rgba(139,92,246,0.25)]'
                  : 'text-muted hover:bg-white/5 hover:text-text'
              )}
            >
              {l.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              href="/admin"
              className="ml-0.5 rounded-full bg-purple-600/25 px-2.5 py-1.5 text-[11px] font-semibold text-purple-200 sm:px-3 sm:text-xs"
            >
              Админ
            </Link>
          )}
        </nav>

        <div className="pr-1.5 text-[11px] text-muted sm:text-xs">
          {nick ? <span className="font-mono text-purple-300">{nick}</span> : null}
        </div>
      </div>
    </header>
  );
}
