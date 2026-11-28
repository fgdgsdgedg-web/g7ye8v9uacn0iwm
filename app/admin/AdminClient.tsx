'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/utils';

export function AdminClient({ users, products, logs, settings, visitors }: any) {
  const [tab, setTab] = useState<'users' | 'products' | 'logs' | 'settings' | 'visitors'>('users');

  async function adjustBalance(tgId: string, delta: number) {
    const r = await fetch('/api/admin/balance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tgId, delta })
    });
    if (r.ok) location.reload();
    else alert('Ошибка');
  }

  const tabs = [
    { id: 'users' as const, label: 'Юзеры' },
    { id: 'visitors' as const, label: 'Гости' },
    { id: 'products' as const, label: 'Товары' },
    { id: 'logs' as const, label: 'Логи' },
    { id: 'settings' as const, label: 'Настройки' }
  ];

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={'rounded-xl px-4 py-2 text-xs font-medium ' + (tab === t.id ? 'bg-purple-600/25 text-purple-300' : 'bg-elevated text-muted')}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="space-y-2">
          {(users || []).map((u: any) => (
            <div key={u.tgId} className="glass flex flex-wrap items-center gap-3 rounded-xl p-4">
              <div className="min-w-0 flex-1">
                <div className="font-medium">{u.nick} {u.banned ? '(BAN)' : ''}</div>
                <div className="text-[11px] text-muted">ID {u.tgId}</div>
              </div>
              <div className="text-xs text-purple-300">{formatMoney(u.balance || 0)}</div>
              <button onClick={() => adjustBalance(u.tgId, 5)} className="rounded-lg bg-green-500/15 px-2 py-1 text-[10px] text-green-400">+$5</button>
              <button onClick={() => adjustBalance(u.tgId, -5)} className="rounded-lg bg-red-500/15 px-2 py-1 text-[10px] text-red-400">-$5</button>
            </div>
          ))}
        </div>
      )}

      {tab === 'visitors' && (
        <div className="space-y-2 max-h-[70vh] overflow-y-auto">
          {(visitors || []).slice(0, 100).map((v: any) => (
            <div key={v.digitalKey} className="glass rounded-xl p-3 text-xs">
              <div className="font-mono text-purple-400">{v.digitalKey}</div>
              <div className="text-muted">{v.deviceType} · {v.os} · {v.browser} · {v.ip}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-2">
          <p className="text-xs text-muted">CRUD товаров — расширенная панель в след. апдейте</p>
          {(products || []).map((p: any) => (
            <div key={p.id} className="glass rounded-xl p-3 text-sm">
              {p.title} — {p.price <= 0 ? 'Free' : formatMoney(p.price)}
            </div>
          ))}
        </div>
      )}

      {tab === 'logs' && (
        <div className="max-h-[70vh] space-y-1 overflow-y-auto">
          {(logs || []).map((l: any) => (
            <div key={l.id} className="rounded-lg bg-elevated/50 px-3 py-2 text-[11px]">
              <span className="text-muted">{new Date(l.at).toLocaleString()}</span>
              {' · '}
              <span className={l.actor === 'owner' ? 'font-semibold text-purple-300' : ''}>
                {l.actor === 'owner' ? 'Владелец' : l.actor}
              </span>
              {' · '}{l.action}
            </div>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <pre className="glass overflow-auto rounded-2xl p-4 text-[10px] text-muted">
          {JSON.stringify(settings, null, 2)}
        </pre>
      )}
    </div>
  );
}
