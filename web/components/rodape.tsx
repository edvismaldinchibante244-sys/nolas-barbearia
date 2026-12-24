import Link from 'next/link';
import { Guilhoche } from './guilhoche';
import { Brasao } from './logo';
import { Arrow, ArrowLeft, type IconType } from './icons';

type Ligacao = [string, string];
/** Fecho da página inicial: o brasão assenta na linha entre o escuro e o ouro. */
export function Rodape({ site, estado, morada, redes }: { site: Ligacao[]; estado?: string; morada?: string; redes: { Ic: IconType; t: string; href: string }[] }) {
  const colunas: [string, Ligacao[]][] = [
    ['A casa', site],
    ['A sua conta', [['Marcar atendimento', '/cliente/marcar'], ['Entrar', '/login'], ['Criar conta', '/registar'], ['Pontos e prémios', '#fidelidade']]],
    ['Regras', [['Termos de Uso', '/termos'], ['Privacidade', '/privacidade']]],
  ];
  const a = 'group/l inline-flex min-h-[44px] items-center gap-2.5 text-[17px] font-medium focus-visible:!outline-ink';
  return (
    <footer className="group relative z-10 bg-gold text-ink">
      <Brasao alt="BSN Nolas Barbearia e Salão" className="absolute left-1/2 top-0 z-10 h-auto w-[230px] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_24px_28px_rgba(0,0,0,.55)] sm:w-[300px] lg:w-[360px]" />
      <div className="relative isolate overflow-hidden pt-[140px] sm:pt-[180px] lg:pt-[215px]">
        <Guilhoche className="-z-10 !text-ink" cx={700} cy={60} rx={640} ry={280} n={84} viewBox="0 0 1400 1000" opacity={0.19} />
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="text-center"><p className="display mx-auto max-w-[14ch] text-balance text-[clamp(2.9rem,7.6vw,6.8rem)] font-medium italic leading-[.96]">Estilo, confiança e elegância</p>
            <Link href="/cliente/marcar" className="mt-10 inline-flex min-h-[68px] items-center justify-center gap-3.5 rounded-2xl bg-ink px-5 text-lg sm:px-10 font-semibold text-goldHi transition-colors duration-300 hover:bg-cardHi focus-visible:!outline-ink max-sm:w-full">Marcar atendimento<Arrow size={15} /></Link></div>

          <div className="mt-16 grid gap-x-10 gap-y-10 border-t-2 border-ink pt-10 sm:grid-cols-2 lg:mt-24 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:pt-12">
            <div><p className="display text-[2rem] font-semibold leading-[1.05]">BSN Nolas<br />Barbearia & Salão</p><p className="mt-4 text-[17px] leading-relaxed">{morada || 'Beira, Moçambique'}{estado && <><br /><span className="font-semibold">{estado}</span></>}</p>
              {redes.length > 0 && <div className="mt-6 flex gap-3">{redes.map(({ Ic, t, href }) => <a key={t} href={href} target="_blank" rel="noopener noreferrer" aria-label={t} className="grid h-12 w-12 place-items-center rounded-full border-2 border-ink transition-colors hover:bg-ink hover:text-goldHi focus-visible:!outline-ink"><Ic size={17} /></a>)}</div>}</div>
            {colunas.map(([t, l]) => <nav key={t} aria-label={t}><h2 className="text-sm font-bold">{t}</h2><ul className="mt-2">{l.map(([n, h]) => { const c = <>{n}<Arrow size={11} className="-translate-x-2 opacity-0 transition-[transform,opacity] duration-300 group-hover/l:translate-x-0 group-hover/l:opacity-100" /></>; return <li key={n}>{h.startsWith('#') ? <a href={h} className={a}>{c}</a> : <Link href={h} className={a}>{c}</Link>}</li>; })}</ul></nav>)}
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-ink/35 py-6 text-[15px]"><p>© {new Date().getFullYear()} BSN Nolas Barbearia & Salão</p><a href="#inicio" className="inline-flex min-h-[44px] items-center gap-3 font-semibold focus-visible:!outline-ink">Voltar ao topo<ArrowLeft size={13} className="rotate-90" /></a></div>
        </div>
        <p aria-hidden className="display pointer-events-none select-none whitespace-nowrap text-center text-[15.6vw] font-semibold leading-[.78] tracking-[-.02em]">BSN NOLAS</p>
      </div>
    </footer>
  );
}
