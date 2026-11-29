'use client';

import { useEffect, useState } from 'react';
import { formatMoney } from '@/lib/utils';
import { iconMeta } from '@/lib/icons';
import { VerifyBadge } from '@/components/VerifyBadge';

type Row = {
  rank: number;
  nick: string;
  avatar?: string | null;
  balance: number;
  deposit: number;
  role?: any;
  tgHalf?: string | null;
};

export function TopClient() {
  const [rows, setRows] = useState<Row[]>([]);
  const [cfg, setCfg] = useState({ showAvatars: true, starFirst: true, liveMs: 8000 });

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const r = await fetch('/api/public/top', { cache: 'no-store' });
        const j = await r.json();
        if (!alive) return;
        setRows(j.users || []);
        if (j.top) setCfg(c => ({ ...c, ...j.top }));
      } catch {}
    }
    load();
    const id = setInterval(load, cfg.liveMs || 8000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [cfg.liveMs]);

  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <h1 className="mb-4 text-center text-2xl font-bold tracking-tight text-purple-100">Топ</h1>
      {rows.map(u => {
        const icons: string[] = [...(u.role?.icons || [])];
        const verified = icons.includes('check') || icons.includes('verified');
        const otherIcons = icons.filter(id => id !== 'check' && id !== 'verified');
        if (u.role?.crown && !otherIcons.includes('crown')) otherIcons.unshift('crown');
        if (cfg.starFirst && u.rank === 1 && !otherIcons.includes('star')) otherIcons.unshift('star');
        const color = u.role?.color || undefined;
        const glow = u.role?.glow || u.role?.crown;
        return (
          <div key={u.rank + u.nick} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-gradient-to-r from-white/[0.05] to-purple-950/20 p-3.5 transition hover:border-purple-400/30">
            <div className="w-8 text-center text-sm font-bold text-muted">#{u.rank}</div>
            {cfg.showAvatars !== false && (
              u.avatar ? (
                <img src={u.avatar} alt="" className="h-11 w-11 rounded-full object-cover ring-2 ring-purple-500/30" />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-500/20 text-sm">{(u.nick || '?').slice(0, 2)}</div>
              )
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={'truncate font-semibold ' + (glow ? 'nick-glow' : '')} style={{ color }}>{u.nick}</span>
                {verified && <VerifyBadge size={14} />}
                {otherIcons.map(id => {
                  const m = iconMeta(id);
                  return (
                    <span key={id} className="badge-icon" style={{ color: m.color, borderColor: m.color + '55' }} title={m.label}>
                      <span className="inline-block h-4 w-4" dangerouslySetInnerHTML={{ __html: m.svg }} /> {m.label}
                    </span>
                  );
                })}
              </div>
              {u.role?.title && <div className="mt-0.5 text-[11px] font-medium text-purple-300/90">{u.role.title}</div>}
              <div className="mt-0.5 text-[11px] text-muted">
                {u.tgHalf ? 'ID ' + u.tgHalf + ' · ' : ''}
                баланс {formatMoney(u.balance)} · деп {formatMoney(u.deposit)}
              </div>
            </div>
          </div>
        );
      })}
      {rows.length === 0 && <p className="text-center text-sm text-muted">Пока пусто</p>}
    </div>
  );
}
