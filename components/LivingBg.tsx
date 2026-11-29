'use client';

import { useEffect, useRef, useState } from 'react';

export function LivingBg() {
  const [mode, setMode] = useState('blobs');
  const [theme, setTheme] = useState('default');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const read = () => {
      setTheme(document.documentElement.getAttribute('data-theme') || 'default');
      setMode(document.documentElement.getAttribute('data-bg') || 'blobs');
    };
    read();
    fetch('/api/public/settings', { cache: 'no-store' })
      .then(r => r.json())
      .then(j => {
        if (j.bgMode) {
          document.documentElement.setAttribute('data-bg', j.bgMode);
          setMode(j.bgMode);
        }
      })
      .catch(() => {});
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-bg'] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (mode !== 'stars') return;
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let w = (c.width = window.innerWidth);
    let h = (c.height = window.innerHeight);
    const pts = Array.from({ length: 48 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3
    }));
    let mx = -999,
      my = -999;
    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };
    window.addEventListener('mousemove', onMove);
    let raf = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mx,
          dy = p.y - my;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 120) {
          p.x += dx * 0.01;
          p.y += dy * 0.01;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(167,139,250,0.7)';
        ctx.fill();
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i],
            b = pts[j];
          const dx = a.x - b.x,
            dy = a.y - b.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 110) {
            ctx.strokeStyle = `rgba(167,139,250,${0.15 * (1 - d / 110)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    const onResize = () => {
      w = c.width = window.innerWidth;
      h = c.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
    };
  }, [mode]);

  if (mode === 'stars') {
    return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 -z-10" aria-hidden />;
  }

  return (
    <div className={'living-bg pointer-events-none fixed inset-0 -z-10 theme-' + theme} aria-hidden>
      <div className="blob blob-a" />
      <div className="blob blob-b" />
      <div className="blob blob-c" />
      <div className="noise" />
    </div>
  );
}
