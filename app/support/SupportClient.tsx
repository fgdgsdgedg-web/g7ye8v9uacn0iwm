'use client';

import { useEffect, useState } from 'react';

export function SupportClient() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [subject, setSubject] = useState('');
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  function load() {
    fetch('/api/support')
      .then(r => r.json())
      .then(j => setTickets(j.tickets || []))
      .catch(() => {});
  }
  useEffect(() => { load(); }, []);

  async function send(e: React.FormEvent) {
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
        setMsg('Тикет создан');
        setSubject('');
        setText('');
        load();
      }
    } catch {
      setMsg('Сеть');
    }
    setBusy(false);
  }

  return (
    <div className="space-y-4">
      <form onSubmit={send} className="space-y-2 rounded-2xl border border-white/10 p-4">
        <input value={subject} onChange={e => setSubject(e.target.value)} className="input" placeholder="Тема" required />
        <textarea value={text} onChange={e => setText(e.target.value)} className="input min-h-[100px]" placeholder="Сообщение" required />
        <button type="submit" disabled={busy} className="btn-primary w-full">Отправить</button>
        {msg && <p className="text-xs text-purple-200">{msg}</p>}
      </form>
      <div className="space-y-2">
        <p className="text-[11px] uppercase text-muted">Мои тикеты</p>
        {tickets.map(t => (
          <div key={t.id} className="rounded-2xl border border-white/10 p-3 text-sm">
            <div className="font-medium">{t.subject} <span className="text-[10px] text-muted">{t.status}</span></div>
            <div className="mt-1 max-h-32 space-y-1 overflow-y-auto text-xs text-muted">
              {(t.messages || []).map((m: any, i: number) => (
                <div key={i}><b>{m.name || m.from}</b>: {m.text}</div>
              ))}
            </div>
          </div>
        ))}
        {tickets.length === 0 && <p className="text-sm text-muted">Пока нет</p>}
      </div>
    </div>
  );
}
