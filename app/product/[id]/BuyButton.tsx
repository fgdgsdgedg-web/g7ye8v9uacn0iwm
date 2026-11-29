'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/utils';

export function BuyButton({
  productId,
  price,
  balance,
  banned
}: {
  productId: string;
  price: number;
  balance: number;
  banned: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [promo, setPromo] = useState('');
  const [discount, setDiscount] = useState(0);
  const finalPrice = Math.max(0, price * (1 - discount / 100));
  const [result, setResult] = useState<{ ok?: boolean; instruction?: string; error?: string } | null>(null);
  const free = price <= 0;
  const canBuy = !banned && (free || balance >= price);

  async function buy() {
    setLoading(true);
    setResult(null);
    try {
      const r = await fetch('/api/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, promo, finalPrice })
      });
      const j = await r.json();
      if (r.ok) setResult({ ok: true, instruction: j.instruction });
      else setResult({ error: j.error || 'Ошибка' });
    } catch {
      setResult({ error: 'Сеть' });
    }
    setLoading(false);
  }

  if (result?.ok) {
    return (
      <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm">
        <p className="font-semibold text-green-400">Покупка успешна</p>
        <p className="mt-2 whitespace-pre-wrap text-muted">{result.instruction || 'Спасибо!'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted">Твой баланс: {formatMoney(balance)}</p>
      <div className="flex gap-2">
        <input value={promo} onChange={e => setPromo(e.target.value)} className="input flex-1" placeholder="Промокод" />
        <button type="button" className="btn-ghost text-xs" onClick={async () => {
          if (!promo.trim()) return;
          const r = await fetch('/api/promo/check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: promo, productId }) });
          const j = await r.json();
          if (j.ok) { setDiscount(j.percent); } else { setDiscount(0); setResult({ error: j.error || 'Не найден' }); }
        }}>Проверить</button>
      </div>
      {banned && <p className="text-xs text-red-400">Аккаунт заблокирован</p>}
      {!canBuy && !banned && <p className="text-xs text-yellow-400">Недостаточно средств — пополни через @NightWave_Coder</p>}
      <button
        onClick={buy}
        disabled={loading || !canBuy}
        className="w-full rounded-xl bg-purple-600 py-3 text-sm font-semibold transition hover:bg-purple-500 disabled:opacity-40"
      >
        {loading ? '…' : free ? 'Получить бесплатно' : `Купить за ${formatMoney(finalPrice)}`}
      </button>
      {result?.error && <p className="text-xs text-red-400">{result.error}</p>}
    </div>
  );
}
