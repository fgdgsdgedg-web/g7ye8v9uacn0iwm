'use client';

import { useEffect } from 'react';

const THEMES: Record<string, Record<string, string>> = {
  default: { bg: '#06060b', card: '#0c0c14', accent: '#a78bfa', accent2: '#7c3aed', text: '#f2f0f7' },
  newyear: { bg: '#050a14', card: '#0a1528', accent: '#60a5fa', accent2: '#3b82f6', text: '#e0f2fe' },
  halloween: { bg: '#0f0705', card: '#1a0e08', accent: '#f97316', accent2: '#ea580c', text: '#ffedd5' },
  femboy: { bg: '#120814', card: '#1e0a1c', accent: '#ff7eb9', accent2: '#c44dff', text: '#fff0f7' },
  blood: { bg: '#0a0202', card: '#160404', accent: '#ef4444', accent2: '#b91c1c', text: '#fee2e2' },
  cyber: { bg: '#020a08', card: '#041510', accent: '#00ff9d', accent2: '#06b6d4', text: '#d1fae5' },
  furros: { bg: '#0b0b12', card: '#12121c', accent: '#8b5cf6', accent2: '#a78bfa', text: '#f5f3ff' },
};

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
        const root = document.documentElement;
        root.setAttribute('data-theme', theme);
        document.body.setAttribute('data-theme', theme);
        root.setAttribute('data-style', style);
        document.body.setAttribute('data-style', style);
        const vars = THEMES[theme] || THEMES.default;
        root.style.setProperty('--bg', vars.bg);
        root.style.setProperty('--card', vars.card);
        root.style.setProperty('--accent', vars.accent);
        root.style.setProperty('--accent2', vars.accent2);
        root.style.setProperty('--text', vars.text);
        if (j.siteTitle) document.title = j.siteTitle;
      } catch {}
    }
    apply();
    const id = setInterval(apply, 8000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);
  return null;
}
