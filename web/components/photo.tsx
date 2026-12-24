'use client';
import { useEffect, useRef, useState } from 'react';
import { ImageIc } from './icons';

export function Photo({ src, alt = '', className = '', fallback }: { src?: string | null; alt?: string; className?: string; fallback?: React.ReactNode }) {
  const [err, setErr] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // a imagem pode falhar antes de o React ligar o onError (páginas geradas no servidor)
  useEffect(() => { setErr(false); const i = ref.current; if (i?.complete && i.naturalWidth === 0) setErr(true); }, [src]);
  if (!src || err) return <span className={`grid place-items-center bg-cardHi text-gold/60 ${className}`}>{fallback ?? <ImageIc size={18} />}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={src} alt={alt} onError={() => setErr(true)} className={className} />;
}
