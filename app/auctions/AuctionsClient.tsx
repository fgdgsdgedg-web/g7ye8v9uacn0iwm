'use client';

import { useEffect, useState } from 'react';
import { formatMoney } from '@/lib/utils';

export function AuctionsClient({ isAdmin }: { isAdmin?: boolean }) {
  const [list, setList] = useState<any[]>([]);
  const [bid, setBid] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');

  async function load() {
    const r = await fetch('/api/public/auctions', { cache: 'no-store' });
    const j = await r.json();
    setList(j.auctions || []);
  }

  useEffect(() => { load(); const id = setInterval(load, 8000); return () => clearInterval(id); }, []);

  async function place(id: string) {
    const amount = Number(bid[id]);
    if (!amount) return;
    setMsg('');
    const r = await fetch('/api/auctions/bid', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, amount })
    });
    const j = await r.json();
    if (!r.ok) { setMsg(j.error || 'Ошибка'); return; }
    setMsg('Ставка принята');
    load();
  }

  async function end(id: string) {
    await fetch('/api/admin/auctions/end', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    load();
  }

  return (
    <div className="space-y-4">
      {msg && <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--card)] px-4 py-2 text-sm">{msg}</div>}
      {list.length === 0 && <p className="text-muted">Аукционов нет</p>}
      {list.map(a => {
        const ended = a.ended || Date.now() > (a.endsAt || 0);
        return (
          <div key={a.id} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{a.title}</h2>
                <p className="mt-1 text-sm text-muted whitespace-pre-wrap">{a.description}</p>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-[var(--accent)]">{formatMoney(a.currentBid || a.startPrice || 0)}</div>
                <div className="text-[11px] text-muted">{a.bids || 0} ставок</div>
              </div>
            </div>
            {a.lastBidderNick && <p className="mt-2 text-xs text-muted">Лидер: {a.lastBidderNick}</p>}
            {a.endsAt && <p className="text-xs text-muted">До: {new Date(a.endsAt).toLocaleString()}</p>}
            {a.history?.length > 0 && (
              <div className="mt-3 max-h-32 overflow-y-auto text-xs">
                {a.history.slice().reverse().map((h: any, i: number) => (
                  <div key={i} className="flex justify-between border-b border-white/5 py-1">
                    <span>{h.nick}</span>
                    <span>{formatMoney(h.amount)}</span>
                  </div>
                ))}
              </div>
            )}
            {!ended && (
              <div className="mt-3 flex gap-2">
                <input
                  type="number"
                  className="input flex-1"
                  placeholder="Ставка"
                  value={bid[a.id] || ''}
                  onChange={e => setBid(prev => ({ ...prev, [a.id]: e.target.value }))}
                />
                <button type="button" className="btn-primary" onClick={() => place(a.id)}>Ставка</button>
              </div>
            )}
            {ended && <p className="mt-2 text-sm text-muted">Завершён{a.lastBidderNick ? ` · победитель: ${a.lastBidderNick}` : ''}</p>}
            {isAdmin && !ended && (
              <button type="button" className="btn-ghost mt-2 text-xs" onClick={() => end(a.id)}>Завершить</button>
            )}
          </div>
        );
      })}
    </div>
  );
}
