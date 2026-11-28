'use client';

import { useMemo, useState } from 'react';
import { formatMoney } from '@/lib/utils';

type Tab = 'users' | 'products' | 'visitors' | 'logs' | 'broadcast' | 'settings' | 'refs';

export function AdminClient({ users, products, logs, settings, visitors }: any) {
  const [tab, setTab] = useState<Tab>('users');
  const [note, setNote] = useState('');
  const [banReason, setBanReason] = useState('Нарушение правил');
  const [broadcast, setBroadcast] = useState('');
  const [broadcastTo, setBroadcastTo] = useState('all');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const registered = useMemo(() => (users || []).filter((u: any) => u.secretHash || u.nick), [users]);
  const refLeaders = useMemo(
    () => [...(users || [])].filter((u: any) => (u.refCount || 0) > 0).sort((a: any, b: any) => (b.refCount || 0) - (a.refCount || 0)),
    [users]
  );

  async function api(url: string, body: any) {
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        setMsg(j.message || j.error || 'Ошибка');
        setBusy(false);
        return false;
      }
      setMsg('Готово');
      setTimeout(() => location.reload(), 500);
      return true;
    } catch {
      setMsg('Сеть');
      setBusy(false);
      return false;
    }
  }

  async function adjustBalance(tgId: string, delta: number) {
    await api('/api/admin/balance', { tgId, delta, note });
  }

  async function banUser(tgId: string, banned: boolean, digitalKey?: string) {
    await api('/api/admin/ban', { tgId, banned, reason: banReason, digitalKey });
  }

  async function sendBroadcast() {
    setBusy(true);
    const r = await fetch('/api/admin/broadcast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: broadcast, to: broadcastTo })
    });
    const j = await r.json();
    setMsg(r.ok ? `Отправлено: ${j.sent}` : 'Ошибка');
    setBusy(false);
  }

  async function saveProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const images = String(fd.get('images') || '')
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean)
      .slice(0, 8);
    await api('/api/admin/products', {
      title: String(fd.get('title') || ''),
      description: String(fd.get('description') || ''),
      price: Number(fd.get('price') || 0),
      instruction: String(fd.get('instruction') || ''),
      image: images[0] || '',
      images,
      reviewUrl: String(fd.get('reviewUrl') || ''),
      category: String(fd.get('category') || ''),
      stockStatus: String(fd.get('stockStatus') || 'in_stock'),
      notifyTgId: String(fd.get('notifyTgId') || ''),
      sellerNick: String(fd.get('sellerNick') || ''),
      enabled: true
    });
  }

  async function deleteProduct(id: string) {
    setBusy(true);
    const r = await fetch('/api/admin/products?id=' + encodeURIComponent(id), { method: 'DELETE' });
    setMsg(r.ok ? 'Удалено' : 'Ошибка');
    if (r.ok) setTimeout(() => location.reload(), 400);
    else setBusy(false);
  }

  async function saveSettings(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const addresses = String(fd.get('cryptoAddresses') || '')
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => {
        const [network, address, ...rest] = line.split('|').map(s => s.trim());
        return { network: network || 'CRYPTO', address: address || '', note: rest.join('|') || '' };
      });
    await api('/api/admin/settings', {
      cryptoBotLink: String(fd.get('cryptoBotLink') || ''),
      cryptoAddresses: addresses,
      banner: {
        enabled: fd.get('bannerEnabled') === 'on',
        text: String(fd.get('bannerText') || ''),
        link: String(fd.get('bannerLink') || '')
      }
    });
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'users', label: 'Юзеры' },
    { id: 'products', label: 'Товары' },
    { id: 'visitors', label: 'Гости' },
    { id: 'refs', label: 'Рефы' },
    { id: 'logs', label: 'Логи' },
    { id: 'broadcast', label: 'Рассылка' },
    { id: 'settings', label: 'Настройки' }
  ];

  return (
    <div className="space-y-5">
      {msg && (
        <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-200">{msg}</div>
      )}
      <div className="flex flex-wrap gap-2">
        {tabs.map(t => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} className={'rounded-xl px-4 py-2 text-xs font-medium transition ' + (tab === t.id ? 'bg-purple-600/30 text-purple-100' : 'bg-white/5 text-muted hover:bg-white/10')}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="space-y-3">
          <div className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-wider text-muted">Комментарий к балансу</label>
              <input value={note} onChange={e => setNote(e.target.value)} className="input" />
            </div>
            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-wider text-muted">Причина бана</label>
              <input value={banReason} onChange={e => setBanReason(e.target.value)} className="input" />
            </div>
          </div>
          <p className="text-xs text-muted">Зарегистрировано: {registered.length}</p>
          {registered.map((u: any) => (
            <div key={u.tgId} className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-gradient-to-r from-white/[0.04] to-purple-950/20 p-4">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                {u.avatar ? <img src={u.avatar} alt="" className="h-10 w-10 rounded-full object-cover ring-1 ring-purple-500/30" /> : <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-500/20 text-xs">{(u.nick || '?').slice(0, 2)}</div>}
                <div className="min-w-0">
                  <div className="truncate font-medium">{u.nick}{u.banned && <span className="ml-2 text-red-400">BAN</span>}</div>
                  <div className="text-[11px] text-muted">ID {u.tgId}</div>
                  <div className="text-[11px] text-purple-300">{formatMoney(u.balance || 0)} · деп {formatMoney(u.deposit || 0)}</div>
                  {u.digitalKey && <div className="truncate font-mono text-[10px] text-muted/80">{u.digitalKey}</div>}
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button disabled={busy} onClick={() => adjustBalance(u.tgId, 5)} className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[10px] text-emerald-300">+$5</button>
                <button disabled={busy} onClick={() => adjustBalance(u.tgId, 10)} className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[10px] text-emerald-300">+$10</button>
                <button disabled={busy} onClick={() => adjustBalance(u.tgId, 25)} className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[10px] text-emerald-300">+$25</button>
                <button disabled={busy} onClick={() => adjustBalance(u.tgId, -5)} className="rounded-lg bg-red-500/15 px-2.5 py-1 text-[10px] text-red-300">-$5</button>
                {!u.banned ? (
                  <button disabled={busy} onClick={() => banUser(u.tgId, true, u.digitalKey)} className="rounded-lg bg-red-600/25 px-2.5 py-1 text-[10px] text-red-200">Бан</button>
                ) : (
                  <button disabled={busy} onClick={() => banUser(u.tgId, false)} className="rounded-lg bg-emerald-600/25 px-2.5 py-1 text-[10px] text-emerald-200">Разбан</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-4">
          <form onSubmit={saveProduct} className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-sm font-semibold text-purple-200">Новый товар</p>
            <input name="title" placeholder="Название" className="input" required />
            <textarea name="description" placeholder="Описание" className="input min-h-[70px]" />
            <div className="grid gap-2 sm:grid-cols-2">
              <input name="price" type="number" step="0.01" placeholder="Цена USD" className="input" />
              <input name="category" placeholder="Категория" className="input" />
            </div>
            <select name="stockStatus" className="input">
              <option value="in_stock">В наличии</option>
              <option value="preorder">Под заказ</option>
              <option value="out">Нет в наличии</option>
            </select>
            <textarea name="images" placeholder="URL картинок (по строке)" className="input min-h-[70px]" />
            <input name="reviewUrl" placeholder="Ссылка на обзор" className="input" />
            <input name="notifyTgId" placeholder="TG ID уведов" className="input" />
            <input name="sellerNick" placeholder="By / продавец" className="input" />
            <textarea name="instruction" placeholder="Инструкция после покупки" className="input min-h-[70px]" />
            <button type="submit" disabled={busy} className="btn-primary w-full">Сохранить</button>
          </form>
          {(products || []).map((p: any) => (
            <div key={p.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 p-4">
              {p.image && <img src={p.image} alt="" className="h-14 w-14 rounded-xl object-cover" />}
              <div className="min-w-0 flex-1">
                <div className="font-medium">{p.title}</div>
                <div className="text-xs text-muted">{p.price <= 0 ? 'Free' : formatMoney(p.price)} · {p.category || '—'}</div>
              </div>
              <button type="button" onClick={() => deleteProduct(p.id)} className="rounded-lg bg-red-500/15 px-3 py-1 text-[10px] text-red-300">Удалить</button>
            </div>
          ))}
        </div>
      )}

      {tab === 'visitors' && (
        <div className="max-h-[70vh] space-y-2 overflow-y-auto">
          {(visitors || []).slice(0, 150).map((v: any) => (
            <div key={v.digitalKey || v.ip} className="rounded-xl border border-white/10 bg-black/20 p-3 text-xs">
              <div className="font-mono text-[10px] text-purple-300/90">{v.digitalKey}</div>
              <div className="mt-1 text-muted">{v.deviceType || 'device'} · {v.os} · {v.browser} · {v.ip}{v.country ? ` · ${v.country}` : ''}</div>
            </div>
          ))}
          {!(visitors || []).length && <p className="text-sm text-muted">Пока пусто — зайди на сайт</p>}
        </div>
      )}

      {tab === 'refs' && (
        <div className="space-y-2">
          {refLeaders.map((u: any) => (
            <div key={u.tgId} className="rounded-xl border border-white/10 p-3 text-sm">
              <span className="font-medium">{u.nick}</span>
              <span className="text-muted"> · {u.refCount || 0} · {formatMoney(u.refEarned || 0)}</span>
              <div className="font-mono text-[10px] text-purple-300">{u.refCode}</div>
            </div>
          ))}
          {!refLeaders.length && <p className="text-sm text-muted">Рефов нет</p>}
        </div>
      )}

      {tab === 'logs' && (
        <div className="max-h-[70vh] space-y-1 overflow-y-auto rounded-2xl border border-white/10 p-2">
          {(logs || []).map((l: any) => (
            <div key={l.id} className="rounded-lg px-3 py-2 text-[11px]">
              <span className="text-muted">{l.at ? new Date(l.at).toLocaleString() : ''}</span>
              {' · '}
              <span className={l.actor === 'owner' ? 'font-semibold text-purple-300' : ''}>{l.actor === 'owner' ? 'Владелец' : l.actor}</span>
              {' · '}{l.action}
            </div>
          ))}
          {!(logs || []).length && <p className="p-3 text-sm text-muted">Логов нет</p>}
        </div>
      )}

      {tab === 'broadcast' && (
        <div className="space-y-3 rounded-2xl border border-white/10 p-4">
          <textarea value={broadcast} onChange={e => setBroadcast(e.target.value)} className="input min-h-[120px]" />
          <input value={broadcastTo} onChange={e => setBroadcastTo(e.target.value)} className="input" placeholder="all или tg id" />
          <button type="button" disabled={busy || !broadcast.trim()} onClick={sendBroadcast} className="btn-primary w-full">Отправить</button>
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={saveSettings} className="space-y-3 rounded-2xl border border-white/10 p-4">
          <input name="cryptoBotLink" defaultValue={settings?.cryptoBotLink || ''} placeholder="Crypto bot link" className="input" />
          <textarea name="cryptoAddresses" className="input min-h-[90px]" placeholder="Сеть|адрес|заметка" defaultValue={(settings?.cryptoAddresses || []).map((a: any) => [a.network, a.address, a.note || ''].join('|')).join('\n')} />
          <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" name="bannerEnabled" defaultChecked={!!settings?.banner?.enabled} /> Баннер</label>
          <input name="bannerText" defaultValue={settings?.banner?.text || ''} className="input" placeholder="Текст баннера" />
          <input name="bannerLink" defaultValue={settings?.banner?.link || ''} className="input" placeholder="Ссылка" />
          <button type="submit" disabled={busy} className="btn-primary w-full">Сохранить</button>
        </form>
      )}
    </div>
  );
}
