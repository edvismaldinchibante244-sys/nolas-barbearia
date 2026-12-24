'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Guilhoche } from './guilhoche';
import { Photo } from './photo';
import { Preco } from './preco';
import { Arrow, Clock, Scissors } from './icons';
import { tempo } from '../lib/agenda';
import { agrupar, aoDomicilio, nomeNoGrupo } from '../lib/grupos';

export type ServicoSite = { id: string; name: string; description?: string; category?: string; imageUrl?: string | null; min: number; conta: { preco: number; cheio: number; promo: any } };
const POR_FILA = 5;
const Foto = ({ s, i, className = '', simbolo = true }: { s: ServicoSite; i: number; className?: string; simbolo?: boolean }) => <Photo src={s.imageUrl} alt="" className={`h-full w-full object-cover object-[50%_22%] ${className}`} fallback={<span className="cartao relative grid h-full w-full place-items-center"><Guilhoche cx={200} cy={300} rx={180} ry={[70, 96, 120, 84][i % 4]} n={44} viewBox="0 0 400 600" opacity={0.5} />{simbolo && <Scissors size={34} className="relative text-goldHi" />}</span>} />;

/** Uma fila de painéis: só um está aberto, com a foto inteira de um lado e o preço do outro. */
function Fila({ lista, base, baixa, escuro }: { escuro: boolean; lista: ServicoSite[]; base: number; /** há mais filas: cada uma ocupa menos altura */ baixa: boolean }) {
  const [aberto, setAberto] = useState(lista[0].id); const teclado = useRef(false); const fila = useRef<HTMLUListElement>(null);
  // só abre quando o rato pára: atravessar a fila depressa não abre tudo pelo caminho
  const espera = useRef<ReturnType<typeof setTimeout>>(); useEffect(() => () => clearTimeout(espera.current), []);
  // aberto pelo teclado: o foco segue para o botão de marcar, em vez de se perder
  useEffect(() => { if (teclado.current) { teclado.current = false; fila.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true }); } }, [aberto]);
  return (
    <ul ref={fila} onMouseLeave={() => clearTimeout(espera.current)} className={`flex gap-3 ${baixa ? 'h-[440px]' : 'h-[clamp(560px,68svh,700px)]'}`}>{lista.map((s, k) => { const on = s.id === aberto; return (
      <li key={s.id} onMouseEnter={() => { clearTimeout(espera.current); espera.current = setTimeout(() => setAberto(s.id), 130); }} className={`relative isolate min-w-0 overflow-hidden rounded-[30px] bg-[#0D0C0B] text-cream transition-[flex-grow,flex-basis,border-color] duration-700 ease-expo ${escuro ? `border ${on ? 'border-gold/70' : 'border-line'}` : ''} ${on ? 'shrink grow basis-0 shadow-[0_40px_60px_-26px_rgba(0,0,0,.75)]' : 'shrink-0 grow-0 basis-[124px] xl:basis-[148px]'}`}>
        <div className={`absolute inset-y-0 left-0 overflow-hidden transition-[width] duration-700 ease-expo ${on ? 'w-[48%]' : 'w-full'}`}><Foto s={s} i={base + k} simbolo={on} className={`transition-[transform,filter] duration-1000 ease-expo ${on ? '' : 'scale-105 brightness-[.55]'}`} /></div>
        {!on && <button type="button" onClick={(e) => { clearTimeout(espera.current); teclado.current = e.detail === 0; setAberto(s.id); }} aria-label={`Ver ${s.name}`} className="absolute inset-0 z-10 block w-full focus-visible:!outline-offset-[-4px] focus-visible:!outline-goldHi"><span aria-hidden className="enter-fade absolute inset-x-0 bottom-0 grid h-full place-items-center bg-gradient-to-t from-ink via-transparent to-transparent"><span className="display max-h-[84%] text-balance text-[1.9rem] font-medium leading-[1.02] [writing-mode:vertical-rl] rotate-180 xl:text-[2.4rem]">{s.name}</span></span></button>}
        {on && <div className="absolute inset-y-0 right-0 w-[52%] min-w-0">
          <Guilhoche className="-z-10" cx={330} cy={120} rx={210} ry={90} n={48} viewBox="0 0 400 640" opacity={0.26} />
          <div key={s.id} className={`enter flex h-full flex-col justify-between ${baixa ? 'gap-4 p-7 xl:p-9' : 'gap-6 p-8 xl:p-11'}`} style={{ animationDelay: '.16s' }}>
            <p className="num flex items-center gap-2.5 text-[15px] text-cream/80"><Clock size={14} className="text-gold" />{tempo(s.min)}{s.conta.preco < s.conta.cheio && <span className="fig ml-1 rounded-full bg-gold px-3.5 py-1.5 font-bold leading-none text-ink">{Math.round(100 - (s.conta.preco * 100) / s.conta.cheio)}% de desconto</span>}</p>
            <div><h3 className="display text-balance break-words text-[clamp(2.1rem,3vw,3.4rem)] font-medium leading-[.98]">{s.name}</h3>{s.description && <p className={`mt-3 ${baixa ? 'line-clamp-2' : 'line-clamp-4'} text-[17px] leading-relaxed text-cream/80`}>{s.description}</p>}</div>
            <div><p className="fig text-[clamp(2.7rem,4.2vw,4.4rem)] whitespace-nowrap font-bold leading-none tracking-tighter text-goldHi"><Preco {...s.conta} emCima /></p>
              <Link href={`/cliente/marcar?servico=${s.id}`} className="btn-gold mt-7 w-full !min-h-[66px] !rounded-2xl !text-[17px]">{aoDomicilio(s) ? 'Marcar' : `Marcar ${s.name}`}<Arrow size={14} /></Link></div>
          </div></div>}
      </li>); })}</ul>
  );
}

/** A tabela da casa, um grupo de cada vez: adultos, crianças, ao domicílio… */
export function Servicos({ lista, escuro = false }: { lista: ServicoSite[]; escuro?: boolean }) {
  const grupos = agrupar(lista); const [escolhido, setEscolhido] = useState(grupos[0]?.[0]);
  const [nome, itens] = grupos.find(([g]) => g === escolhido) || grupos[0] || ['', []];
  if (grupos.length < 2) return <Painel lista={lista} escuro={escuro} />;
  return (
    <>
      <div role="group" aria-label="Grupo de serviços" className="no-scrollbar -mx-5 mb-8 flex gap-2.5 overflow-x-auto px-5 sm:-mx-0 sm:flex-wrap sm:px-0 lg:mb-10">{grupos.map(([g, l]) => { const on = g === nome; return (
        <button key={g} type="button" aria-pressed={on} onClick={() => setEscolhido(g)} className={`flex min-h-[56px] shrink-0 items-center gap-3 rounded-full border-2 px-6 text-base font-semibold transition-colors duration-300 lg:min-h-[62px] lg:px-8 lg:text-lg ${escuro ? (on ? 'border-gold bg-gold text-ink' : 'border-line text-cream/85 hover:border-gold hover:text-goldHi') : (on ? 'border-ink bg-ink text-goldHi' : 'border-ink/60 text-ink hover:border-ink hover:bg-ink/10 focus-visible:!outline-ink')}`}>{g}<span className="fig font-bold">{l.length}</span></button>); })}</div>
      <div key={nome} className="enter-fade"><Painel lista={itens.map((s) => ({ ...s, name: nomeNoGrupo(s.name) }))} escuro={escuro} /></div>
    </>
  );
}

/** Serviços da página inicial: painéis que abrem no computador, cartazes com a foto inteira no telemóvel. */
function Painel({ lista, escuro = false }: { lista: ServicoSite[]; /** sobre fundo preto (área do cliente): contorno de ouro e cartões pequenos no telemóvel */ escuro?: boolean }) {
  // a última fila nunca fica com um painel sozinho
  const filas: ServicoSite[][] = []; const nf = Math.ceil(lista.length / POR_FILA); for (let i = 0, p = 0; i < nf; i++) { const n = Math.ceil((lista.length - p) / (nf - i)); filas.push(lista.slice(p, p + n)); p += n; }
  return (
    <>
      <div className="hidden space-y-3 lg:block">{filas.map((f) => <Fila key={f[0].id} lista={f} base={lista.indexOf(f[0])} baixa={filas.length > 1} escuro={escuro} />)}</div>
      {lista.length > 4 || escuro ? <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:hidden">{lista.map((s, i) => (
        <li key={s.id}><Link href={`/cliente/marcar?servico=${s.id}`} className={`relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-[22px] bg-[#0D0C0B] p-4 text-cream ${escuro ? 'border border-gold/35' : 'focus-visible:!outline-ink'}`}>
          <span className="absolute inset-0 -z-20"><Foto s={s} i={i} simbolo={false} /></span><span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_30%,rgba(8,8,9,.86)_72%,#080809)]" />
          <h3 className="display line-clamp-3 break-words text-[1.28rem] sm:text-[1.5rem] font-medium leading-[1.03]">{s.name}</h3><span className="fig mt-2 text-xl font-bold leading-tight tracking-tight text-goldHi"><Preco {...s.conta} /></span><span className="num mt-1.5 flex items-center justify-between text-[13px] text-cream/85">{tempo(s.min)}<Arrow size={13} className="text-gold" /></span></Link></li>))}</ul> :
      <ul className="grid gap-4 sm:grid-cols-2 lg:hidden">{lista.map((s, i) => (
        <li key={s.id}><Link href={`/cliente/marcar?servico=${s.id}`} className="relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-[28px] bg-[#0D0C0B] p-6 text-cream shadow-[0_26px_40px_-22px_rgba(0,0,0,.8)] focus-visible:!outline-ink">
          <span className="absolute inset-0 -z-20"><Foto s={s} i={i} simbolo={false} /></span><span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_36%,rgba(8,8,9,.82)_68%,#080809)]" />
          <h3 className="display break-words text-[2.5rem] font-medium leading-[.98]">{s.name}</h3>
          <span className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"><span className="fig text-[2rem] font-bold leading-none tracking-tight text-goldHi"><Preco {...s.conta} /></span><span className="num flex items-center gap-2 text-[15px] text-cream/85"><Clock size={13} className="text-gold" />{tempo(s.min)}</span></span>
          <span className="mt-5 flex min-h-[56px] items-center justify-center gap-3 rounded-2xl bg-gold text-base font-semibold text-ink">Marcar<Arrow size={13} /></span></Link></li>))}</ul>}
    </>
  );
}
