'use client';
import { useEffect, useState } from 'react';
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
  const [time, setTime] = useState('15:00');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/services'), api.get('/barbers')]).then(([s, b]) => {
      setServices(s.data); setBarbers(b.data);
      setServiceId(s.data[0]?.id || ''); setBarberId(b.data[0]?.id || '');
    }).catch(() => setMsg('Não foi possível carregar os serviços agora. Tente novamente ou fale connosco.'));
  }, []);

  const service = services.find((s) => s.id === serviceId);
  const barber = barbers.find((b) => b.id === barberId);

  async function confirm() {
    setMsg(''); setSaving(true);
    try {
      await api.post('/bookings', { serviceId, barberId, date: new Date(date).toISOString(), time, notes });
      router.push('/cliente/historico');
    } catch (e: any) { setMsg(e?.response?.data?.message || 'Faça login primeiro.'); }
    finally { setSaving(false); }
  }

  const canNext = [!!serviceId, !!barberId, !!time && !!date, true][step];
  const Chip = ({ label, active, onClick }: any) => (
    <button onClick={onClick} className={`rounded-xl px-4 py-2.5 border text-sm transition ${active ? 'bg-gold-grad text-ink border-transparent font-semibold' : 'bg-card text-cream/80 border-line hover:border-gold/40'}`}>{label}</button>
  );

  return (
    <main className="min-h-screen max-w-3xl mx-auto px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Royal Cut · Beira</p>
          <h1 className="font-display text-3xl sm:text-4xl">O seu próximo corte começa aqui</h1>
          <p className="text-cream/55 text-sm mt-2">Escolha o serviço, o barbeiro e o horário que melhor lhe convém.</p>
        </div>
        <Link href="/cliente" className="text-sm text-gold hover:text-goldHi">← Voltar ao painel</Link>
      </div>

      {/* passos */}
      <div className="flex items-center gap-1 mt-8">
        {steps.map((t, i) => (
          <div key={t} className="flex items-center gap-1 flex-1 last:flex-none">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full grid place-items-center text-xs font-semibold transition ${i < step ? 'bg-gold/20 text-gold border border-gold/40' : i === step ? 'bg-gold-grad text-ink' : 'border border-line text-cream/40'}`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className={`text-xs hidden sm:block ${i === step ? 'text-cream' : 'text-cream/40'}`}>{t}</span>
            </div>
            {i < 3 && <div className={`h-px flex-1 ${i < step ? 'bg-gold/40' : 'bg-line'}`} />}
          </div>
        ))}
      </div>

      {msg && <div role="alert" className="bg-bad/10 text-bad text-sm rounded-xl p-4 mt-6 border border-bad/20"><p>{msg}</p><Link href="/#contactos" className="inline-flex mt-2 underline underline-offset-4 hover:text-cream">Falar com a equipa</Link></div>}

      <section className="surface p-6 mt-6 min-h-[280px]">
        {step === 0 && (<>
          <h3 className="flex items-center gap-2 text-gold font-medium mb-4"><Scissors size={18} /> Escolha o Serviço</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {services.map((s) => (
              <button type="button" key={s.id} aria-pressed={serviceId === s.id} onClick={() => setServiceId(s.id)} className={`text-left rounded-xl border p-4 flex items-center gap-3 transition ${serviceId === s.id ? 'border-gold bg-gold/5 shadow-gold' : 'border-line bg-card hover:border-gold/40'}`}>
                <div className="w-14 h-14 rounded-lg bg-gold/10 border border-gold/20 grid place-items-center text-gold overflow-hidden shrink-0">
                  {s.imageUrl ? <Photo src={s.imageUrl} alt={s.name} className="w-full h-full object-cover" /> : <Scissors size={18} />}
                </div>
                <div className="flex-1 min-w-0"><div className="font-medium">{s.name}</div><div className="text-xs text-cream/50 mt-1 line-clamp-2">{s.description}</div><div className="text-[11px] text-cream/35 mt-2">{s.durationMin || 30} minutos</div></div>
                <span className="font-display gold-text whitespace-nowrap">{s.priceMt} MT</span>
              </button>
            ))}
          </div>
        </>)}

        {step === 1 && (<>
          <h3 className="flex items-center gap-2 text-gold font-medium mb-4"><UserIc size={18} /> Escolha o Barbeiro</h3>
          <div className="space-y-3">
            {barbers.map((b) => (
              <button type="button" key={b.id} aria-pressed={barberId === b.id} onClick={() => setBarberId(b.id)} className={`w-full text-left rounded-xl border p-4 flex items-center gap-3 transition ${barberId === b.id ? 'border-gold bg-gold/5 shadow-gold' : 'border-line bg-card hover:border-gold/40'}`}>
                <Photo src={b.user?.avatarUrl} alt={b.user?.name || 'Barbeiro'} className="w-14 h-14 rounded-full bg-gold/10 border border-gold/20 object-cover shrink-0" fallback={<div className="w-14 h-14 rounded-full bg-gold/10 border border-gold/20 grid place-items-center text-gold"><UserIc size={18} /></div>} />
                <div className="flex-1 min-w-0"><div className="font-medium">{b.user?.name}</div><div className="text-xs text-cream/50 mt-1">{b.specialty || b.title}</div></div>
                <span className="text-gold text-sm inline-flex items-center gap-1"><Star size={14} /> {b.rating?.toFixed(1)} <span className="text-muted">({b.reviewsCount})</span></span>
              </button>
            ))}
          </div>
        </>)}

        {step === 2 && (<>
          <h3 className="flex items-center gap-2 text-gold font-medium mb-4"><Clock size={18} /> Selecione a Data e Hora</h3>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="bg-card border border-line rounded-xl p-2.5 mb-5 text-cream [color-scheme:dark]" />
          <div className="text-xs text-cream/50 mb-2">Horários Disponíveis</div>
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">{times.map((t) => <Chip key={t} label={t} active={time === t} onClick={() => setTime(t)} />)}</div>
        </>)}

        {step === 3 && (<>
          <h3 className="flex items-center gap-2 text-gold font-medium mb-4"><Calendar size={18} /> Confirme os detalhes</h3>
          <div className="rounded-xl border border-line bg-card divide-y divide-line/60">
            {[['Serviço', service?.name], ['Barbeiro', barber?.user?.name], ['Data', new Date(date).toLocaleDateString('pt-PT', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })], ['Hora', time]].map(([k, v]) => (
              <div key={k} className="flex justify-between px-4 py-3 text-sm"><span className="text-cream/50">{k}</span><span className="font-medium">{v}</span></div>
            ))}
            <div className="flex justify-between px-4 py-3"><span className="text-cream/50">Total</span><span className="font-display text-lg gold-text">{service?.priceMt} MT</span></div>
          </div>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full bg-card border border-line rounded-xl p-3 mt-4 min-h-20" placeholder="Observação (opcional) — ex.: preferências de corte, produtos, etc." />
        </>)}
      </section>

      <div className="flex justify-between mt-6">
        <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="btn-ghost disabled:opacity-40">← Voltar</button>
        {step < 3 ? (
          <button onClick={() => setStep((s) => s + 1)} disabled={!canNext} className="btn-gold inline-flex items-center gap-2 disabled:opacity-50">Próximo <Arrow size={18} /></button>
        ) : (
          <button onClick={confirm} disabled={saving} className="btn-gold inline-flex items-center gap-2 disabled:opacity-60">{saving ? 'A confirmar...' : <>Confirmar Marcação <Arrow size={18} /></>}</button>
        )}
      </div>
      <div className="divider mt-10"><Diamond size={10} className="text-gold/50" /></div>
    </main>
  );
}
