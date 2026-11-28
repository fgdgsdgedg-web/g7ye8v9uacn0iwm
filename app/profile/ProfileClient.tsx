'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/utils';
import { Eye, EyeOff } from 'lucide-react';

export function ProfileClient({
  tgId, nick, avatar, balance, deposit, role, orders, isOwner
}: {
  tgId: string; nick: string; avatar?: string; balance: number; deposit: number;
  role?: { color?: string; font?: string; crown?: boolean };
  orders: any[];
  isOwner?: boolean;
}) {
  const [showId, setShowId] = useState(false);
  const [editNick, setEditNick] = useState(nick);
  const [msg, setMsg] = useState('');

  async function saveNick() {
    const r = await fetch('/api/user/nick', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nick: editNick.trim() })
    });
    setMsg(r.ok ? 'Сохранено' : 'Ошибка');
  }

  return (
    <div className="space-y-4">
      <div className="glass glow-border flex items-center gap-4 rounded-2xl p-5">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-elevated text-2xl ring-2 ring-purple-500/20">
          {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : <span className="text-muted">👤</span>}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {isOwner && <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-bold text-red-400">ROOT</span>}
            {role?.crown && <span className="crown-glow">👑</span>}
            <span className="truncate text-lg font-semibold" style={{ color: role?.color || undefined }}>{nick}</span>
          </div>
          <div className="mt-1 flex items-center gap-2 font-mono text-xs text-muted">
            <span>ID:</span>
            <code className="rounded bg-elevated px-1.5 py-0.5">{showId ? tgId : '••••••••'}</code>
            <button type="button" onClick={() => setShowId(v => !v)} className="text-purple-400">
              {showId ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="glass rounded-2xl p-4">
          <p className="text-[10px] uppercase tracking-wider text-muted">Баланс</p>
          <p className="mt-1 font-display text-xl font-bold text-purple-300">{formatMoney(balance)}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-[10px] uppercase tracking-wider text-muted">Депозит</p>
          <p className="mt-1 font-display text-xl font-bold">{formatMoney(deposit)}</p>
        </div>
      </div>

      <div className="glass rounded-2xl p-4 text-sm">
        <p className="text-muted">
          Пополнить: напиши{' '}
          <a href="https://t.me/NightWave_Coder" target="_blank" rel="noreferrer" className="text-purple-300 hover:underline">
            @NightWave_Coder
          </a>
        </p>
      </div>

      <div className="glass space-y-3 rounded-2xl p-4">
        <label className="text-xs text-muted">Ник на сайте</label>
        <input value={editNick} onChange={e => setEditNick(e.target.value.slice(0, 24))} className="input" />
        <button onClick={saveNick} className="btn-primary px-4 py-2 text-xs">Сохранить</button>
        {msg && <p className="text-xs text-muted">{msg}</p>}
      </div>

      <div className="glass rounded-2xl p-4">
        <h2 className="mb-3 text-sm font-semibold text-purple-300">История покупок</h2>
        {orders.length === 0 ? (
          <p className="text-xs text-muted">Пока пусто</p>
        ) : (
          <div className="space-y-2">
            {orders.map((o: any) => (
              <div key={o.id} className="flex justify-between rounded-xl bg-elevated/50 px-3 py-2 text-xs">
                <span className="font-mono text-muted">{o.productId}</span>
                <span className="text-purple-300">{o.price <= 0 ? 'Free' : formatMoney(o.price)}</span>
                <span className="text-muted">{o.at ? new Date(o.at).toLocaleDateString() : ''}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
