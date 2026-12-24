'use client';
import { indo } from '../../../lib/sinal';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Service } from '@royal-cut/types';
import { api } from '../../../lib/api';
import { getUser } from '../../../lib/auth';
import { dataCurta, dataLonga, erroApi, hojeISO, iniciais, maiuscula, mt } from '../../../lib/format';
import { guardarNoCalendario } from '../../../lib/calendario';
import { precoDe } from '../../../lib/promocoes';
import { tempo } from '../../../lib/agenda';
import { agrupar, aoDomicilio, nomeNoGrupo } from '../../../lib/grupos';
import { linkMarcar, proximaVaga, quando, type Vaga } from '../../../lib/vagas';
import { Field, TextArea } from '../../../components/form';
import { Bilhete } from '../../../components/bilhete';
import { FitaDias } from '../../../components/fita-dias';
import { Guilhoche } from '../../../components/guilhoche';
import { EscolherHora } from '../../../components/horas';
import { Logo } from '../../../components/logo';
import { Preco } from '../../../components/preco';
import { Photo } from '../../../components/photo';
import { Busy, Empty, Notice, Rating, Rows } from '../../../components/ui';
import { Arrow, ArrowLeft, CalendarPlus, Check, Clock, Close, Pin, Scissors, UserTie } from '../../../components/icons';

const steps = [{ t: 'Serviço', h: 'O que vai ser hoje?' }, { t: 'Barbeiro', h: 'Com quem quer marcar?' }, { t: 'Data e hora', h: 'Quando lhe dá jeito?' }, { t: 'Confirmar', h: 'Está tudo certo?' }];
export default function Marcar() {
  const router = useRouter();
  const [step, setStep] = useState(0); const [feita, setFeita] = useState(false);
  const [services, setServices] = useState<Service[] | null>(null); const [barbers, setBarbers] = useState<any[]>([]);
  const [serviceId, setServiceId] = useState(''); const [barberId, setBarberId] = useState('');
  const [time, setTime] = useState(''); const [date, setDate] = useState(''); const [notes, setNotes] = useState(''); const [morada, setMorada] = useState('');
  const [promos, setPromos] = useState<any[]>([]); const [vip, setVip] = useState(false); const [avisos, setAvisos] = useState(false);
  const [vagas, setVagas] = useState<Record<string, Vaga>>({});
  const [msg, setMsg] = useState(''); const [semSessao, setSemSessao] = useState(false); const [saving, setSaving] = useState(false);
  const diaPedido = useRef(false); // o dia já veio escolhido: não o trocar pela próxima vaga
  const titulo = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    setDate(hojeISO());
    const p = new URLSearchParams(window.location.search);
    // sem isto só não se vê o desconto antes de marcar; a API aplica-o na mesma
    api.get('/promotions').then((r) => setPromos(r.data)).catch(() => {});
    if (getUser()) api.get('/users/me').then((r) => { setVip(!!r.data?.isVip); setAvisos(!!r.data?.notificationsOn); }).catch(() => {});
    Promise.all([api.get('/services'), api.get('/barbers')]).then(([s, b]) => {
      const ativos = b.data.filter((x: any) => x.active !== false);
      setServices(s.data); setBarbers(ativos);
      const pedido = s.data.find((x: any) => x.id === p.get('servico')); const quem = ativos.find((x: any) => x.id === p.get('barbeiro'));
      setServiceId(pedido?.id || ''); setBarberId(quem?.id || '');
      const d = p.get('data') || '', h = p.get('hora') || '';
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d >= hojeISO()) { setDate(d); diaPedido.current = true; }
      if (/^\d{2}:\d{2}$/.test(h)) setTime(h);
      // veio do site com escolhas feitas: salta o que já está decidido
      if (pedido && quem && d >= hojeISO() && h) setStep(3); else if (pedido && quem) setStep(2); else if (pedido) setStep(1);
    }).catch(() => { setServices([]); setMsg('Não foi possível carregar os serviços agora. Tente novamente ou fale connosco.'); });
  }, []);

  // no passo do barbeiro, a primeira hora livre de cada um
  useEffect(() => {
    if (step !== 1 || !serviceId || !barbers.length) return;
    let vivo = true; setVagas({});
    barbers.forEach((b) => proximaVaga(b.id, serviceId).then((v) => vivo && setVagas((a) => ({ ...a, [b.id]: v }))).catch(() => {}));
    return () => { vivo = false; };
  }, [step, serviceId, barbers]);
  const maisCedo = useMemo(() => {
    if (barbers.length < 2 || Object.keys(vagas).length < barbers.length) return null;
    return Object.entries(vagas).filter(([, v]) => v).sort(([, a], [, b]) => (a!.dia + a!.hora).localeCompare(b!.dia + b!.hora))[0] as [string, { dia: string; hora: string }] | undefined;
  }, [vagas, barbers]);

  const service = services?.find((s) => s.id === serviceId); const barber = barbers.find((b) => b.id === barberId);
  const canNext = [!!serviceId, !!barberId, !!time && !!date && date >= hojeISO(), true][step];
  const go = (n: number) => { setStep(n); setMsg(''); window.scrollTo({ top: 0 }); setTimeout(() => titulo.current?.focus({ preventScroll: true }), 0); };
  // um toque escolhe e avança; a pausa deixa ver a escolha
  const escolher = (f: () => void, n: number) => { f(); setTimeout(() => go(n), 260); };

  async function confirm() {
    if (aoDomicilio(service) && morada.trim().length < 6) { setSemSessao(false); setMsg('Escreva a morada onde o barbeiro deve ir.'); return window.scrollTo({ top: 0 }); }
    setMsg(''); setSemSessao(false); setSaving(true);
    try { await api.post('/bookings', { serviceId, barberId, date: new Date(date).toISOString(), time, notes: aoDomicilio(service) ? `Morada: ${morada.trim()}. ${notes}` : notes }); setFeita(true); window.scrollTo({ top: 0 }); }
    catch (e: any) {
      const s = e?.response?.status === 401; setSemSessao(s);
      if (s) sessionStorage.setItem('voltar', linkMarcar({ servico: serviceId, barbeiro: barberId, data: date, hora: time }));
      setMsg(s ? 'Entre na sua conta para concluir a marcação.' : erroApi(e, 'Não foi possível concluir a marcação.'));
      if (e?.response?.status === 400) { setStep(2); window.scrollTo({ top: 0 }); }
    } finally { setSaving(false); }
  }

  const diaTexto = date ? maiuscula(dataLonga(`${date}T00:00:00`)) : undefined;
  const conta = precoDe(service, promos, { vip, dia: step >= 2 && date ? date : undefined }); const hojeConta = precoDe(service, promos, { vip });
  const perde = step >= 2 && hojeConta.pct > conta.pct ? hojeConta.promo : null;
  const dados = { servico: service?.name, preco: service ? conta.preco : undefined, cheio: service?.priceMt, promo: conta.promo?.title as string | undefined, duracao: service ? service.durationMin || 30 : undefined, barbeiro: barber?.user?.name, data: step >= 2 ? diaTexto : undefined, hora: time || undefined };

  if (feita) return (
    <main className="relative isolate grid min-h-screen place-items-center overflow-hidden px-5 py-14">
      <Guilhoche className="-z-10" cx={200} cy={126} rx={260} ry={92} n={60} opacity={0.12} />
      <div className="flex w-full max-w-[520px] flex-col items-center text-center">
        <span className="enter grid h-14 w-14 place-items-center rounded-full bg-gold text-ink"><Check size={22} /></span>
        <h1 className="display enter mt-7 text-[3.2rem] font-medium leading-none sm:text-[4.4rem]" style={{ animationDelay: '.08s' }}>Está marcado.</h1>
        <p className="enter mt-4 text-cream/75" style={{ animationDelay: '.14s' }}>{barber?.user?.name?.split(' ')[0]} espera por si. A barbearia vai confirmar a hora{avisos ? ' e avisa-o por email' : ''}.</p>
        <div className="enter mt-10 w-full text-left" style={{ animationDelay: '.22s' }}><Bilhete grande d={dados} titulo="Marcação" /></div>
        <div className="enter mt-9 flex w-full flex-col gap-3 sm:flex-row [&>*]:flex-1" style={{ animationDelay: '.3s' }}>
          <button type="button" className="btn-ghost !min-h-[54px]" onClick={() => guardarNoCalendario(`${service?.name} na BSN Nolas`, date, time, dados.duracao || 30, `Com ${barber?.user?.name}`)}><CalendarPlus size={14} /> Guardar no calendário</button>
          <Link href="/cliente/historico" className="btn-gold !min-h-[54px]">Ver marcações <Arrow size={12} /></Link>
        </div>
      </div>
    </main>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(430px,33vw)]">
      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-30 bg-ink/95">
          <div className="flex h-[76px] items-center justify-between gap-6 px-5 sm:px-10 xl:px-16"><Link href="/" aria-label="BSN Nolas, página inicial"><Logo size="sm" /></Link>
            <Link href="/cliente" aria-label="Sair da marcação" className="icon-btn"><Close size={15} /></Link></div>
          <ol aria-label="Etapas da marcação" className="grid grid-cols-4 gap-1.5 px-5 sm:px-10 xl:px-16">{steps.map((s, i) => (
            <li key={s.t}><button type="button" onClick={() => i < step && go(i)} disabled={i > step} aria-current={i === step ? 'step' : undefined} className={`w-full pb-3 text-left text-xs sm:text-[13px] ${i === step ? 'font-semibold text-cream' : i < step ? 'text-goldHi' : 'text-muted'}`}>
              <span className="mb-2.5 block h-[3px] overflow-hidden rounded-full bg-line"><span className="block h-full origin-left rounded-full bg-gold transition-transform duration-700 ease-expo" style={{ transform: `scaleX(${i < step ? 1 : i === step ? 0.5 : 0})` }} /></span><span className="block truncate">{s.t}</span></button></li>
          ))}</ol>
        </header>

        <main className="flex-1 px-5 pb-44 pt-10 sm:px-10 lg:pb-16 lg:pt-14 xl:px-16">
          <section key={step} className="enter mx-auto w-full max-w-[920px]">
            <h1 ref={titulo} tabIndex={-1} className="display text-balance text-[2.6rem] font-medium leading-[1.02] outline-none sm:text-[4rem]">{steps[step].h}</h1>
            {msg && <div className="mt-7"><Notice tone="bad">{msg} <Link href={semSessao ? '/login' : '/#contactos'} className="font-semibold underline underline-offset-4">{semSessao ? 'Entrar' : 'Ver contactos'}</Link></Notice></div>}

            {step === 0 && <div className="mt-10">{!services ? <Rows /> : !services.length ? !msg && <Empty icon={Scissors} title="Sem serviços disponíveis" /> : (
              <div role="radiogroup" aria-label="Serviço" className="space-y-14">{agrupar(services).map(([g, l], _, gs) => <div key={g} role="group" aria-label={g}>{gs.length > 1 && <h2 className="mb-1 flex items-center gap-5"><span className="display text-[1.6rem] font-medium text-goldHi sm:text-[2rem]">{g}</span><span aria-hidden className="h-px flex-1 bg-gold/50" /></h2>}<div className={gs.length > 1 ? '' : 'border-t border-line'}>{l.map((s, i) => { const on = serviceId === s.id; return (
                <button type="button" role="radio" aria-checked={on} key={s.id} onClick={() => escolher(() => setServiceId(s.id), 1)} style={{ animationDelay: `${i * 60}ms` }}
                  className={`enter group relative flex w-full items-center gap-5 overflow-hidden border-b border-line ${services.length > 6 ? 'py-5 sm:py-6' : 'py-7 sm:py-9'} text-left sm:gap-8 ${on ? 'text-goldHi' : ''}`}>
                  <span aria-hidden className={`absolute inset-0 -z-10 origin-left bg-gradient-to-r from-gold/[.16] to-transparent transition-transform duration-700 ease-expo ${on ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                  {s.imageUrl && <Photo src={s.imageUrl} alt="" className="h-[100px] w-20 shrink-0 rounded-2xl object-cover object-[50%_22%] sm:h-[120px] sm:w-24" />}
                  <span className="min-w-0 flex-1 transition-transform duration-500 ease-expo sm:group-hover:translate-x-4"><span className={`display block text-[1.7rem] font-medium leading-[1.05] transition-colors duration-300 group-hover:text-goldHi ${services.length > 6 ? 'sm:text-[2.1rem]' : 'sm:text-[2.7rem]'}`}>{gs.length > 1 ? nomeNoGrupo(s.name) : s.name}</span><span className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted"><span>{s.description}</span><span className="num inline-flex items-center gap-2"><Clock size={11} className="text-gold" />{tempo(s.durationMin || 30)}</span></span></span>
                  <span className="fig shrink-0 text-right text-xl font-semibold tracking-tight sm:text-[1.9rem]"><Preco {...precoDe(s, promos, { vip })} /></span>
                  <span className={`hidden h-12 w-12 shrink-0 place-items-center rounded-full border transition-colors duration-300 sm:grid ${on ? 'border-gold bg-gold text-ink' : 'border-line text-gold group-hover:border-gold group-hover:bg-gold group-hover:text-ink'}`}>{on ? <Check size={15} /> : <Arrow size={14} />}</span>
                </button>); })}</div></div>)}</div>)}</div>}

            {step === 1 && (!barbers.length ? <Empty icon={UserTie} title="Sem barbeiros disponíveis" /> : <>
              {maisCedo && <button type="button" onClick={() => escolher(() => { setBarberId(maisCedo[0]); setDate(maisCedo[1].dia); setTime(maisCedo[1].hora); }, 2)} className="enter group mt-9 flex w-full items-center gap-5 rounded-2xl border border-gold/40 bg-gold/[.07] px-6 py-5 text-left transition-colors duration-300 hover:bg-gold/[.13]">
                <Clock size={20} className="text-gold" /><span className="flex-1"><span className="block font-semibold">O mais cedo possível</span><span className="mt-1 block text-sm text-cream/75">{quando(maisCedo[1])}, com {barbers.find((b) => b.id === maisCedo[0])?.user?.name}</span></span><Arrow size={14} className="text-gold transition-transform duration-500 ease-expo group-hover:translate-x-1.5" /></button>}
              <div role="radiogroup" aria-label="Barbeiro" className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">{barbers.map((b, i) => { const on = barberId === b.id, v = vagas[b.id]; return (
                <button type="button" role="radio" aria-checked={on} key={b.id} onClick={() => escolher(() => { setBarberId(b.id); if (v && !time && !diaPedido.current) setDate(v.dia); }, 2)} style={{ animationDelay: `${i * 70}ms` }}
                  className={`enter cartao group relative isolate flex min-h-[176px] flex-col sm:aspect-[3/4] sm:min-h-0 justify-end overflow-hidden rounded-[22px] border text-left transition-colors duration-300 ${on ? 'border-gold' : 'border-line hover:border-gold/60'}`}>
                  <Photo src={b.user?.avatarUrl} alt="" className="absolute inset-y-0 right-0 -z-20 h-full w-3/5 object-cover sm:w-full transition-transform duration-1000 ease-expo group-hover:scale-105" fallback={<span className="relative h-full w-full"><Guilhoche cx={200} cy={205} rx={150} ry={74} n={44} viewBox="0 0 400 533" opacity={0.32} texto={iniciais(b.user?.name)} /></span>} />
                  <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-transparent sm:top-1/4 sm:bg-gradient-to-t sm:via-ink/80" />
                  {on && <span className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-gold text-ink"><Check size={14} /></span>}
                  <span className="block p-4 sm:p-6"><span className="display block text-[1.35rem] font-medium leading-tight sm:text-[1.75rem]">{b.user?.name}</span><span className="mt-1 block truncate text-[13px] text-cream/75 sm:text-sm">{b.specialty || b.title}</span>
                    <span className="mt-3 block"><Rating value={b.rating} count={b.reviewsCount} /></span>
                    <span className="num mt-3 block min-h-[34px] border-t border-gold/20 pt-3 text-[13px] text-goldHi">{v ? quando(v) : v === null ? 'Sem vagas esta semana' : <span className="text-muted">A ver vagas</span>}</span></span>
                </button>); })}</div></>)}

            {step === 2 && <div className="mt-10 space-y-11"><FitaDias value={date} onChange={setDate} />{perde && <p role="status" className="rounded-2xl border border-gold/40 bg-gold/[.07] px-5 py-4 text-sm leading-relaxed">«{perde.title}» acaba a {dataCurta(perde.validUntil)}. Neste dia paga <strong className="num font-semibold text-goldHi">{mt(conta.preco)}</strong>.</p>}<EscolherHora barberId={barberId} serviceId={serviceId} date={date} value={time} onChange={setTime} /></div>}

            {step === 3 && <div className="mt-10"><div className="lg:hidden"><Bilhete d={dados} /></div>
              <dl className="hidden border-t border-line lg:block">{([['Serviço', service?.name, 0], ['Barbeiro', barber?.user?.name, 1], ['Data e hora', `${diaTexto}, às ${time}`, 2]] as [string, any, number][]).map(([k, v, n]) => <div key={k} className="flex items-center justify-between gap-6 border-b border-line py-6"><div className="min-w-0"><dt className="text-sm text-muted">{k}</dt><dd className="display mt-1.5 text-[1.7rem] font-medium leading-tight">{v}</dd></div><button type="button" onClick={() => go(n)} aria-label={`Alterar ${k.toLowerCase()}`} className="link">Alterar</button></div>)}</dl>
              <div className="mt-10 space-y-5">{aoDomicilio(service) && <Field icon={Pin} label="Morada" value={morada} onChange={(v) => setMorada(v.slice(0, 90))} autoComplete="street-address" placeholder="Rua, casa e um ponto de referência" hint="É aqui que o barbeiro vai ter consigo." />}<TextArea label="Alguma preferência? (opcional)" value={notes} onChange={setNotes} placeholder="Estilo de corte, produto, alergias" rows={3} /></div></div>}

            <div className="mt-12 hidden items-center justify-between gap-3 lg:flex">
              <button type="button" onClick={() => (step ? go(step - 1) : (indo(), router.push('/cliente')))} className="btn-ghost !min-h-[54px] !px-7"><ArrowLeft size={12} /> Voltar</button>
              {step < 3 ? <button type="button" onClick={() => go(step + 1)} disabled={!canNext} className="btn-gold !min-h-[54px] !px-9">Continuar <Arrow size={12} /></button> : <button type="button" onClick={confirm} disabled={saving} className="btn-gold !min-h-[60px] !px-11 text-[15px]"><Busy on={saving} text="A confirmar">Confirmar marcação</Busy></button>}
            </div>
          </section>
        </main>

        {/* telemóvel: resumo e ação sempre à mão */}
        <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/25 bg-panel px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3.5 sm:px-10 lg:hidden">
          <p className="flex items-baseline justify-between gap-4 text-sm"><span className="truncate text-cream/80">{[service?.name, step > 1 && barber?.user?.name?.split(' ')[0], time].filter(Boolean).join(', ') || 'Escolha um serviço'}</span><span className="fig shrink-0 text-lg font-semibold text-goldHi">{service ? <Preco {...conta} /> : ''}</span></p>
          <div className="mt-3 flex gap-3"><button type="button" aria-label="Voltar" onClick={() => (step ? go(step - 1) : (indo(), router.push('/cliente')))} className="btn-ghost !min-h-[52px]"><ArrowLeft size={13} /></button>
            {step < 3 ? <button type="button" onClick={() => go(step + 1)} disabled={!canNext} className="btn-gold !min-h-[52px] flex-1">Continuar <Arrow size={12} /></button> : <button type="button" onClick={confirm} disabled={saving} className="btn-gold !min-h-[52px] flex-1"><Busy on={saving} text="A confirmar">Confirmar marcação</Busy></button>}</div>
        </footer>
      </div>

      {/* computador: a foto da casa e o bilhete a preencher-se */}
      <aside className="relative hidden lg:block">
        <div className="sticky top-0 isolate grid h-screen place-items-center overflow-hidden px-9">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/abertura.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-[62%_50%]" />
          <div className="absolute inset-0 -z-10 bg-ink/70" /><div className="absolute inset-y-0 left-0 -z-10 w-1/2 bg-gradient-to-r from-ink to-transparent" />
          <Bilhete d={dados} />
        </div>
      </aside>
    </div>
  );
}
