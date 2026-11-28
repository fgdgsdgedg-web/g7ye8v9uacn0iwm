'use client';

import { useEffect } from 'react';

export function ThemeProvider() {
  useEffect(() => {
    fetch('/api/public/settings')
      .then(r => r.json())
      .then(j => {
        document.documentElement.setAttribute('data-theme', j.theme || 'default');
        if (j.siteTitle) document.title = j.siteTitle;
      })
      .catch(() => {});
  }, []);
  return null;
}
