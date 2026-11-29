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
    return () => obs.disconnect();
  }, []);

  if (!particles) return null;

  if (theme === 'newyear') {
    return (
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
        {Array.from({ length: 50 }).map((_, i) => (
          <span
            key={i}
            className="fx-snow"
            style={{
              left: ((i * 17 + 3) % 100) + '%',
              width: 2 + (i % 4) + 'px',
              height: 2 + (i % 4) + 'px',
              animationDelay: ((i * 0.37) % 8) + 's',
              animationDuration: 5 + (i % 7) + 's',
              opacity: 0.25 + (i % 5) * 0.1
            }}
          />
        ))}
      </div>
    );
  }

  if (theme === 'halloween') {
    // scatter randomly — NOT in a row
    return (
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
        {Array.from({ length: 16 }).map((_, i) => {
          const left = (i * 37 + 11) % 88;
          const bottom = (i * 23 + 7) % 70;
          return (
            <span
              key={i}
              className="fx-pumpkin-shape"
              style={{
                left: left + '%',
                bottom: bottom + '%',
                transform: `scale(${0.6 + (i % 5) * 0.15}) rotate(${(i * 17) % 40 - 20}deg)`,
                animationDelay: ((i * 0.5) % 4) + 's',
                opacity: 0.2 + (i % 4) * 0.08
              }}
            />
          );
        })}
        {Array.from({ length: 10 }).map((_, i) => (
          <span
            key={'o' + i}
            className="fx-orb"
            style={{
              left: ((i * 29 + 5) % 90) + '%',
              bottom: ((i * 19 + 10) % 55) + '%',
              width: 8 + (i % 12) + 'px',
              height: 8 + (i % 12) + 'px',
              animationDelay: (i % 5) + 's',
              background: 'rgba(255,120,0,0.3)'
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 22 }).map((_, i) => (
        <span
          key={i}
          className="fx-dust"
          style={{
            left: ((i * 19) % 100) + '%',
            top: ((i * 31) % 100) + '%',
            animationDelay: (i % 7) + 's',
            animationDuration: 9 + (i % 5) + 's'
          }}
        />
      ))}
    </div>
  );
}
