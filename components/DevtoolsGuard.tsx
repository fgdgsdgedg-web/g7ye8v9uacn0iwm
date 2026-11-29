'use client';

import { useEffect } from 'react';

export function DevtoolsGuard() {
  useEffect(() => {
    let last = 0;
    const log = (event: string) => {
      const now = Date.now();
      if (now - last < 15000) return; // throttle
      last = now;
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event, path: location.pathname })
      }).catch(() => {});
    };

    const check = () => {
      const threshold = 160;
      const w = window.outerWidth - window.innerWidth > threshold;
      const h = window.outerHeight - window.innerHeight > threshold;
      if (w || h) log('devtools_suspect');
    };
    const id = setInterval(check, 2000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && ['I','J','C'].includes(e.key))) {
        log('devtools_hotkey');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearInterval(id);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return null; // silent — only logs to admin
}
