'use client';

import { useEffect } from 'react';

export function ThemeProvider() {
  useEffect(() => {
    let alive = true;
    async function apply() {
      try {
        const r = await fetch('/api/public/settings', { cache: 'no-store' });
        const j = await r.json();
        if (!alive) return;
        const theme = j.theme || 'default';
        document.documentElement.setAttribute('data-theme', theme);
        document.body.setAttribute('data-theme', theme);
        if (j.siteTitle) document.title = j.siteTitle;
      } catch {}
    }
    apply();
    const id = setInterval(apply, 12000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);
  return null;
}
