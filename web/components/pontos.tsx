'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getUser } from '../lib/auth';
import { Guilhoche } from './guilhoche';
import { Brasao } from './logo';
import { Arrow, Check, Crown, Gift, Percent, Razor, Scissors, type IconType } from './icons';

export type Premio = { id: string; title: string; description: string; cost: number };
const ICONE: Record<string, IconType> = { 'desconto-10': Percent, 'barba-gratis': Razor, 'corte-gratis': Scissors, 'combo-vip': Crown };
const minuscula = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const visitas = (n: number) => `${n} ${n === 1 ? 'visita' : 'visitas'}`;

/** Os pontos explicados com a mão: arrasta-se a régua das visitas e os prémios acendem. Usa a tabela e a regra reais. */
export function Pontos({ premios, porVisita }: { premios: Premio[]; porVisita: number }) {
  const lista = [...premios].sort((a, b) => a.cost - b.cost); const precisa = (p: Premio) => Math.ceil(p.cost / porVisita);
  const mostra = lista.length > 0 && porVisita > 0; const max = mostra ? precisa(lista[lista.length - 1]) : 1;
  const [n, setN] = useState(mostra ? precisa(lista[0]) : 0); const [cliente, setCliente] = useState(false);
  useEffect(() => { setCliente(getUser()?.role === 'CLIENT'); }, []);
  const pontos = n * porVisita; const tem = lista.filter((p) => p.cost <= pontos); const melhor = tem[tem.length - 1]; const falta = lista.find((p) => p.cost > pontos);
  return (
    <section id="fidelidade" aria-labelledby="t-fid" className="group relative isolate overflow-hidden bg-gold text-ink">
      <Guilhoche className="-z-10 !text-ink" cx={1050} cy={330} rx={520} ry={210} n={76} viewBox="0 0 1400 1000" opacity={0.2} />
      <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="grid items-center gap-x-16 gap-y-14 lg:grid-cols-[1.1fr_1fr]">
          <div><h2 id="t-fid" className="display max-w-[10ch] text-balance text-[clamp(3.3rem,8.4vw,7.6rem)] font-medium leading-[.9]">Os seus pontos valem cortes</h2>
            <p className="mt-7 max-w-md text-lg font-medium leading-relaxed">{mostra ? `Cada atendimento dá-lhe ${porVisita} pontos. Troque-os por descontos, barba ou corte grátis.` : 'Junte pontos a cada atendimento e troque-os por descontos, barba ou corte grátis.'}</p>
            <Link href={cliente ? '/cliente/fidelidade' : '/registar'} className="mt-9 inline-flex min-h-[64px] items-center justify-center gap-3 rounded-2xl bg-ink px-9 text-[17px] font-semibold text-goldHi transition-colors hover:bg-cardHi focus-visible:!outline-ink max-sm:w-full">{cliente ? 'Ver os meus pontos' : 'Criar conta e começar'}<Arrow size={14} /></Link></div>
          <div className="relative mx-auto w-full max-w-[600px] transition-transform duration-700 ease-expo lg:-rotate-[4deg] lg:hover:rotate-0">
            <div className="cartao relative isolate flex aspect-[1.5] w-full items-center overflow-hidden rounded-[26px] border border-gold/40 p-6 text-cream shadow-[0_50px_70px_-24px_rgba(0,0,0,.75)] sm:p-9">
              <Guilhoche className="-z-10" cx={440} cy={200} rx={230} ry={96} n={56} viewBox="0 0 600 400" opacity={0.34} />
              <div className="min-w-0 flex-1"><p className="text-sm text-cream/75">O seu cartão</p><p className="fig mt-3 text-[clamp(3.6rem,15vw,6.6rem)] font-semibold leading-[.85] tracking-tighter text-goldHi">{mostra ? pontos.toLocaleString('pt-PT') : 0}</p><p className="mt-3 text-[15px] text-cream/85">pontos{mostra && `, com ${visitas(n)}`}</p></div>
              <Brasao className="h-auto w-[44%] max-w-[250px]" alt="BSN Nolas Barbearia e Salão" />
            </div></div>
        </div>

        {mostra && <div className="mt-16 rounded-[32px] bg-ink p-6 text-cream shadow-[0_40px_60px_-30px_rgba(0,0,0,.8)] sm:p-10 lg:mt-24 lg:p-12">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4"><label htmlFor="visitas" className="display text-[clamp(1.9rem,3.8vw,3.1rem)] font-medium leading-[1.05]">Com <span className="fig whitespace-nowrap font-semibold tracking-tight text-goldHi">{visitas(n)}</span></label>
            <p aria-live="polite" className="max-w-[36ch] text-[15px] leading-relaxed text-cream/80 sm:text-right">{melhor ? <>Já pode trocar por <strong className="font-semibold text-goldHi">{minuscula(melhor.title)}</strong>.</> : 'Continue a juntar.'}{falta && ` Mais ${visitas(precisa(falta) - n)} e chega a ${minuscula(falta.title)}.`}</p></div>
          <input id="visitas" type="range" min={1} max={max} value={n} onChange={(e) => setN(Number(e.target.value))} aria-valuetext={`${visitas(n)}, ${pontos} pontos`} className="regua mt-6" style={{ '--p': `${max > 1 ? ((n - 1) / (max - 1)) * 100 : 100}%` } as React.CSSProperties} />
          <ul className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">{lista.map((p) => { const on = p.cost <= pontos; const Ic = ICONE[p.id] || Gift; return (
            <li key={p.id}><button type="button" onClick={() => setN(precisa(p))} aria-label={`${p.title}: ${p.cost} pontos, ${visitas(precisa(p))}`} className={`flex h-full w-full items-center gap-5 rounded-[24px] border p-5 text-left transition-colors duration-500 lg:min-h-[250px] lg:flex-col lg:items-start lg:justify-between lg:p-7 ${on ? 'border-gold bg-gold text-ink' : 'border-line bg-card hover:border-gold/60'}`}>
              <span className="flex items-center justify-between lg:w-full"><span className={`grid h-14 w-14 shrink-0 place-items-center rounded-full transition-colors duration-500 ${on ? 'bg-ink text-goldHi' : 'border border-gold/40 text-gold'}`}><Ic size={20} /></span>{on && <Check size={18} className="hidden lg:block" />}</span>
              <span className="block min-w-0"><span className="display lining-nums block text-[1.5rem] font-medium leading-[1.05] lg:text-[1.9rem]">{p.title}</span><span className={`mt-1.5 block text-sm leading-snug ${on ? '' : 'text-cream/70'}`}>{p.description}</span><span className={`num mt-2.5 block text-[15px] font-semibold lg:mt-4 ${on ? '' : 'text-goldHi'}`}>{p.cost} pontos, {visitas(precisa(p))}</span></span>
            </button></li>); })}</ul>
          <p className="mt-6 text-[13px] text-muted">Ao trocar um prémio, os pontos usados saem do seu saldo.</p>
        </div>}
      </div>
    </section>
  );
}
