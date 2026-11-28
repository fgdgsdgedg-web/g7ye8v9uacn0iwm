'use client';

import { useEffect, useRef, useState } from 'react';

type Props = { onVerify: (token: string) => void };

export function Captcha({ onVerify }: Props) {
  const [val, setVal] = useState(0);
  const [ok, setOk] = useState(false);
  const [hp, setHp] = useState('');
  const started = useRef(Date.now());
  const dragging = useRef(false);

  useEffect(() => {
    started.current = Date.now();
  }, []);

  function finish(v: number) {
    if (ok) return;
    if (hp.trim().length > 0) return;
    if (Date.now() - started.current < 900) return;
    if (v < 95) return;
    setOk(true);
    onVerify('h-' + Math.random().toString(36).slice(2, 10) + '-' + Date.now().toString(36));
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#1a0b2e]/90 to-black/50 p-4">
      <label className="absolute -left-[9999px] top-0 opacity-0" aria-hidden="true">
        website
        <input tabIndex={-1} autoComplete="off" value={hp} onChange={e => setHp(e.target.value)} name="company_url" />
      </label>
      <p className="mb-3 text-center text-[11px] uppercase tracking-[0.16em] text-purple-300/80">
        {ok ? 'доступ открыт' : 'проведи ползунок'}
      </p>
      {!ok ? (
        <div className="relative h-12 rounded-full border border-purple-500/20 bg-black/40 p-1">
          <div
            className="absolute inset-y-1 left-1 rounded-full bg-gradient-to-r from-purple-600/40 to-fuchsia-500/30 transition-all"
            style={{ width: `calc(${val}% - 4px)` }}
          />
          <input
            type="range"
            min={0}
            max={100}
            value={val}
            onMouseDown={() => { dragging.current = true; }}
            onTouchStart={() => { dragging.current = true; }}
            onChange={e => {
              const v = Number(e.target.value);
              setVal(v);
              if (v >= 95 && dragging.current) finish(v);
            }}
            onMouseUp={() => finish(val)}
            onTouchEnd={() => finish(val)}
            className="relative z-10 h-full w-full cursor-grab appearance-none bg-transparent accent-purple-400 active:cursor-grabbing"
          />
        </div>
      ) : (
        <div className="flex h-12 items-center justify-center rounded-full border border-purple-400/30 bg-purple-500/10 text-xs text-purple-200">ok</div>
      )}
    </div>
  );
}
