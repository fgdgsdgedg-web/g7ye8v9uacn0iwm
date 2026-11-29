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
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-particles'] });
    fetch('/api/public/settings', { cache: 'no-store' })
      .then(r => r.json())
      .then(j => {
        if (j.particles === false) document.documentElement.setAttribute('data-particles', 'off');
        else document.documentElement.setAttribute('data-particles', 'on');
        if (j.theme) document.documentElement.setAttribute('data-theme', j.theme);
      })
      .catch(() => {});
    const id = setInterval(read, 5000);
    return () => {
      obs.disconnect();
      clearInterval(id);
    };
  }, []);

  if (!particles) return null;

  if (theme === 'newyear') {
    return (
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
        {Array.from({ length: 48 }).map((_, i) => (
          <span
            key={i}
            className="fx-snow"
            style={{
              left: ((i * 17) % 100) + '%',
              width: 2 + (i % 4) + 'px',
              height: 2 + (i % 4) + 'px',
              animationDelay: (i % 9) + 's',
              animationDuration: 5 + (i % 8) + 's',
              opacity: 0.25 + (i % 5) * 0.12
            }}
          />
        ))}
      </div>
    );
  }

  if (theme === 'halloween') {
    return (
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
        {Array.from({ length: 14 }).map((_, i) => (
          <span
            key={i}
            className="fx-orb"
            style={{
              left: ((i * 23 + 5) % 90) + '%',
              bottom: ((i * 13) % 45) + '%',
              width: 10 + (i % 16) + 'px',
              height: 10 + (i % 16) + 'px',
              animationDelay: (i % 5) + 's',
              background: i % 2 === 0 ? 'rgba(255,140,0,0.35)' : 'rgba(255,80,0,0.25)'
            }}
          />
        ))}
      </div>
    );
  }

  // default soft particles
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 20 }).map((_, i) => (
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
