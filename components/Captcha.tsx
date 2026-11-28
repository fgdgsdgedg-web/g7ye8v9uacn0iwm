'use client';

import { useEffect, useState } from 'react';

type Props = { onVerify: (token: string) => void };

const TILES = [
  { id: 'fox', emoji: '🦊', label: 'лис' },
  { id: 'wolf', emoji: '🐺', label: 'волк' },
  { id: 'cat', emoji: '🐱', label: 'кот' },
  { id: 'dog', emoji: '🐶', label: 'пёс' },
  { id: 'bunny', emoji: '🐰', label: 'крол' },
  { id: 'bear', emoji: '🐻', label: 'медв' }
];

export function Captcha({ onVerify }: Props) {
  const [target, setTarget] = useState(TILES[0]);
  const [order, setOrder] = useState(TILES);
  const [ok, setOk] = useState(false);
  const [shake, setShake] = useState(false);

  function reshuffle() {
    const t = TILES[Math.floor(Math.random() * TILES.length)];
    setTarget(t);
    setOrder([...TILES].sort(() => Math.random() - 0.5));
    setOk(false);
  }

  useEffect(() => { reshuffle(); }, []);

  function pick(id: string) {
    if (ok) return;
    if (id === target.id) {
      setOk(true);
      onVerify('furry-' + id + '-' + Date.now());
    } else {
      setShake(true);
      setTimeout(() => { setShake(false); reshuffle(); }, 400);
    }
  }

  return (
    <div className={'rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-black/40 p-4 ' + (shake ? 'animate-pulse' : '')}>
      <p className="mb-3 text-center text-xs text-purple-200/90">
        {ok ? 'Проверка пройдена' : <>Нажми на: <span className="font-semibold text-purple-100">{target.label}</span> {target.emoji}</>}
      </p>
      {ok ? (
        <div className="flex justify-center text-2xl">✓</div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {order.map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => pick(t.id)}
              className="flex h-14 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-2xl transition hover:border-purple-400/40 hover:bg-purple-500/20 hover:shadow-[0_0_20px_rgba(168,85,247,0.25)]"
            >
              {t.emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
