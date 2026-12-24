'use client';
import { useId } from 'react';

/** Código de 6 dígitos: seis casas à vista, um só campo por baixo (dá para colar e para o telemóvel preencher). */
export function CodigoField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-3 block text-[15px] font-medium text-cream/85">Código de verificação</label>
      <div className="group/c relative">
        <div aria-hidden className="grid grid-cols-6 gap-2 sm:gap-3">{Array.from({ length: 6 }, (_, i) => {
          const vez = i === Math.min(value.length, 5);
          return <span key={i} className={`fig grid h-[72px] place-items-center rounded-2xl border text-[2.1rem] font-semibold transition-colors sm:h-[88px] ${value[i] ? 'border-gold/70 bg-[#17140E] text-goldHi' : 'border-line bg-card'} ${vez ? 'group-focus-within/c:border-gold group-focus-within/c:shadow-[0_0_0_4px_rgba(211,172,91,.16)]' : ''}`}>{value[i] || ''}</span>;
        })}</div>
        <input id={id} value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" className="absolute inset-0 h-full w-full cursor-text opacity-0" />
      </div>
    </div>
  );
}
