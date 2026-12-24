'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { mt } from '../lib/format';
import { agrupar } from '../lib/grupos';
import { linkMarcar, proximaVaga, quando, type Vaga } from '../lib/vagas';
import { Arrow, ChevronDown, Clock, Scissors, UserTie, type IconType } from './icons';

/** Reserva na abertura do site: escolhe-se o serviço e o barbeiro e vê-se logo a primeira hora livre verdadeira. */
export function Reserva({ servicos, equipa }: { servicos: any[]; equipa: any[] }) {
  const [servico, setServico] = useState(servicos[0]?.id || ''); const [barbeiro, setBarbeiro] = useState('');
  const [r, setR] = useState<{ v: Vaga; b: any } | null | undefined>(undefined);
  useEffect(() => {
    let vivo = true; setR(undefined);
    const quem = barbeiro ? equipa.filter((b) => b.id === barbeiro) : equipa;
    Promise.all(quem.map(async (b) => ({ b, v: await proximaVaga(b.id, servico).catch(() => null) }))).then((l) => {
      if (!vivo) return;
      setR(l.filter((x) => x.v).sort((x, y) => (x.v!.dia + x.v!.hora).localeCompare(y.v!.dia + y.v!.hora))[0] || null);
    });
    return () => { vivo = false; };
  }, [servico, barbeiro, equipa]);
  const opcao = (s: any): [string, string] => [s.id, `${s.name}, ${mt(s.priceMt)}`];
  const campo = (id: string, Ic: IconType, t: string, v: string, f: (v: string) => void, o: [string, string][], grupos?: [string, [string, string][]][]) => (
    <label htmlFor={id} className="relative flex min-w-0 cursor-pointer items-center gap-4 px-5 py-4 transition-colors hover:bg-white/[.04] lg:px-7"><Ic size={17} className="shrink-0 text-gold" />
      <span className="min-w-0 flex-1"><span className="block text-xs text-cream/65">{t}</span><select id={id} aria-label={t} value={v} onChange={(e) => f(e.target.value)} className="mt-1 w-full cursor-pointer appearance-none truncate bg-transparent pr-5 text-[15px] font-semibold text-cream outline-none">{grupos && grupos.length > 1 ? grupos.map(([g, l]) => <optgroup key={g} label={g} className="bg-card">{l.map(([k, n]) => <option key={k} value={k} className="bg-card">{n}</option>)}</optgroup>) : o.map(([k, n]) => <option key={k} value={k} className="bg-card">{n}</option>)}</select></span><ChevronDown size={9} className="pointer-events-none shrink-0 text-gold" /></label>
  );
  return (
    <section aria-label="Reserva rápida" className="grid overflow-hidden rounded-[24px] border border-gold/45 bg-[#100F0E] shadow-float divide-y divide-line lg:grid-cols-[1fr_1fr_1.05fr_auto] lg:divide-x lg:divide-y-0">
      {campo('r-servico', Scissors, 'Serviço', servico, setServico, servicos.map(opcao), agrupar(servicos).map(([g, l]) => [g, l.map(opcao)]))}
      {campo('r-barbeiro', UserTie, 'Barbeiro', barbeiro, setBarbeiro, [['', 'O primeiro livre'], ...equipa.map((b) => [b.id, b.user?.name || 'Barbeiro'] as [string, string])])}
      <div aria-live="polite" className="flex min-w-0 items-center gap-4 px-5 py-4 lg:px-7"><Clock size={17} className="shrink-0 text-gold" /><span className="min-w-0"><span className="block text-xs text-cream/65">Primeira hora livre</span><span className={`mt-1 block truncate text-[15px] font-semibold ${r ? 'text-goldHi' : 'text-cream/60'}`}>{r === undefined ? 'A procurar' : r ? `${quando(r.v!)}${barbeiro ? '' : `, ${r.b.user?.name?.split(' ')[0]}`}` : 'Sem vagas em 7 dias'}</span></span></div>
      <Link href={r ? linkMarcar({ servico, barbeiro: r.b.id, data: r.v!.dia, hora: r.v!.hora }) : linkMarcar({ servico, barbeiro })} className="flex min-h-[64px] items-center justify-center gap-3 bg-gold px-9 text-[15px] font-bold text-ink transition-colors duration-300 hover:bg-goldHi">{r ? 'Reservar esta hora' : 'Escolher outra data'} <Arrow size={13} /></Link>
    </section>
  );
}
