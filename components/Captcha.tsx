'use client';

import { useEffect, useMemo, useState } from 'react';

type Props = { onVerify: (token: string) => void };
type Shape = 'circle' | 'square' | 'diamond' | 'ring';

const SHAPES: Shape[] = ['circle', 'square', 'diamond', 'ring'];

function ShapeIcon({ shape, active }: { shape: Shape; active?: boolean }) {
  const base = 'transition-all duration-200 ' + (active ? 'scale-110' : '');
  if (shape === 'circle') {
    return <span className={'block h-8 w-8 rounded-full border-2 border-purple-300/80 bg-purple-500/30 shadow-[0_0_16px_rgba(168,85,247,0.35)] ' + base} />;
  }
  if (shape === 'square') {
    return <span className={'block h-8 w-8 rounded-md border-2 border-violet-200/70 bg-violet-400/20 ' + base} />;
  }
  if (shape === 'diamond') {
    return <span className={'block h-8 w-8 rotate-45 rounded-sm border-2 border-fuchsia-300/70 bg-fuchsia-500/25 ' + base} />;
  }
  return <span className={'block h-8 w-8 rounded-full border-[3px] border-purple-400/90 bg-transparent shadow-[inset_0_0_12px_rgba(168,85,247,0.4)] ' + base} />;
}

const LABELS: Record<Shape, string> = {
  circle: 'круг',
  square: 'квадрат',
  diamond: 'ромб',
  ring: 'кольцо'
};

export function Captcha({ onVerify }: Props) {
  const [target, setTarget] = useState<Shape>('circle');
  const [tiles, setTiles] = useState<Shape[]>(SHAPES);
  const [ok, setOk] = useState(false);
  const [wrong, setWrong] = useState(false);

  function next() {
    const t = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    setTarget(t);
    setTiles([...SHAPES].sort(() => Math.random() - 0.5));
    setOk(false);
    setWrong(false);
  }

  useEffect(() => { next(); }, []);

  const glow = useMemo(
    () => ({ boxShadow: '0 0 0 1px rgba(168,85,247,0.25), 0 8px 32px rgba(0,0,0,0.35)' }),
    []
  );

  function pick(s: Shape) {
    if (ok) return;
    if (s === target) {
      setOk(true);
      onVerify('geo-' + s + '-' + Date.now().toString(36));
    } else {
      setWrong(true);
      setTimeout(() => next(), 450);
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-purple-950/40 p-4 backdrop-blur-md" style={glow}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Проверка</p>
        {ok && <span className="text-[11px] text-purple-300">OK</span>}
      </div>
      {!ok ? (
        <>
          <p className="mb-3 text-center text-sm text-purple-100/90">
            Выбери <span className="font-medium text-white">{LABELS[target]}</span>
          </p>
          <div className={'grid grid-cols-4 gap-2 ' + (wrong ? 'opacity-60' : '')}>
            {tiles.map((s, i) => (
              <button
                key={s + i}
                type="button"
                onClick={() => pick(s)}
                className="flex h-14 items-center justify-center rounded-xl border border-white/10 bg-black/30 transition hover:border-purple-400/50 hover:bg-purple-500/15 hover:shadow-[0_0_24px_rgba(168,85,247,0.2)] active:scale-95"
              >
                <ShapeIcon shape={s} />
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-2 py-2">
          <ShapeIcon shape={target} active />
          <p className="text-xs text-purple-200/80">Проверка пройдена</p>
        </div>
      )}
    </div>
  );
}
