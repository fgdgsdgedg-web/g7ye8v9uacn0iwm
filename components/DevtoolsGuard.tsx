'use client';

import { useEffect, useState } from 'react';

export function DevtoolsGuard() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let flagged = false;
    const check = () => {
      const threshold = 160;
      const w = window.outerWidth - window.innerWidth > threshold;
      const h = window.outerHeight - window.innerHeight > threshold;
      if (w || h) {
        if (!flagged) {
          flagged = true;
          setOpen(true);
          fetch('/api/track', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event: 'devtools_suspect', path: location.pathname })
          }).catch(() => {});
        }
      } else {
        flagged = false;
        setOpen(false);
      }
    };
    const id = setInterval(check, 1200);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C'))) {
        setOpen(true);
        fetch('/api/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event: 'devtools_hotkey', path: location.pathname })
        }).catch(() => {});
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearInterval(id);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (!open) return null;
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[90] rounded-2xl border border-amber-500/40 bg-black/80 px-4 py-2 text-xs text-amber-200 shadow-lg">
      Обнаружена попытка инспекции · событие записано
    </div>
  );
}
