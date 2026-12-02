'use client';

import { useEffect } from 'react';

const THEMES: Record<string, Record<string, string>> = {
  default:   { bg: '#06060b', card: '#0c0c14', accent: '#a78bfa', accent2: '#7c3aed', text: '#f2f0f7', muted: 'rgba(242,240,247,0.45)', border: 'rgba(255,255,255,0.07)' },
  newyear:   { bg: '#050a14', card: '#0a1528', accent: '#60a5fa', accent2: '#3b82f6', text: '#e0f2fe', muted: 'rgba(224,242,254,0.5)', border: 'rgba(96,165,250,0.15)' },
  halloween: { bg: '#0f0705', card: '#1a0e08', accent: '#f97316', accent2: '#ea580c', text: '#ffedd5', muted: 'rgba(255,237,213,0.5)', border: 'rgba(249,115,22,0.2)' },
  femboy:    { bg: '#120814', card: '#1e0a1c', accent: '#ff7eb9', accent2: '#c44dff', text: '#fff0f7', muted: 'rgba(255,240,247,0.5)', border: 'rgba(255,126,185,0.2)' },
  blood:     { bg: '#0a0202', card: '#160404', accent: '#ef4444', accent2: '#b91c1c', text: '#fee2e2', muted: 'rgba(254,226,226,0.5)', border: 'rgba(239,68,68,0.2)' },
  cyber:     { bg: '#020a08', card: '#041510', accent: '#00ff9d', accent2: '#06b6d4', text: '#d1fae5', muted: 'rgba(209,250,229,0.5)', border: 'rgba(0,255,157,0.2)' },
  furros:    { bg: '#0b0b12', card: '#12121c', accent: '#8b5cf6', accent2: '#a78bfa', text: '#f5f3ff', muted: 'rgba(245,243,255,0.55)', border: 'rgba(139,92,246,0.18)' },
  modern:    { bg: '#0a0a0f', card: '#14141c', accent: '#6366f1', accent2: '#8b5cf6', text: '#fafafa', muted: 'rgba(250,250,250,0.5)', border: 'rgba(99,102,241,0.15)' },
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
        const v = THEMES[theme] || THEMES.default;
        root.style.setProperty('--bg', v.bg);
        root.style.setProperty('--card', v.card);
        root.style.setProperty('--accent', v.accent);
        root.style.setProperty('--accent2', v.accent2);
        root.style.setProperty('--text', v.text);
        root.style.setProperty('--muted', v.muted);
        root.style.setProperty('--border', v.border);
        if (j.siteTitle) document.title = j.siteTitle;
      } catch {}
    }
    apply();
    const id = setInterval(apply, 10000);
    return () => { alive = false; clearInterval(id); };
  }, []);
  return null;
}
