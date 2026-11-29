'use client';

import { useEffect, useState } from 'react';

export function SupportClient() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [active, setActive] = useState<any>(null);
  const [subject, setSubject] = useState('');
  const [text, setText] = useState('');
  const [reply, setReply] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  function load() {
    fetch('/api/support', { cache: 'no-store' })
      .then(r => r.json())
      .then(j => {
        setTickets(j.tickets || []);
        if (active?.id) {
          const t = (j.tickets || []).find((x: any) => x.id === active.id);
          if (t) setActive(t);
        }
      })
      .catch(() => {});
  }
  useEffect(() => {
    load();
    const id = setInterval(load, 8000);
    return () => clearInterval(id);
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, text })
      });
      const j = await r.json();
      if (!r.ok) setMsg(j.message || j.error || 'Ошибка');
      else {
        setSubject('');
        setText('');
        setMsg('Тикет создан');
        setActive(j.ticket);
        load();
      }
    } catch {
      setMsg('Сеть');
    }
    setBusy(false);
  }

  async function sendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!active?.id || !reply.trim()) return;
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId: active.id, text: reply })
      });
      const j = await r.json();
      if (!r.ok) setMsg(j.message || j.error || 'Ошибка');
      else {
        setReply('');
        setActive(j.ticket);
        load();
      }
    } catch {
      setMsg('Сеть');
    }
    setBusy(false);
  }

  return (
    <div className="space-y-4">
      {!active && (
        <form onSubmit={create} className="space-y-2 rounded-2xl border border-white/10 p-4">
          <input value={subject} onChange={e => setSubject(e.target.value)} className="input" placeholder="Тема" required />
          <textarea value={text} onChange={e => setText(e.target.value)} className="input min-h-[80px]" placeholder="Сообщение" required />
          <button type="submit" disabled={busy} className="btn-primary w-full">Создать тикет</button>
        </form>
      )}

      {msg && <p className="text-xs text-purple-200">{msg}</p>}

      {active ? (
        <div className="rounded-2xl border border-white/10 p-4">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <div className="font-medium">{active.subject}</div>
              <div className="text-[10px] text-muted">{active.status} · {active.id}</div>
            </div>
            <button type="button" className="text-xs text-muted" onClick={() => setActive(null)}>← список</button>
          </div>
          <div className="mb-3 max-h-64 space-y-2 overflow-y-auto rounded-xl bg-black/30 p-3">
            {(active.messages || []).map((m: any, i: number) => (
              <div key={i} className={'text-sm ' + (m.from === 'support' ? 'text-purple-200' : 'text-zinc-300')}>
                <span className="text-[10px] text-muted">{m.name || m.from}</span>
                <div>{m.text}</div>
              </div>
            ))}
          </div>
          {active.status !== 'closed' ? (
            <form onSubmit={sendReply} className="flex gap-2">
              <input value={reply} onChange={e => setReply(e.target.value)} className="input" placeholder="Ответ…" />
              <button type="submit" disabled={busy || !reply.trim()} className="btn-primary shrink-0 px-4">→</button>
            </form>
          ) : (
            <p className="text-xs text-muted">Тикет закрыт</p>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-[11px] uppercase text-muted">Мои тикеты</p>
          {tickets.map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActive(t)}
              className="flex w-full justify-between rounded-2xl border border-white/10 p-3 text-left text-sm"
            >
              <span>{t.subject}</span>
              <span className="text-[10px] text-muted">{t.status}</span>
            </button>
          ))}
          {tickets.length === 0 && <p className="text-sm text-muted">Пока нет</p>}
        </div>
      )}
    </div>
  );
}
