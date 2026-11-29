'use client';

import { useEffect, useMemo, useState } from 'react';
import { formatMoney } from '@/lib/utils';
import { ROLE_ICONS, iconMeta } from '@/lib/icons';

type Tab = 'overview' | 'users' | 'products' | 'partners' | 'visitors' | 'logs' | 'mail' | 'tickets' | 'withdrawals' | 'settings';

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
const ICON_KEYS = Object.keys(ROLE_ICONS);

export function AdminClient({ users = [], products = [], logs: initialLogs = [], settings, visitors = [], partners = [] }: any) {
  const [tab, setTab] = useState<Tab>('overview');
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [editP, setEditP] = useState<any>(null);
  const [osint, setOsint] = useState(false);
  const [logs, setLogs] = useState(initialLogs);
  const [tickets, setTickets] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [ticket, setTicket] = useState<any>(null);
  const [reply, setReply] = useState('');
  const [nick, setNick] = useState('');
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('');
  const [crown, setCrown] = useState(false);
  const [glow, setGlow] = useState(false);
  const [icons, setIcons] = useState<string[]>([]);
  const [pass, setPass] = useState('');
  const [note, setNote] = useState('');
  const [banReason, setBanReason] = useState('Нарушение правил');
  const [customAmt, setCustomAmt] = useState('');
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
  const [prOwner, setPrOwner] = useState('');
  const [prLink, setPrLink] = useState('');
  const [prLogo, setPrLogo] = useState('');
  const [prTitle, setPrTitle] = useState('');
  const [prColor, setPrColor] = useState('#a78bfa');
  const [mail, setMail] = useState('');
  const [pick, setPick] = useState<Record<string, boolean>>({});
  const [cryptoLink, setCryptoLink] = useState(settings?.cryptoBotLink || '');
  const [cryptoLines, setCryptoLines] = useState((settings?.cryptoAddresses || []).map((a: any) => [a.network, a.address, a.note || ''].join(' | ')).join('\n'));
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
  const [msgBroadcast, setMsgBroadcast] = useState(settings?.messages?.broadcast || '');
  const [maintOn, setMaintOn] = useState(!!settings?.maintenance?.enabled);
  const [maintTitle, setMaintTitle] = useState(settings?.maintenance?.title || '');
  const [maintBody, setMaintBody] = useState(settings?.maintenance?.body || '');
  const [supportNick, setSupportNick] = useState(settings?.supportNick || 'Support');
  const [starFirst, setStarFirst] = useState(settings?.top?.starFirst !== false);
  const [showAvatars, setShowAvatars] = useState(settings?.top?.showAvatars !== false);

  useEffect(() => {
    if (tab !== 'logs') return;
    const id = setInterval(() => {
      fetch('/api/admin/logs')
        .then(r => r.json())
        .then(j => { if (Array.isArray(j.logs)) setLogs(j.logs); })
        .catch(() => {});
    }, 6000);
    return () => clearInterval(id);
  }, [tab]);

  useEffect(() => {
    if (tab === 'tickets') fetch('/api/admin/tickets').then(r => r.json()).then(j => setTickets(j.tickets || [])).catch(() => {});
    if (tab === 'withdrawals') fetch('/api/admin/withdrawals').then(r => r.json()).then(j => setWithdrawals(j.withdrawals || [])).catch(() => {});
  }, [tab]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return users;
    return users.filter((u: any) => String(u.nick || '').toLowerCase().includes(s) || String(u.tgId || '').includes(s) || String(u.digitalKey || '').toLowerCase().includes(s));
  }, [users, q]);

  const stats = useMemo(() => ({
    users: users.length,
    banned: users.filter((u: any) => u.banned).length,
    products: products.length,
    visitors: visitors.length,
    partners: partners.length,
    logs: logs.length,
    totalBal: users.reduce((a: number, u: any) => a + (Number(u.balance) || 0), 0),
    totalDep: users.reduce((a: number, u: any) => a + (Number(u.deposit) || 0), 0)
  }), [users, products, visitors, partners, logs]);

  async function post(url: string, body?: any, method = 'POST') {
    setBusy(true); setMsg('');
    try {
      const r = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setMsg(j.message || j.error || 'Ошибка ' + r.status); setBusy(false); return false; }
      setMsg('Сохранено');
      setTimeout(() => location.reload(), 500);
      return true;
    } catch { setMsg('Ошибка сети'); setBusy(false); return false; }
  }

  function openUser(u: any) {
    setUser(u); setOsint(false); setNick(u.nick || ''); setTitle(u.role?.title || ''); setColor(u.role?.color || '');
    setCrown(!!u.role?.crown); setGlow(!!u.role?.glow); setIcons([...(u.role?.icons || [])]); setPass('');
  }
  function openProduct(p: any | null) {
    setEditP(p === undefined ? null : p);
    setPTitle(p?.title || ''); setPDesc(p?.description || ''); setPPrice(p ? String(p.price) : ''); setPCat(p?.category || '');
    setPImg((p?.images || []).join('\n') || p?.image || ''); setPInst(p?.instruction || ''); setPStock(p?.stockStatus || 'in_stock');
    setPNotify(p?.notifyTgId || ''); setPSeller(p?.sellerNick || ''); setPReview(p?.reviewUrl || '');
  }
  function toggleIcon(id: string) { setIcons(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]); }
  function onFileImages(files: FileList | null) {
    if (!files?.length) return;
    Promise.all(Array.from(files).slice(0, 4).map(f => new Promise<string>(res => { const r = new FileReader(); r.onload = () => res(String(r.result || '')); r.readAsDataURL(f); }))).then(urls => {
      const existing = pImg.split('\n').map((s: string) => s.trim()).filter(Boolean);
      setPImg([...existing, ...urls].slice(0, 8).join('\n'));
    });
  }

  const nav: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Обзор' }, { id: 'users', label: 'Юзеры' }, { id: 'products', label: 'Товары' },
    { id: 'partners', label: 'Партнёры' }, { id: 'tickets', label: 'Тикеты' }, { id: 'withdrawals', label: 'Выводы' },
    { id: 'visitors', label: 'Гости' }, { id: 'logs', label: 'Логи' }, { id: 'mail', label: 'Рассылка' }, { id: 'settings', label: 'Настройки' }
  ];

  return (
    <div className="space-y-6">
      {msg && <div className="rounded-2xl border border-purple-400/30 bg-purple-500/15 px-4 py-3 text-sm text-purple-100">{msg}</div>}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5">
        {nav.map(n => (
          <button key={n.id} type="button" onClick={() => setTab(n.id)} className={'rounded-xl px-3 py-2 text-xs font-medium transition ' + (tab === n.id ? 'bg-purple-500/25 text-white' : 'text-muted hover:bg-white/5')}>{n.label}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[['Юзеры', stats.users], ['Бан', stats.banned], ['Товары', stats.products], ['Гости', stats.visitors], ['Σ баланс', formatMoney(stats.totalBal)], ['Σ деп', formatMoney(stats.totalDep)], ['Партнёры', stats.partners], ['Логи', stats.logs]].map(([l, v]) => (
            <div key={String(l)} className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-purple-950/20 p-5">
              <div className="text-[11px] uppercase tracking-wider text-muted">{l}</div>
              <div className="mt-2 text-2xl font-semibold text-purple-100">{v}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-4">
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Поиск" className="input" />
          {filtered.map((u: any) => (
            <button key={u.tgId} type="button" onClick={() => openUser(u)} className={'flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left ' + (u.banned ? 'border-red-500/40 bg-red-500/10' : 'border-white/10 bg-white/[0.03]')}>
              {u.avatar ? <img src={u.avatar} alt="" className="h-12 w-12 rounded-2xl object-cover" /> : <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/25 text-sm">{(u.nick || '?').slice(0, 2)}</div>}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={u.role?.glow || u.role?.crown ? 'nick-glow font-medium' : 'font-medium'} style={{ color: u.role?.color }}>{u.role?.crown ? '◆ ' : ''}{u.nick}</span>
                  {(u.role?.icons || []).map((id: string) => { const m = iconMeta(id); return <span key={id} className="badge-icon" style={{ color: m.color }}>{m.symbol}</span>; })}
                  {u.role?.title && <span className="rounded-md bg-white/10 px-1.5 text-[10px]">{u.role.title}</span>}
                  {u.banned && <span className="text-[10px] font-bold text-red-400">BAN</span>}
                </div>
                <div className="text-[11px] text-muted">{u.device?.country ? flag(u.device.country) + ' ' : ''}{formatMoney(u.balance || 0)} · деп {formatMoney(u.deposit || 0)} · {ago(u.lastSeen)}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-4">
          <button type="button" onClick={() => openProduct(null)} className="btn-primary">+ Новый товар</button>
          {products.map((p: any) => (
            <div key={p.id} className="rounded-2xl border border-white/10 p-3">
              <div className="font-medium">{p.title}</div>
              <div className="text-xs text-purple-300">{formatMoney(p.price || 0)} · views {p.views || 0}</div>
              <div className="mt-2 flex gap-3">
                <button type="button" onClick={() => openProduct(p)} className="text-[10px] text-purple-300 underline">Изменить</button>
                <button type="button" disabled={busy} onClick={() => post('/api/admin/products?id=' + encodeURIComponent(p.id), undefined, 'DELETE')} className="text-[10px] text-red-300 underline">Удалить</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'partners' && (
        <div className="space-y-4">
          <div className="space-y-2 rounded-3xl border border-white/10 p-4">
            <input value={prOwner} onChange={e => setPrOwner(e.target.value)} className="input" placeholder="Твоё название" />
            <input value={prName} onChange={e => setPrName(e.target.value)} className="input" placeholder="Партнёр" />
            <input value={prLink} onChange={e => setPrLink(e.target.value)} className="input" placeholder="Ссылка" />
            <input value={prLogo} onChange={e => setPrLogo(e.target.value)} className="input" placeholder="Лого URL" />
            <input value={prTitle} onChange={e => setPrTitle(e.target.value)} className="input" placeholder="Приписка" />
            <button type="button" disabled={busy || !prName.trim()} className="btn-primary w-full" onClick={() => post('/api/admin/partners', { name: prName, partnerName: prName, ownerName: prOwner, link: prLink, logo: prLogo, title: prTitle, color: prColor })}>Сохранить</button>
          </div>
          {partners.map((p: any) => (
            <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-white/10 p-3">
              <div className="min-w-0 flex-1"><div className="font-medium" style={{ color: p.color }}>{p.ownerName || '—'} × {p.partnerName || p.name}</div><div className="text-[11px] text-muted">{p.title || p.link}</div></div>
              <button type="button" disabled={busy} onClick={() => post('/api/admin/partners?id=' + encodeURIComponent(p.id), undefined, 'DELETE')} className="text-[10px] text-red-300">удалить</button>
            </div>
          ))}
        </div>
      )}

      {tab === 'tickets' && (
        <div className="space-y-3">
          <input value={supportNick} onChange={e => setSupportNick(e.target.value)} className="input" placeholder="Ник поддержки" />
          <button type="button" className="btn-ghost text-xs" onClick={() => post('/api/admin/settings', { supportNick })}>Сохранить ник</button>
          {tickets.map((t: any) => (
            <button key={t.id} type="button" onClick={() => setTicket(t)} className="flex w-full justify-between rounded-2xl border border-white/10 p-3 text-left text-sm">
              <span>{t.nick} · {t.subject}</span><span className="text-[10px] text-muted">{t.status}</span>
            </button>
          ))}
          {tickets.length === 0 && <p className="text-sm text-muted">Тикетов нет</p>}
        </div>
      )}

      {tab === 'withdrawals' && (
        <div className="space-y-3">
          {withdrawals.map((w: any) => (
            <div key={w.id} className="rounded-2xl border border-white/10 p-3 text-sm">
              <div className="font-medium">{w.nick} · ${w.amount} ({w.kind})</div>
              <div className="text-[11px] text-muted">{w.status} · {w.tgId}</div>
              {w.status === 'pending' && (
                <div className="mt-2 flex gap-2">
                  <button type="button" className="rounded-xl bg-emerald-500/20 px-3 py-1.5 text-xs text-emerald-300" onClick={() => post('/api/admin/withdrawals', { id: w.id, action: 'approve' })}>Принять</button>
                  <button type="button" className="rounded-xl bg-red-500/20 px-3 py-1.5 text-xs text-red-300" onClick={() => post('/api/admin/withdrawals', { id: w.id, action: 'reject' })}>Отклонить</button>
                </div>
              )}
            </div>
          ))}
          {withdrawals.length === 0 && <p className="text-sm text-muted">Заявок нет</p>}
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
          <span className="text-[10px] text-muted">live 6с</span>
          <div className="max-h-[65vh] overflow-y-auto rounded-2xl border border-white/10 bg-black/50 p-2 font-mono">
            {logs.map((l: any) => (
              <div key={l.id} className="border-b border-white/5 px-3 py-2 text-[11px]">
                <span className="text-muted">{l.at ? new Date(l.at).toLocaleString() : ''}</span>
                {' · '}<button type="button" className={l.actor === 'owner' ? 'font-bold text-purple-300' : 'underline'} onClick={() => { const u = users.find((x: any) => x.tgId === l.actor); if (u) openUser(u); }}>{l.actor === 'owner' ? 'Владелец' : l.actor}</button>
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
          <input value={siteTitle} onChange={e => setSiteTitle(e.target.value)} className="input" placeholder="Title сайта" />
          <select value={theme} onChange={e => setTheme(e.target.value)} className="input">
            <option value="default">Фиолет</option><option value="newyear">Новый год</option><option value="halloween">Хеллоуин</option>
            <option value="dark">Тёмная</option><option value="blood">Blood</option><option value="glass">Glass</option><option value="modern">Modern</option>
          </select>
          <input value={refPercent} onChange={e => setRefPercent(e.target.value)} className="input" placeholder="Реф %" />
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={starFirst} onChange={e => setStarFirst(e.target.checked)} /> ★ 1 место</label>
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={showAvatars} onChange={e => setShowAvatars(e.target.checked)} /> Аватарки в топе</label>
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={maintOn} onChange={e => setMaintOn(e.target.checked)} /> Техработы</label>
          <input value={maintTitle} onChange={e => setMaintTitle(e.target.value)} className="input" placeholder="Заголовок техработ" />
          <textarea value={maintBody} onChange={e => setMaintBody(e.target.value)} className="input min-h-[50px]" placeholder="Текст техработ" />
          <input value={cryptoLink} onChange={e => setCryptoLink(e.target.value)} className="input" placeholder="Crypto bot" />
          <textarea value={cryptoLines} onChange={e => setCryptoLines(e.target.value)} className="input min-h-[50px]" placeholder="Сеть | адрес" />
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={bannerOn} onChange={e => setBannerOn(e.target.checked)} /> Баннер</label>
          <input value={bannerText} onChange={e => setBannerText(e.target.value)} className="input" placeholder="Баннер текст" />
          <textarea value={msgBroadcast} onChange={e => setMsgBroadcast(e.target.value)} className="input min-h-[45px]" placeholder="Шаблон рассылки {{text}}" />
          <textarea value={msgBalance} onChange={e => setMsgBalance(e.target.value)} className="input min-h-[40px]" placeholder="Шаблон баланса" />
          <textarea value={msgBan} onChange={e => setMsgBan(e.target.value)} className="input min-h-[40px]" placeholder="Шаблон бана" />
          <button type="button" disabled={busy} className="btn-primary w-full" onClick={() => {
            const cryptoAddresses = cryptoLines.split('\n').map((l: string) => l.trim()).filter(Boolean).map((line: string) => {
              const parts = line.split('|').map((s: string) => s.trim());
              return { network: parts[0] || 'CRYPTO', address: parts[1] || '', note: parts[2] || '' };
            });
            post('/api/admin/settings', {
              cryptoBotLink: cryptoLink, cryptoAddresses,
              banner: { enabled: bannerOn, text: bannerText, link: bannerLink },
              siteTitle, theme, refPercent: Number(refPercent) || 10,
              maintenance: { enabled: maintOn, title: maintTitle, body: maintBody },
              top: { starFirst, showAvatars, liveMs: 8000 },
              messages: { balanceUpdate: msgBalance, ban: msgBan, unban: msgUnban, loginKey: msgLogin, broadcast: msgBroadcast }
            });
          }}>Сохранить</button>
        </div>
      )}

      {user && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 sm:items-center" onClick={() => setUser(null)}>
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-purple-500/25 bg-[#0d0818] p-5" onClick={e => e.stopPropagation()}>
            <div className="mb-3 flex items-center gap-3">
              {user.avatar ? <img src={user.avatar} alt="" className="h-14 w-14 rounded-2xl object-cover" /> : <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/25">{(user.nick || '?').slice(0, 2)}</div>}
              <div className="flex-1"><div className="font-semibold">{user.nick}</div></div>
              <button type="button" onClick={() => setUser(null)}>закрыть</button>
            </div>
            <button type="button" className="mb-2 text-[11px] text-purple-300 underline" onClick={() => setOsint(v => !v)}>{osint ? 'Скрыть OSINT' : 'OSINT-ветка'}</button>
            {osint && (
              <div className="mb-3 space-y-1 rounded-2xl border border-white/10 bg-black/50 p-3 font-mono text-[10px]">
                <div>└ tgId: {user.tgId}</div>
                <div className="break-all">└ key: {user.digitalKey || '—'}</div>
                <div>└ ip: {user.device?.ip || '—'}</div>
                <div>└ {user.device?.country ? flag(user.device.country) + ' ' : ''}{user.device?.city || ''}</div>
                <div>└ {user.device?.deviceType} / {user.device?.os} / {user.device?.browser}</div>
                <div>└ screen {user.device?.screen} · {user.device?.lang} · {user.device?.tz}</div>
                <div>└ bal {formatMoney(user.balance)} · dep {formatMoney(user.deposit)}</div>
                <div>└ ref {user.refCode} · by {user.referredBy || '—'}</div>
              </div>
            )}
            <div className="space-y-2">
              <input value={nick} onChange={e => setNick(e.target.value)} className="input" placeholder="Ник" />
              <input value={title} onChange={e => setTitle(e.target.value)} className="input" placeholder="Приписка" />
              <div className="flex flex-wrap gap-2">{COLORS.map(c => <button key={c} type="button" onClick={() => setColor(c)} className={'h-8 w-8 rounded-full ' + (color === c ? 'ring-2 ring-white' : '')} style={{ background: c }} />)}</div>
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={crown} onChange={e => setCrown(e.target.checked)} /> Корона</label>
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={glow} onChange={e => setGlow(e.target.checked)} /> Свечение</label>
              <div className="flex flex-wrap gap-1.5">
                {ICON_KEYS.map(id => { const m = iconMeta(id); const on = icons.includes(id); return (
                  <button key={id} type="button" onClick={() => toggleIcon(id)} className={'badge-icon ' + (on ? 'ring-1 ring-white/40' : 'opacity-50')} style={{ color: m.color }}>{m.symbol} {m.label}</button>
                ); })}
              </div>
              <input value={pass} onChange={e => setPass(e.target.value)} type="password" className="input" placeholder="Сброс пароля" />
              <button type="button" disabled={busy} className="btn-primary w-full" onClick={() => post('/api/admin/user', { tgId: user.tgId, nick, role: { title, color, crown, glow, icons }, password: pass || undefined })}>Сохранить</button>
            </div>
            <div className="mt-2 flex gap-2">
              <input value={customAmt} onChange={e => setCustomAmt(e.target.value)} className="input" placeholder="Сумма" />
              <button type="button" className="btn-primary text-xs" onClick={() => post('/api/admin/balance', { tgId: user.tgId, delta: Number(customAmt) || 0, note })}>+бал</button>
              <button type="button" className="btn-ghost text-xs" onClick={() => post('/api/admin/balance', { tgId: user.tgId, delta: -(Number(customAmt) || 0), note })}>−бал</button>
              <button type="button" className="btn-ghost text-xs" onClick={() => post('/api/admin/balance', { tgId: user.tgId, deposit: Number(customAmt) || 0 })}>деп</button>
            </div>
            <input value={note} onChange={e => setNote(e.target.value)} className="input mt-2" placeholder="Коммент" />
            <input value={banReason} onChange={e => setBanReason(e.target.value)} className="input mt-2" placeholder="Текст бана" />
            {!user.banned ? (
              <button type="button" className="mt-2 w-full rounded-xl bg-red-600/25 py-2.5 text-sm text-red-200" onClick={() => post('/api/admin/ban', { tgId: user.tgId, banned: true, reason: banReason, digitalKey: user.digitalKey })}>Бан</button>
            ) : (
              <button type="button" className="mt-2 w-full rounded-xl bg-emerald-600/25 py-2.5 text-sm text-emerald-200" onClick={() => post('/api/admin/ban', { tgId: user.tgId, banned: false })}>Разбан</button>
            )}
          </div>
        </div>
      )}

      {ticket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3" onClick={() => setTicket(null)}>
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-purple-500/25 bg-[#0d0818] p-5" onClick={e => e.stopPropagation()}>
            <div className="mb-2 flex justify-between"><b>{ticket.subject}</b><button type="button" onClick={() => setTicket(null)}>x</button></div>
            <div className="mb-3 max-h-40 space-y-1 overflow-y-auto text-xs">
              {(ticket.messages || []).map((m: any, i: number) => (<div key={i}><b>{m.name || m.from}</b>: {m.text}</div>))}
            </div>
            <textarea value={reply} onChange={e => setReply(e.target.value)} className="input min-h-[50px]" />
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="btn-primary text-xs" onClick={() => post('/api/admin/tickets', { id: ticket.id, reply })}>Ответ</button>
              <button type="button" className="btn-ghost text-xs" onClick={() => post('/api/admin/tickets', { id: ticket.id, status: 'closed' })}>Закрыть</button>
              <button type="button" className="btn-ghost text-xs" onClick={() => post('/api/admin/tickets', { id: ticket.id, status: 'paused' })}>Пауза</button>
              <button type="button" className="text-xs text-red-300" onClick={() => post('/api/admin/tickets?id=' + ticket.id, undefined, 'DELETE')}>Удалить</button>
            </div>
          </div>
        </div>
      )}

      {editP !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3" onClick={() => setEditP(null)}>
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-purple-500/25 bg-[#0d0818] p-5" onClick={e => e.stopPropagation()}>
            <p className="mb-3 font-medium">{editP?.id ? 'Редактировать' : 'Новый товар'}</p>
            <div className="space-y-2">
              <input value={pTitle} onChange={e => setPTitle(e.target.value)} className="input" placeholder="Название *" />
              <textarea value={pDesc} onChange={e => setPDesc(e.target.value)} className="input min-h-[50px]" placeholder="Описание" />
              <input value={pPrice} onChange={e => setPPrice(e.target.value)} className="input" placeholder="Цена" />
              <input value={pCat} onChange={e => setPCat(e.target.value)} className="input" placeholder="Категория" />
              <select value={pStock} onChange={e => setPStock(e.target.value)} className="input"><option value="in_stock">В наличии</option><option value="preorder">Под заказ</option><option value="out">Нет</option></select>
              <textarea value={pImg} onChange={e => setPImg(e.target.value)} className="input min-h-[40px]" placeholder="URL картинок" />
              <input type="file" accept="image/*" multiple onChange={e => onFileImages(e.target.files)} className="text-xs text-muted" />
              <input value={pNotify} onChange={e => setPNotify(e.target.value)} className="input" placeholder="TG notify" />
              <input value={pSeller} onChange={e => setPSeller(e.target.value)} className="input" placeholder="By" />
              <textarea value={pInst} onChange={e => setPInst(e.target.value)} className="input min-h-[50px]" placeholder="Инструкция" />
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
