'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Captcha } from '@/components/Captcha';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'menu' | 'login' | 'register' | 'wait' | 'password'>('menu');
  const [tgId, setTgId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [hint, setHint] = useState('');
  const [captchaOk, setCaptchaOk] = useState(false);

  async function startAuth(authMode: 'login' | 'register') {
    setError('');
    setLoading(true);
    setHint('');
    try {
      const r = await fetch('/api/auth/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tgId: tgId.trim(), mode: authMode })
      });
      const j = await r.json();
      if (!r.ok) {
        setError(j.message || j.error || 'Ошибка');
        setLoading(false);
        return;
      }
      setMode('wait');
      setHint('Открой Telegram-бота и нажми «Да, это я»');
      const poll = setInterval(async () => {
        try {
          const pr = await fetch('/api/auth/poll?tgId=' + encodeURIComponent(tgId.trim()));
          const pj = await pr.json();
          if (pj.pending) return;
          if (pj.ok) {
            clearInterval(poll);
            if (pj.needsPassword) {
              setMode('password');
              setLoading(false);
              setHint('Задай секретный пароль (или в боте: /pass слово)');
            } else {
              router.push('/');
              router.refresh();
            }
            return;
          }
          if (pj.error === 'expired' || pj.error === 'denied') {
            clearInterval(poll);
            setError(pj.error === 'denied' ? 'Отклонено в боте' : 'Время истекло — попробуй снова');
            setMode(authMode);
            setLoading(false);
          }
          if (pj.error === 'no_redis') {
            clearInterval(poll);
            setError('Redis не настроен (Upstash env в Vercel)');
            setMode('menu');
            setLoading(false);
          }
        } catch {}
      }, 2000);
    } catch {
      setError('Сеть');
      setLoading(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 4) {
      setError('Минимум 4 символа');
      return;
    }
    setLoading(true);
    try {
      const r = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      if (r.ok) {
        router.push('/');
        router.refresh();
      } else {
        const j = await r.json();
        setError(j.error || 'Ошибка');
        setLoading(false);
      }
    } catch {
      setError('Сеть');
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div className="pointer-events-none absolute inset-0 bg-live" />
      <div className="relative z-10 w-full max-w-md animate-slide-up">
        <div className="glass glow-border rounded-3xl p-8">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500/30 to-purple-700/20 text-xl font-bold text-purple-300 shadow-glow">
              FM
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight">Furry Market</h1>
            <p className="mt-1 text-xs text-muted">Цифровой маркет · вход через Telegram</p>
          </div>

          {mode === 'menu' && (
            <div className="space-y-3">
              <button
                onClick={() => { setMode('register'); setError(''); }}
                className="btn-primary w-full"
              >
                Регистрация
              </button>
              <button
                onClick={() => { setMode('login'); setError(''); }}
                className="btn-ghost w-full"
              >
                Вход
              </button>
            </div>
          )}

          {(mode === 'login' || mode === 'register') && (
            <form
              onSubmit={e => {
                e.preventDefault();
                startAuth(mode);
              }}
              className="space-y-4"
            >
              <div>
                <label className="mb-1.5 block text-[11px] uppercase tracking-wider text-muted">
                  Telegram User ID
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={tgId}
                  onChange={e => setTgId(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456789"
                  className="input"
                  required
                />
                <p className="mt-1.5 text-[10px] text-muted">
                  Узнать ID: @userinfobot · Сначала напиши /start боту сайта
                </p>
              </div>
              <Captcha onVerify={() => setCaptchaOk(true)} />
              {error && <p className="text-center text-xs text-red-400">{error}</p>}
              <button type="submit" disabled={loading || !tgId || !captchaOk} className="btn-primary w-full">
                {loading ? 'Отправка…' : mode === 'register' ? 'Зарегистрироваться' : 'Войти'}
              </button>
              <button type="button" onClick={() => setMode('menu')} className="w-full text-xs text-muted hover:text-text">
                ← Назад
              </button>
            </form>
          )}

          {mode === 'wait' && (
            <div className="space-y-4 text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
              <p className="text-sm text-purple-200">{hint || 'Ждём подтверждение в боте…'}</p>
              <p className="text-[11px] text-muted">Не закрывай эту вкладку</p>
              {error && <p className="text-xs text-red-400">{error}</p>}
              <button
                onClick={() => { setMode('menu'); setLoading(false); }}
                className="text-xs text-muted hover:text-text"
              >
                Отмена
              </button>
            </div>
          )}

          {mode === 'password' && (
            <form onSubmit={savePassword} className="space-y-4">
              <p className="text-center text-sm text-purple-200">Секретный пароль</p>
              <p className="text-center text-[11px] text-muted">
                Нужен при каждом входе. Можно задать и в боте: /pass слово
              </p>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="минимум 4 символа"
                className="input"
                minLength={4}
                required
              />
              {error && <p className="text-center text-xs text-red-400">{error}</p>}
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? '…' : 'Сохранить и войти'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
