'use client';

import { useEffect, useState } from 'react';

export function ThemeFx() {
  const [theme, setTheme] = useState('default');
  const [particles, setParticles] = useState(true);

  useEffect(() => {
    const read = () => {
      setTheme(document.documentElement.getAttribute('data-theme') || 'default');
      setParticles(document.documentElement.getAttribute('data-particles') !== 'off');
    };
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-particles']
    });
    const id = setInterval(read, 4000);
    return () => {
      obs.disconnect();
      clearInterval(id);
    };
  }, []);

  if (!particles) return null;

  if (theme === 'newyear') {
    return (
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
        {Array.from({ length: 56 }).map((_, i) => (
          <span
            key={i}
            className="fx-snow"
            style={{
              left: ((i * 17) % 100) + '%',
              width: 2 + (i % 5) + 'px',
              height: 2 + (i % 5) + 'px',
              animationDelay: (i % 10) + 's',
              animationDuration: 4 + (i % 9) + 's',
              opacity: 0.3 + (i % 5) * 0.12
            }}
          />
        ))}
      </div>
    );
  }

  if (theme === 'halloween') {
    return (
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={'o' + i}
            className="fx-orb"
            style={{
              left: ((i * 23 + 5) % 90) + '%',
              bottom: ((i * 13) % 50) + '%',
              width: 12 + (i % 18) + 'px',
              height: 12 + (i % 18) + 'px',
              animationDelay: (i % 5) + 's',
              background: i % 3 === 0 ? 'rgba(255,140,0,0.4)' : 'rgba(180,40,0,0.3)'
            }}
          />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <span
            key={'p' + i}
            className="fx-pumpkin-shape"
            style={{
              left: ((i * 31 + 10) % 85) + '%',
              bottom: ((i * 17) % 35) + '%',
              animationDelay: (i % 4) + 's'
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 24 }).map((_, i) => (
        <span
          key={i}
          className="fx-dust"
          style={{
            left: ((i * 19) % 100) + '%',
            top: ((i * 31) % 100) + '%',
            animationDelay: (i % 7) + 's',
            animationDuration: 10 + (i % 6) + 's'
          }}
        />
      ))}
    </div>
  );
}
