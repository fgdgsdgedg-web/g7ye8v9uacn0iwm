'use client';

import Image from 'next/image';
import Link from 'next/link';
import { formatMoney } from '@/lib/utils';
import type { Product } from '@/lib/store';

export function ProductCard({ product }: { product: Product }) {
  const free = product.price <= 0;

  return (
    <Link
      href={`/product/${product.id}`}
      className="group glass glow-border flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-glow"
    >
      <div className="relative aspect-[4/3] bg-elevated">
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image}
            alt={product.title}
            className="h-full w-full object-cover transition group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted">
            <span className="text-4xl opacity-20">📦</span>
          {product.sellerNick && <div className="text-xs text-muted mt-1">by {product.sellerNick}</div>}</div>
        )}
        {free && (
          <span className="absolute left-2 top-2 rounded-full bg-green-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-green-400">
            Free
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{product.title}</h3>
        <p className="line-clamp-2 flex-1 text-xs text-muted">{product.description}</p>
        <div className="flex items-center justify-between pt-1">
          <span className={`text-sm font-bold ${free ? 'text-green-400' : 'text-purple-300'}`}>
            {free ? 'Бесплатно' : formatMoney(product.price)}
          </span>
          <span className="text-[10px] text-muted">{product.sales || 0} продаж</span>
        </div>
      </div>
    </Link>
  );
}
