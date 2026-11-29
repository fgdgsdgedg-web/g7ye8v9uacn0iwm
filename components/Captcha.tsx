'use client';

import { useState } from 'react';

export function Captcha({ onPass }: { onPass: () => void }) {
  const [a] = useState(() => Math.floor(Math.random() * 10) + 1);
  const [b] = useState(() => Math.floor(Math.random() * 10) + 1);
  const [val, setVal] = useState('');
  const [err, setErr] = useState('');

  function check() {
    if (Number(val) === a + b) onPass();
    else setErr('Неверно');
  }

  return (
    <div className="space-y-2 rounded-xl border border-[var(--border)] p-3">
      <p className="text-sm">Сколько будет {a} + {b}?</p>
      <input value={val} onChange={e => setVal(e.target.value)} className="input" placeholder="Ответ" />
      {err && <p className="text-xs text-red-400">{err}</p>}
      <button type="button" className="btn-primary text-xs" onClick={check}>Проверить</button>
    </div>
  );
}
