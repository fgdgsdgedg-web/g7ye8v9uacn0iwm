'use client';

import { useRef, useState } from 'react';
import { VerifyBadge } from './VerifyBadge';

export function ProfileCard({
  nick,
  avatar,
  tgId,
  balance,
  deposit,
  role
}: {
  nick: string;
  avatar?: string;
  tgId: string;
  balance: string;
  deposit: string;
  role?: any;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  function onMove(e: React.MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.03)`;
  }
  function onLeave() {
    if (ref.current) ref.current.style.transform = 'perspective(900px) rotateY(0) rotateX(0) scale(1)';
  }

  async function changeAvatar() {
    const url = prompt('URL аватарки (https) или отмена → выбор файла');
    if (url === null) return;
    if (url.trim()) {
      setBusy(true);
      const r = await fetch('/api/user/avatar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() })
      });
      const j = await r.json().catch(() => ({}));
      setBusy(false);
      if (!r.ok) setMsg(j.message || 'Ошибка');
      else location.reload();
      return;
    }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = async () => {
        setBusy(true);
        const r = await fetch('/api/user/avatar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: String(reader.result) })
        });
        const j = await r.json().catch(() => ({}));
        setBusy(false);
        if (!r.ok) setMsg(j.message || 'Ошибка');
        else location.reload();
      };
      reader.readAsDataURL(f);
    };
    input.click();
  }

  const half = tgId ? tgId.slice(0, 3) + '•••' + tgId.slice(-2) : '—';
  const color = role?.color;
  const verified = (role?.icons || []).includes('check') || (role?.icons || []).includes('verified');

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="profile-card-glow rounded-3xl border border-purple-400/25 bg-gradient-to-br from-white/[0.09] to-purple-950/40 p-5 shadow-xl transition-transform duration-150 will-change-transform"
    >
      <div className="flex items-center gap-4">
        <button type="button" disabled={busy} onClick={changeAvatar} className="group relative shrink-0" title="Сменить аву">
          {avatar ? (
            <img src={avatar} alt="" className="h-16 w-16 rounded-2xl object-cover ring-2 ring-purple-400/50" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-500/30 text-lg">{(nick || '?').slice(0, 2)}</div>
          )}
          <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/55 text-[10px] opacity-0 transition group-hover:opacity-100">сменить</span>
        </button>
        <div className="min-w-0 flex-1">
          <div className={'flex items-center gap-1.5 truncate text-lg font-semibold ' + (role?.glow || role?.crown ? 'nick-glow' : '')} style={{ color }}>
            {role?.crown ? '◆ ' : ''}{nick}
            {verified && <VerifyBadge size={16} />}
          </div>
          {role?.title && <div className="text-xs text-purple-300">{role.title}</div>}
          <div className="mt-1 text-[11px] text-muted">ID {tgId}</div>
          <div className="mt-1 text-sm text-purple-100">{balance} · деп {deposit}</div>
            <div className="mt-2 flex gap-2">
              <input id="depInput" type="number" className="input flex-1" placeholder="Сумма $" min="1" />
            </div><button type="button" className="btn-ghost mt-2 text-xs" onClick={async () => {
          const el = document.getElementById('depInput') as HTMLInputElement;
          const amt = Number(el?.value);
          if (!amt || amt < 1) return alert('Введи сумму');
          const r = await fetch('/api/withdraw', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: amt, kind: 'deposit' }) });
          const j = await r.json();
          if (r.ok) { alert('Заявка на вывод создана'); location.reload(); }
          else alert(j.message || j.error || 'Ошибка');
        }}>Вывести деп</button>
        <button type="button" className="btn-primary mt-2 ml-2 text-xs" onClick={async () => {
              const el = document.getElementById('depInput') as HTMLInputElement;
              const amt = Number(el?.value);
              if (!amt || amt < 1) return alert('Введи сумму');
              const r = await fetch('/api/cryptobot/invoice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: amt }) });
              const j = await r.json();
              if (j.payUrl) window.open(j.payUrl, '_blank');
              else alert(j.error || 'Ошибка');
            }}>Пополнить</button>
        </div>
      </div>
      {msg && <p className="mt-2 text-xs text-red-300">{msg}</p>}
    </div>
  );
}
