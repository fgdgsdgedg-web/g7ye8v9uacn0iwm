'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/utils';

export function AdminClient({ users, products, logs, settings, visitors }: any) {
  const [tab, setTab] = useState<'users' | 'products' | 'logs' | 'settings' | 'visitors' | 'broadcast'>('users');
  const [note, setNote] = useState('');
  const [banReason, setBanReason] = useState('Нарушение правил');
  const [broadcast, setBroadcast] = useState('');
  const [broadcastTo, setBroadcastTo] = useState('all');
  const [msg, setMsg] = useState('');

  async function adjustBalance(tgId: string, delta: number) {
    const r = await fetch('/api/admin/balance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tgId, delta, note })
    });
    setMsg(r.ok ? 'Баланс обновлён, юзеру ушло уведомление' : 'Ошибка');
    if (r.ok) setTimeout(() => location.reload(), 600);
  }

  async function banUser(tgId: string, banned: boolean, digitalKey?: string) {
    const r = await fetch('/api/admin/ban', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tgId, banned, reason: banReason, digitalKey })
    });
    setMsg(r.ok ? (banned ? 'Забанен' : 'Разбан') : 'Ошибка');
    if (r.ok) setTimeout(() => location.reload(), 600);
  }

  async function sendBroadcast() {
    const r = await fetch('/api/admin/broadcast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: broadcast, to: broadcastTo })
    });
    const j = await r.json();
    setMsg(r.ok ? 'Отправлено: ' + j.sent : 'Ошибка');
  }

  async function saveProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      title: String(fd.get('title') || ''),
      description: String(fd.get('description') || ''),
      price: Number(fd.get('price') || 0),
      instruction: String(fd.get('instruction') || ''),
      image: String(fd.get('image') || ''),
      category: String(fd.get('category') || ''),
      stockStatus: String(fd.get('stockStatus') || 'in_stock'),
      notifyTgId: String(fd.get('notifyTgId') || ''),
      sellerNick: String(fd.get('sellerNick') || ''),
      enabled: true
    };
    const r = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    setMsg(r.ok ? 'Товар сохранён' : 'Ошибка товара (проверь API products)');
    if (r.ok) setTimeout(() => location.reload(), 600);
  }

  const tabs = [
    { id: 'users' as const, label: 'Юзеры' },
    { id: 'products' as const, label: 'Товары' },
    { id: 'visitors' as const, label: 'Гости' },
    { id: 'broadcast' as const, label: 'Рассылка' },
    { id: 'logs' as const, label: 'Логи' },
    { id: 'settings' as const, label: 'Настройки' }
  ];

  return (
    <div>
      {msg && <p className="mb-4 text-xs text-purple-300">{msg}</p>}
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
        <div className="space-y-3">
          <div className="glass space-y-2 rounded-xl p-3">
            <label className="text-[10px] text-muted">Комментарий к пополнению (уходит в TG)</label>
            <input value={note} onChange={e => setNote(e.target.value)} className="input" placeholder="Оплата USDT …" />
            <label className="text-[10px] text-muted">Причина бана</label>
            <input value={banReason} onChange={e => setBanReason(e.target.value)} className="input" />
          </div>
          {(users || []).map((u: any) => (
            <div key={u.tgId} className="glass flex flex-wrap items-center gap-2 rounded-xl p-4">
              <div className="min-w-0 flex-1">
                <div className="font-medium">
                  {u.nick} {u.banned && <span className="text-red-400">BAN</span>}
                  {u.role?.crown && ' 👑'}
                </div>
                <div className="text-[11px] text-muted">ID {u.tgId}</div>
                <div className="text-[11px] text-purple-300">{formatMoney(u.balance || 0)} · деп {formatMoney(u.deposit || 0)}</div>
              </div>
              <button onClick={() => adjustBalance(u.tgId, 5)} className="rounded-lg bg-green-500/15 px-2 py-1 text-[10px] text-green-400">+$5</button>
              <button onClick={() => adjustBalance(u.tgId, 10)} className="rounded-lg bg-green-500/15 px-2 py-1 text-[10px] text-green-400">+$10</button>
              <button onClick={() => adjustBalance(u.tgId, -5)} className="rounded-lg bg-red-500/15 px-2 py-1 text-[10px] text-red-400">-$5</button>
              {!u.banned ? (
                <button onClick={() => banUser(u.tgId, true, u.digitalKey)} className="rounded-lg bg-red-600/20 px-2 py-1 text-[10px] text-red-300">Бан</button>
              ) : (
                <button onClick={() => banUser(u.tgId, false)} className="rounded-lg bg-green-600/20 px-2 py-1 text-[10px] text-green-300">Разбан</button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-4">
          <form onSubmit={saveProduct} className="glass space-y-3 rounded-2xl p-4">
            <p className="text-sm font-semibold text-purple-300">Добавить товар</p>
            <input name="title" placeholder="Название" className="input" required />
            <textarea name="description" placeholder="Описание" className="input min-h-[60px]" />
            <input name="price" type="number" step="0.01" placeholder="Цена USD (0 = free)" className="input" />
            <input name="image" placeholder="URL картинки" className="input" />
            <input name="category" placeholder="Категория" className="input" />
            <select name="stockStatus" className="input">
              <option value="in_stock">В наличии</option>
              <option value="preorder">Под заказ</option>
              <option value="out">Нет в наличии</option>
            </select>
            <input name="notifyTgId" placeholder="TG ID для уведов о покупке" className="input" />
            <input name="sellerNick" placeholder="By / ник продавца" className="input" />
            <textarea name="instruction" placeholder="Инструкция после покупки" className="input min-h-[60px]" />
            <button type="submit" className="btn-primary w-full">Сохранить товар</button>
          </form>
          {(products || []).map((p: any) => (
            <div key={p.id} className="glass rounded-xl p-3 text-sm">
              <div className="font-medium">{p.title}</div>
              <div className="text-xs text-muted">
                {p.price <= 0 ? 'Free' : formatMoney(p.price)} · {p.category || '—'} · notify {p.notifyTgId || '—'}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'visitors' && (
        <div className="max-h-[70vh] space-y-2 overflow-y-auto">
          {(visitors || []).slice(0, 100).map((v: any) => (
            <div key={v.digitalKey} className="glass rounded-xl p-3 text-xs">
              <div className="font-mono text-purple-400">{v.digitalKey}</div>
              <div className="text-muted">{v.deviceType} · {v.os} · {v.browser} · {v.ip} · {v.country}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'broadcast' && (
        <div className="glass space-y-3 rounded-2xl p-4">
          <textarea value={broadcast} onChange={e => setBroadcast(e.target.value)} className="input min-h-[100px]" placeholder="Текст рассылки" />
          <input value={broadcastTo} onChange={e => setBroadcastTo(e.target.value)} className="input" placeholder="all или tg id" />
          <button onClick={sendBroadcast} className="btn-primary w-full">Отправить в бота</button>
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
