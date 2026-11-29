'use client';

import { useEffect, useState } from 'react';

function channelUrl(ch: string): string {
  const s = String(ch || '').trim();
  if (s.startsWith('http')) return s;
  const clean = s.replace(/^@/, '');
  return `https://t.me/${clean}`;
}

export function SubGuard() {
  const [missing, setMissing] = useState<string[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    async function check() {
      try {
        const r = await fetch('/api/telegram/check-sub', { cache: 'no-store' });
        const j = await r.json();
        if (!alive) return;
        if (j.subscribed === false && Array.isArray(j.missing) && j.missing.length) {
          setMissing(j.missing);
          setOpen(true);
        } else {
          setOpen(false);
        }
      } catch {}
    }
    check();
    const id = setInterval(check, 40000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-[var(--accent,#a78bfa)]/40 bg-[#0d0818]/95 p-6 text-center shadow-2xl">
        <p className="text-lg font-semibold">⚠️ Сначала подпишись</p>
        <p className="mt-2 text-sm text-muted">Бот мониторит подписку. Без неё доступ закрыт:</p>
        <div className="mt-4 space-y-2">
          {missing.map(ch => (
            <a
              key={ch}
              href={channelUrl(ch)}
              target="_blank"
              rel="noreferrer"
              className="btn-primary block w-full text-center"
            >
              Подписаться · {ch.replace(/^https?:\/\/t\.me\//, '@')}
            </a>
          ))}
        </div>
        <button
          type="button"
          className="btn-primary mt-5 w-full"
          onClick={() => location.reload()}
        >
          Я подписался — проверить
        </button>
      </div>
    </div>
  );
}
