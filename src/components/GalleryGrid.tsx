'use client';
import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';

export type GItem = { src: string; w?: number; h?: number; caption?: string | null };

export default function GalleryGrid({ items, label }: { items: GItem[]; label: string }) {
  const [i, setI] = useState<number | null>(null);
  const close = useCallback(() => setI(null), []);
  const step = useCallback((d: number) => setI((x) => (x === null ? x : (x + d + items.length) % items.length)), [items.length]);
  useEffect(() => {
    if (i === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [i, close, step]);
  return (
    <>
      <div className="masonry">
        {items.map((it, n) => (
          <button key={it.src} onClick={() => setI(n)} aria-label={`Open photo ${n + 1} of ${items.length}`}>
            <Image src={it.src} alt={it.caption ?? `${label}, photo ${n + 1}`} width={it.w ?? 1600} height={it.h ?? 1067} sizes="(max-width: 700px) 100vw, 33vw" />
          </button>
        ))}
      </div>
      {i !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${label} photo viewer`} onClick={(e) => e.target === e.currentTarget && close()}>
          <Image src={items[i].src} alt={items[i].caption ?? `${label}, photo ${i + 1}`} width={items[i].w ?? 1600} height={items[i].h ?? 1067} sizes="100vw" />
          <button className="lb-close" onClick={close} aria-label="Close">×</button>
          <button className="lb-prev" onClick={() => step(-1)} aria-label="Previous">‹</button>
          <button className="lb-next" onClick={() => step(1)} aria-label="Next">›</button>
          <div className="lb-caption">{items[i].caption ?? label} · {i + 1} / {items.length}</div>
        </div>
      )}
    </>
  );
}
