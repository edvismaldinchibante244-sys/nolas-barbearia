'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../lib/api';
import { hojeISO, maiuscula } from '../lib/format';
import { Arrow, ArrowLeft } from './icons';

const ORDEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Próximas quatro semanas em fita. Os dias em que a barbearia fecha não se podem escolher. */
export function FitaDias({ value, onChange, dias = 28 }: { value: string; onChange: (d: string) => void; dias?: number }) {
  const [horario, setHorario] = useState<any>(null); const fita = useRef<HTMLDivElement>(null);
  useEffect(() => { api.get('/settings').then((r) => setHorario(r.data?.openingHours || {})).catch(() => setHorario({})); }, []);
  const lista = useMemo(() => {
    const h = new Date(`${hojeISO()}T00:00:00`); const l = Array.from({ length: dias }, (_, i) => new Date(h.getFullYear(), h.getMonth(), h.getDate() + i));
    // uma data já marcada mais longe também tem de aparecer
    if (value && value > iso(l[l.length - 1])) l.push(new Date(`${value}T00:00:00`));
    return l;
  }, [dias, value]);
  const fechado = (d: Date) => !!horario && horario[ORDEM[d.getDay()]]?.open === false;
  // hoje encerrado: começa no primeiro dia aberto
  useEffect(() => {
    if (!horario || !value) return;
    if (fechado(new Date(`${value}T00:00:00`))) { const p = lista.find((d) => iso(d) >= value && !fechado(d)); if (p) onChange(iso(p)); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [horario]);
  useEffect(() => { const e = fita.current; const a = e?.querySelector<HTMLElement>('[aria-checked=true]'); if (e && a) e.scrollTo({ left: a.offsetLeft - e.clientWidth / 2 + a.clientWidth / 2, behavior: 'smooth' }); }, [value]);
  const andar = (s: number) => fita.current?.scrollBy({ left: s * fita.current.clientWidth * 0.8, behavior: 'smooth' });
  const mes = value ? maiuscula(new Date(`${value}T00:00:00`).toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' })) : '';
  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4"><p className="display text-xl font-medium">{mes}</p><div className="flex gap-2"><button type="button" onClick={() => andar(-1)} aria-label="Dias anteriores" className="icon-btn"><ArrowLeft size={12} /></button><button type="button" onClick={() => andar(1)} aria-label="Dias seguintes" className="icon-btn"><Arrow size={12} /></button></div></div>
      <div ref={fita} role="radiogroup" aria-label="Dia" className="no-scrollbar relative -mx-1 flex snap-x gap-2.5 overflow-x-auto px-1 py-1">{lista.map((d, i) => { const k = iso(d), on = k === value, f = fechado(d); return (
        <button key={k} type="button" role="radio" aria-checked={on} disabled={f} onClick={() => onChange(k)} aria-label={`${d.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' })}${f ? ', encerrado' : ''}`}
          className={`flex h-[104px] w-[74px] shrink-0 snap-start flex-col items-center justify-center rounded-2xl border transition-[background-color,border-color,color,transform] duration-300 ease-expo ${on ? 'border-gold bg-gold text-ink' : f ? 'cursor-not-allowed border-transparent text-cream/25' : 'border-line bg-card hover:-translate-y-0.5 hover:border-gold/60'}`}>
          <span className={`text-xs ${on ? 'font-semibold' : f ? '' : 'text-muted'}`}>{i === 0 ? 'Hoje' : d.toLocaleDateString('pt-PT', { weekday: 'short' }).replace('.', '').replace(/^./, (c) => c.toUpperCase()).slice(0, 3)}</span>
          <span className={`fig mt-1 text-[1.75rem] font-semibold leading-none ${f ? 'line-through decoration-1' : ''}`}>{d.getDate()}</span>
          <span className={`mt-2 text-[11px] ${on ? '' : f ? '' : 'text-muted'}`}>{f ? 'Fechado' : d.toLocaleDateString('pt-PT', { month: 'short' }).replace('.', '')}</span>
        </button>); })}</div>
    </div>
  );
}
