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
        const style = j.style || 'soft';
        document.documentElement.setAttribute('data-theme', theme);
        document.body.setAttribute('data-theme', theme);
        document.documentElement.setAttribute('data-style', style);
        document.body.setAttribute('data-style', style);
        document.documentElement.setAttribute('data-particles', j.particles === false ? 'off' : 'on');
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
