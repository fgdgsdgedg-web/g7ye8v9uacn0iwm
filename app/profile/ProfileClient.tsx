'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/utils';
import { ProfileCard } from '@/components/ProfileCard';

export function ProfileClient({ user, orders }: { user: any; orders: any[] }) {
  const [nick, setNick] = useState(user?.nick || '');
  const [msg, setMsg] = useState('');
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
      setMsg(r.ok ? 'Ник сохранён' : j.message || j.error || 'Ошибка');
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
      if (r.ok) {
        setCur('');
        setNxt('');
      }
    } catch {
      setMsg('Сеть');
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <ProfileCard
        nick={user?.nick || ''}
        avatar={user?.avatar || user?.avatarUrl}
        tgId={String(user?.tgId || '')}
        balance={formatMoney(user?.balance || 0)}
        deposit={formatMoney(user?.deposit || 0)}
        role={user?.role}
      />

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
          <p className="text-[11px] text-muted">
            Приглашено {user.refCount || 0} · заработано {formatMoney(user.refEarned || 0)}
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-white/10 p-4">
        <p className="mb-2 text-[11px] uppercase tracking-wider text-muted">Покупки</p>
        {(orders || []).length === 0 && <p className="text-sm text-muted">Пока пусто</p>}
        {(orders || []).map((o: any) => (
          <div key={o.id} className="border-b border-white/5 py-2 text-xs">
            {o.productId} · {formatMoney(o.price || 0)} · {o.at ? new Date(o.at).toLocaleString() : ''}
          </div>
        ))}
      </div>
    </div>
  );
}
