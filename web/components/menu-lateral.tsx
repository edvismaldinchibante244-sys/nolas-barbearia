'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Guilhoche } from './guilhoche';
import { Brasao, Logo } from './logo';
import { Avatar } from './ui';
import { ArrowLeft, Logout } from './icons';
import type { NavGroup } from './app-shell';

// cada página monta a moldura de novo: fica aqui a última posição, para a marca dourada deslizar de uma página para a outra
const ultima: Record<string, { y: number; h: number } | undefined> = {}; let rolagem = 0;

/** O menu das áreas do proprietário e do barbeiro. */
export function MenuLateral({ id, groups, path, avisos, nome, foto, role, estreito = false, onEstreitar, onSair }: { /** «fixo» no computador, «gaveta» no telemóvel */ id: 'fixo' | 'gaveta'; groups: NavGroup[]; path: string; /** quantos avisos há em cada página */ avisos: Record<string, number>; nome?: string; foto?: string | null; role: string; estreito?: boolean; onEstreitar?: () => void; onSair: () => void }) {
  const nav = useRef<HTMLElement>(null); const n = groups.reduce((t, g) => t + g.items.length, 0), titulos = groups.filter((g) => g.title).length;
  const poucos = n <= 6, fixa = !groups[0]?.title && groups.length > 1;
  // as linhas encolhem um pouco em ecrãs baixos, para o menu inteiro caber sem deslizar. 242 é o logótipo e a conta; o resto são títulos e espaços
  const linha = id === 'fixo' ? `clamp(38px, calc((100vh - ${242 + 38 + titulos * 43 + n * 2}px) / ${n}), ${poucos ? 58 : 46}px)` : poucos ? '58px' : '46px'; const [marca, setMarca] = useState(ultima[id]);
  useEffect(() => {
    const el = nav.current; if (!el) return;
    // distância ao cimo do menu, mesmo que o item esteja dentro de um grupo preso
    const cimo = (a: HTMLElement) => a.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop;
    if (id === 'fixo') el.scrollTop = rolagem;
    // em ecrãs baixos, a página atual fica sempre à vista
    const at = el.querySelector<HTMLElement>('[aria-current=page]'); if (at && (cimo(at) < el.scrollTop + 70 || cimo(at) + at.offsetHeight + 24 > el.scrollTop + el.clientHeight)) el.scrollTop = cimo(at) - el.clientHeight / 2;
    const medir = () => { const a = el.querySelector<HTMLElement>('[aria-current=page]'); const m = a ? { y: cimo(a), h: a.offsetHeight } : undefined; if (m && !m.h) return; ultima[id] = m; setMarca(m); };
    const r = requestAnimationFrame(medir); const o = new ResizeObserver(medir); o.observe(el);
    return () => { cancelAnimationFrame(r); o.disconnect(); };
  }, [id, path, estreito]);
  const desliza = 'transition-[transform,height] duration-500 ease-expo';
  return (
    <div className="flex h-full min-h-0 flex-col bg-ink">
      <Link href="/" aria-label="BSN Nolas, página inicial" className={`flex h-[100px] shrink-0 items-center ${estreito ? 'justify-center' : 'px-5'}`}>{estreito ? <Brasao size={60} /> : <Logo />}</Link>
      <div className={`relative isolate flex min-h-0 flex-1 flex-col overflow-hidden transition-[border-radius] duration-500 ${path === groups[0]?.items[0]?.href ? '' : 'rounded-tr-[34px]'} bg-[linear-gradient(170deg,#E3C27A_0%,#D3AC5B_30%,#C99F4C_100%)] text-ink`}>
      <Guilhoche className="-z-10 !text-ink" cx={150} cy={760} rx={260} ry={108} n={60} viewBox="0 0 300 800" opacity={0.2} />
      <nav ref={nav} aria-label="Principal" onScroll={(e) => { if (id === 'fixo') rolagem = e.currentTarget.scrollTop; }} className="no-scrollbar relative flex-1 overflow-y-auto pb-3 pl-3">
        {/* a página atual é um recorte preto que se liga à página, com os cantos virados para fora */}
        {marca && <span aria-hidden className={`absolute left-3 right-0 top-0 rounded-l-[22px] bg-ink ${desliza}`} style={{ transform: `translateY(${marca.y}px)`, height: marca.h }}>
          <span className="absolute -top-5 right-0 h-5 w-5 bg-[radial-gradient(circle_at_0_0,transparent_19.5px,#080809_20px)]" /><span className="absolute -bottom-5 right-0 h-5 w-5 bg-[radial-gradient(circle_at_0_100%,transparent_19.5px,#080809_20px)]" /></span>}
        {groups.map((g, i) => (
          <div key={i} className={i ? (estreito ? 'mr-3 mt-2 border-t border-ink/30 pt-2' : 'mt-3.5') : `pt-6 ${fixa && path !== g.items[0].href ? 'sticky top-0 z-10 -ml-3 bg-[#DFBD72] pl-3' : ''}`}>
            {g.title && !estreito && <p className="mb-1.5 px-3 text-[13px] font-semibold leading-[20px] text-ink/80">{g.title}</p>}
            <ul className={`space-y-0.5 ${estreito && i ? '-mr-3' : ''}`}>{g.items.map(({ t, href, Ic }) => {
              const on = path === href, aceso = on && !!marca, n = avisos[href] || 0;
              return (
                <li key={href}><Link href={href} aria-current={on ? 'page' : undefined} aria-label={n ? `${t}, ${n} ${n === 1 ? 'aviso' : 'avisos'}` : undefined} title={estreito ? t : undefined} style={{ height: linha }}
                  className={`group relative flex items-center rounded-l-[22px] font-semibold transition-colors duration-300 focus-visible:!outline-offset-[-4px] ${poucos ? 'text-[17px]' : 'text-[15px]'} ${estreito ? 'justify-center pr-3' : 'gap-3 pl-2 pr-4'} ${aceso ? 'text-goldHi delay-150 focus-visible:!outline-goldHi' : `text-ink focus-visible:!outline-ink hover:bg-ink/[.12]`}`}>
                  <span className={`grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full transition-colors duration-300 ${aceso ? 'bg-gold text-ink delay-150' : ''}`}><Ic size={poucos ? 18 : 16} /></span>
                  <span className={estreito ? 'sr-only' : 'min-w-0 flex-1 truncate transition-transform duration-500 ease-expo group-hover:translate-x-1'}>{t}</span>
                  {n > 0 && <span aria-hidden className={`num grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold ${estreito ? 'absolute right-2 top-0 !h-5 !min-w-5 text-[11px]' : ''} ${aceso ? 'bg-gold text-ink' : 'bg-ink text-goldHi'}`}>{n}</span>}
                </Link></li>
              );
            })}</ul>
          </div>
        ))}
      </nav>
      <div className="shrink-0 px-3 pb-3">
        {onEstreitar && <button type="button" onClick={onEstreitar} aria-expanded={!estreito} aria-label={estreito ? 'Alargar o menu' : 'Encolher o menu'} title={estreito ? 'Alargar o menu' : undefined} className={`group mb-2 flex min-h-[44px] w-full items-center rounded-2xl text-[13px] font-semibold text-ink/80 transition-colors hover:bg-ink/[.12] hover:text-ink focus-visible:!outline-ink ${estreito ? 'justify-center' : 'gap-3 px-2'}`}><span className="grid h-9 w-9 place-items-center"><ArrowLeft size={13} className={`transition-transform duration-500 ease-expo ${estreito ? 'rotate-180' : ''}`} /></span>{!estreito && 'Encolher o menu'}</button>}
        <div className={`flex items-center rounded-[24px] bg-ink text-cream ${estreito ? 'flex-col gap-2 px-1 py-3' : 'gap-3 p-3'}`}>
          <Avatar name={nome} src={foto} size={estreito ? 38 : 46} />
          {!estreito && <div className="min-w-0 flex-1 leading-tight"><p className="truncate text-[15px] font-semibold">{nome || '—'}</p><p className="mt-1 text-[13px] text-goldHi">{role}</p></div>}
          <button type="button" onClick={onSair} aria-label="Terminar sessão" title="Terminar sessão" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-cream/80 transition-colors hover:bg-bad/15 hover:text-bad"><Logout size={16} /></button>
        </div>
      </div>
      </div>
    </div>
  );
}
