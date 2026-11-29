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
        } else {
          setOpen(false);
        }
      } catch {}
    }
    check();
    const id = setInterval(check, 60000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-md rounded-3xl border border-purple-400/30 bg-[#0d0818] p-6 text-center">
        <p className="text-lg font-semibold text-purple-100">Подпишись, чтобы пользоваться</p>
        <p className="mt-2 text-sm text-muted">Бот проверяет подписку на каналы:</p>
        <ul className="mt-3 space-y-1 text-sm text-purple-200">
          {missing.map(ch => (
            <li key={ch}>
              <a href={ch.startsWith('@') || ch.startsWith('-') ? `https://t.me/${ch.replace('@', '')}` : ch} target="_blank" rel="noreferrer" className="underline">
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
