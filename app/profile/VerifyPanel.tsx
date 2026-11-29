'use client';

import { useEffect, useState } from 'react';

export function VerifyPanel() {
  const [price, setPrice] = useState(15);
  const [verified, setVerified] = useState(false);
  const [mode, setMode] = useState<'buy' | 'celebrity' | null>(null);
  const [links, setLinks] = useState('');
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch('/api/verify')
      .then(r => r.json())
      .then(j => {
        setPrice(j.price ?? 15);
        setVerified(!!j.verified);
        if (j.application?.status) setStatus(j.application.status);
      })
      .catch(() => {});
  }, []);

  async function submit() {
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          mode === 'buy'
            ? { mode: 'buy' }
            : { mode: 'celebrity', links, reason, message }
        )
      });
      const j = await r.json();
      if (!r.ok) setMsg(j.message || j.error || 'Ошибка');
      else {
        setMsg(mode === 'buy' ? 'Галочка куплена' : 'Заявка отправлена');
        if (mode === 'buy') setVerified(true);
        else setStatus('pending');
        setMode(null);
      }
    } catch {
      setMsg('Сеть');
    }
    setBusy(false);
  }

  if (verified) {
    return (
      <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 p-4 text-sm text-cyan-100">
        ✓ Галочка активна
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-white/10 p-4">
      <p className="text-[11px] uppercase tracking-wider text-muted">Галочка</p>
      {status === 'pending' && <p className="text-xs text-amber-300">Заявка на рассмотрении</p>}
      {!mode && (
        <div className="flex flex-col gap-2">
          <button type="button" className="btn-primary" onClick={() => setMode('buy')}>
            Купить · ${price}
          </button>
          <button type="button" className="btn-ghost" onClick={() => setMode('celebrity')}>
            Я популярная личность
          </button>
        </div>
      )}
      {mode === 'buy' && (
        <div className="space-y-2">
          <p className="text-sm text-purple-200">С баланса спишется ${price}</p>
          <button type="button" disabled={busy} className="btn-primary w-full" onClick={submit}>
            Подтвердить
          </button>
          <button type="button" className="text-xs text-muted" onClick={() => setMode(null)}>
            Отмена
          </button>
        </div>
      )}
      {mode === 'celebrity' && (
        <div className="space-y-2">
          <textarea
            value={links}
            onChange={e => setLinks(e.target.value)}
            className="input min-h-[60px]"
            placeholder="Ссылки на тгк / соцсети"
            required
          />
          <textarea
            value={reason}
            onChange={e => setReason(e.target.value)}
            className="input min-h-[60px]"
            placeholder="Почему нужна галочка"
            required
          />
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            className="input min-h-[40px]"
            placeholder="Сообщение администрации (необяз.)"
          />
          <button type="button" disabled={busy} className="btn-primary w-full" onClick={submit}>
            Отправить заявку
          </button>
          <button type="button" className="text-xs text-muted" onClick={() => setMode(null)}>
            Отмена
          </button>
        </div>
      )}
      {msg && <p className="text-xs text-purple-200">{msg}</p>}
    </div>
  );
}
