'use client';

import { useEffect, useState } from 'react';

export function MaintenanceGuard({ isAdmin }: { isAdmin?: boolean }) {
  const [m, setM] = useState<{ enabled: boolean; title: string; body: string } | null>(null);
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    let alive = true;
    async function tick() {
      try {
        const me = await fetch('/api/me', { cache: 'no-store' }).then(r => r.json()).catch(() => ({}));
        if (!alive) return;
        if (me.isAdmin) {
          setAdmin(true);
          setM(null);
          return;
        }
        setAdmin(false);
        const r = await fetch('/api/public/settings', { cache: 'no-store' });
        const j = await r.json();
        if (!alive) return;
        if (j.maintenance?.enabled) setM(j.maintenance);
        else setM(null);
      } catch {}
    }
    tick();
    const id = setInterval(tick, 10000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  if (admin || !m?.enabled) return null;

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#050508] p-8 text-center">
      <div className="relative mb-8 h-24 w-24">
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-purple-500/20 border-t-purple-400" style={{ animationDuration: '3s' }} />
        <div className="absolute inset-3 animate-spin rounded-full border-4 border-fuchsia-500/20 border-b-fuchsia-400" style={{ animationDuration: '2s', animationDirection: 'reverse' }} />
        <div className="absolute inset-0 flex items-center justify-center text-2xl text-purple-300">⚙</div>
      </div>
      <h1 className="mb-3 text-2xl font-bold text-purple-100">{m.title || 'Техработы'}</h1>
      <p className="max-w-md whitespace-pre-wrap text-sm leading-relaxed text-muted">{m.body}</p>
    </div>
  );
}
