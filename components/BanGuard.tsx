'use client';

import { useEffect, useState } from 'react';
import { BanScreen } from './BanScreen';

export function BanGuard() {
  const [reason, setReason] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    async function tick() {
      try {
        const r = await fetch('/api/me', { cache: 'no-store' });
        const j = await r.json();
        if (!alive) return;
        // API returns { user: { banned, banReason } } — NOT top-level banned
        if (j.user?.banned || j.banned) {
          setReason(j.user?.banReason || j.banReason || 'Заблокирован');
        } else {
          setReason(null);
        }
      } catch {}
    }
    tick();
    const id = setInterval(tick, 4000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  if (!reason) return null;
  return <BanScreen reason={reason} />;
}
