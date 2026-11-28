'use client';

import { useMemo, useState } from 'react';
import { formatMoney } from '@/lib/utils';

type Tab = 'users' | 'products' | 'visitors' | 'logs' | 'broadcast' | 'settings' | 'refs' | 'stats';

const ICONS = [
  { id: '', label: 'нет' },
  { id: 'crown', label: 'корона' },
  { id: 'hammer', label: 'молот' },
  { id: 'star', label: 'звезда' },
  { id: 'partner', label: 'партнёр' },
  { id: 'root', label: 'ROOT' }
];

const COLORS = ['', '#a78bfa', '#f472b6', '#34d399', '#fbbf24', '#60a5fa', '#f87171', '#e2e8f0'];

function flag(country?: string) {
  if (!country || country.length !== 2) return null;
  const code = country.toUpperCase();
  const a = 0x1f1e6 + (code.charCodeAt(0) - 65);
  const b = 0x1f1e6 + (code.charCodeAt(1) - 65);
  try {
    return String.fromCodePoint(a, b);
  } catch {
    return code;
  }
}

export function AdminClient({ users, products, logs, settings, visitors }: any) {
  const [tab, setTab] = useState<Tab>('users');
  const [note, setNote] = useState('');
  const [banReason, setBanReason] = useState('Нарушение правил');
  const [broadcast, setBroadcast] = useState('');
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<any | null>(null);
  const [editNick, setEditNick] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editColor, setEditColor] = useState('');
  const [editIcon, setEditIcon] = useState('');
  const [editCrown, setEditCrown] = useState(false);
  const [editPass, setEditPass] = useState('');
  const [customDelta, setCustomDelta] = useState('10');

  const registered = useMemo(() => users || [], [users]);

  const stats = useMemo(() => {
    const byActor: Record<string, number> = {};
    for (const l of logs || []) {
      const a = l.actor || 'unknown';
      byActor[a] = (byActor[a] || 0) + 1;
    }
    const top = Object.entries(byActor).sort((a, b) => b[1] - a[1]).slice(0, 12);
    return {
      users: registered.length,
      products: (products || []).length,
      visitors: (visitors || []).length,
      logs: (logs || []).length,
      banned: registered.filter((u: any) => u.banned).length,
      top
    };
  }, [logs, registered, products, visitors]);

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
      setTimeout(() => location.reload(), 450);
      return true;
    } catch {
      setMsg('Сеть');
      setBusy(false);
      return false;
    }
  }

  function openUser(u: any) {
    setOpen(u);
    setEditNick(u.nick || '');
    setEditTitle(u.role?.title || '');
    setEditColor(u.role?.color || '');
    setEditIcon(u.role?.icon || '');
    setEditCrown(!!u.role?.crown);
    setEditPass('');
  }

  async function saveUserPanel() {
    if (!open) return;
    await api('/api/admin/user', {
      tgId: open.tgId,
      nick: editNick,
      role: { title: editTitle, color: editColor, icon: editIcon, crown: editCrown },
      password: editPass || undefined
    });
  }

  async function adjustBalance(tgId: string, delta: number) {
    await api('/api/admin/balance', { tgId, delta, note });
  }

  async function banUser(tgId: string, banned: boolean, digitalKey?: string) {
    await api('/api/admin/ban', { tgId, banned, reason: banReason, digitalKey });
  }

  async function sendBroadcast(toAll: boolean) {
    setBusy(true);
    const ids = toAll ? [] : Object.keys(selected).filter(k => selected[k]);
    const r = await fetch('/api/admin/broadcast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toAll ? { text: broadcast, to: 'all' } : { text: broadcast, ids })
    });
    const j = await r.json();
    setMsg(r.ok ? `Отправлено ${j.sent}/${j.total || j.sent}` : 'Ошибка');
    setBusy(false);
  }

  async function saveProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const images = String(fd.get('images') || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 8);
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
    { id: 'stats', label: 'Статы' },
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
      {msg && <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-200">{msg}</div>}
      <div className="flex flex-wrap gap-2">
        {tabs.map(t => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} className={'rounded-xl px-3 py-2 text-xs font-medium transition ' + (tab === t.id ? 'bg-purple-600/30 text-purple-100' : 'bg-white/5 text-muted hover:bg-white/10')}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'stats' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[['Юзеры', stats.users], ['Товары', stats.products], ['Гости', stats.visitors], ['Логи', stats.logs], ['Баны', stats.banned]].map(([k, v]) => (
            <div key={String(k)} className="rounded-2xl border border-white/10 bg-gradient-to-br from-purple-500/10 to-black/30 p-4">
              <div className="text-[11px] uppercase tracking-wider text-muted">{k}</div>
              <div className="mt-1 text-2xl font-semibold text-purple-100">{v}</div>
            </div>
          ))}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:col-span-2">
            <div className="mb-2 text-[11px] uppercase tracking-wider text-muted">Активность в логах</div>
            {stats.top.map(([actor, n]: any) => (
              <div key={actor} className="mb-1 flex items-center gap-2 text-xs">
                <span className={'w-28 truncate ' + (actor === 'owner' ? 'font-semibold text-purple-300' : 'text-muted')}>{actor === 'owner' ? 'Владелец' : actor}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-purple-500/70" style={{ width: `${Math.min(100, (n / (stats.top[0]?.[1] || 1)) * 100)}%` }} />
                </div>
                <span className="w-8 text-right text-purple-200">{n}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-3">
          <div className="grid gap-3 rounded-2xl border border-white/10 p-4 sm:grid-cols-2">
            <input value={note} onChange={e => setNote(e.target.value)} className="input" placeholder="Комментарий к балансу" />
            <input value={banReason} onChange={e => setBanReason(e.target.value)} className="input" placeholder="Причина бана" />
          </div>
          {registered.map((u: any) => (
            <button key={u.tgId} type="button" onClick={() => openUser(u)} className={'flex w-full flex-wrap items-center gap-3 rounded-2xl border p-4 text-left ' + (u.banned ? 'animate-pulse border-red-500/50 bg-red-500/10' : 'border-white/10 bg-white/[0.03]')}>
              {u.avatar ? <img src={u.avatar} alt="" className="h-11 w-11 rounded-full object-cover" /> : <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-500/20 text-xs">{(u.nick || '?').slice(0, 2)}</div>}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span style={{ color: u.role?.color || undefined }} className="font-medium">{(u.role?.crown || u.role?.icon === 'crown') ? '◆ ' : ''}{u.nick}</span>
                  {u.role?.title && <span className="rounded bg-white/10 px-1.5 text-[10px]">{u.role.title}</span>}
                  {u.banned && <span className="text-[10px] font-bold text-red-400">BAN</span>}
                </div>
                <div className="text-[11px] text-muted">{u.device?.country ? flag(u.device.country) + ' ' : ''}ID {u.tgId} · {formatMoney(u.balance || 0)}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-4">
          <form onSubmit={saveProduct} className="space-y-3 rounded-2xl border border-white/10 p-4">
            <input name="title" placeholder="Название" className="input" required />
            <textarea name="description" placeholder="Описание" className="input min-h-[70px]" />
            <div className="grid gap-2 sm:grid-cols-2">
              <input name="price" type="number" step="0.01" placeholder="Цена" className="input" />
              <input name="category" placeholder="Категория" className="input" />
            </div>
            <select name="stockStatus" className="input">
              <option value="in_stock">В наличии</option>
              <option value="preorder">Под заказ</option>
              <option value="out">Нет</option>
            </select>
            <textarea name="images" placeholder="URL картинок" className="input min-h-[60px]" />
            <input name="reviewUrl" placeholder="Обзор" className="input" />
            <input name="notifyTgId" placeholder="TG ID уведа" className="input" />
            <input name="sellerNick" placeholder="By" className="input" />
            <textarea name="instruction" placeholder="Инструкция" className="input min-h-[70px]" />
            <button type="submit" disabled={busy} className="btn-primary w-full">Сохранить</button>
          </form>
          {(products || []).map((p: any) => (
            <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-white/10 p-4">
              <div className="min-w-0 flex-1">
                <div className="font-medium">{p.title}</div>
                <div className="text-xs text-muted">{formatMoney(p.price || 0)}</div>
              </div>
              <button type="button" onClick={() => deleteProduct(p.id)} className="text-[10px] text-red-300">Удалить</button>
            </div>
          ))}
        </div>
      )}

      {tab === 'visitors' && (
        <div className="max-h-[70vh] space-y-2 overflow-y-auto">
          {(visitors || []).slice(0, 200).map((v: any) => (
            <div key={v.digitalKey || v.ip} className="rounded-xl border border-white/10 p-3 text-xs">
              <div className="font-mono text-[10px] text-purple-300">{v.digitalKey}</div>
              <div className="text-muted">{v.country ? flag(v.country) + ' ' : ''}{v.deviceType} · {v.os} · {v.ip}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'refs' && (
        <div className="space-y-2">
          {registered.filter((u: any) => (u.refCount || 0) > 0).map((u: any) => (
            <div key={u.tgId} className="rounded-xl border border-white/10 p-3 text-sm">{u.nick} · {u.refCount} · {formatMoney(u.refEarned || 0)}<div className="font-mono text-[10px] text-purple-300">{u.refCode}</div></div>
          ))}
        </div>
      )}

      {tab === 'logs' && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <a href="/api/admin/logs?format=csv" className="btn-ghost text-xs">CSV</a>
            <a href="/api/admin/logs?format=json" className="btn-ghost text-xs">JSON</a>
          </div>
          <div className="max-h-[65vh] space-y-1 overflow-y-auto rounded-2xl border border-white/10 p-2">
            {(logs || []).map((l: any) => (
              <div key={l.id} className="px-3 py-2 text-[11px]">
                <span className="text-muted">{l.at ? new Date(l.at).toLocaleString() : ''}</span>
                {' · '}
                <span className={l.actor === 'owner' ? 'font-bold text-purple-300' : ''}>{l.actor === 'owner' ? 'Владелец' : l.actor}</span>
                {' · '}{l.action}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'broadcast' && (
        <div className="space-y-3 rounded-2xl border border-white/10 p-4">
          <textarea value={broadcast} onChange={e => setBroadcast(e.target.value)} className="input min-h-[100px]" />
          <div className="max-h-48 space-y-1 overflow-y-auto rounded-xl border border-white/10 p-2">
            {registered.filter((u: any) => !u.banned).map((u: any) => (
              <label key={u.tgId} className="flex cursor-pointer items-center gap-2 px-2 py-1.5 text-xs">
                <input type="checkbox" checked={!!selected[u.tgId]} onChange={e => setSelected(s => ({ ...s, [u.tgId]: e.target.checked }))} />
                <span>{u.nick}</span><span className="text-muted">{u.tgId}</span>
              </label>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" disabled={busy || !broadcast.trim()} onClick={() => sendBroadcast(false)} className="btn-primary">Выбранным</button>
            <button type="button" disabled={busy || !broadcast.trim()} onClick={() => sendBroadcast(true)} className="btn-ghost">Всем</button>
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={saveSettings} className="space-y-3 rounded-2xl border border-white/10 p-4">
          <input name="cryptoBotLink" defaultValue={settings?.cryptoBotLink || ''} className="input" placeholder="Crypto bot" />
          <textarea name="cryptoAddresses" className="input min-h-[80px]" placeholder="Сеть|адрес|заметка" defaultValue={(settings?.cryptoAddresses || []).map((a: any) => [a.network, a.address, a.note || ''].join('|')).join('\n')} />
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="bannerEnabled" defaultChecked={!!settings?.banner?.enabled} /> Баннер</label>
          <input name="bannerText" defaultValue={settings?.banner?.text || ''} className="input" />
          <input name="bannerLink" defaultValue={settings?.banner?.link || ''} className="input" />
          <button type="submit" disabled={busy} className="btn-primary w-full">Сохранить</button>
        </form>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 sm:items-center" onClick={() => setOpen(null)}>
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-purple-500/30 bg-[#0c0618] p-5" onClick={e => e.stopPropagation()}>
            <div className="mb-4 flex items-start gap-3">
              {open.avatar ? <img src={open.avatar} alt="" className="h-14 w-14 rounded-full object-cover" /> : <div className="flex h-14 w-14 items-center justify-center rounded-full bg-purple-500/20">{(open.nick || '?').slice(0, 2)}</div>}
              <div className="flex-1">
                <div className="font-semibold">{open.nick}</div>
                <div className="text-xs text-muted">ID {open.tgId}</div>
                {open.banned && <div className="text-xs font-bold text-red-400">ЗАБАНЕН</div>}
              </div>
              <button type="button" onClick={() => setOpen(null)}>✕</button>
            </div>
            <div className="mb-4 space-y-1 rounded-xl border border-white/10 bg-black/30 p-3 font-mono text-[10px] text-purple-200/90">
              <div>key: {open.digitalKey || '—'}</div>
              <div>device: {open.device?.deviceType || '—'} · {open.device?.os || ''} · {open.device?.browser || ''}</div>
              <div>geo: {open.device?.country || '—'} {open.device?.city || ''} · ip {open.device?.ip || '—'}</div>
            </div>
            <div className="space-y-2">
              <input value={editNick} onChange={e => setEditNick(e.target.value)} className="input" placeholder="Ник" />
              <input value={editTitle} onChange={e => setEditTitle(e.target.value)} className="input" placeholder="Приписка" />
              <div className="flex flex-wrap gap-2">
                {COLORS.map(c => (
                  <button key={c || 'n'} type="button" onClick={() => setEditColor(c)} className={'h-7 w-7 rounded-full border ' + (editColor === c ? 'border-white' : 'border-white/20')} style={{ background: c || '#333' }} />
                ))}
              </div>
              <select value={editIcon} onChange={e => setEditIcon(e.target.value)} className="input">
                {ICONS.map(i => <option key={i.id} value={i.id}>{i.label}</option>)}
              </select>
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={editCrown} onChange={e => setEditCrown(e.target.checked)} /> Корона</label>
              <input value={editPass} onChange={e => setEditPass(e.target.value)} className="input" type="password" placeholder="Новый пароль" />
              <button type="button" disabled={busy} onClick={saveUserPanel} className="btn-primary w-full">Сохранить</button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" disabled={busy} onClick={() => adjustBalance(open.tgId, 5)} className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs text-emerald-300">+$5</button>
              <button type="button" disabled={busy} onClick={() => adjustBalance(open.tgId, 10)} className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs text-emerald-300">+$10</button>
              <button type="button" disabled={busy} onClick={() => adjustBalance(open.tgId, 25)} className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs text-emerald-300">+$25</button>
              <button type="button" disabled={busy} onClick={() => adjustBalance(open.tgId, -(Number(customDelta) || 5))} className="rounded-lg bg-red-500/15 px-3 py-1.5 text-xs text-red-300">−</button>
              <input value={customDelta} onChange={e => setCustomDelta(e.target.value)} className="input !w-20 !py-1 text-xs" />
              {!open.banned ? (
                <button type="button" disabled={busy} onClick={() => banUser(open.tgId, true, open.digitalKey)} className="rounded-lg bg-red-600/30 px-3 py-1.5 text-xs text-red-200">Бан</button>
              ) : (
                <button type="button" disabled={busy} onClick={() => banUser(open.tgId, false)} className="rounded-lg bg-emerald-600/30 px-3 py-1.5 text-xs text-emerald-200">Разбан</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
