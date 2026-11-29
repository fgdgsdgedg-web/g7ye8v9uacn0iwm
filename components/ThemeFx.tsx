'use client';

import { useEffect, useState } from 'react';

export function ThemeFx() {
  const [theme, setTheme] = useState('default');

  useEffect(() => {
    const read = () => setTheme(document.documentElement.getAttribute('data-theme') || 'default');
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const id = setInterval(read, 4000);
    return () => {
      obs.disconnect();
      clearInterval(id);
    };
  }, []);

  if (theme === 'newyear') {
    return (
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
        {Array.from({ length: 40 }).map((_, i) => (
          <span
            key={i}
            className="snowflake"
            style={{
              left: ((i * 17) % 100) + '%',
              animationDelay: (i % 8) + 's',
              animationDuration: 6 + (i % 7) + 's',
              fontSize: 8 + (i % 10) + 'px',
              opacity: 0.35 + (i % 5) * 0.1
            }}
          >
            ✦
          </span>
        ))}
      </div>
    );
  }

  if (theme === 'halloween') {
    return (
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={i}
            className="pumpkin"
            style={{
              left: ((i * 23 + 5) % 92) + '%',
              bottom: ((i * 11) % 40) + '%',
              animationDelay: (i % 5) + 's',
              fontSize: 18 + (i % 14) + 'px',
              opacity: 0.25 + (i % 4) * 0.08
            }}
          >
            ◐
          </span>
        ))}
      </div>
    );
  }

  return null;
}
