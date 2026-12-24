'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../../lib/api';
import { getUser } from '../../lib/auth';
import { useData } from '../../lib/use-data';
import { dataLonga, erroApi, maiuscula, mt } from '../../lib/format';
import { duracao, mesmoDia, minutos, PASSO, precoDaMarcacao, relogio, tempo, useAgora } from '../../lib/agenda';
import { BarberShell, useBarber } from '../../components/barber-shell';
import { Guilhoche } from '../../components/guilhoche';
import { Semana } from '../../components/semana';
import { Avatar, BookingStatus, Empty, LoadError, Page, Rows, useToast } from '../../components/ui';
import { Alert, Arrow, ArrowLeft, Check, Clock, Note, Refresh, Star } from '../../components/icons';

const ORDEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
const aberta = (b: any) => b.status === 'PENDING' || b.status === 'CONFIRMED';
const chave = (b: any) => `${String(b.date).slice(0, 10)}${b.time}`;

export default function Agenda() {
  const barber = useBarber();
  const q = useData<any[]>(barber ? `/bookings/barber/${barber.id}` : null); const com = useData<any[]>(barber ? `/commissions/barber/${barber.id}` : null);
  const cfg = useData<any>('/settings');
  const [ola, setOla] = useState({ t: 'Agenda', d: '' }); const [dia, setDia] = useState<Date | null>(null);
  const [aMudar, setAMudar] = useState(''); const [toast, notify] = useToast(); const agora = useAgora();
  useEffect(() => { const h = new Date().getHours(), n = getUser()?.name?.split(' ')[0]; setDia(new Date()); setOla({ t: `${h < 12 ? 'Bom dia' : h < 19 ? 'Boa tarde' : 'Boa noite'}${n ? `, ${n}` : ''}`, d: maiuscula(dataLonga(new Date())) }); }, []);
  // as marcações novas entram sozinhas, de minuto a minuto
  const reler = useRef(q.reload); reler.current = q.reload;
  useEffect(() => { const t = setInterval(() => { if (!document.hidden) reler.current(); }, 60_000); return () => clearInterval(t); }, []);

  async function advance(b: any) {
    const f = PASSO[b.status]; if (!f) return;
    setAMudar(b.id);
    try { await api.patch(`/bookings/${b.id}/status?value=${f.next}`); await q.reload(); if (f.next === 'DONE') { com.reload(); notify('Atendimento concluído. A sua comissão e os pontos do cliente foram registados.'); } }
    catch (e) { notify(erroApi(e, 'Não foi possível atualizar a marcação.'), 'bad'); }
    finally { setAMudar(''); }
  }

  const items = useMemo(() => [...(q.data || [])].sort((a, b) => chave(a).localeCompare(chave(b))), [q.data]);
  const hoje = new Date(); const ini = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).getTime(); const t = (b: any) => new Date(b.date).getTime();
  const deHoje = items.filter((b) => mesmoDia(b.date, hoje)); const futuras = items.filter((b) => t(b) >= ini + 864e5);
  const lista = dia ? items.filter((b) => mesmoDia(b.date, dia)) : []; const eHoje = !!dia && mesmoDia(dia, hoje);
  const quantas = (d: Date) => items.filter((b) => b.status !== 'CANCELLED' && mesmoDia(b.date, d)).length;
  // quem está na cadeira; senão, o próximo por atender
  const proximo = deHoje.find((b) => b.status === 'IN_PROGRESS') || deHoje.find(aberta) || futuras.find(aberta) || null;
  const cadeira = proximo?.status === 'IN_PROGRESS'; const paraHoje = !!proximo && mesmoDia(proximo.date, hoje);
  const falta = proximo && paraHoje && agora !== null ? minutos(proximo.time) - agora : null;
  const quando = !proximo ? '' : cadeira ? 'Na cadeira agora' : falta === null ? maiuscula(dataLonga(proximo.date)) : falta > 0 ? `Próximo cliente, em ${tempo(falta)}` : falta === 0 ? 'Próximo cliente, agora' : `Devia ter começado há ${tempo(-falta)}`;
  const pendentes = items.filter((b) => b.status === 'PENDING' && t(b) >= ini && !mesmoDia(b.date, hoje)); const porFechar = items.filter((b) => t(b) < ini && (aberta(b) || b.status === 'IN_PROGRESS'));
  const ganho = (com.data || []).filter((c) => mesmoDia(c.createdAt, hoje)).reduce((s, c) => s + c.amountMt, 0);
  const verDia = (b: any) => { setDia(new Date(b.date)); document.getElementById('dia')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  const h = dia && cfg.data?.openingHours?.[ORDEM[dia.getDay()]]; const casa = h ? h.open !== false : true;
  const de = h?.from ? minutos(h.from) : 480, ate = h?.to ? minutos(h.to) : 1140;
  // o quadro «agora» fala sempre de hoje, mesmo quando se está a ver outro dia
  const hh = cfg.data?.openingHours?.[ORDEM[hoje.getDay()]]; const casaHoje = hh ? hh.open !== false : true, abre = hh?.from || '08:00', fecha = hh?.to || '19:00';
  const doDia = deHoje.filter((b) => b.status !== 'CANCELLED'); const feitos = doDia.filter((b) => b.status === 'DONE').length;
  const primeiro = proximo?.client?.name?.split(' ')[0] || 'O cliente';
  const frase = cadeira ? `Está a atender ${primeiro}, até às ${relogio(minutos(proximo.time) + duracao(proximo))}` : falta !== null && falta > 0 ? `Está livre até às ${proximo.time}` : falta !== null ? `${primeiro} está à sua espera` : !casaHoje ? 'Hoje a casa está fechada' : agora === null ? '' : agora < minutos(abre) ? `A casa abre às ${abre}` : agora >= minutos(fecha) ? 'A casa já fechou por hoje' : doDia.length ? 'Já atendeu todos por hoje' : 'Está livre';
  // intervalo livre antes da marcação i
  const livre = (i: number) => {
    if (lista[i].status === 'CANCELLED') return null;
    const antes = lista.slice(0, i).filter((b) => b.status !== 'CANCELLED'); if (!antes.length) return null;
    const f = Math.max(...antes.map((b) => minutos(b.time) + duracao(b))); return minutos(lista[i].time) - f >= 30 ? `Livre das ${relogio(f)} às ${lista[i].time}` : null;
  };
  const numeros: [React.ReactNode, string][] = [[q.data ? deHoje.filter((b) => b.status !== 'CANCELLED').length : '—', 'hoje'], [com.data ? mt(ganho) : '—', 'ganhou hoje'], [barber?.reviewsCount ? <span key="a" className="inline-flex items-center gap-2"><Star size={20} className="text-gold" />{barber.rating.toFixed(1)}</span> : '—', barber?.reviewsCount ? `${barber.reviewsCount} ${barber.reviewsCount === 1 ? 'avaliação' : 'avaliações'}` : 'sem avaliações']];
  const avisos = [...(porFechar.length ? [{ t: `${porFechar.length} ${porFechar.length === 1 ? 'atendimento por fechar' : 'atendimentos por fechar'}`, d: 'De dias anteriores. Conclua para receber a comissão.', b: porFechar[0] }] : []), ...(pendentes.length ? [{ t: `${pendentes.length} ${pendentes.length === 1 ? 'marcação por confirmar' : 'marcações por confirmar'}`, d: `A primeira é ${dataLonga(pendentes[0].date)}, às ${pendentes[0].time}.`, b: pendentes[0] }] : [])];

  return (
    <BarberShell>
      <Page largo>
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
          <div className="min-w-0"><p className="text-sm text-cream/70">{ola.d || '\u00a0'}</p><h1 className="display mt-3 text-balance text-[clamp(2.5rem,5.4vw,5rem)] font-medium leading-[.98]">{ola.t}</h1></div>
          {barber !== null && <dl className="flex gap-7 sm:gap-12">{numeros.map(([v, k]) => <div key={k} className="flex flex-col-reverse justify-end"><dt className="mt-1.5 text-[13px] text-muted">{k}</dt><dd className="fig whitespace-nowrap text-[1.5rem] font-semibold leading-none tracking-tight sm:text-[2.1rem]">{v}</dd></div>)}</dl>}
        </header>

        {barber === null ? <div className="surface mt-10"><Empty icon={Alert} title="Esta conta não tem agenda">Só as contas de barbeiro criadas pelo proprietário têm marcações.</Empty></div>
          : q.error && !q.data ? <div className="surface mt-10"><LoadError onRetry={q.reload} what="a agenda" /></div> : !q.data || !dia ? <div className="mt-10"><Rows n={5} /></div> : <>
          <div className="mt-11 grid items-stretch gap-5 lg:grid-cols-2">
            <section aria-label="Agora" className="cartao flex flex-col lg:min-h-[430px] justify-between gap-10 rounded-[32px] border border-gold/30 p-7 sm:p-10">
              <div><p className="text-[15px] text-cream/75">Agora são</p><p className="fig mt-3 text-[clamp(4.2rem,9vw,7.4rem)] font-semibold leading-[.85] tracking-tighter">{agora === null ? '—' : relogio(agora)}</p><p aria-live="polite" className="display lining-nums mt-7 text-balance text-[1.7rem] font-medium leading-tight text-goldHi sm:text-[2.2rem]">{frase}</p></div>
              <div className="border-t border-gold/30 pt-6">{doDia.length ? <>
                <p className="text-[15px]"><strong className="num font-semibold">{feitos} de {doDia.length}</strong> <span className="text-cream/75">{doDia.length === 1 ? 'cliente atendido hoje' : 'clientes atendidos hoje'}</span></p>
                <ol className="mt-4 flex flex-wrap gap-2">{doDia.map((b) => { const feito = b.status === 'DONE', vivo = b.status === 'IN_PROGRESS'; return <li key={b.id} title={b.client?.name} className={`num flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-sm font-semibold ${vivo ? 'border-gold bg-gold text-ink' : feito ? 'border-gold/40 text-cream/60' : 'border-line text-cream'}`}>{feito && <Check size={11} className="text-gold" />}{b.time}<span className="sr-only">, {b.client?.name}, {feito ? 'atendido' : vivo ? 'na cadeira' : 'por atender'}</span></li>; })}</ol>
              </> : <p className="text-[15px] text-cream/75">Sem marcações hoje.{casaHoje ? ` A casa está aberta das ${abre} às ${fecha}.` : ''}</p>}</div>
            </section>
            <section aria-label="Próximo cliente" className="group relative isolate flex min-h-[430px] flex-col justify-between gap-10 overflow-hidden rounded-[32px] bg-gold p-7 text-ink sm:p-10">
              <Guilhoche className="-z-10 !text-ink" cx={330} cy={90} rx={180} ry={74} n={48} viewBox="0 0 400 430" opacity={0.36} />
              {proximo ? <>
                <div><p className="flex items-center gap-2.5 text-[15px] font-semibold">{cadeira && <span aria-hidden className="h-2.5 w-2.5 animate-pulse rounded-full bg-ink" />}{quando}</p>
                  <h2 className="display mt-4 text-balance break-words text-[clamp(2.3rem,4.4vw,3.9rem)] font-medium leading-[1.02]">{proximo.client?.name}</h2></div>
                <div><div className="flex items-center gap-4 border-t-2 border-ink/70 pt-5"><span className="shrink-0 rounded-full bg-ink"><Avatar name={proximo.client?.name} src={proximo.client?.avatarUrl} size={58} /></span><div className="min-w-0"><p className="num text-lg font-bold">{cadeira ? 'Marcação das' : 'Às'} {proximo.time}</p><p className="num mt-0.5 text-[15px]">{proximo.service?.name}, {tempo(duracao(proximo))}, {mt(precoDaMarcacao(proximo))}</p></div></div>
                  {proximo.notes && <p className="mt-5 flex items-start gap-3 rounded-2xl border-2 border-ink/60 px-4 py-3 text-[15px] leading-relaxed"><Note size={13} className="mt-1.5 shrink-0" />{proximo.notes}</p>}
                  <button type="button" onClick={() => advance(proximo)} disabled={!!aMudar} className="btn mt-7 !min-h-[62px] w-full !rounded-2xl bg-ink text-[16px] text-goldHi hover:bg-cardHi">{aMudar === proximo.id ? 'Um momento' : PASSO[proximo.status].label}</button></div>
              </> : <><Clock size={34} /><div><h2 className="display text-balance text-[clamp(2.3rem,4.6vw,3.9rem)] font-medium leading-[1.02]">Ninguém à espera</h2><p className="mt-4 max-w-sm leading-relaxed">Quando um cliente marcar consigo no site, aparece aqui sozinho.</p></div></>}
            </section>
          </div>

          {!!avisos.length && <ul className="mt-12 grid border-t border-gold/40 md:grid-cols-2 md:gap-x-12">{avisos.map((a) => <li key={a.t}><button type="button" onClick={() => verDia(a.b)} className="group flex min-h-[88px] w-full items-center gap-5 border-b border-line py-5 text-left"><Alert size={19} className="shrink-0 text-gold" /><span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold transition-colors group-hover:text-goldHi">{a.t}</span><span className="mt-1 block text-sm text-muted">{a.d}</span></span><Arrow size={14} className="shrink-0 text-gold transition-transform duration-500 ease-expo group-hover:translate-x-1.5" /></button></li>)}</ul>}

          <section id="dia" aria-labelledby="dia-t" className="mt-16 scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-4"><div><h2 id="dia-t" className="display text-[clamp(2rem,3.6vw,3.2rem)] font-medium leading-tight">{eHoje ? 'O seu dia' : maiuscula(dataLonga(dia))}</h2>{!eHoje && <button type="button" onClick={() => setDia(new Date())} className="link mt-1 min-h-[36px]"><ArrowLeft size={11} /> Voltar a hoje</button>}</div><button type="button" onClick={() => q.reload()} className="link min-h-[44px]"><Refresh size={12} /> Atualizar</button></div>
            <div className="mt-6"><Semana dia={dia} onDia={setDia} quantas={quantas} /></div>
            {!lista.length ? <p className="mt-8 grid min-h-[170px] place-items-center rounded-[24px] border border-dashed border-gold/35 px-6 text-center leading-relaxed text-cream/75">{casa ? `Sem marcações ${eHoje ? 'hoje' : 'neste dia'}. A casa está aberta das ${relogio(de)} às ${relogio(ate)}.` : 'Neste dia a casa está fechada.'}</p>
              : <ol key={dia.toDateString()} className="relative mt-10 before:absolute before:bottom-6 before:left-[7px] before:top-6 before:w-px before:bg-gold/35 sm:before:left-[135px]">{lista.map((b, i) => { const viva = b.status === 'IN_PROGRESS', morta = b.status === 'CANCELLED'; return (
                <li key={b.id} className="enter" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
                  {livre(i) && <p className="num relative py-3 pl-9 text-sm text-muted sm:pl-[172px]"><span aria-hidden className="absolute left-[3px] top-1/2 h-[9px] w-[9px] -translate-y-1/2 rotate-45 border border-gold/50 bg-ink sm:left-[131px]" />{livre(i)}</p>}
                  <div className="relative grid grid-cols-[minmax(0,1fr)] gap-y-2 py-2.5 pl-9 sm:grid-cols-[100px_minmax(0,1fr)] sm:items-center sm:gap-x-[72px] sm:pl-0">
                    <span aria-hidden className={`absolute left-0 top-[26px] h-[15px] w-[15px] rounded-full border-[3px] border-ink sm:left-32 sm:top-1/2 sm:-translate-y-1/2 ${viva ? 'animate-pulse bg-goldHi ring-2 ring-goldHi' : b.status === 'DONE' || morta ? 'bg-gold/45' : 'bg-gold ring-1 ring-gold'}`} />
                    <span className={`fig text-[1.9rem] font-semibold leading-none tracking-tight sm:text-right sm:text-[2.3rem] ${morta ? 'text-cream/40 line-through' : 'text-goldHi'}`}>{b.time}</span>
                    <div className={`flex flex-wrap items-center gap-x-5 gap-y-4 rounded-[22px] border p-5 ${viva ? 'cartao border-gold' : morta ? 'border-line opacity-55' : 'border-line bg-card'}`}>
                      <Avatar name={b.client?.name} src={b.client?.avatarUrl} size={52} />
                      <div className="min-w-0 flex-1 basis-[180px]"><p className="display truncate text-[1.4rem] font-medium leading-tight">{b.client?.name}</p><p className="num mt-1 text-sm text-cream/70">{b.service?.name}, {tempo(duracao(b))}, {mt(precoDaMarcacao(b))}</p>{b.notes && <p className="mt-2.5 flex items-start gap-2.5 text-sm leading-relaxed text-cream/85"><Note size={12} className="mt-1 shrink-0 text-gold" />{b.notes}</p>}</div>
                      <div className="flex items-center gap-3 max-sm:w-full max-sm:justify-between"><BookingStatus status={b.status} />{PASSO[b.status] && <button type="button" onClick={() => advance(b)} disabled={!!aMudar} className={b.status === 'PENDING' ? 'btn-ghost' : 'btn-gold'}>{aMudar === b.id ? 'Um momento' : PASSO[b.status].label}</button>}</div>
                    </div>
                  </div>
                </li>); })}</ol>}
          </section>
        </>}
      </Page>
      {toast}
    </BarberShell>
  );
}
