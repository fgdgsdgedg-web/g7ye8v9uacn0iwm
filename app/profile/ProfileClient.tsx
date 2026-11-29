'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/utils';
import { ProfileCard } from '@/components/ProfileCard';
import { VerifyPanel } from './VerifyPanel';

export function ProfileClient({ user, orders }: { user: any; orders: any[] }) {
  const [nick, setNick] = useState(user?.nick || '');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [cur, setCur] = useState('');
  const [nxt, setNxt] = useState('');
  const [inst, setInst] = useState<any>(null);
  const [hideTop, setHideTop] = useState(!!user?.hideFromTop);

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

  async function toggleTop() {
    setBusy(true);
    const next = !hideTop;
    const r = await fetch('/api/user/top-visibility', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hide: next })
    });
    if (r.ok) setHideTop(next);
    setBusy(false);
  }

  async function openOrder(o: any) {
    setInst({ loading: true, order: o });
    try {
      const r = await fetch('/api/product/' + encodeURIComponent(o.productId));
      const j = await r.json();
      setInst({
        order: o,
        title: j.product?.title,
        instruction: j.product?.instruction || 'Нет инструкции',
        description: j.product?.description
      });
    } catch {
      setInst({ order: o, instruction: 'Не удалось загрузить' });
    }
  }

  const [totpSecret, setTotpSecret] = useState('');
  const [totpCode, setTotpCode] = useState('');
  async function setup2fa() {
    const r = await fetch('/api/user/2fa', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    const j = await r.json();
    if (j.secret) setTotpSecret(j.secret);
  }
  async function confirm2fa() {
    const r = await fetch('/api/user/2fa', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: totpCode }) });
    const j = await r.json();
    if (j.enabled) { alert('2FA включена'); setTotpSecret(''); }
    else alert(j.error || 'Ошибка');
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

      <VerifyPanel />

      <button type="button" disabled={busy} onClick={toggleTop} className="btn-ghost w-full text-xs">
        {hideTop ? 'Вернуться в топ' : 'Скрыть себя из топа'}
      </button>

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
        <button type="button" className="btn-ghost text-xs" onClick={() => { navigator.clipboard.writeText(refLink); alert('Скопировано'); }}>Копировать рефку</button>
        {user?.refCode && (
        <div className="space-y-2 rounded-2xl border border-white/10 p-4">
          <p className="text-[11px] uppercase tracking-wider text-muted">Реф-ссылка</p>
          <p className="break-all font-mono text-xs text-purple-200">{refLink}</p>
          <p className="text-[11px] text-muted">
            Приглашено {user.refCount || 0} · заработано {formatMoney(user.refEarned || 0)}
          </p>
        <div className="mt-4">
                      <div className="mt-4 space-y-2">
              <button type="button" className="btn-ghost text-xs" onClick={setup2fa}>Настроить 2FA</button>
              {totpSecret && (
                <div className="space-y-2">
                  <p className="text-xs break-all">Секрет: {totpSecret}</p>
                  <input value={totpCode} onChange={e => setTotpCode(e.target.value)} className="input" placeholder="Код из приложения" />
                  <button type="button" className="btn-primary text-xs" onClick={confirm2fa}>Подтвердить</button>
                <button type="button" className="btn-ghost mt-4 text-xs text-red-300" onClick={async () => {
          await fetch('/api/auth/logout', { method: 'POST' });
          location.href = '/login';
        }}>Выйти</button>
      </div>
              )}
            </div>
                    </div>
                  </div>
      )}

      <div className="rounded-2xl border border-white/10 p-4">
        <p className="mb-2 text-[11px] uppercase tracking-wider text-muted">История покупок</p>
        {(orders || []).length === 0 && <p className="text-sm text-muted">Пока пусто</p>}
        {(orders || []).map((o: any) => (
          <button
            key={o.id}
            type="button"
            onClick={() => openOrder(o)}
            className="block w-full border-b border-white/5 py-2 text-left text-xs hover:bg-white/5"
          >
            <span className="text-purple-200">{o.productId}</span>
            {' · '}{formatMoney(o.price || 0)}
            {' · '}{o.at ? new Date(o.at).toLocaleString() : ''}
            <span className="ml-2 text-purple-400 underline">инструкция</span>
          </button>
        ))}
      </div>

      {inst && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setInst(null)}>
          <div className="max-h-[80vh] w-full max-w-md overflow-y-auto rounded-3xl border border-purple-500/30 bg-[#0d0818] p-5" onClick={e => e.stopPropagation()}>
            <p className="mb-2 font-medium">{inst.title || inst.order?.productId}</p>
            {inst.loading ? (
              <p className="text-sm text-muted">…</p>
            ) : (
              <pre className="whitespace-pre-wrap text-sm text-purple-100">{inst.instruction}</pre>
            )}
            <button type="button" className="btn-ghost mt-4 w-full" onClick={() => setInst(null)}>Закрыть</button>
          </div>
        </div>
      )}
    </div>
  );
}
