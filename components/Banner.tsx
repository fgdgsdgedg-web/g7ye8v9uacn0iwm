'use client';

import { useEffect, useState } from 'react';

export function Banner() {
  const [b, setB] = useState<{ enabled?: boolean; text?: string; link?: string } | null>(null);
  const [hide, setHide] = useState(false);

  useEffect(() => {
    fetch('/api/public/settings', { cache: 'no-store' })
      .then(r => r.json())
      .then(j => {
        if (j.banner?.enabled && j.banner?.text) setB(j.banner);
      })
      .catch(() => {});
  }, []);

  if (!b?.enabled || !b.text || hide) return null;

  return (
    <div className="pointer-events-auto fixed bottom-4 left-4 right-4 z-[60] mx-auto max-w-md animate-slide-up">
      <div className="flex items-start gap-3 rounded-2xl border border-purple-400/25 bg-[#0d0818]/95 px-4 py-3 shadow-2xl backdrop-blur-xl">
        <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-purple-400 shadow-[0_0_8px_#a78bfa]" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-purple-300/80">Сообщение</p>
          <p className="mt-0.5 text-sm leading-snug text-purple-50">{b.text}</p>
          {b.link && (
            <a href={b.link} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-purple-300 underline">
              Открыть
            </a>
          )}
        </div>
        <button type="button" onClick={() => setHide(true)} className="text-muted hover:text-white" aria-label="close">
          ×
        </button>
      </div>
    </div>
  );
}
