'use client';

import { useEffect, useMemo, useState } from 'react';
import { formatMoney } from '@/lib/utils';
import { ROLE_ICONS, iconMeta } from '@/lib/icons';
import { VerifyBadge } from '@/components/VerifyBadge';

type Tab = 'overview' | 'users' | 'products' | 'promos' | 'news' | 'partners' | 'visitors' | 'logs' | 'mail' | 'tickets' | 'withdrawals' | 'settings' | 'security' | 'auctions';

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

const COLORS = ['#a78bfa','#f472b6','#34d399','#fbbf24','#60a5fa','#f87171','#e2e8f0','#c084fc','#ff6b00','#00ff9d','#ff1744','#c4a574','#ffffff','#7c3aed','#06b6d4','#ec4899'];
const ICON_KEYS = Object.keys(ROLE_ICONS);

const LOG_RU: Record<string, string> = {
  balance_add: 'пополнение баланса',
  balance_sub: 'списание баланса',
  deposit_set: 'депозит',
  product_save: 'товар сохранён',
  product_delete: 'товар удалён',
  purchase: 'покупка',
  ban: 'бан',
  unban: 'разбан',
  broadcast: 'рассылка',
  settings_save: 'настройки',
  partner_save: 'партнёр',
  ticket_create: 'тикет',
  nick_change: 'смена ника',
  bulk_ban: 'массовый бан',
  user_update: 'юзер обновлён',
  login: 'вход',
  ref_bonus: 'реф-бонус',
  channel_post: 'пост в канал',
  daily_stats: 'ежедневная статистика'
};

export function AdminClient({ users = [], products = [], logs: initialLogs = [], settings, visitors = [], partners = [] }: any) {
  const [tab, setTab] = useState<Tab>('overview');
  const [q, setQ] = useState('');
  const [sortBy, setSortBy] = useState<'seen' | 'bal' | 'dep' | 'created'>('seen');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [editP, setEditP] = useState<any>(null);
  const [auctions, setAuctions] = useState<any[]>([]);
  const [userQ, setUserQ] = useState('');
  const [promos, setPromos] = useState<any>({});
  const [newsList, setNewsList] = useState<any[]>([]);
  const [osint, setOsint] = useState(false);
  const [logs, setLogs] = useState(initialLogs);
  const [tickets, setTickets] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [ticket, setTicket] = useState<any>(null);
  const [reply, setReply] = useState('');
  const [nick, setNick] = useState('');
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('');
  const [customColor, setCustomColor] = useState('');
  const [crown, setCrown] = useState(false);
  const [glow, setGlow] = useState(false);
  const [icons, setIcons] = useState<string[]>([]);
  const [pass, setPass] = useState('');
  const [note, setNote] = useState('');
  const [banReason, setBanReason] = useState('Нарушение правил');
  const [customAmt, setCustomAmt] = useState('');
  const [bulkKey, setBulkKey] = useState('');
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
  const [logo, setLogo] = useState(settings?.logo || '');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [theme, setTheme] = useState(settings?.theme || 'default');
  function previewTheme(t: string) {
    document.documentElement.setAttribute('data-theme', t);
    document.body.setAttribute('data-theme', t);
    setMsg('Превью: ' + t);
  } // furros available
  const [style, setStyle] = useState(settings?.style || 'soft');
  const [particles, setParticles] = useState(settings?.particles !== false);
  const [bgMode, setBgMode] = useState(settings?.bgMode || 'blobs');
  const [refPercent, setRefPercent] = useState(String(settings?.refPercent ?? 10));
  const [msgAdd, setMsgAdd] = useState(settings?.messages?.balanceAdd || '');
  const [msgSub, setMsgSub] = useState(settings?.messages?.balanceSub || '');
  const [msgBan, setMsgBan] = useState(settings?.messages?.ban || '');
  const [msgBroadcast, setMsgBroadcast] = useState(settings?.messages?.broadcast || '');
  const [maintOn, setMaintOn] = useState(!!settings?.maintenance?.enabled);
  const [maintTitle, setMaintTitle] = useState(settings?.maintenance?.title || '');
  const [maintBody, setMaintBody] = useState(settings?.maintenance?.body || '');
  const [supportNick, setSupportNick] = useState(settings?.supportNick || 'Support');
  const [requiredChannels, setRequiredChannels] = useState((settings?.requiredChannels || []).join('\n'));
  const [cryptoBotToken, setCryptoBotToken] = useState(settings?.cryptoBotToken || '');
  const [statsChatId, setStatsChatId] = useState(settings?.statsChatId || '');
  const [verifyPrice, setVerifyPrice] = useState(String(settings?.verifyPrice ?? 15));
  const [channelText, setChannelText] = useState('');

  useEffect(() => {
    fetch('/api/admin/promos').then(r => r.json()).then(j => setPromos(j.promos || {})).catch(() => {});
    fetch('/api/admin/news').then(r => r.json()).then(j => setNewsList(j.news || [])).catch(() => {});
    fetch('/api/admin/auctions').then(r => r.json()).then(j => setAuctions(j.auctions || [])).catch(() => {});
    if (tab !== 'logs') return;
    const id = setInterval(() => {
      fetch('/api/admin/logs').then(r => r.json()).then(j => { if (Array.isArray(j.logs)) setLogs(j.logs); }).catch(() => {});
    }, 6000);
    return () => clearInterval(id);
  }, [tab]);

  useEffect(() => {
    if (tab === 'tickets') fetch('/api/admin/tickets').then(r => r.json()).then(j => setTickets(j.tickets || [])).catch(() => {});
    if (tab === 'withdrawals') fetch('/api/admin/withdrawals').then(r => r.json()).then(j => setWithdrawals(j.withdrawals || [])).catch(() => {});
  }, [tab]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    let list = !s
      ? [...users]
      : users.filter((u: any) => String(u.nick || '').toLowerCase().includes(s) || String(u.tgId || '').includes(s) || String(u.digitalKey || '').toLowerCase().includes(s));
    list.sort((a: any, b: any) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      if (sortBy === 'bal') return (b.balance || 0) - (a.balance || 0);
      if (sortBy === 'dep') return (b.deposit || 0) - (a.deposit || 0);
      if (sortBy === 'created') return (b.createdAt || 0) - (a.createdAt || 0);
      return (b.lastSeen || 0) - (a.lastSeen || 0);
    });
    return list;
  }, [users, q, sortBy]);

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
    setCrown(!!u.role?.crown); setGlow(!!u.role?.glow); setIcons([...(u.role?.icons || [])]); setPass(''); setNote(u.adminNote || '');
  }

  function openProduct(p: any | null) {
    setEditP(p === null ? { __new: true } : p);
    setPTitle(p?.title || '');
    setPDesc(p?.description || '');
    setPPrice(p ? String(p.price) : '');
    setPCat(p?.category || '');
    setPImg((p?.images || []).join('\n') || p?.image || '');
    setPInst(p?.instruction || '');
    setPStock(p?.stockStatus || 'in_stock');
    setPNotify(p?.notifyTgId || '');
    setPSeller(p?.sellerNick || '');
    setPReview(p?.reviewUrl || '');
  }

  function toggleIcon(id: string) {
    setIcons(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  }

  const isVerified = (u: any) => (u.role?.icons || []).includes('check') || (u.role?.icons || []).includes('verified');

  const nav: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Обзор' }, { id: 'users', label: 'Юзеры' }, { id: 'products', label: 'Товары' },
    { id: 'partners', label: 'Партнёры' }, { id: 'tickets', label: 'Тикеты' }, { id: 'withdrawals', label: 'Выводы' },
    { id: 'visitors', label: 'Гости' }, { id: 'logs', label: 'Логи' }, { id: 'mail', label: 'Рассылка' }, { id: 'security', label: 'Безопасность' }, { id: 'auctions', label: 'Аукционы' }, { id: 'promos', label: 'Промо' }, { id: 'news', label: 'Новости' }, { id: 'settings', label: 'Настройки' }
  ];

  return (
    <div className="space-y-6">
      {msg && <div className="rounded-2xl border border-purple-400/30 bg-purple-500/15 px-4 py-3 text-sm">{msg}</div>}
      <div className="admin-nav-scroll flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5">
        {nav.map(n => (
          <button key={n.id} type="button" onClick={() => setTab(n.id)} className={'rounded-xl px-3 py-2 text-xs font-medium ' + (tab === n.id ? 'bg-purple-500/25 text-white' : 'text-muted')}>{n.label}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[['Юзеры', stats.users], ['Бан', stats.banned], ['Товары', stats.products], ['Гости', stats.visitors], ['Σ баланс', formatMoney(stats.totalBal)], ['Σ деп', formatMoney(stats.totalDep)], ['Партнёры', stats.partners], ['Логи', stats.logs]].map(([l, v]) => (
            <div key={String(l)} className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-purple-950/20 p-5">
              <div className="text-[11px] uppercase text-muted">{l}</div>
              <div className="mt-2 text-2xl font-semibold text-purple-100">{v}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
      <div className="space-y-4">
      <input value={userQ} onChange={e => setUserQ(e.target.value)} className="input" placeholder="Поиск по нику или TG ID" />
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Поиск" className="input flex-1" />
            <select value={sortBy} onChange={e => setSortBy(e.target.value as any)} className="input w-auto">
              <option value="seen">Онлайн</option>
              <option value="bal">Баланс</option>
              <option value="dep">Депозит</option>
              <option value="created">Регистрация</option>
            </select>
          </div>
          <div className="flex gap-2">
            <input value={bulkKey} onChange={e => setBulkKey(e.target.value)} className="input" placeholder="digitalKey для bulk-ban" />
            <button type="button" className="btn-ghost text-xs shrink-0" disabled={busy || !bulkKey.trim()} onClick={() => post('/api/admin/bulk-ban', { digitalKey: bulkKey, reason: banReason })}>Bulk ban</button>
          </div>
          {filtered.map((u: any) => (
            <button key={u.tgId} type="button" onClick={() => openUser(u)} className={'flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left ' + (u.banned ? 'border-red-500/40 bg-red-500/10' : 'border-white/10 bg-white/[0.03]')}>
              {u.avatar ? <img src={u.avatar} alt="" className="h-12 w-12 rounded-2xl object-cover" /> : <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/25 text-sm">{(u.nick || '?').slice(0, 2)}</div>}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {u.pinned && <span className="text-[10px] text-amber-300">PIN</span>}
                  <span className={u.role?.glow || u.role?.crown ? 'nick-glow font-medium' : 'font-medium'} style={{ color: u.role?.color }}>{u.role?.crown ? '◆ ' : ''}{u.nick}</span>
                  {isVerified(u) && <VerifyBadge size={12} />}
                  {(u.role?.icons || []).filter((id: string) => id !== 'check' && id !== 'verified').map((id: string) => { const m = iconMeta(id); return <span key={id} className="badge-icon" style={{ color: m.color }}><span className="inline-block h-4 w-4" dangerouslySetInnerHTML={{ __html: m.svg }} /></span>; })}
                  {u.banned && <span className="text-[10px] font-bold text-red-400">BAN</span>}
                </div>
                <div className="text-[11px] text-muted">{u.device?.country ? flag(u.device.country) + ' ' : ''}{formatMoney(u.balance || 0)} · {ago(u.lastSeen)}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
      )}

      {tab === 'products' && (
        <div className="space-y-4">
          <button type="button" onClick={() => openProduct(null)} className="btn-primary">+ Новый товар</button>
          {products.map((p: any) => (
            <div key={p.id} className="rounded-2xl border border-white/10 p-3">
              <div className="font-medium">{p.title}</div>
              <div className="text-xs text-purple-300">{formatMoney(p.price || 0)}</div>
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
              <div className="min-w-0 flex-1"><div className="font-medium">{p.ownerName || '—'} × {p.partnerName || p.name}</div></div>
              <button type="button" disabled={busy} onClick={() => post('/api/admin/partners?id=' + encodeURIComponent(p.id), undefined, 'DELETE')} className="text-[10px] text-red-300">удалить</button>
            </div>
          ))}
        </div>
      )}

      {tab === 'tickets' && (
        <div className="space-y-3">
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
              <div className="font-medium">{w.nick} · ${w.amount} ({w.kind})</div><div className="text-xs text-muted">ID: {w.tgId}</div>
              {w.status === 'pending' && (
                <div className="mt-2 flex gap-2">
                  <button type="button" className="rounded-xl bg-emerald-500/20 px-3 py-1.5 text-xs" onClick={() => post('/api/admin/withdrawals', { id: w.id, action: 'approve' })}>Принять</button>
                  <button type="button" className="rounded-xl bg-red-500/20 px-3 py-1.5 text-xs" onClick={() => post('/api/admin/withdrawals', { id: w.id, action: 'reject' })}>Отклонить</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'visitors' && (
        <div className="max-h-[70vh] space-y-2 overflow-y-auto">
          {visitors.slice(0, 200).map((v: any) => (
            <div key={v.digitalKey || v.ip} className="rounded-2xl border border-white/10 p-3 text-xs">
              <div className="font-mono text-[10px] text-purple-300">{v.digitalKey}</div>
              <div className="text-muted">{v.country ? flag(v.country) + ' ' : ''}{v.deviceType} · {v.ip} · {ago(v.lastSeen)}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'logs' && (
        <div className="max-h-[65vh] overflow-y-auto rounded-2xl border border-white/10 bg-black/50 p-2 font-mono">
          {logs.map((l: any) => (
            <div key={l.id} className="border-b border-white/5 px-3 py-2 text-[11px]">
              <span className="text-muted">{l.at ? new Date(l.at).toLocaleString() : ''}</span>
              {' · '}{l.actor === 'owner' ? 'Владелец' : l.actor}{' · '}{LOG_RU[l.action] || l.action}
            </div>
          ))}
        </div>
      )}

      {tab === 'mail' && (
        <div className="space-y-3 rounded-3xl border border-white/10 p-4">
          <textarea value={mail} onChange={e => setMail(e.target.value)} className="input min-h-[100px]" />
          <button type="button" disabled={busy || !mail.trim()} className="btn-primary" onClick={() => post('/api/admin/broadcast', { text: mail, to: 'all' })}>Всем</button>
        </div>
      )}

      {tab === 'security' && (
  <div className="space-y-4">
    <div className="flex gap-2">
      <button type="button" className="btn-primary" onClick={async () => {
        const r = await fetch('/api/admin/security');
        const j = await r.json();
        setLogs(j.logs || []);
        setMsg('Логи безопасности обновлены');
      }}>Обновить</button>
      <button type="button" className="btn-ghost" onClick={async () => {
        if (confirm('Очистить все логи?')) {
          await fetch('/api/admin/security', { method: 'DELETE' });
          setLogs([]);
          setMsg('Логи очищены');
        }
      }}>Очистить логи</button>
      <a href="/api/admin/logs/export" className="btn-ghost text-xs" download>Экспорт CSV</a>
    </div>
    <div className="max-h-[65vh] overflow-y-auto rounded-2xl border border-white/10 bg-black/50 p-2 font-mono text-[11px]">
      {logs.map((l: any) => (
        <div key={l.id} className="border-b border-white/5 px-3 py-2">
          <span className="text-muted">{l.at ? new Date(l.at).toLocaleString() : ''}</span> · {l.actor} · {l.action}
          {l.meta && <span className="text-muted"> {JSON.stringify(l.meta).slice(0, 120)}</span>}
        </div>
      ))}
      {logs.length === 0 && <p className="p-4 text-muted">Нет записей</p>}
    </div>
  </div>
)}

{tab === 'auctions' && (
  <div className="space-y-4">
    <button type="button" className="btn-primary" onClick={() => setEditP({ __auction: true })}>+ Новый аукцион</button>
    <div className="space-y-2">
      {auctions.map(a => (
        <div key={a.id} className="flex items-center justify-between rounded-xl border border-[var(--border)] p-3">
          <div>
            <div className="font-medium">{a.title}</div>
            <div className="text-xs text-muted">${a.currentBid || a.startPrice} · {a.bids || 0} ставок</div>
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn-ghost text-xs" onClick={() => setEditP({ ...a, __auction: true })}>Изменить</button>
            <button type="button" className="btn-ghost text-xs text-red-300" onClick={async () => {
              await fetch('/api/admin/auctions?id=' + a.id, { method: 'DELETE' });
              setAuctions(prev => prev.filter(x => x.id !== a.id));
            }}>Удалить</button>
          </div>
        </div>
      ))}
    </div>
  </div>
)}

{tab === 'promos' && (
  <div className="space-y-3">
    <form className="space-y-2 rounded-xl border p-3" onSubmit={async e => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      await post('/api/admin/promos', { code: fd.get('code'), percent: Number(fd.get('percent')), maxUses: Number(fd.get('uses')), productId: fd.get('productId') });
      location.reload();
    }}>
      <input name="code" className="input" placeholder="Код" required />
      <input name="percent" type="number" className="input" placeholder="Процент" defaultValue="10" />
      <input name="uses" type="number" className="input" placeholder="Активаций" defaultValue="100" />
      <select name="productId" className="input">
        <option value="">Все товары</option>
        {products.map((p: any) => <option key={p.id} value={p.id}>{p.title}</option>)}
      </select>
      <button type="submit" className="btn-primary">Создать промокод</button>
    </form>
    {Object.entries(promos || {}).map(([code, pr]: any) => (
      <div key={code} className="flex items-center justify-between rounded-xl border p-3">
        <div>
          <div className="font-medium">{code} · {pr.percent}%</div>
          <div className="text-xs text-muted">{pr.used||0}/{pr.maxUses||'∞'} · товар: {pr.productId||'все'}</div>
        </div>
        <button type="button" className="btn-ghost text-xs text-red-300" onClick={async () => {
          await fetch('/api/admin/promos?code='+code, { method: 'DELETE' });
          location.reload();
        }}>Удалить</button>
      </div>
    ))}
  </div>
)}
{tab === 'news' && (
  <div className="space-y-3">
    <form className="space-y-2 rounded-xl border p-3" onSubmit={async e => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      await post('/api/admin/news', { title: fd.get('title'), text: fd.get('text') });
      location.reload();
    }}>
      <input name="title" className="input" placeholder="Заголовок" required />
      <textarea name="text" className="input" placeholder="Текст" />
      <button type="submit" className="btn-primary">Добавить новость</button>
    </form>
    {newsList.map(n => (
      <div key={n.id} className="flex items-center justify-between rounded-xl border p-3">
        <div>
          <div className="font-medium">{n.title}</div>
          <div className="text-xs text-muted">{new Date(n.at).toLocaleString()}</div>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn-ghost text-xs" onClick={async () => {
            const title = prompt('Новый заголовок', n.title);
            const text = prompt('Новый текст', n.text);
            if (title) { await post('/api/admin/news', { id: n.id, title, text }); location.reload(); }
          }}>Изменить</button>
          <button type="button" className="btn-ghost text-xs text-red-300" onClick={async () => {
            await fetch('/api/admin/news?id='+n.id, { method: 'DELETE' });
            setNewsList(prev => prev.filter(x => x.id !== n.id));
          }}>Удалить</button>
        </div>
      </div>
    ))}
  </div>
)}
{tab === 'settings' && (
        <div className="space-y-4 rounded-3xl border border-white/10 p-4">
          <div className="space-y-2">
            <p className="text-[11px] uppercase text-muted">Сайт</p>
            <input value={siteTitle} onChange={e => setSiteTitle(e.target.value)} className="input" placeholder="Title сайта" />
            <input value={logo} onChange={e => setLogo(e.target.value)} className="input" placeholder="Лого URL (https://… или data:image)" />
            {logo && <img src={logo} alt="" className="h-10 w-10 rounded-lg object-cover" />}
          </div>

          <div className="space-y-2">
            <p className="text-[11px] uppercase text-muted">Тема / стиль</p>
            <select value={theme} onChange={e => { setTheme(e.target.value); previewTheme(e.target.value); }} className="input">
              <option value="default">Фиолет</option>
              <option value="newyear">Новый год</option>
              <option value="halloween">Хеллоуин</option>
              <option value="dark">Тёмная</option>
              <option value="blood">Blood</option>
              <option value="glass">Glass</option>
              <option value="modern">Modern</option>
              <option value="brown">Brown</option>
              <option value="femboy">Femboy</option><option value="furros">Furros</option>
            </select>
            <select value={style} onChange={e => setStyle(e.target.value)} className="input">
              <option value="soft">Мягкий UI</option>
              <option value="strict">Строгий</option>
              <option value="comic">Комикс</option>
              <option value="minecraft">Minecraft</option>
              <option value="cyber">Cyber</option>
            </select>
            <select value={bgMode} onChange={e => setBgMode(e.target.value)} className="input">
              <option value="blobs">Блобы</option>
              <option value="stars">Звёзды + линии</option>
            </select>
            <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={particles} onChange={e => setParticles(e.target.checked)} /> Партиклы</label>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] uppercase text-muted">Telegram канал</p>
            <input value={statsChatId} onChange={e => setStatsChatId(e.target.value)} className="input" placeholder="Chat ID для статистики (@channel или -100…)" />
            <textarea value={requiredChannels} onChange={e => setRequiredChannels(e.target.value)} className="input min-h-[60px]" placeholder="Обязательные каналы (по строке)\n@channel1\n-100123456" />
            <input value={verifyPrice} onChange={e => setVerifyPrice(e.target.value)} className="input" placeholder="Цена галочки $" />
          </div>

          <div className="space-y-2">
            <p className="text-[11px] uppercase text-muted">Пост в канал</p>
            <textarea value={channelText} onChange={e => setChannelText(e.target.value)} className="input min-h-[70px]" placeholder="Текст поста в TG канал" />
            <button type="button" disabled={busy || !channelText.trim()} className="btn-ghost text-xs" onClick={() => post('/api/admin/channel-post', { text: channelText })}>Отправить в канал</button>
            <button type="button" disabled={busy} className="btn-ghost text-xs" onClick={() => post('/api/admin/daily-stats', {})}>Отправить статистику сейчас</button>
          </div>

          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={maintOn} onChange={e => setMaintOn(e.target.checked)} /> Техработы</label>
          <input value={maintTitle} onChange={e => setMaintTitle(e.target.value)} className="input" placeholder="Техработы title" />
          <textarea value={maintBody} onChange={e => setMaintBody(e.target.value)} className="input min-h-[50px]" placeholder="Техработы текст" />
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={bannerOn} onChange={e => setBannerOn(e.target.checked)} /> Баннер</label>
          <input value={bannerText} onChange={e => setBannerText(e.target.value)} className="input" placeholder="Баннер" />
          <textarea value={msgAdd} onChange={e => setMsgAdd(e.target.value)} className="input min-h-[40px]" placeholder="Шаблон пополнения {delta} {balance} {note}" />
          <textarea value={msgSub} onChange={e => setMsgSub(e.target.value)} className="input min-h-[40px]" placeholder="Шаблон списания" />
          <textarea value={msgBan} onChange={e => setMsgBan(e.target.value)} className="input min-h-[40px]" placeholder="Шаблон бана {reason}" />
          <textarea value={msgBroadcast} onChange={e => setMsgBroadcast(e.target.value)} className="input min-h-[40px]" placeholder="Рассылка {text}" />
          <input value={cryptoLink} onChange={e => setCryptoLink(e.target.value)} className="input" placeholder="Crypto bot" />
          <button type="button" disabled={busy} className="btn-primary w-full" onClick={() => post('/api/admin/settings', {
            siteTitle, logo, theme, style, particles, bgMode,
            maintenance: { enabled: maintOn, title: maintTitle, body: maintBody },
            banner: { enabled: bannerOn, text: bannerText, link: bannerLink },
            cryptoBotLink: cryptoLink,
            refPercent: Number(refPercent) || 10,
            messages: { balanceAdd: msgAdd, balanceSub: msgSub, ban: msgBan, broadcast: msgBroadcast },
            requiredChannels: requiredChannels.split('\n').map((s: string) => s.trim()).filter(Boolean),
            statsChatId,
            verifyPrice: Number(verifyPrice) || 0
          })}>Сохранить</button>
        </div>
      )}

      {user && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 sm:items-center" onClick={() => setUser(null)}>
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-purple-500/25 bg-[#0d0818] p-5" onClick={e => e.stopPropagation()}>
            <div className="mb-3 flex items-center gap-3">
              {user.avatar ? <img src={user.avatar} alt="" className="h-14 w-14 rounded-2xl object-cover" /> : <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/25">{(user.nick || '?').slice(0, 2)}</div>}
              <div className="flex-1 font-semibold flex items-center gap-1">
                {user.nick}
                {isVerified(user) && <VerifyBadge size={16} />}
              </div>
              <button type="button" onClick={() => setUser(null)}>закрыть</button>
            </div>
            <button type="button" className="mb-2 text-[11px] text-purple-300 underline" onClick={() => setOsint(v => !v)}>{osint ? 'Скрыть OSINT' : 'OSINT-ветка'}</button>
            {osint && (
              <div className="mb-3 space-y-1 rounded-2xl border border-white/10 bg-black/50 p-3 font-mono text-[10px]">
                <div>└ tgId: {user.tgId}</div>
                <div className="break-all">└ digitalKey: {user.digitalKey || '—'}</div>
                <div>└ ip: {user.device?.ip || '—'}</div>
                <div>└ prevIps: {(user.prevIps || []).join(', ') || '—'}</div>
                <div>└ {user.device?.country ? flag(user.device.country) + ' ' : ''}{user.device?.city}</div>
                <div>└ {user.device?.deviceType} / {user.device?.os} / {user.device?.browser}</div>
                <div>└ screen {user.device?.screen} · {user.device?.lang}</div>
                <div>└ ua: {String(user.device?.ua || '').slice(0, 60)}</div>
              </div>
            )}
            <div className="space-y-2">
              <input value={nick} onChange={e => setNick(e.target.value)} className="input" placeholder="Ник" />
            <textarea value={note} onChange={e => setNote(e.target.value)} className="input min-h-[40px]" placeholder="Приватная заметка админа" />
              <input value={title} onChange={e => setTitle(e.target.value)} className="input" placeholder="Приписка" />
              <div className="flex flex-wrap gap-2">{COLORS.map(c => <button key={c} type="button" onClick={() => setColor(c)} className={'h-8 w-8 rounded-full ' + (color === c ? 'ring-2 ring-white' : '')} style={{ background: c }} />)}</div>
              <input value={customColor} onChange={e => setCustomColor(e.target.value)} className="input" placeholder="Свой цвет #hex" />
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={crown} onChange={e => setCrown(e.target.checked)} /> Корона</label>
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={glow} onChange={e => setGlow(e.target.checked)} /> Свечение</label>
              <div className="flex flex-wrap gap-1.5">{ICON_KEYS.map(id => { const m = iconMeta(id); return <button key={id} type="button" onClick={() => toggleIcon(id)} className={'badge-icon ' + (icons.includes(id) ? '' : 'opacity-40')} style={{ color: m.color }}><span className="inline-block h-4 w-4" dangerouslySetInnerHTML={{ __html: m.svg }} /> {m.label}</button>; })}</div>
              <div className="flex flex-wrap gap-2">
                <input id="depAmt" type="number" className="input w-32" placeholder="Сумма" />
                <button type="button" className="btn-ghost text-xs" onClick={() => {
                  const amt = Number((document.getElementById('depAmt') as HTMLInputElement)?.value);
                  if (amt) post('/api/admin/user', { tgId: user.tgId, depositDelta: amt });
                }}>+ Деп</button>
                <button type="button" className="btn-ghost text-xs" onClick={() => {
                  const amt = Number((document.getElementById('depAmt') as HTMLInputElement)?.value);
                  if (amt) post('/api/admin/user', { tgId: user.tgId, depositDelta: -amt });
                }}>− Деп</button>
              </div>
              <button type="button" disabled={busy} className="btn-primary w-full" onClick={() => post('/api/admin/user', { tgId: user.tgId, nick, role: { title, color: customColor || color, crown, glow, icons }, password: pass || undefined })}>Сохранить</button>
              <div className="flex gap-2">
                <input value={customAmt} onChange={e => setCustomAmt(e.target.value)} className="input" placeholder="Сумма" />
                <button type="button" className="btn-primary text-xs" onClick={() => post('/api/admin/balance', { tgId: user.tgId, delta: Number(customAmt) || 0, note })}>+бал</button>
                <button type="button" className="btn-ghost text-xs" onClick={() => post('/api/admin/balance', { tgId: user.tgId, delta: -(Number(customAmt) || 0), note })}>−бал</button>
              </div>
              <input value={banReason} onChange={e => setBanReason(e.target.value)} className="input" placeholder="Текст бана" />
              {!user.banned ? (
                <button type="button" className="w-full rounded-xl bg-red-600/25 py-2.5 text-sm" onClick={() => post('/api/admin/ban', { tgId: user.tgId, banned: true, reason: banReason, digitalKey: user.digitalKey })}>Бан</button>
              ) : (
                <button type="button" className="w-full rounded-xl bg-emerald-600/25 py-2.5 text-sm" onClick={() => post('/api/admin/ban', { tgId: user.tgId, banned: false })}>Разбан</button>
              )}
            </div>
          </div>
        </div>
      )}

      {editP && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3" onClick={() => setEditP(null)}>
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-purple-500/25 bg-[#0d0818] p-5" onClick={e => e.stopPropagation()}>
            <p className="mb-3 font-medium">{editP.__new || !editP.id ? 'Новый товар' : 'Редактировать'}</p>
            <div className="space-y-2">
              <input value={pTitle} onChange={e => setPTitle(e.target.value)} className="input" placeholder="Название *" />
              <textarea value={pDesc} onChange={e => setPDesc(e.target.value)} className="input min-h-[50px]" placeholder="Описание" />
              <input value={pPrice} onChange={e => setPPrice(e.target.value)} className="input" placeholder="Цена" />
              <input value={pCat} onChange={e => setPCat(e.target.value)} className="input" placeholder="Категория" />
              <p className="text-[11px] text-muted">Картинки: вставь ссылки (по строке) или загрузи файлы</p>
              <textarea value={pImg} onChange={e => setPImg(e.target.value)} className="input min-h-[40px]" placeholder="https://...&#10;https://..." />
              <input type="file" accept="image/*" multiple className="text-xs mt-1" onChange={async (e) => {
                const files = Array.from(e.target.files || []);
                const urls: string[] = [];
                for (const f of files.slice(0, 4)) {
                  const data = await new Promise<string>(res => {
                    const r = new FileReader();
                    r.onload = () => res(String(r.result || ''));
                    r.readAsDataURL(f);
                  });
                  if (data.length < 1500000) {
                    const resp = await fetch('/api/upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data }) });
                    const j = await resp.json();
                    if (j.url) urls.push(j.url);
                  }
                }
                if (urls.length) setPImg(prev => (prev ? prev + '\n' : '') + urls.join('\n'));
              }} />
              <input value={pNotify} onChange={e => setPNotify(e.target.value)} className="input" placeholder="TG ID продавца/уведа" />
              <input value={pSeller} onChange={e => setPSeller(e.target.value)} className="input" placeholder="By ник" />
              <textarea value={pInst} onChange={e => setPInst(e.target.value)} className="input min-h-[50px]" placeholder="Инструкция" />
              <button type="button" disabled={busy || !pTitle.trim()} className="btn-primary w-full" onClick={() => {
                const images = pImg.split('\n').map((s: string) => s.trim()).filter(Boolean);
                if (editP.__auction) {
                  post('/api/admin/auctions', {
                    title: pTitle, description: pDesc, startPrice: Number(pPrice) || 0,
                    images, endsAt: Date.now() + 86400000 * 3, enabled: true
                  });
                } else {
                  post('/api/admin/products', {
                    id: editP.__new ? undefined : editP.id,
                    title: pTitle, description: pDesc, price: Number(pPrice) || 0,
                    category: pCat, stockStatus: pStock, images, image: images[0] || '',
                    reviewUrl: pReview, notifyTgId: pNotify, sellerNick: pSeller, sellerTgId: pNotify,
                    instruction: pInst, enabled: true
                  });
                }
              }}>{editP.__auction ? 'Создать аукцион' : 'Сохранить товар'}</button>
            </div>
          </div>
        </div>
      )}

      {ticket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3" onClick={() => setTicket(null)}>
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-purple-500/25 bg-[#0d0818] p-5" onClick={e => e.stopPropagation()}>
            <p className="font-medium">{ticket.subject}</p>
            <div className="my-2 max-h-40 space-y-1 overflow-y-auto text-xs">
              {(ticket.messages || []).map((m: any, i: number) => (<div key={i}><b>{m.name || m.from}</b>: {m.text}</div>))}
            </div>
            <textarea value={reply} onChange={e => setReply(e.target.value)} className="input min-h-[50px]" />
            <button type="button" className="btn-primary mt-2 w-full text-xs" onClick={() => post('/api/admin/tickets', { id: ticket.id, reply })}>Ответить</button>
          </div>
        </div>
      )}
    </div>
  );
}
