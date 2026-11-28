'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/utils';

export function ProfileClient({ user, orders }: { user: any; orders: any[] }) {
  const [nick, setNick] = useState(user?.nick || '');
  const [msg, setMsg] = useState('');
  const [showId, setShowId] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cur, setCur] = useState('');
  const [nxt, setNxt] = useState('');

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
      setMsg(r.ok ? 'Ник сохранён' : j.error || 'Ошибка');
    } catch {
      setMsg('Сеть');
    }
    setBusy(false);
  }

  async function savePass(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch('/api/user/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ current: cur, next: nxt })
      });
      const j = await r.json();
      setMsg(r.ok ? 'Пароль изменён' : j.message || j.error || 'Ошибка');
      if (r.ok) { setCur(''); setNxt(''); }
    } catch {
      setMsg('Сеть');
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-purple-950/30 p-6 text-center">
        {user?.avatar ? (
          <img src={user.avatar} alt="" className="mx-auto mb-3 h-20 w-20 rounded-full object-cover ring-2 ring-purple-500/40" />
        ) : (
          <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-purple-500/20 text-xl">{(user?.nick || '?').slice(0, 2)}</div>
        )}
        <h1 className="text-xl font-semibold" style={{ color: user?.role?.color }}>{user?.role?.crown ? '◆ ' : ''}{user?.nick}</h1>
        {user?.role?.title && <p className="text-xs text-purple-300">{user.role.title}</p>}
        <p className="mt-2 text-sm text-purple-200">{formatMoney(user?.balance || 0)}</p>
        <p className="text-xs text-muted">Депозит {formatMoney(user?.deposit || 0)}</p>
        <div className="mt-2 text-xs text-muted">
          ID {showId ? user?.tgId : '••••' + String(user?.tgId || '').slice(-4)}{' '}
          <button type="button" className="text-purple-300 underline" onClick={() => setShowId(v => !v)}>{showId ? 'скрыть' : 'показать'}</button>
        </div>
      </div>
      {msg && <p className="text-center text-xs text-purple-200">{msg}</p>}
      <form onSubmit={saveNick} className="space-y-2 rounded-2xl border border-white/10 p-4">
        <p className="text-[11px] uppercase tracking-wider text-muted">Ник</p>
        <input value={nick} onChange={e => setNick(e.target.value)} className="input" maxLength={24} />
        <button type="submit" disabled={busy} className="btn-primary w-full">Сохранить ник</button>
      </form>
      <form onSubmit={savePass} className="space-y-2 rounded-2xl border border-white/10 p-4">
        <p className="text-[11px] uppercase tracking-wider text-muted">Сменить пароль</p>
        <input type="password" value={cur} onChange={e => setCur(e.target.value)} className="input" placeholder="Текущий" required />
        <input type="password" value={nxt} onChange={e => setNxt(e.target.value)} className="input" placeholder="Новый" required minLength={8} />
        <button type="submit" disabled={busy} className="btn-primary w-full">Обновить пароль</button>
      </form>
      {user?.refCode && (
        <div className="space-y-2 rounded-2xl border border-white/10 p-4">
          <p className="text-[11px] uppercase tracking-wider text-muted">Реф-ссылка</p>
          <p className="break-all font-mono text-xs text-purple-200">{refLink}</p>
          <p className="text-[11px] text-muted">Приглашено {user.refCount || 0} · {formatMoney(user.refEarned || 0)}</p>
          <button type="button" className="btn-ghost w-full text-xs" onClick={() => navigator.clipboard?.writeText(refLink)}>Копировать</button>
        </div>
      )}
      <div className="rounded-2xl border border-white/10 p-4">
        <p className="mb-2 text-[11px] uppercase tracking-wider text-muted">Покупки</p>
        {(orders || []).length === 0 && <p className="text-sm text-muted">Пусто</p>}
        {(orders || []).map((o: any) => (
          <div key={o.id} className="flex justify-between py-1 text-xs">
            <span className="text-muted">{o.at ? new Date(o.at).toLocaleString() : o.id}</span>
            <span>{formatMoney(o.price || 0)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
