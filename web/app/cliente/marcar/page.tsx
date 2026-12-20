'use client';
import { useEffect, useState } from 'react';
import { track } from '@vercel/analytics';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../../../lib/api';
import type { Service } from '@royal-cut/types';
import { Scissors, User as UserIc, Clock, Calendar, Arrow, Diamond, Star } from '../../../components/icons';
import { Photo } from '../../../components/photo';

const times = ['09:00','09:30','10:00','10:30','11:00','14:00','14:30','15:00','16:00','16:30','17:00'];
const steps = ['Serviço', 'Barbeiro', 'Data e Hora', 'Confirmar'];

export default function Marcar() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [services, setServices] = useState<Service[]>([]);
  const [barbers, setBarbers] = useState<any[]>([]);
  const [serviceId, setServiceId] = useState('');
  const [barberId, setBarberId] = useState('');
  const [time, setTime] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [msg, setMsg] = useState('');
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [catalogRetry, setCatalogRetry] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let isCurrent = true;

    setCatalogLoading(true);
    setCatalogError('');

    Promise.all([
      api.get('/services', { signal: controller.signal, timeout: 10000 }),
      api.get('/barbers', { signal: controller.signal, timeout: 10000 }),
    ]).then(([servicesResponse, barbersResponse]) => {
      if (!isCurrent) return;
      const loadedServices = servicesResponse.data as Service[];
      const loadedBarbers = barbersResponse.data as any[];
      setServices(loadedServices);
      setBarbers(loadedBarbers);
      setServiceId((current) => loadedServices.some((item) => item.id === current) ? current : '');
      setBarberId((current) => loadedBarbers.some((item) => item.id === current) ? current : '');
    }).catch(() => {
      if (isCurrent) setCatalogError('Não foi possível carregar o catálogo. Verifique a ligação e tente novamente.');
    }).finally(() => {
      if (isCurrent) setCatalogLoading(false);
    });

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [catalogRetry]);

  const service = services.find((s) => s.id === serviceId);
  const barber = barbers.find((b) => b.id === barberId);
  const formattedDate = date
    ? new Date(`${date}T12:00:00`).toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/^./, (letter) => letter.toLocaleUpperCase('pt-PT'))
    : 'Escolha uma data';

  function selectService(item: Service) {
    setServiceId(item.id);
    track('Booking Service Selected', { service_name: item.name });
  }

  function selectBarber(item: any) {
    setBarberId(item.id);
    track('Booking Barber Selected');
  }

  function selectTimeSlot(slot: string) {
    setTime(slot);
    track('Booking Time Slot Selected');
  }

  function continueToNextStep() {
    track('Booking Step Completed', { step: steps[step].toLowerCase().replace(/\s+/g, '_') });
    setStep((current) => current + 1);
  }

  async function confirm() {
    setMsg(''); setSaving(true);
    try {
      await api.post('/bookings', { serviceId, barberId, date: new Date(date).toISOString(), time, notes });
      track('Booking Confirmed');
      router.push('/cliente/historico');
    } catch (e: any) {
      track('Booking Submission Failed');
      setMsg(e?.response?.data?.message || 'Faça login primeiro.');
    }
    finally { setSaving(false); }
  }

  const canNext = [!!serviceId, !!barberId, !!time && !!date, true][step];
  const Chip = ({ label, active, onClick }: any) => (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-12 rounded-xl border px-4 py-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background ${active ? 'border-gold bg-gold-grad text-ink shadow-gold' : 'border-line bg-card text-cream/75 hover:border-gold/40 hover:text-cream'}`}
    >
      {label}
    </button>
  );

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
      <header className="flex flex-col gap-6 border-b border-line/80 pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow mb-3">Royal Cut · Beira</p>
          <h1 className="font-display text-balance text-3xl leading-tight sm:text-4xl">A sua próxima visita, ao seu ritmo.</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream/55 sm:text-base">Escolha o serviço, o profissional e um horário. A confirmação fica a um passo.</p>
        </div>
        <Link href="/cliente" className="inline-flex min-h-11 items-center self-start text-sm text-gold transition hover:text-goldHi sm:self-auto">
          ← Voltar ao painel
        </Link>
      </header>

      <div className="mt-7 grid gap-7 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start lg:gap-8">
        <div className="min-w-0">
          <nav aria-label="Etapas da marcação" className="mb-5 rounded-2xl border border-line bg-card/70 p-4 sm:p-5">
            <ol className="flex items-center">
              {steps.map((label, index) => (
                <li key={label} className="flex min-w-0 flex-1 items-center last:flex-none">
                  <div className="flex min-w-0 items-center gap-2" aria-current={index === step ? 'step' : undefined}>
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold transition ${index < step ? 'border border-gold/40 bg-gold/15 text-gold' : index === step ? 'bg-gold-grad text-ink' : 'border border-line text-cream/40'}`}>
                      {index < step ? '✓' : index + 1}
                    </span>
                    <span className={`hidden truncate text-xs sm:block ${index === step ? 'font-medium text-cream' : index < step ? 'text-gold/80' : 'text-cream/40'}`}>{label}</span>
                  </div>
                  {index < steps.length - 1 && <span aria-hidden="true" className={`mx-2 h-px min-w-2 flex-1 sm:mx-4 ${index < step ? 'bg-gold/50' : 'bg-line'}`} />}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-cream/45 sm:hidden">Etapa {step + 1} de {steps.length} · {steps[step]}</p>
          </nav>

          {msg && (
            <div role="alert" className="mb-5 rounded-xl border border-bad/20 bg-bad/10 p-4 text-sm text-bad">
              <p>{msg}</p>
              <Link href="/#contactos" className="mt-2 inline-flex underline underline-offset-4 hover:text-cream">Falar com a equipa</Link>
            </div>
          )}

          <section className="surface min-h-[340px] p-5 sm:p-7" aria-live="polite">
            {step === 0 && (
              <>
                <div className="mb-6 flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold/20 bg-gold/10 text-gold"><Scissors size={18} /></span>
                  <div><h2 className="font-display text-xl sm:text-2xl">Escolha o serviço</h2><p className="mt-1 text-sm text-cream/50">Encontre o cuidado certo para a sua visita.</p></div>
                </div>
                {catalogLoading ? (
                  <div role="status" aria-live="polite" className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-xl border border-line bg-card text-sm text-cream/50">
                    <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-gold motion-reduce:animate-none" />
                    <span>A carregar serviços…</span>
                  </div>
                ) : catalogError ? (
                  <div role="alert" className="flex min-h-36 flex-col items-center justify-center gap-4 rounded-xl border border-line bg-card p-5 text-center">
                    <p className="max-w-sm text-sm leading-relaxed text-cream/60">{catalogError}</p>
                    <button type="button" onClick={() => setCatalogRetry((current) => current + 1)} className="btn-ghost min-h-11 px-4">Tentar novamente</button>
                  </div>
                ) : services.length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {services.map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        aria-pressed={serviceId === item.id}
                        onClick={() => selectService(item)}
                        className={`group flex min-h-28 w-full items-center gap-3 rounded-xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${serviceId === item.id ? 'border-gold bg-gold/5 shadow-gold' : 'border-line bg-card hover:border-gold/40'}`}
                      >
                        <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-lg border border-gold/20 bg-gold/10 text-gold">
                          {item.imageUrl ? <Photo src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" /> : <Scissors size={18} />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-cream">{item.name}</div>
                          <div className="mt-1 line-clamp-2 text-xs leading-relaxed text-cream/50">{item.description}</div>
                          <div className="mt-2 text-xs text-cream/40">{item.durationMin || 30} minutos</div>
                        </div>
                        <span className="whitespace-nowrap font-display text-sm gold-text">{item.priceMt} MT</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div role="status" className="grid min-h-36 place-items-center rounded-xl border border-line bg-card p-5 text-center text-sm text-cream/55">Nenhum serviço está disponível para marcação de momento.</div>
                )}
              </>
            )}

            {step === 1 && (
              <>
                <div className="mb-6 flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold/20 bg-gold/10 text-gold"><UserIc size={18} /></span>
                  <div><h2 className="font-display text-xl sm:text-2xl">Escolha o barbeiro</h2><p className="mt-1 text-sm text-cream/50">Selecione quem vai cuidar do seu corte.</p></div>
                </div>
                {catalogLoading ? (
                  <div role="status" aria-live="polite" className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-xl border border-line bg-card text-sm text-cream/50">
                    <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-gold motion-reduce:animate-none" />
                    <span>A carregar barbeiros…</span>
                  </div>
                ) : catalogError ? (
                  <div role="alert" className="flex min-h-36 flex-col items-center justify-center gap-4 rounded-xl border border-line bg-card p-5 text-center">
                    <p className="max-w-sm text-sm leading-relaxed text-cream/60">{catalogError}</p>
                    <button type="button" onClick={() => setCatalogRetry((current) => current + 1)} className="btn-ghost min-h-11 px-4">Tentar novamente</button>
                  </div>
                ) : barbers.length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {barbers.map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        aria-pressed={barberId === item.id}
                        onClick={() => selectBarber(item)}
                        className={`flex min-h-24 w-full items-center gap-3 rounded-xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${barberId === item.id ? 'border-gold bg-gold/5 shadow-gold' : 'border-line bg-card hover:border-gold/40'}`}
                      >
                        <Photo src={item.user?.avatarUrl} alt={item.user?.name || 'Barbeiro'} className="h-14 w-14 shrink-0 rounded-full border border-gold/20 bg-gold/10 object-cover" fallback={<span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-gold/20 bg-gold/10 text-gold"><UserIc size={18} /></span>} />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-medium">{item.user?.name}</div>
                          <div className="mt-1 truncate text-xs text-cream/50">{item.specialty || item.title}</div>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 text-sm text-gold"><Star size={14} /> {item.rating?.toFixed(1)} <span className="text-muted">({item.reviewsCount})</span></span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div role="status" className="grid min-h-36 place-items-center rounded-xl border border-line bg-card p-5 text-center text-sm text-cream/55">Nenhum barbeiro está disponível para marcação de momento.</div>
                )}
              </>
            )}

            {step === 2 && (
              <>
                <div className="mb-6 flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold/20 bg-gold/10 text-gold"><Clock size={18} /></span>
                  <div><h2 className="font-display text-xl sm:text-2xl">Data e hora</h2><p className="mt-1 text-sm text-cream/50">Escolha quando prefere passar pela barbearia.</p></div>
                </div>
                <label htmlFor="booking-date" className="mb-2 block text-sm font-medium">Data da visita</label>
                <input id="booking-date" type="date" value={date} min={new Date().toISOString().slice(0, 10)} onChange={(event) => setDate(event.target.value)} className="mb-6 min-h-12 w-full rounded-xl border border-line bg-card px-4 text-cream [color-scheme:dark] focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 sm:max-w-xs" />
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium">Horários disponíveis</span>
                  <span className="text-xs text-cream/40">Hora local</span>
                </div>
                <div role="group" aria-label="Horários disponíveis" className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                  {times.map((slot) => <Chip key={slot} label={slot} active={time === slot} onClick={() => selectTimeSlot(slot)} />)}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className="mb-6 flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold/20 bg-gold/10 text-gold"><Calendar size={18} /></span>
                  <div><h2 className="font-display text-xl sm:text-2xl">Tudo certo?</h2><p className="mt-1 text-sm text-cream/50">Reveja os detalhes antes de confirmar.</p></div>
                </div>
                <dl className="divide-y divide-line/60 rounded-xl border border-line bg-card">
                  {[
                    ['Serviço', service?.name || 'Por selecionar'],
                    ['Barbeiro', barber?.user?.name || 'Por selecionar'],
                    ['Data', formattedDate],
                    ['Hora', time],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-start justify-between gap-4 px-4 py-3 text-sm">
                      <dt className="shrink-0 text-cream/50">{label}</dt><dd className="text-right font-medium">{value}</dd>
                    </div>
                  ))}
                  <div className="flex items-center justify-between px-4 py-4"><dt className="text-sm text-cream/50">Total</dt><dd className="font-display text-xl gold-text">{service?.priceMt} MT</dd></div>
                </dl>
                <label htmlFor="booking-notes" className="mb-2 mt-5 block text-sm font-medium">Observações <span className="font-normal text-cream/45">(opcional)</span></label>
                <textarea id="booking-notes" value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={500} className="min-h-24 w-full resize-y rounded-xl border border-line bg-card p-3 text-sm text-cream placeholder:text-cream/35 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20" placeholder="Preferências de corte, produtos ou outros detalhes…" />
                <p className="mt-1 text-right text-xs text-cream/35">{notes.length}/500</p>
              </>
            )}
          </section>

          <div className="mt-5 flex items-center justify-between gap-3">
            <button type="button" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0} className="btn-ghost min-h-12 disabled:cursor-not-allowed disabled:opacity-40">← Voltar</button>
            {step < 3 ? (
              <button type="button" onClick={continueToNextStep} disabled={!canNext} className="btn-gold inline-flex min-h-12 items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50">Continuar <Arrow size={18} /></button>
            ) : (
              <button type="button" onClick={confirm} disabled={saving} className="btn-gold inline-flex min-h-12 items-center gap-2 disabled:cursor-not-allowed disabled:opacity-60">{saving ? 'A confirmar…' : <>Confirmar marcação <Arrow size={18} /></>}</button>
            )}
          </div>
        </div>

        <aside className="surface p-5 lg:sticky lg:top-6" aria-label="Resumo da marcação">
          <p className="eyebrow mb-2">O seu resumo</p>
          <h2 className="font-display text-xl">A sua visita</h2>
          <div className="my-5 h-px bg-line" />
          <dl className="space-y-4 text-sm">
            <div><dt className="mb-1 text-xs text-cream/45">SERVIÇO</dt><dd className="font-medium">{service?.name || 'Selecione um serviço'}</dd></div>
            <div><dt className="mb-1 text-xs text-cream/45">BARBEIRO</dt><dd className="font-medium">{barber?.user?.name || 'Escolha o seu profissional'}</dd></div>
            <div><dt className="mb-1 text-xs text-cream/45">DATA E HORA</dt><dd className="font-medium">{date && time ? `${formattedDate} · ${time}` : 'Escolha a data e o horário'}</dd></div>
            {service && <div><dt className="mb-1 text-xs text-cream/45">DURAÇÃO</dt><dd className="font-medium">{service.durationMin || 30} minutos</dd></div>}
          </dl>
          <div className="my-5 h-px bg-line" />
          <div className="flex items-center justify-between gap-3"><span className="text-sm text-cream/55">Total estimado</span><span className="font-display text-xl gold-text">{service ? `${service.priceMt} MT` : '—'}</span></div>
          <p className="mt-5 text-xs leading-relaxed text-cream/40">A marcação será confirmada após submeter o pedido.</p>
        </aside>
      </div>

      <div className="divider mt-10"><Diamond size={10} className="text-gold/50" /></div>
    </main>
  );
}
