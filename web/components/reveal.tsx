'use client';
import { useEffect, useRef, useState } from 'react';

/** Entrada suave ao descer a página. Sem JavaScript o conteúdo continua visível. */
export function Reveal({ children, delay = 0, as: Tag = 'div', className = '' }: { children: React.ReactNode; delay?: number; as?: any; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [st, setSt] = useState<'ssr' | 'off' | 'on'>('ssr');
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return; // já à vista: não esconder
    setSt('off');
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSt('on'); io.disconnect(); } }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={className} style={st === 'ssr' ? undefined : { opacity: st === 'on' ? 1 : 0, transform: st === 'on' ? 'none' : 'translateY(18px)', transition: st === 'on' ? `opacity .8s var(--expo) ${delay}ms, transform .8s var(--expo) ${delay}ms` : 'none' }}>
      {children}
    </Tag>
  );
}
