'use client';

import { useMemo, useState } from 'react';
import { formatMoney } from '@/lib/utils';

type Tab = 'overview' | 'users' | 'products' | 'partners' | 'visitors' | 'logs' | 'mail' | 'settings';

function ago(ts?: number) {
  if (!ts) return '—';
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return s + 'с назад';
  if (s < 3600) return Math.floor(s / 60) + 'м назад';
  if (s < 86400) return Math.floor(s / 3600) + 'ч назад';
  return Math.floor(s / 86400) + 'д назад';
}

function flag(c?: string) {
  if (!c || c.length !== 2) return '';
  try {
    const u = c.toUpperCase();
    return String.fromCodePoint(0x1f1e6 + u.charCodeAt(0) - 65, 0x1f1e6 + u.charCodeAt(1) - 65);
  } catch {
    return c;
  }
}

const COLORS = ['#a78bfa', '#f472b6', '#34d399', '#fbbf24', '#60a5fa', '#f87171', '#e2e8f0', '#c084fc'];

export function AdminClient({ users = [], products = [], logs = [], settings, visitors = [], partners = [] }: any) {
  const [tab, setTab] = useState<Tab>('overview');
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [editP, setEditP] = useState<any>(null);
  const [nick, setNick] = useState('');
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('');
  const [crown, setCrown] = useState(false);
  const [pass, setPass] = useState('');
  const [note, setNote] = useState('');
  const [banReason, setBanReason] = useState('Нарушение правил');
  const [delta, setDelta] = useState('10');
  const [pTitle, setPTitle] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pCat, setPCat] = useState('');
  const [pImg, setPImg] = useState('');
  const [pInst, setPInst] = useState('');
  const [pStock, setPStock] = useState('in_stock');
  const [pNotify, setPNotify] = useState('');
  const [pSeller, setPSeller] = useState('');
  const [pReview, setPReview] = useState('');
  const [prName, setPrName] = useState('');
  const [prLink, setPrLink] = useState('');
  const [prLogo, setPrLogo] = useState('');
  const [prTitle, setPrTitle] = useState('');
  const [prColor, setPrColor] = useState('#a78bfa');
  const [mail, setMail] = useState('');
  const [pick, setPick] = useState<Record<string, boolean>>({});
  const [cryptoLink, setCryptoLink] = useState(settings?.cryptoBotLink || '');
  const [cryptoLines, setCryptoLines] = useState(
    (settings?.cryptoAddresses || []).map((a: any) => [a.network, a.address, a.note || ''].join(' | ')).join('\n')
  );
  const [bannerOn, setBannerOn] = useState(!!settings?.banner?.enabled);
  const [bannerText, setBannerText] = useState(settings?.banner?.text || '');
  const [bannerLink, setBannerLink] = useState(settings?.banner?.link || '');
  const [siteTitle, setSiteTitle] = useState(settings?.siteTitle || 'Furry Market');
  const [theme, setTheme] = useState(settings?.theme || 'default');
  const [refPercent, setRefPercent] = useState(String(settings?.refPercent ?? 10));
  const [msgBalance, setMsgBalance] = useState(settings?.messages?.balanceUpdate || '');
  const [msgBan, setMsgBan] = useState(settings?.messages?.ban || '');
  const [msgUnban, setMsgUnban] = useState(settings?.messages?.unban || '');
  const [msgLogin, setMsgLogin] = useState(settings?.messages?.loginKey || '');

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return users;
    return users.filter(
      (u: any) =>
        String(u.nick || '').toLowerCase().includes(s) ||
        String(u.tgId || '').includes(s) ||
        String(u.digitalKey || '').toLowerCase().includes(s)
    );
  }, [users, q]);

  const stats = useMemo(() => {
    const by: Record<string, number> = {};
    for (const l of logs) by[l.actor || '?'] = (by[l.actor || '?'] || 0) + 1;
    const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const totalBal = users.reduce((a: number, u: any) => a + (Number(u.balance) || 0), 0);
    const totalDep = users.reduce((a: number, u: any) => a + (Number(u.deposit) || 0), 0);
    return { users: users.length, banned: users.filter((u: any) => u.banned).length, products: products.length, visitors: visitors.length, partners: partners.length, logs: logs.length, top, totalBal, totalDep };
  }, [users, products, visitors, partners, logs]);

  async function post(url: string, body?: any, method = 'POST') {
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setMsg(j.message || j.error || 'Ошибка'); setBusy(false); return false; }
      setMsg('Сохранено');
      setTimeout(() => location.reload(), 400);
      return true;
    } catch { setMsg('Ошибка сети'); setBusy(false); return false; }
  }

  function openUser(u: any) {
    setUser(u); setNick(u.nick || ''); setTitle(u.role?.title || ''); setColor(u.role?.color || ''); setCrown(!!u.role?.crown); setPass('');
  }

  function openProduct(p: any | null) {
    setEditP(p === undefined ? null : p);
    setPTitle(p?.title || ''); setPDesc(p?.description || ''); setPPrice(p ? String(p.price) : ''); setPCat(p?.category || '');
    setPImg((p?.images || []).join('\n') || p?.image || ''); setPInst(p?.instruction || ''); setPStock(p?.stockStatus || 'in_stock');
    setPNotify(p?.notifyTgId || ''); setPSeller(p?.sellerNick || ''); setPReview(p?.reviewUrl || '');
  }

  const nav: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Обзор' }, { id: 'users', label: 'Юзеры' }, { id: 'products', label: 'Товары' },
    { id: 'partners', label: 'Партнёры' }, { id: 'visitors', label: 'Гости' }, { id: 'logs', label: 'Логи' },
    { id: 'mail', label: 'Рассылка' }, { id: 'settings', label: 'Настройки' }
  ];

  return (
    <div className="space-y-6">
      {msg && <div className="rounded-2xl border border-purple-400/30 bg-purple-500/15 px-4 py-3 text-sm text-purple-100">{msg}</div>}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5">
        {nav.map(n => (
          <button key={n.id} type="button" onClick={() => setTab(n.id)} className={'rounded-xl px-3.5 py-2 text-xs font-medium transition ' + (tab === n.id ? 'bg-purple-500/25 text-white' : 'text-muted hover:bg-white/5')}>{n.label}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[['Юзеры', stats.users], ['В бане', stats.banned], ['Товары', stats.products], ['Партнёры', stats.partners], ['Гости', stats.visitors], ['Σ баланс', formatMoney(stats.totalBal)], ['Σ депозит', formatMoney(stats.totalDep)], ['События', stats.logs]].map(([l, v]) => (
            <div key={String(l)} className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-purple-950/20 p-5">
              <div className="text-[11px] uppercase tracking-wider text-muted">{l}</div>
              <div className="mt-2 text-2xl font-semibold text-purple-100">{v}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-4">
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Поиск ник / ID" className="input" />
          {filtered.map((u: any) => (
            <button key={u.tgId} type="button" onClick={() => openUser(u)} className={'flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition hover:border-purple-400/40 ' + (u.banned ? 'animate-pulse border-red-500/40 bg-red-500/10' : 'border-white/10 bg-white/[0.03]')}>
              {u.avatar ? <img src={u.avatar} alt="" className="h-12 w-12 rounded-2xl object-cover" /> : <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/25 text-sm">{(u.nick || '?').slice(0, 2)}</div>}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span style={{ color: u.role?.color || undefined }} className="font-medium">{u.role?.crown ? '◆ ' : ''}{u.nick}</span>
                  {u.role?.title && <span className="rounded-md bg-white/10 px-1.5 text-[10px]">{u.role.title}</span>}
                  {u.banned && <span className="text-[10px] font-bold text-red-400">BAN</span>}
                </div>
                <div className="text-[11px] text-muted">{u.device?.country ? flag(u.device.country) + ' ' : ''}{formatMoney(u.balance || 0)} · деп {formatMoney(u.deposit || 0)} · онлайн {ago(u.lastSeen)}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-4">
          <button type="button" onClick={() => openProduct(null)} className="btn-primary">+ Новый товар</button>
          {products.map((p: any) => (
            <div key={p.id} className="flex gap-3 rounded-2xl border border-white/10 p-3">
              <div className="min-w-0 flex-1">
                <div className="font-medium">{p.title}</div>
                <div className="text-xs text-purple-300">{formatMoney(p.price || 0)} · views {p.views || 0}</div>
                <div className="mt-2 flex gap-3">
                  <button type="button" onClick={() => openProduct(p)} className="text-[10px] text-purple-300 underline">Изменить</button>
                  <button type="button" disabled={busy} onClick={() => post('/api/admin/products?id=' + encodeURIComponent(p.id), undefined, 'DELETE')} className="text-[10px] text-red-300 underline">Удалить</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'partners' && (
        <div className="space-y-4">
          <div className="space-y-2 rounded-3xl border border-white/10 p-4">
            <input value={prName} onChange={e => setPrName(e.target.value)} className="input" placeholder="Название" />
            <input value={prLink} onChange={e => setPrLink(e.target.value)} className="input" placeholder="Ссылка" />
            <input value={prLogo} onChange={e => setPrLogo(e.target.value)} className="input" placeholder="URL лого" />
            <input value={prTitle} onChange={e => setPrTitle(e.target.value)} className="input" placeholder="Приписка" />
            <button type="button" disabled={busy || !prName.trim()} className="btn-primary w-full" onClick={() => post('/api/admin/partners', { name: prName, link: prLink, logo: prLogo, title: prTitle, color: prColor })}>Сохранить партнёра</button>
          </div>
          {partners.map((p: any) => (
            <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-white/10 p-3">
              <div className="min-w-0 flex-1"><div className="font-medium" style={{ color: p.color }}>{p.name}</div><div className="text-[11px] text-muted">{p.title || p.link}</div></div>
              <button type="button" disabled={busy} onClick={() => post('/api/admin/partners?id=' + encodeURIComponent(p.id), undefined, 'DELETE')} className="text-[10px] text-red-300">удалить</button>
            </div>
          ))}
        </div>
      )}

      {tab === 'visitors' && (
        <div className="max-h-[70vh] space-y-2 overflow-y-auto">
          {visitors.slice(0, 200).map((v: any) => (
            <div key={v.digitalKey || v.ip} className="rounded-2xl border border-white/10 p-3 text-xs">
              <div className="font-mono text-[10px] text-purple-300">{v.digitalKey}</div>
              <div className="text-muted">{v.country ? flag(v.country) + ' ' : ''}{v.deviceType} · {v.os} · {v.ip} · {ago(v.lastSeen)}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'logs' && (
        <div className="space-y-3">
          <div className="flex gap-2"><a className="btn-ghost text-xs" href="/api/admin/logs?format=csv">CSV</a><a className="btn-ghost text-xs" href="/api/admin/logs?format=json">JSON</a></div>
          <div className="max-h-[65vh] overflow-y-auto rounded-2xl border border-white/10 bg-black/40 p-2 font-mono">
            {logs.map((l: any) => (
              <div key={l.id} className="border-b border-white/5 px-3 py-2 text-[11px]">
                <span className="text-muted">{l.at ? new Date(l.at).toLocaleString() : ''}</span>
                {' · '}<button type="button" className={l.actor === 'owner' ? 'font-bold text-purple-300' : 'text-purple-200 underline'} onClick={() => { const u = users.find((x: any) => x.tgId === l.actor); if (u) openUser(u); }}>{l.actor === 'owner' ? 'Владелец' : l.actor}</button>
                {' · '}{l.action}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'mail' && (
        <div className="space-y-3 rounded-3xl border border-white/10 p-4">
          <textarea value={mail} onChange={e => setMail(e.target.value)} className="input min-h-[100px]" />
          <div className="max-h-48 overflow-y-auto rounded-xl border border-white/10 p-2">
            {users.filter((u: any) => !u.banned).map((u: any) => (
              <label key={u.tgId} className="flex items-center gap-2 px-2 py-1.5 text-xs">
                <input type="checkbox" checked={!!pick[u.tgId]} onChange={e => setPick(s => ({ ...s, [u.tgId]: e.target.checked }))} />
                <span>{u.nick}</span>
              </label>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" disabled={busy || !mail.trim()} className="btn-primary" onClick={() => post('/api/admin/broadcast', { text: mail, ids: Object.keys(pick).filter(k => pick[k]) })}>Выбранным</button>
            <button type="button" disabled={busy || !mail.trim()} className="btn-ghost" onClick={() => post('/api/admin/broadcast', { text: mail, to: 'all' })}>Всем</button>
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="space-y-3 rounded-3xl border border-white/10 p-4">
          <input value={siteTitle} onChange={e => setSiteTitle(e.target.value)} className="input" placeholder="Название сайта" />
          <select value={theme} onChange={e => setTheme(e.target.value)} className="input">
            <option value="default">Фиолет</option>
            <option value="newyear">Новый год</option>
            <option value="halloween">Хеллоуин</option>
            <option value="dark">Тёмная</option>
            <option value="blood">Чёрно-красный</option>
            <option value="glass">Liquid glass</option>
            <option value="modern">Modern</option>
          </select>
          <input value={refPercent} onChange={e => setRefPercent(e.target.value)} className="input" placeholder="Реф %" />
          <input value={cryptoLink} onChange={e => setCryptoLink(e.target.value)} className="input" placeholder="Crypto bot" />
          <textarea value={cryptoLines} onChange={e => setCryptoLines(e.target.value)} className="input min-h-[70px]" placeholder="Сеть | адрес | заметка" />
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={bannerOn} onChange={e => setBannerOn(e.target.checked)} /> Баннер</label>
          <input value={bannerText} onChange={e => setBannerText(e.target.value)} className="input" placeholder="Текст баннера" />
          <input value={bannerLink} onChange={e => setBannerLink(e.target.value)} className="input" placeholder="Ссылка баннера" />
          <textarea value={msgBalance} onChange={e => setMsgBalance(e.target.value)} className="input min-h-[50px]" placeholder="Шаблон баланса: {delta} {balance} {note}" />
          <textarea value={msgBan} onChange={e => setMsgBan(e.target.value)} className="input min-h-[50px]" placeholder="Шаблон бана: {reason}" />
          <textarea value={msgUnban} onChange={e => setMsgUnban(e.target.value)} className="input min-h-[40px]" placeholder="Шаблон разбана" />
          <textarea value={msgLogin} onChange={e => setMsgLogin(e.target.value)} className="input min-h-[60px]" placeholder="Шаблон ключа: {mode} {title} {key} {bot}" />
          <button type="button" disabled={busy} className="btn-primary w-full" onClick={() => {
            const cryptoAddresses = cryptoLines.split('\n').map((l: string) => l.trim()).filter(Boolean).map((line: string) => {
              const parts = line.split('|').map((s: string) => s.trim());
              return { network: parts[0] || 'CRYPTO', address: parts[1] || '', note: parts[2] || '' };
            });
            post('/api/admin/settings', {
              cryptoBotLink: cryptoLink, cryptoAddresses,
              banner: { enabled: bannerOn, text: bannerText, link: bannerLink },
              siteTitle, theme, refPercent: Number(refPercent) || 10,
              messages: { balanceUpdate: msgBalance, ban: msgBan, unban: msgUnban, loginKey: msgLogin }
            });
          }}>Сохранить настройки</button>
        </div>
      )}

      {user && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 sm:items-center" onClick={() => setUser(null)}>
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-purple-500/25 bg-[#0d0818] p-5" onClick={e => e.stopPropagation()}>
            <div className="mb-3 flex items-center gap-3">
              {user.avatar ? <img src={user.avatar} alt="" className="h-14 w-14 rounded-2xl object-cover" /> : <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/25">{(user.nick || '?').slice(0, 2)}</div>}
              <div className="flex-1"><div className="font-semibold">{user.nick}</div><div className="text-xs text-muted">онлайн {ago(user.lastSeen)}</div></div>
              <button type="button" onClick={() => setUser(null)} className="text-muted">закрыть</button>
            </div>
            <div className="mb-3 space-y-1 rounded-2xl border border-white/10 bg-black/40 p-3 font-mono text-[10px] text-purple-200/85">
              <div>tg: {user.tgId}</div>
              <div className="break-all">key: {user.digitalKey || '—'}</div>
              <div>{user.device?.country ? flag(user.device.country) + ' ' : ''}{user.device?.ip || '—'}</div>
              <div>баланс {formatMoney(user.balance || 0)} · деп {formatMoney(user.deposit || 0)}</div>
            </div>
            <div className="space-y-2">
              <input value={nick} onChange={e => setNick(e.target.value)} className="input" placeholder="Ник" />
              <input value={title} onChange={e => setTitle(e.target.value)} className="input" placeholder="Приписка" />
              <div className="flex flex-wrap gap-2">{COLORS.map(c => <button key={c} type="button" onClick={() => setColor(c)} className={'h-8 w-8 rounded-full ' + (color === c ? 'ring-2 ring-white' : '')} style={{ background: c }} />)}</div>
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={crown} onChange={e => setCrown(e.target.checked)} /> Корона</label>
              <input value={pass} onChange={e => setPass(e.target.value)} type="password" className="input" placeholder="Новый пароль" />
              <button type="button" disabled={busy} className="btn-primary w-full" onClick={() => post('/api/admin/user', { tgId: user.tgId, nick, role: { title, color, crown }, password: pass || undefined })}>Сохранить</button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {[5, 10, 25].map(n => <button key={n} type="button" disabled={busy} onClick={() => post('/api/admin/balance', { tgId: user.tgId, delta: n, note })} className="rounded-xl bg-emerald-500/15 px-3 py-2 text-xs text-emerald-300">+${n}</button>)}
              <button type="button" disabled={busy} onClick={() => post('/api/admin/balance', { tgId: user.tgId, delta: -(Number(delta) || 5), note })} className="rounded-xl bg-red-500/15 px-3 py-2 text-xs text-red-300">снять</button>
              <button type="button" disabled={busy} onClick={() => post('/api/admin/balance', { tgId: user.tgId, deposit: Number(delta) || 0 })} className="rounded-xl bg-purple-500/15 px-3 py-2 text-xs text-purple-200">деп={delta}</button>
            </div>
            <input value={note} onChange={e => setNote(e.target.value)} className="input mt-2" placeholder="Коммент к балансу" />
            <input value={banReason} onChange={e => setBanReason(e.target.value)} className="input mt-2" placeholder="Текст бана (на весь экран)" />
            {!user.banned ? (
              <button type="button" disabled={busy} className="mt-2 w-full rounded-xl bg-red-600/25 py-2.5 text-sm text-red-200" onClick={() => post('/api/admin/ban', { tgId: user.tgId, banned: true, reason: banReason, digitalKey: user.digitalKey })}>Забанить</button>
            ) : (
              <button type="button" disabled={busy} className="mt-2 w-full rounded-xl bg-emerald-600/25 py-2.5 text-sm text-emerald-200" onClick={() => post('/api/admin/ban', { tgId: user.tgId, banned: false })}>Разбанить</button>
            )}
          </div>
        </div>
      )}

      {editP !== null && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 sm:items-center" onClick={() => setEditP(null)}>
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-purple-500/25 bg-[#0d0818] p-5" onClick={e => e.stopPropagation()}>
            <p className="mb-3 font-medium">{editP?.id ? 'Редактировать' : 'Новый товар'}</p>
            <div className="space-y-2">
              <input value={pTitle} onChange={e => setPTitle(e.target.value)} className="input" placeholder="Название" />
              <textarea value={pDesc} onChange={e => setPDesc(e.target.value)} className="input min-h-[60px]" placeholder="Описание" />
              <input value={pPrice} onChange={e => setPPrice(e.target.value)} className="input" placeholder="Цена" />
              <input value={pCat} onChange={e => setPCat(e.target.value)} className="input" placeholder="Категория" />
              <select value={pStock} onChange={e => setPStock(e.target.value)} className="input"><option value="in_stock">В наличии</option><option value="preorder">Под заказ</option><option value="out">Нет</option></select>
              <textarea value={pImg} onChange={e => setPImg(e.target.value)} className="input min-h-[50px]" placeholder="URL картинок" />
              <input value={pReview} onChange={e => setPReview(e.target.value)} className="input" placeholder="Обзор" />
              <input value={pNotify} onChange={e => setPNotify(e.target.value)} className="input" placeholder="TG ID уведа" />
              <input value={pSeller} onChange={e => setPSeller(e.target.value)} className="input" placeholder="By" />
              <textarea value={pInst} onChange={e => setPInst(e.target.value)} className="input min-h-[60px]" placeholder="Инструкция" />
              <button type="button" disabled={busy || !pTitle.trim()} className="btn-primary w-full" onClick={() => {
                const images = pImg.split('\n').map((s: string) => s.trim()).filter(Boolean);
                post('/api/admin/products', { id: editP?.id, title: pTitle, description: pDesc, price: Number(pPrice) || 0, category: pCat, stockStatus: pStock, images, image: images[0] || '', reviewUrl: pReview, notifyTgId: pNotify, sellerNick: pSeller, instruction: pInst, enabled: true });
              }}>Сохранить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
