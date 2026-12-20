'use client';
import { useState } from 'react';

export function Photo({ src, alt = '', className = '', fallback }: { src?: string | null; alt?: string; className?: string; fallback?: React.ReactNode }) {
  const [err, setErr] = useState(false);
  if (!src || err) {
    return (
      <div className={`grid place-items-center bg-gradient-to-br from-card to-panel text-gold/40 ${className}`}>
        {fallback ?? <span className="text-2xl">♛</span>}
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} onError={() => setErr(true)} className={className} />;
}
