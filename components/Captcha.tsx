'use client';

import { useEffect, useState } from 'react';

type Props = { onVerify: (token: string) => void };

export function Captcha({ onVerify }: Props) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [ans, setAns] = useState('');
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState(false);

  function next() {
    setA(2 + Math.floor(Math.random() * 8));
    setB(1 + Math.floor(Math.random() * 9));
    setAns('');
    setOk(false);
    setErr(false);
  }

  useEffect(() => { next(); }, []);

  function check() {
    if (parseInt(ans, 10) === a + b) {
      setOk(true);
      setErr(false);
      onVerify('ok');
    } else {
      setErr(true);
      next();
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="mb-2 text-[11px] uppercase tracking-wider text-muted">Проверка</p>
      {ok ? (
        <p className="text-xs text-green-400">Готово</p>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm text-purple-200">{a} + {b} =</span>
          <input
            type="text"
            inputMode="numeric"
            value={ans}
            onChange={e => setAns(e.target.value.replace(/\D/g, ''))}
            className="input !w-20 !py-2"
            placeholder="?"
          />
          <button type="button" onClick={check} className="btn-primary !px-3 !py-2 text-xs">OK</button>
          {err && <span className="text-[10px] text-red-400">ещё раз</span>}
        </div>
      )}
    </div>
  );
}
