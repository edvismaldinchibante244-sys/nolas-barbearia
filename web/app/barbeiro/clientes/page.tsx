'use client';
import { useState } from 'react';
import { useData } from '../../../lib/use-data';
import { dataCurta, hojeISO, iniciais } from '../../../lib/format';
import { BarberShell, useBarber } from '../../../components/barber-shell';
import { SearchField } from '../../../components/form';
import { Convite } from '../../../components/convite';
import { Guilhoche } from '../../../components/guilhoche';
import { Photo } from '../../../components/photo';
import { DataState, Empty, Page, useToast } from '../../../components/ui';
import { Calendar, History, Note, Scissors, Users } from '../../../components/icons';

type C = { id: string; name: string; avatarUrl?: string | null; visitas: number; ultima?: string; proxima?: any; servico?: string; nota?: string };
const SABER = [
  { Ic: History, t: 'Quantas vezes veio', d: 'E a data da última visita, para reparar em quem deixou de aparecer.' },
  { Ic: Scissors, t: 'O que costuma pedir', d: 'O serviço de sempre e as notas que o cliente deixou ao marcar.' },
  { Ic: Calendar, t: 'Quando volta', d: 'O dia e a hora da próxima marcação, se já tiver uma.' },
];
const VOLTAS = [40, 56, 28, 64];
const dataDe = (b: any) => `${String(b.date).slice(0, 10)}${b.time}`;

function juntar(l: any[]): C[] {
  const map = new Map<string, any[]>(); l.forEach((b) => { if (b.client && b.client.name !== 'Cliente apagado') { const k = b.clientId || b.client.name; map.set(k, [...(map.get(k) || []), b]); } });
  const hoje = hojeISO();
  return [...map].map(([id, bs]) => {
    bs.sort((a, b) => dataDe(a).localeCompare(dataDe(b))); const feitas = bs.filter((b) => b.status === 'DONE');
    const vezes: Record<string, number> = {}; bs.filter((b) => b.status !== 'CANCELLED').forEach((b) => { const s = b.service?.name; if (s) vezes[s] = (vezes[s] || 0) + 1; });
    return { id, name: bs[0].client.name, avatarUrl: bs.at(-1).client.avatarUrl, visitas: feitas.length, ultima: feitas.at(-1)?.date, proxima: bs.find((b) => ['PENDING', 'CONFIRMED', 'IN_PROGRESS'].includes(b.status) && String(b.date).slice(0, 10) >= hoje), servico: Object.entries(vezes).sort((a, b) => b[1] - a[1])[0]?.[0], nota: [...bs].reverse().find((b) => b.notes)?.notes };
  }).sort((a, b) => b.visitas - a.visitas || a.name.localeCompare(b.name));
}

export default function MeusClientes() {
  const barber = useBarber(); const [termo, setTermo] = useState(''); const [toast, notify] = useToast();
  const q = useData<C[]>(barber ? `/bookings/barber/${barber.id}` : null, juntar);
  const todos = q.data || []; const lista = todos.filter((c) => c.name.toLowerCase().includes(termo.trim().toLowerCase()));
  const vazio = !barber ? <div className="rounded-[28px] border border-dashed border-gold/35"><Empty icon={Users} title="Não encontrámos a sua ficha de barbeiro">Atualize a página. Se continuar assim, fale com o proprietário.</Empty></div> : <>
    <Convite barber={barber} onAviso={notify} />
    <section aria-labelledby="ficha" className="mt-16"><h2 id="ficha" className="display text-[1.9rem] font-medium">O que vai saber de cada cliente</h2>
      <ul className="mt-6 grid border-t border-gold/40 md:grid-cols-3">{SABER.map(({ Ic, t, d }) => <li key={t} className="flex gap-5 border-line py-7 max-md:border-b md:px-8 md:first:pl-0 md:[&+li]:border-l"><Ic size={22} className="mt-1.5 shrink-0 text-gold" /><div><h3 className="text-lg font-semibold">{t}</h3><p className="mt-1.5 leading-relaxed text-cream/70">{d}</p></div></li>)}</ul></section>
  </>;
  return (
    <BarberShell>
      <Page largo>
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
          <div><h1 className="display text-[clamp(3rem,6.4vw,5.8rem)] font-medium leading-[.95]">Clientes</h1><p className="mt-4 text-cream/70">Quem se senta na sua cadeira, e o que costuma pedir.</p></div>
          {!!todos.length && <dl className="flex gap-9 sm:gap-12">{([[todos.length, todos.length === 1 ? 'cliente' : 'clientes'], [todos.filter((c) => c.visitas > 1).length, 'já voltaram'], [todos.filter((c) => c.proxima).length, 'com hora marcada']] as [number, string][]).map(([v, k]) => <div key={k} className="flex flex-col-reverse justify-end"><dt className="mt-1.5 text-[13px] text-muted">{k}</dt><dd className="fig text-[2.1rem] font-semibold leading-none tracking-tight">{v}</dd></div>)}</dl>}
        </header>
        {!!todos.length && <div className="mt-10"><SearchField label="Procurar cliente" value={termo} onChange={setTermo} /></div>}
        <div className={todos.length ? 'mt-7' : 'mt-10'}>{barber === null ? vazio : <DataState q={q} what="os clientes" empty={vazio}>
          <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{lista.map((c, i) => (
            <li key={c.id} className="enter group cartao relative isolate flex min-h-[250px] flex-col overflow-hidden rounded-[28px] border border-gold/25 p-6 transition-colors duration-500 hover:border-gold/70" style={{ animationDelay: `${Math.min(i, 9) * 60}ms` }}>
              <div className="flex items-start gap-5">
                <span className="arco relative block aspect-[4/5] w-[96px] shrink-0 overflow-hidden border border-gold/45"><Photo src={c.avatarUrl} alt="" className="absolute inset-0 h-full w-full object-cover" fallback={<Guilhoche cx={100} cy={122} rx={84} ry={VOLTAS[i % 4]} n={30} viewBox="0 0 200 250" opacity={0.6} texto={iniciais(c.name)} />} /></span>
                <div className="min-w-0 flex-1"><h2 className="display line-clamp-2 break-words text-[1.55rem] font-medium leading-[1.1]">{c.name}</h2>
                  <p className="mt-3 flex items-baseline gap-2"><span className="fig text-[2.6rem] font-semibold leading-none tracking-tighter text-goldHi">{c.visitas}</span><span className="text-sm text-cream/70">{c.visitas === 1 ? 'visita' : 'visitas'}</span></p>
                  <p className="num mt-1.5 text-[13px] text-muted">{c.ultima ? `Última a ${dataCurta(c.ultima)}` : 'Ainda não veio'}</p></div>
              </div>
              <div className="mt-auto space-y-2.5 pt-6 text-sm text-cream/85">
                {c.servico && <p className="flex items-center gap-3"><Scissors size={12} className="shrink-0 text-gold" />Costuma pedir {c.servico}</p>}
                {c.nota && <p className="flex items-start gap-3"><Note size={12} className="mt-1 shrink-0 text-gold" /><span className="line-clamp-2">{c.nota}</span></p>}
                {c.proxima && <p className="num flex items-center gap-3 font-semibold text-goldHi"><Calendar size={12} className="shrink-0 text-gold" />Vem a {dataCurta(c.proxima.date).slice(0, 5)}, às {c.proxima.time}</p>}
              </div>
            </li>))}</ul>
          {!lista.length && <p className="grid min-h-[200px] place-items-center rounded-[24px] border border-dashed border-line px-6 text-center text-sm text-muted">Nenhum cliente corresponde a «{termo.trim()}».</p>}
        </DataState>}</div>
      </Page>
      {toast}
    </BarberShell>
  );
}
