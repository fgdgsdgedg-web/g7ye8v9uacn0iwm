'use client';

import { useState } from 'react';

export function ProductGallery({ images = [], title }: { images: string[]; title?: string }) {
  const list = images.filter(Boolean);
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState(false);

  if (list.length === 0) return null;
  const current = list[idx] || list[0];

  return (
    <div className="relative">
      <div
        className="relative aspect-[4/3] cursor-zoom-in overflow-hidden bg-elevated"
        onClick={() => setZoom(true)}
      >
        <img src={current} alt={title || ''} className="h-full w-full object-cover" />
        {list.length > 1 && (
          <>
            <button
              type="button"
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 px-3 py-2 text-white"
              onClick={(e) => { e.stopPropagation(); setIdx((i) => (i - 1 + list.length) % list.length); }}
            >‹</button>
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 px-3 py-2 text-white"
              onClick={(e) => { e.stopPropagation(); setIdx((i) => (i + 1) % list.length); }}
            >›</button>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-2 py-0.5 text-[10px] text-white">
              {idx + 1} / {list.length}
            </div>
          </>
        )}
      </div>
      {list.length > 1 && (
        <div className="mt-2 flex gap-1 overflow-x-auto px-2 pb-2">
          {list.map((src, i) => (
            <button key={i} type="button" onClick={() => setIdx(i)} className={'h-12 w-12 shrink-0 overflow-hidden rounded-lg border ' + (i === idx ? 'border-[var(--accent)]' : 'border-white/10')}>
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {zoom && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4" onClick={() => setZoom(false)}>
          <img src={current} alt="" className="max-h-full max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
          <button type="button" className="absolute right-4 top-4 text-2xl text-white" onClick={() => setZoom(false)}>×</button>
        </div>
      )}
    </div>
  );
}
