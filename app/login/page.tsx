'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Captcha } from '@/components/Captcha';

function scorePassword(pw: string) {
  let score = 0;
  const tips: string[] = [];
  if (pw.length >= 8) score++; else tips.push('Минимум 8 символов');
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++; else tips.push('Заглавные и строчные');
  if (/\d/.test(pw)) score++; else tips.push('Цифра');
  if (/[^a-zA-Z0-9]/.test(pw)) score++; else tips.push('Спецсимвол');
  const weak = ['password','12345678','qwerty123','admin123','password1','11111111'];
  if (weak.includes(pw.toLowerCase())) { score = 0; tips.unshift('Слишком простой'); }
  const labels = ['Очень слабый', 'Слабый', 'Средний', 'Хороший', 'Сильный', 'Отличный'];
  const colors = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#a78bfa'];
  return { score, label: labels[score], color: colors[score], tips };
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'menu' | 'login' | 'register'>('menu');
  const [step, setStep] = useState<'id' | 'code'>('id');
  const [tgId, setTgId] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [captchaOk, setCaptchaOk] = useState(false);
  const [info, setInfo] = useState('');
  const [botLink, setBotLink] = useState<string | null>(null);
  const [ref, setRef] = useState('');

  useEffect(() => {
    try {
      const r = new URLSearchParams(window.location.search).get('ref');
      if (r) setRef(r);
    } catch {}
    fetch('/api/public/bot').then(x => x.json()).then(j => {
      if (j.ok && j.link) setBotLink(j.link);
    }).catch(() => {});
  }, []);

  const pwMeta = useMemo(() => scorePassword(password), [password]);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    if (!captchaOk) { setError('Пройди проверку'); return; }
    setError('');
    setLoading(true);
    try {
      const r = await fetch('/api/auth/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tgId: tgId.trim(), mode })
      });
      const j = await r.json();
      if (j.bot) setBotLink(j.bot);
      if (!r.ok) {
        if (j.redirect === 'register') { setMode('register'); setStep('id'); }
        if (j.redirect === 'login') { setMode('login'); setStep('id'); }
        setError(j.message || 'Не удалось');
        setLoading(false);
        return;
      }
      setStep('code');
      setInfo('Ключ отправлен в Telegram — скопируй и вставь ниже');
      setLoading(false);
    } catch {
      setError('Ошибка сети');
      setLoading(false);
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const r = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tgId: tgId.trim(), code: code.trim(), password, mode, ref })
      });
      const j = await r.json();
      if (!r.ok) {
        if (j.redirect === 'register') { setMode('register'); setStep('id'); setCode(''); setPassword(''); setCaptchaOk(false); }
        setError(j.message || 'Ошибка');
        setLoading(false);
        return;
      }
      router.push('/');
      router.refresh();
    } catch {
      setError('Ошибка сети');
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div className="pointer-events-none absolute inset-0 bg-live" />
      <div className="relative z-10 w-full max-w-md animate-slide-up">
        <div className="glass glow-border rounded-3xl p-8">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500/30 to-purple-700/20 text-xl font-bold text-purple-300 shadow-glow">FM</div>
            <h1 className="font-display text-2xl font-bold tracking-tight">Furry Market</h1>
            <p className="mt-1 text-xs text-muted">Вход через Telegram</p>
            {botLink && (
              <a href={botLink} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-purple-300 underline">
                Открыть бота →
              </a>
            )}
          </div>

          {mode === 'menu' && (
            <div className="space-y-3">
              <button type="button" onClick={() => { setMode('register'); setStep('id'); setError(''); setCaptchaOk(false); setCode(''); setPassword(''); }} className="btn-primary w-full">Регистрация</button>
              <button type="button" onClick={() => { setMode('login'); setStep('id'); setError(''); setCaptchaOk(false); setCode(''); setPassword(''); }} className="btn-ghost w-full">Вход</button>
            </div>
          )}

          {(mode === 'login' || mode === 'register') && step === 'id' && (
            <form onSubmit={sendCode} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[11px] uppercase tracking-wider text-muted">Telegram User ID</label>
                <input type="text" inputMode="numeric" value={tgId} onChange={e => setTgId(e.target.value.replace(/\D/g, ''))} placeholder="123456789" className="input" required />
                <p className="mt-1.5 text-[10px] text-muted">
                  ID: @userinfobot
                  {botLink ? <> · <a className="text-purple-300 underline" href={botLink} target="_blank" rel="noreferrer">Start боту</a></> : ' · сначала Start боту сайта'}
                </p>
              </div>
              <Captcha onVerify={() => setCaptchaOk(true)} />
              {error && <p className="text-center text-xs text-red-400">{error}</p>}
              <button type="submit" disabled={loading || !tgId || !captchaOk} className="btn-primary w-full">{loading ? '…' : 'Получить ключ'}</button>
              <button type="button" onClick={() => setMode('menu')} className="w-full text-xs text-muted">← Назад</button>
            </form>
          )}

          {(mode === 'login' || mode === 'register') && step === 'code' && (
            <form onSubmit={verify} className="space-y-4">
              {info && <p className="text-center text-xs text-purple-200">{info}</p>}
              <div>
                <label className="mb-1.5 block text-[11px] uppercase tracking-wider text-muted">Ключ из Telegram</label>
                <input type="text" value={code} onChange={e => setCode(e.target.value.trim())} placeholder="вставь ключ" className="input font-mono tracking-wide" required autoComplete="off" />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] uppercase tracking-wider text-muted">{mode === 'register' ? 'Придумай пароль' : 'Пароль'}</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="input" minLength={mode === 'register' ? 8 : 1} required />
                {mode === 'register' && password.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full transition-all" style={{ width: `${(pwMeta.score / 5) * 100}%`, background: pwMeta.color }} />
                    </div>
                    <p className="text-[11px]" style={{ color: pwMeta.color }}>{pwMeta.label}</p>
                  </div>
                )}
              </div>
              {error && <p className="text-center text-xs text-red-400">{error}</p>}
              <button type="submit" disabled={loading || code.length < 6 || !password} className="btn-primary w-full">{loading ? '…' : mode === 'register' ? 'Создать аккаунт' : 'Войти'}</button>
              <button type="button" onClick={() => { setStep('id'); setCode(''); setError(''); setInfo(''); }} className="w-full text-xs text-muted">← Другой ключ</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
