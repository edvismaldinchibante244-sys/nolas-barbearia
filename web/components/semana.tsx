'use client';
import { maisDias, mesmoDia } from '../lib/agenda';
import { dataLonga, maiuscula } from '../lib/format';
import { Arrow, ArrowLeft } from './icons';

const CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
/** Os sete dias da semana do dia escolhido, com um ponto por marcação. */
export function Semana({ dia, onDia, quantas }: { dia: Date; onDia: (d: Date) => void; quantas: (d: Date) => number }) {
  return (
    <div className="flex w-full items-center gap-2 max-sm:flex-wrap max-sm:justify-between">
      <button type="button" aria-label="Semana anterior" onClick={() => onDia(maisDias(dia, -7))} className="icon-btn !h-11 !w-11 !rounded-full"><ArrowLeft size={12} /></button>
      <div className="grid grid-cols-7 gap-1.5 max-sm:order-first max-sm:w-full sm:flex-1 sm:gap-2.5">{Array.from({ length: 7 }, (_, i) => maisDias(dia, i - ((dia.getDay() + 6) % 7))).map((d) => { const on = mesmoDia(d, dia), h = mesmoDia(d, new Date()), n = quantas(d); return (
        <button key={d.toDateString()} type="button" aria-pressed={on} aria-label={`${maiuscula(dataLonga(d))}, ${n} ${n === 1 ? 'marcação' : 'marcações'}`} onClick={() => onDia(d)} className={`flex min-h-[86px] flex-col items-center justify-center rounded-2xl border transition-colors duration-300 ${on ? 'border-gold bg-gold text-ink' : `hover:border-gold/60 ${h ? 'border-gold/45 text-goldHi' : 'border-line text-cream/80'}`}`}>
          <span className={`text-xs ${on ? 'font-semibold' : 'text-muted'}`}>{h ? 'Hoje' : CURTO[d.getDay()]}</span><span className="fig mt-1 text-2xl font-semibold leading-none">{d.getDate()}</span>
          <span className="mt-2 flex h-1.5 items-center gap-[3px]" aria-hidden>{Array.from({ length: Math.min(n, 4) }, (_, k) => <span key={k} className={`h-1.5 w-1.5 rounded-full ${on ? 'bg-ink' : 'bg-gold'}`} />)}</span>
        </button>); })}</div>
      <button type="button" aria-label="Semana seguinte" onClick={() => onDia(maisDias(dia, 7))} className="icon-btn !h-11 !w-11 !rounded-full"><Arrow size={12} /></button>
    </div>
  );
}
