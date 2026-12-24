'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

type Marca = { x: number; w: number };
// cada página do cliente monta o menu de novo: a pastilha parte de onde estava na página anterior
const ultima: Record<string, Marca | undefined> = {};

/** Menu de topo com a pastilha dourada que desliza até ao item ativo, ou até ao que está debaixo do rato. Igual no site e na área do cliente. */
export function MenuTopo({ id, itens, ativo, atual, onIr, className = '' }: { id: string; itens: [string, string][]; ativo: string; /** o que o item ativo é: uma página, ou uma parte desta */ atual: 'page' | 'location'; onIr?: (href: string) => void; className?: string }) {
  const nav = useRef<HTMLElement>(null); const [rato, setRato] = useState(''); const [m, setM] = useState<Marca | undefined>(ultima[id]);
  const alvo = rato || ativo;
  useEffect(() => {
    const el = nav.current; if (!el) return;
    const medir = () => { const a = [...el.querySelectorAll<HTMLElement>('a')].find((x) => x.getAttribute('href') === alvo); if (!a || !a.offsetWidth) return; const n = { x: a.offsetLeft, w: a.offsetWidth }; ultima[id] = n; setM(n); };
    const r = requestAnimationFrame(medir); const o = new ResizeObserver(medir); o.observe(el);
    return () => { cancelAnimationFrame(r); o.disconnect(); };
  }, [id, alvo, itens.length]);
  return (
    <nav ref={nav} aria-label="Principal" onMouseLeave={() => setRato('')} className={`relative h-[52px] items-stretch rounded-full border border-gold/30 bg-ink/70 p-1 ${className}`}>
      {itens.map(([t, h]) => { const on = ativo === h, quente = alvo === h; const c = `relative z-[1] grid items-center rounded-full px-[18px] text-[15px] transition-colors duration-300 ${quente && m ? 'text-ink' : 'text-cream/85'}`;
        // a cópia invisível guarda o espaço do texto mais grosso, para os vizinhos não se mexerem
        const dentro = <span className="grid text-center"><span className={`[grid-area:1/1] ${on ? 'font-semibold' : ''}`}>{t}</span><span aria-hidden className="invisible font-semibold [grid-area:1/1]">{t}</span></span>;
        const p = { className: c, 'aria-current': on ? atual : undefined, onMouseEnter: () => setRato(h), onFocus: () => setRato(h), onBlur: () => setRato(''), onClick: () => { setRato(''); onIr?.(h); } };
        return h.startsWith('#') ? <a key={h} href={h} {...p}>{dentro}</a> : <Link key={h} href={h} {...p}>{dentro}</Link>; })}
      {m && <span aria-hidden className="pointer-events-none absolute bottom-1 left-0 top-1 rounded-full bg-gold transition-[transform,width,opacity] duration-500 ease-expo" style={{ transform: `translateX(${m.x}px)`, width: m.w, opacity: alvo ? 1 : 0 }} />}
    </nav>
  );
}
