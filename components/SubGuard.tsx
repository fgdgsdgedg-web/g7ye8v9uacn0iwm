'use client';

import { useEffect, useState } from 'react';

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
          // force block overlay
        } else {
          setOpen(false);
        }
      } catch {}
    }
    check();
    const id = setInterval(check, 45000); // check every 45s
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
        <ul className="mt-3 space-y-1.5 text-sm">
          {missing.map(ch => (
            <li key={ch}>
              <a href={ch.startsWith('@') || ch.startsWith('-') ? `https://t.me/${ch.replace('@', '')}` : ch} target="_blank" rel="noreferrer" className="underline text-[var(--accent,#c084fc)]">
                {ch}
              </a>
            </li>
          ))}
        </ul>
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
