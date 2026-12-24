'use client';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { hojeISO } from '../lib/format';
import { Notice, Rows } from './ui';

type Livres = { closed: boolean; times: string[] };

/** Horas livres vindas da API: já contam com o horário, a duração do serviço e as outras marcações. */
export function EscolherHora({ barberId, serviceId, date, bookingId, value, onChange, compacto }: {
  barberId: string; serviceId: string; date: string; bookingId?: string; value: string; onChange: (t: string) => void; compacto?: boolean;
}) {
  const [r, setR] = useState<Livres | null>(null); const [falhou, setFalhou] = useState(false);
  const valida = !!date && date >= hojeISO();
  useEffect(() => {
    setR(null); setFalhou(false);
    if (!valida || !barberId || !serviceId) return;
    let vivo = true;
    api.get('/availability', { params: { barberId, serviceId, date, bookingId } })
      .then(({ data }) => { if (vivo) setR(data); }).catch(() => { if (vivo) setFalhou(true); });
    return () => { vivo = false; };
  }, [barberId, serviceId, date, bookingId, valida]);
  // uma hora que deixou de estar livre não pode continuar escolhida
  useEffect(() => { if (value && r && !r.times.includes(value)) onChange(''); }, [r, value, onChange]);

  if (!valida) return null;
  if (falhou) return <Notice tone="bad">Não foi possível ver as horas livres. Escolha a data de novo.</Notice>;
  if (!r) return <Rows n={2} />;
  if (!r.times.length) return <p role="status" className="rounded-xl border border-line px-5 py-6 text-sm text-muted">{r.closed ? 'A barbearia está fechada neste dia. Escolha outra data.' : 'Já não há horas livres neste dia. Escolha outra data ou outro barbeiro.'}</p>;
  return (
    <div className={compacto ? 'space-y-5' : 'space-y-8'}>
      {([['Manhã', r.times.filter((t) => t < '12:00')], ['Tarde', r.times.filter((t) => t >= '12:00' && t < '17:00')], ['Fim do dia', r.times.filter((t) => t >= '17:00')]] as [string, string[]][]).filter(([, l]) => l.length).map(([n, l]) => (
        <div key={n}><p className="label">{n}</p><div role="radiogroup" aria-label={`Hora, ${n}`} className={compacto ? 'grid grid-cols-4 gap-2' : 'grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6'}>{l.map((t) => (
          <button key={t} type="button" role="radio" aria-checked={value === t} onClick={() => onChange(t)} className={`num rounded-xl border transition-[background-color,border-color,color,transform] duration-300 ease-expo ${compacto ? 'min-h-[44px] text-sm' : 'min-h-[58px] bg-card text-base font-medium hover:-translate-y-0.5'} ${value === t ? 'border-gold bg-gold font-semibold text-ink' : 'border-line hover:border-gold/60 hover:text-goldHi'}`}>{t}</button>
        ))}</div></div>
      ))}
    </div>
  );
}
