'use client';

import { useEffect, useState } from 'react';

export function NewsClient() {
  const [news, setNews] = useState<any[]>([]);
  const [unread, setUnread] = useState(0);

  function load() {
    fetch('/api/news', { cache: 'no-store' })
      .then(r => r.json())
      .then(j => {
        setNews(j.news || []);
        setUnread(j.unread || 0);
      })
      .catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function open(n: any) {
    if (!n.read) {
      await fetch('/api/news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'read', id: n.id })
      });
      load();
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a10] shadow-xl">
      <div className="flex items-center gap-2 border-b border-white/10 bg-[#12121a] px-3 py-2">
        <span className="h-3 w-3 rounded-full bg-red-400/80" />
        <span className="h-3 w-3 rounded-full bg-amber-400/80" />
        <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
        <span className="ml-2 font-mono text-[11px] text-muted">root@furry-market ~ news</span>
        {unread > 0 && (
          <span className="ml-auto rounded-full bg-purple-500/30 px-2 py-0.5 text-[10px] text-purple-100">{unread} new</span>
        )}
      </div>
      <div className="max-h-[70vh] space-y-3 overflow-y-auto p-4 font-mono text-sm">
        {news.length === 0 && <p className="text-muted"># empty</p>}
        {news.map(n => (
          <button
            key={n.id}
            type="button"
            onClick={() => open(n)}
            className={'block w-full rounded-xl border p-3 text-left transition ' + (n.read ? 'border-white/5 opacity-70' : 'border-purple-400/30 bg-purple-500/10')}
          >
            <div className="text-purple-300">
              <span className="text-emerald-400">[root]</span> {n.title}
              {!n.read && <span className="ml-2 text-[10px] text-amber-300">● unread</span>}
            </div>
            <pre className="mt-1 whitespace-pre-wrap text-xs text-zinc-300">{n.body}</pre>
            <div className="mt-1 text-[10px] text-muted">
              {n.at ? new Date(n.at).toLocaleString() : ''} · reads {n.reads || 0}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
