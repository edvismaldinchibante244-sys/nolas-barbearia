'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { iniciais } from '../lib/format';
import { linkMarcar, proximaVaga, quando, type Vaga } from '../lib/vagas';
import { Guilhoche } from './guilhoche';
import { Photo } from './photo';
import { Arrow, Clock, Star } from './icons';

export type Barbeiro = { id: string; nome: string; faz?: string; foto?: string | null; nota: number; avaliacoes: number };
const primeiro = (b: Barbeiro) => b.nome.split(' ')[0];
const Retrato = ({ b, className = '', letras = true }: { b: Barbeiro; className?: string; letras?: boolean }) => <Photo src={b.foto} alt="" className={`absolute inset-0 h-full w-full object-cover object-[50%_25%] ${className}`} fallback={<span className="cartao relative block h-full w-full"><Guilhoche cx={200} cy={230} rx={172} ry={86} n={52} viewBox="0 0 400 500" opacity={0.45} texto={letras ? iniciais(b.nome) : undefined} /></span>} />;
const Nota = ({ b }: { b: Barbeiro }) => b.avaliacoes > 0 ? <span className="num inline-flex items-center gap-2"><Star size={13} className="text-gold" /><span className="font-semibold">{b.nota.toFixed(1)}</span><span className="text-cream/65">({b.avaliacoes})</span></span> : null;

/** A equipa no site: os nomes em letra gigante e, ao lado, o retrato de quem está escolhido, com a próxima hora livre verdadeira. */
export function Equipa({ equipa, servico, titulo }: { titulo: React.ReactNode; equipa: Barbeiro[]; /** serviço usado para procurar a hora livre */ servico?: string }) {
  const [em, setEm] = useState(0); const [vagas, setVagas] = useState<Record<string, Vaga | undefined>>({});
  const raiz = useRef<HTMLDivElement>(null); const espera = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(espera.current), []);
  // as horas livres só se pedem quando esta parte está quase à vista
  useEffect(() => {
    if (!servico || !raiz.current) return; let vivo = true;
    const io = new IntersectionObserver((e) => { if (!e[0].isIntersecting) return; io.disconnect(); equipa.forEach((b) => proximaVaga(b.id, servico).then((v) => { if (vivo) setVagas((s) => ({ ...s, [b.id]: v })); }).catch(() => {})); }, { rootMargin: '400px' });
    io.observe(raiz.current); return () => { vivo = false; io.disconnect(); };
  }, [equipa, servico]);
  const livre = (b: Barbeiro) => { const v = vagas[b.id]; return v === undefined ? null : v ? `Livre ${quando(v).toLowerCase()}` : 'Sem vagas esta semana'; };
  const a = equipa[em]; const grande = equipa.length <= 4;
  return (
    <div ref={raiz}>
      {/* computador */}
      <div className="hidden items-center gap-x-16 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] xl:gap-x-24">
        <div className="min-w-0">{titulo}<ul onMouseLeave={() => clearTimeout(espera.current)} className="border-t border-line">{equipa.map((b, i) => { const on = i === em; return (
          <li key={b.id} className="border-b border-line" onMouseEnter={() => { clearTimeout(espera.current); espera.current = setTimeout(() => setEm(i), 90); }}>
            <Link href={linkMarcar({ barbeiro: b.id })} onFocus={() => setEm(i)} aria-label={`Marcar com ${b.nome}`} className={`group/n flex items-center justify-between gap-8 ${grande ? 'py-6' : 'py-4'}`}>
              <span className="min-w-0"><span className={`display block break-words font-medium leading-[1.02] transition-[color,transform] duration-500 ease-expo ${grande ? 'text-[clamp(2.7rem,4vw,4.6rem)]' : 'text-[clamp(1.9rem,2.6vw,2.7rem)]'} ${on ? 'translate-x-3 text-goldHi' : 'text-cream/45'}`}>{b.nome}</span>
                <span className={`mt-2.5 flex flex-wrap items-center gap-x-6 gap-y-1 text-[17px] transition-[color,transform] duration-500 ease-expo ${on ? 'translate-x-3 text-cream/90' : 'text-cream/50'}`}>{b.faz && <span>{b.faz}</span>}<Nota b={b} /></span></span>
              <span aria-hidden className={`grid h-16 w-16 shrink-0 place-items-center rounded-full transition-[background-color,color,opacity] duration-500 ${on ? 'bg-gold text-ink' : 'border border-line text-cream/50 opacity-60'}`}><Arrow size={17} /></span>
            </Link></li>); })}</ul></div>
        <div className="relative mx-auto w-[min(100%,max(400px,calc((100svh-190px)*.8)))]">
          <span aria-hidden className="arco absolute -inset-4 border border-gold/55" />
          <div className="arco group relative isolate aspect-[4/5] overflow-hidden border-2 border-gold bg-card">
            {equipa.map((b, i) => <span key={b.id} aria-hidden className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-expo ${i === em ? 'scale-100 opacity-100' : 'scale-[1.06] opacity-0'}`}><Retrato b={b} /></span>)}
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(8,8,9,.88)_88%,#080809)]" />
            <div key={a.id} className="enter absolute inset-x-0 bottom-0 px-8 pb-9 text-center"><p className="num flex min-h-[28px] items-center justify-center gap-2.5 text-[17px] font-semibold">{livre(a) && <><Clock size={14} className="text-gold" />{livre(a)}</>}</p>
              <Link href={linkMarcar({ barbeiro: a.id })} tabIndex={-1} className="btn-gold mt-4 !min-h-[64px] !rounded-2xl !px-9 !text-[17px]">Marcar com {primeiro(a)}<Arrow size={14} /></Link></div>
          </div></div>
      </div>
      <div className="lg:hidden">{titulo}</div>
      {/* telemóvel: uma pessoa por cartaz, dois a dois quando são muitos */}
      <ul className={`grid lg:hidden ${equipa.length > 4 ? 'grid-cols-2 gap-3 sm:grid-cols-3' : 'gap-5 sm:grid-cols-2'}`}>{equipa.map((b) => { const p = equipa.length > 4; return (
        <li key={b.id}><Link href={linkMarcar({ barbeiro: b.id })} className={`arco relative isolate flex flex-col justify-end overflow-hidden border-2 border-gold/70 bg-card text-center ${p ? 'aspect-[3/4.5] p-4 pb-5' : 'aspect-[4/5.9] p-6 pb-7'}`}>
          <span className="absolute inset-0 -z-20"><Retrato b={b} letras={!p} className={p ? '' : '!h-[84%]'} /></span><span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_36%,rgba(8,8,9,.8)_62%,#080809_80%)]" />
          <h3 className={`display break-words font-medium leading-[1.02] ${p ? 'text-[1.4rem]' : 'text-[2.5rem]'}`}>{b.nome}</h3>
          {!p && <span className="mt-2 flex flex-wrap items-center justify-center gap-x-4 text-[15px] text-cream/85">{b.faz && <span>{b.faz}</span>}<Nota b={b} /></span>}
          <span className={`num flex items-center justify-center gap-2 font-semibold text-goldHi ${p ? 'mt-2 min-h-[34px] text-[13px] leading-tight' : 'mt-3 min-h-[24px] text-[15px]'}`}>{livre(b)}</span>
          {!p && <span className="mt-4 flex min-h-[56px] items-center justify-center gap-3 rounded-2xl bg-gold text-base font-semibold text-ink">Marcar com {primeiro(b)}<Arrow size={13} /></span>}</Link></li>); })}</ul>
    </div>
  );
}
