'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/utils';

export function ProfileClient({ user, orders }: { user: any; orders: any[] }) {
  const [nick, setNick] = useState(user?.nick || '');
  const [msg, setMsg] = useState('');
  const [showId, setShowId] = useState(false);
  const [busy, setBusy] = useState(false);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const refLink = user?.refCode ? `${origin}/login?ref=${user.refCode}` : '';

  async function saveNick(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch('/api/user/nick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nick })
      });
      const j = await r.json();
      if (!r.ok) {
        setMsg(j.error || 'Ошибка');
        setBusy(false);
        return;
      }
      setMsg('Ник сохранён');
      setBusy(false);
    } catch {
      setMsg('Сеть');
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-purple-950/30 p-6 text-center shadow-[0_0_40px_rgba(168,85,247,0.12)]">
        {user?.avatar ? (
          <img src={user.avatar} alt="" className="mx-auto mb-3 h-20 w-20 rounded-full object-cover ring-2 ring-purple-500/40" />
        ) : (
          <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-purple-500/20 text-xl text-purple-200">
            {(user?.nick || '?').slice(0, 2)}
          </div>
        )}
        <h1 className="text-xl font-semibold">{user?.nick}</h1>
        <p className="mt-1 text-sm text-purple-300">{formatMoney(user?.balance || 0)}</p>
        <p className="text-xs text-muted">Депозит {formatMoney(user?.deposit || 0)}</p>
        <div className="mt-3 flex items-center justify-center gap-2 text-xs text-muted">
          <span>ID {showId ? user?.tgId : '••••' + String(user?.tgId || '').slice(-4)}</span>
          <button type="button" onClick={() => setShowId(v => !v)} className="text-purple-300 underline">
            {showId ? 'скрыть' : 'показать'}
          </button>
        </div>
      </div>

      <form onSubmit={saveNick} className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <label className="text-[11px] uppercase tracking-wider text-muted">Ник на сайте</label>
        <input value={nick} onChange={e => setNick(e.target.value)} className="input" maxLength={24} />
        <button type="submit" disabled={busy} className="btn-primary w-full">Сохранить ник</button>
        {msg && <p className="text-center text-xs text-purple-200">{msg}</p>}
      </form>

      {user?.refCode && (
        <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-[11px] uppercase tracking-wider text-muted">Реф-ссылка</p>
          <p className="break-all font-mono text-xs text-purple-200">{refLink}</p>
          <p className="text-[11px] text-muted">
            Приглашено: {user.refCount || 0} · заработано {formatMoney(user.refEarned || 0)}
          </p>
          <button type="button" className="btn-ghost w-full text-xs" onClick={() => navigator.clipboard?.writeText(refLink)}>
            Копировать
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <p className="mb-2 text-[11px] uppercase tracking-wider text-muted">Покупки</p>
        <div className="space-y-2">
          {(orders || []).length === 0 && <p className="text-sm text-muted">Пока пусто</p>}
          {(orders || []).map((o: any) => (
            <div key={o.id} className="flex justify-between text-xs">
              <span className="text-muted">{o.at ? new Date(o.at).toLocaleString() : o.id}</span>
              <span>{formatMoney(o.price || 0)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
