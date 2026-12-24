'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { useData } from '../../../lib/use-data';
import { dataCurta, dataLonga, erroApi, maiuscula, mt } from '../../../lib/format';
import { duracao, mesmoDia, precoDaMarcacao } from '../../../lib/agenda';
import { guardarNoCalendario } from '../../../lib/calendario';
import { linkMarcar, somaDias } from '../../../lib/vagas';
import { ClientShell } from '../../../components/client-shell';
import { FitaDias } from '../../../components/fita-dias';
import { Guilhoche } from '../../../components/guilhoche';
import { EscolherHora } from '../../../components/horas';
import { BookingStatus, Busy, LoadError, Modal, Notice, Page, Rows, useConfirm, useToast } from '../../../components/ui';
import { Arrow, CalendarPlus, Plus, Refresh, Scissors, Star, UserTie } from '../../../components/icons';

const editable = (s: string) => s === 'PENDING' || s === 'CONFIRMED';
const ORDEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
const curto = (d: Date, o: Intl.DateTimeFormatOptions) => maiuscula(d.toLocaleDateString('pt-PT', o).replace('.', ''));
function contagem(d: string) {
  const a = new Date(); a.setHours(0, 0, 0, 0); const b = new Date(d); b.setHours(0, 0, 0, 0); const n = Math.round((+b - +a) / 864e5);
  return n < 0 ? 'À espera da barbearia' : n === 0 ? 'É hoje' : n === 1 ? 'É já amanhã' : `Faltam ${n} dias`;
}

/** Duas semanas de uma vez: os dias marcados a dourado, os livres a um toque de marcar. */
function DuasSemanas({ marcacoes, horario, onVer }: { marcacoes: any[]; horario: any; onVer: (id: string) => void }) {
  const dias = Array.from({ length: 14 }, (_, i) => somaDias(i));
  return (
    <ul aria-label="Próximas duas semanas" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-[repeat(14,minmax(0,1fr))] lg:px-0">{dias.map((k, i) => {
      const d = new Date(`${k}T00:00:00`); const m = marcacoes.find((x) => mesmoDia(x.date, d)); const fechado = horario?.[ORDEM[d.getDay()]]?.open === false;
      const nome = d.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' });
      const base = 'group flex h-[128px] w-[74px] flex-col items-center justify-between rounded-2xl border py-3.5 transition-[background-color,border-color,transform] duration-300 ease-expo lg:w-full';
      const dentro = (pe: React.ReactNode) => <><span className={`text-xs ${m ? 'font-semibold' : 'text-muted'}`}>{i === 0 ? 'Hoje' : curto(d, { weekday: 'short' }).slice(0, 3)}</span><span className="fig text-[1.8rem] font-semibold leading-none">{d.getDate()}</span>{pe}</>;
      return <li key={k} className="shrink-0 lg:shrink">
        {m ? <button type="button" onClick={() => onVer(m.id)} aria-label={`${nome}, marcação às ${m.time}`} className={`${base} border-gold bg-gold text-ink hover:-translate-y-1`}>{dentro(<span className="num text-xs font-bold">{m.time}</span>)}</button>
          : fechado ? <div aria-label={`${nome}, encerrado`} className={`${base} border-transparent text-cream/25`}>{dentro(<span className="text-[11px]">Fechado</span>)}</div>
          : <Link href={linkMarcar({ data: k })} aria-label={`Marcar para ${nome}`} className={`${base} border-line bg-card hover:-translate-y-1 hover:border-gold/70`}>{dentro(<Plus size={11} className="text-gold/70 transition-colors group-hover:text-goldHi" />)}</Link>}
      </li>; })}</ul>
  );
}

export default function Marcacoes() {
  const q = useData<any[]>('/bookings/me'); const cfg = useData<any>('/settings');
  const [editing, setEditing] = useState<any | null>(null);
  const [date, setDate] = useState(''); const [time, setTime] = useState('');
  const [erro, setErro] = useState(''); const [busy, setBusy] = useState(false);
  const [toast, notify] = useToast(); const [dialogo, ask] = useConfirm();

  const items = useMemo(() => q.data || [], [q.data]);
  const upcoming = useMemo(() => items.filter((x) => editable(x.status) || x.status === 'IN_PROGRESS').sort((a, b) => +new Date(a.date) - +new Date(b.date) || a.time.localeCompare(b.time)), [items]);
  const past = useMemo(() => items.filter((x) => !upcoming.includes(x)).sort((a, b) => +new Date(b.date) - +new Date(a.date)), [items, upcoming]);
  const [primeira, ...outras] = upcoming;
  const feitas = past.filter((x) => x.status === 'DONE');
  const preferido = useMemo(() => { const c = new Map<string, number>(); feitas.forEach((x) => x.barber?.user?.name && c.set(x.barber.user.name, (c.get(x.barber.user.name) || 0) + 1)); return [...c].sort((a, b) => b[1] - a[1])[0]?.[0]; }, [feitas]);

  async function cancel(x: any) {
    if (!(await ask({ title: 'Cancelar marcação', text: `${x.service?.name}, ${dataLonga(x.date)} às ${x.time}. O horário volta a ficar livre para outros clientes.`, confirm: 'Cancelar marcação', danger: true }))) return;
    try { await api.patch(`/bookings/${x.id}/cancel`); notify('Marcação cancelada.'); q.reload(); } catch (e) { notify(erroApi(e, 'Não foi possível cancelar.'), 'bad'); }
  }
  function openReschedule(x: any) { setEditing(x); setDate(String(x.date).slice(0, 10)); setTime(x.time); setErro(''); }
  async function reschedule(e: React.FormEvent) {
    e.preventDefault(); if (!date || !time) return;
    setBusy(true); setErro('');
    try { await api.patch(`/bookings/${editing.id}/reschedule`, { date, time }); notify('Marcação reagendada. Aguarde a nova confirmação.'); setEditing(null); q.reload(); }
    catch (e) { setErro(erroApi(e, 'Não foi possível reagendar.')); }
    finally { setBusy(false); }
  }
  const promos = useData<any[]>('/promotions'); const perde = editing?.promotionId && date ? promos.data?.find((p) => p.id === editing.promotionId && p.validUntil && p.validUntil.slice(0, 10) < date) : null;
  const verMarcacao = (id: string) => document.getElementById(`m-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const acoes = (x: any) => editable(x.status) && <><button type="button" onClick={() => openReschedule(x)} className="btn-ghost bg-ink/40">Reagendar</button><button type="button" onClick={() => cancel(x)} className="btn-ghost bg-ink/40 !text-cream/70 hover:!border-bad/60 hover:!text-bad">Cancelar</button></>;

  return (
    <ClientShell>
      <Page largo>
        {q.loading ? <Rows /> : q.error && !q.data ? <LoadError onRetry={q.reload} what="as marcações" /> : <>
          <header className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-[1fr_auto]">
            <div><h1 className="display text-balance text-[clamp(2.8rem,6vw,5.2rem)] font-medium leading-[.96]">{primeira ? contagem(primeira.date) : 'A sua agenda está livre'}</h1>
              <p className="mt-4 max-w-lg text-cream/75">{primeira ? `${upcoming.length === 1 ? 'Tem uma marcação' : `Tem ${upcoming.length} marcações`}. Toque num dia livre para juntar outra.` : 'Toque num dia para o marcar. Só vê horas que estão mesmo livres.'}</p></div>
            <Link href="/cliente/marcar" className="btn-gold !min-h-[56px] !px-8 text-[15px] max-sm:w-full"><CalendarPlus size={14} /> Marcar atendimento</Link>
          </header>
          <div className="mt-10"><DuasSemanas marcacoes={upcoming} horario={cfg.data?.openingHours} onVer={verMarcacao} /></div>

          {primeira ? (
            <article id={`m-${primeira.id}`} className="cartao group relative isolate mt-10 scroll-mt-28 overflow-hidden rounded-[26px] border border-gold/40">
              <Guilhoche className="-z-10" cx={680} cy={90} rx={270} ry={96} n={56} viewBox="0 0 900 340" opacity={0.3} />
              <div className="grid items-center gap-x-12 gap-y-7 p-7 sm:p-10 lg:grid-cols-[auto_1fr] lg:p-14">
                <div className="flex items-end gap-5 lg:block lg:border-r-2 lg:border-dotted lg:border-gold/40 lg:pr-14 lg:text-center"><p className="fig text-[6.5rem] font-semibold leading-[.8] tracking-tighter text-goldHi sm:text-[9rem]">{new Date(primeira.date).getDate()}</p><p className="text-lg text-cream/80 lg:mt-6">{curto(new Date(primeira.date), { month: 'long' })}</p></div>
                <div className="min-w-0"><p className="text-cream/80">{curto(new Date(primeira.date), { weekday: 'long' })}, às <span className="num font-semibold text-cream">{primeira.time}</span></p>
                  <h2 className="display mt-2 text-balance text-[2.3rem] font-medium leading-[1.02] sm:text-[3.6rem]">{primeira.service?.name}</h2>
                  <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-3 text-[15px]">{primeira.barber?.user?.name && <span className="flex items-center gap-2.5"><UserTie size={14} className="text-gold" />{primeira.barber.user.name}</span>}<span className="num flex items-center gap-2.5"><Scissors size={13} className="text-gold" />{duracao(primeira)} min, {mt(precoDaMarcacao(primeira))}</span><BookingStatus status={primeira.status} /></div>
                  <div className="mt-9 flex flex-wrap gap-3 max-sm:[&>*]:w-full"><button type="button" onClick={() => guardarNoCalendario(`${primeira.service?.name} na BSN Nolas`, new Date(primeira.date).toLocaleDateString('en-CA'), primeira.time, duracao(primeira), primeira.barber?.user?.name ? `Com ${primeira.barber.user.name}` : '')} className="btn-gold"><CalendarPlus size={13} /> Guardar no calendário</button>{acoes(primeira)}</div></div>
              </div>
            </article>
          ) : (
            <section className="cartao group relative isolate mt-10 grid items-center gap-x-12 overflow-hidden rounded-[26px] border border-gold/30 lg:grid-cols-[1fr_44%]">
              <div className="p-7 sm:p-12 lg:p-16"><h2 className="display max-w-[14ch] text-balance text-[2.2rem] font-medium leading-[1.03] sm:text-[3.2rem]">{feitas.length ? 'Já sentimos a sua falta' : 'O seu primeiro corte começa aqui'}</h2>
                <ol className="mt-8 space-y-4 text-cream/85">{['Escolha o serviço', 'Escolha o barbeiro', 'Escolha a hora e confirme'].map((t, i) => <li key={t} className="flex items-center gap-4"><span className="fig grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gold/50 text-sm font-semibold text-goldHi">{i + 1}</span>{t}</li>)}</ol>
                <Link href="/cliente/marcar" className="btn-ghost mt-9 bg-ink/40 !min-h-[54px] !px-7">Começar <Arrow size={12} /></Link></div>
              <div aria-hidden className="relative h-full min-h-[260px] overflow-hidden max-lg:order-first">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/abertura.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-[62%_22%] transition-transform duration-1000 ease-expo group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-[#14110D] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#16120D]" /></div>
            </section>
          )}

          {outras.length > 0 && <section aria-labelledby="depois" className="mt-14"><h2 id="depois" className="display text-[2rem] font-medium">Depois disso</h2>
            <ul className="mt-6 grid gap-5 lg:grid-cols-2">{outras.map((x) => { const d = new Date(x.date); return (
              <li key={x.id} id={`m-${x.id}`} className="scroll-mt-28 rounded-[22px] border border-line bg-card"><div className="flex gap-6 p-6 sm:p-8"><div className="w-[68px] shrink-0 text-center"><p className="fig text-[3.2rem] font-semibold leading-none tracking-tight text-goldHi">{d.getDate()}</p><p className="mt-2 text-sm text-muted">{curto(d, { month: 'short' })}</p></div>
                <div className="min-w-0 flex-1 border-l-2 border-dotted border-gold/35 pl-6"><p className="text-sm text-muted">{curto(d, { weekday: 'long' })}, às <span className="num font-semibold text-cream">{x.time}</span></p><h3 className="display mt-1.5 text-[1.6rem] font-medium leading-tight">{x.service?.name}</h3><p className="mt-1.5 text-sm text-muted">{x.barber?.user?.name ? `Com ${x.barber.user.name}, ` : ''}<span className="num">{mt(precoDaMarcacao(x))}</span></p><div className="mt-4"><BookingStatus status={x.status} /></div></div></div>
                {editable(x.status) && <div className="flex gap-3 border-t border-line p-4 sm:px-8 [&>*]:flex-1">{acoes(x)}</div>}</li>); })}</ul></section>}

          {past.length > 0 && <section aria-labelledby="historia" className="mt-20 grid gap-x-16 gap-y-10 border-t border-line pt-14 lg:grid-cols-[300px_1fr]">
            <div className="lg:sticky lg:top-32 lg:self-start"><h2 id="historia" className="display text-[2.4rem] font-medium leading-none">A sua história</h2>
              {feitas.length > 0 && <dl className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-1"><div><dd className="fig text-[2.8rem] font-semibold leading-none tracking-tight text-goldHi">{feitas.length}</dd><dt className="mt-2 text-sm text-muted">{feitas.length === 1 ? 'atendimento' : 'atendimentos'}</dt></div>{preferido && <div><dd className="display text-2xl font-medium leading-tight">{preferido}</dd><dt className="mt-2 text-sm text-muted">o barbeiro que mais o atendeu</dt></div>}</dl>}</div>
            <ol className="relative space-y-9 border-l border-gold/30 pl-8 sm:pl-12">{past.map((x) => { const feita = x.status === 'DONE'; return (
              <li key={x.id} className="relative"><span aria-hidden className={`absolute -left-[39px] top-2 h-3.5 w-3.5 rounded-full border-2 sm:-left-[55px] ${feita ? 'border-gold bg-gold' : 'border-line bg-ink'}`} />
                <p className="text-sm text-muted">{maiuscula(new Date(x.date).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }))}</p>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-8 gap-y-4"><div className="min-w-0"><h3 className={`display text-[1.7rem] font-medium leading-tight ${feita ? '' : 'text-muted'}`}>{x.service?.name}</h3><p className="mt-1.5 text-sm text-muted">{x.barber?.user?.name ? `Com ${x.barber.user.name}, ` : ''}<span className="num">{mt(precoDaMarcacao(x))}</span></p></div>
                  {feita ? <span className="flex gap-2.5"><Link href={`/cliente/avaliacoes?barbeiro=${x.barberId}`} className="btn-ghost btn-sm"><Star size={11} /> Avaliar</Link><Link href={linkMarcar({ servico: x.serviceId, barbeiro: x.barberId })} className="btn-gold btn-sm"><Refresh size={11} /> Repetir</Link></span> : <BookingStatus status={x.status} />}</div></li>); })}</ol>
          </section>}
        </>}
      </Page>
      {editing && (
        <Modal title="Reagendar" description={`${editing.service?.name}${editing.barber?.user?.name ? `, com ${editing.barber.user.name}` : ''}`} width="max-w-xl" onClose={() => setEditing(null)}>
          <form onSubmit={reschedule} className="space-y-7">
            {erro && <Notice tone="bad">{erro}</Notice>}
            <FitaDias value={date} onChange={setDate} />
            {perde && <p role="status" className="rounded-2xl border border-gold/40 bg-gold/[.07] px-4 py-3 text-sm leading-relaxed">«{editing.promotionTitle}» acaba a {dataCurta(perde.validUntil)}. Neste dia o preço pode voltar a {mt(editing.service?.priceMt)}.</p>}
            <EscolherHora compacto barberId={editing.barberId} serviceId={editing.serviceId} bookingId={editing.id} date={date} value={time} onChange={setTime} />
            <button disabled={busy || !date || !time} className="btn-gold w-full"><Busy on={busy}>Confirmar nova data</Busy></button>
          </form>
        </Modal>
      )}
      {toast}{dialogo}
    </ClientShell>
  );
}
