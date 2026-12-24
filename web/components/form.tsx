'use client';
import { useId, useState } from 'react';
import { Guilhoche } from './guilhoche';
import { uploadImage } from '../lib/upload';
import { Camera, Check as CheckIc, ChevronDown, Eye, EyeOff, Minus, Plus, Search, Spinner, type IconType } from './icons';

type Base = { icon?: IconType; label: string; hint?: string; error?: string };

function Moldura({ id, label, hint, error, icon: Ic, tipo = '', children }: Base & { id: string; tipo?: string; children: React.ReactNode }) {
  return (
    <div className={`campo min-w-0 ${tipo}`}>
      <label htmlFor={id} className="label">{label}</label>
      <div className={`control ${error ? '!border-bad' : ''}`}>{Ic && <Ic size={14} className="text-gold/80" />}{children}</div>
      {error ? <p id={`${id}-e`} role="alert" className="mt-2 text-sm text-bad">{error}</p> : hint && <p className="hint">{hint}</p>}
    </div>
  );
}

/* ---------- Texto, número, data ---------- */
export function Field({ icon, label, value, onChange, type = 'text', placeholder, hint, error, nobre, ...resto }: Base & {
  /** o nome do que se está a criar, na letra dos títulos */ nobre?: boolean; value: string; onChange?: (v: string) => void; type?: string; placeholder?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'>) {
  const id = useId();
  return (
    <Moldura {...{ id, label, hint, error, icon }} tipo={nobre ? 'nobre' : ''}>
      <input id={id} type={type} value={value} onChange={(e) => onChange?.(e.target.value)} placeholder={placeholder}
        readOnly={!onChange} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} {...resto} className={onChange ? '' : '!text-muted'} />
    </Moldura>
  );
}

/** Dinheiro ou percentagem: número enorme e a unidade ao lado. */
export function ValorField({ label, value, onChange, unidade = 'MT', placeholder = '0', hint }: { label: string; value: string; onChange: (v: string) => void; unidade?: string; placeholder?: string; hint?: string }) {
  const id = useId();
  return (
    <Moldura {...{ id, hint }} label={label.replace(/ \(.*\)$/, '')} tipo="valor">
      <input id={id} aria-label={label} inputMode="numeric" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      <span aria-hidden className="fig shrink-0 text-[1.6rem] font-semibold text-gold">{unidade}</span>
    </Moldura>
  );
}

/** Quantidades: menos, o número, mais. Também se pode escrever. */
export function Contador({ label, value, onChange, passo = 1, min = 0, unidade, hint }: { label: string; value: string; onChange: (v: string) => void; passo?: number; min?: number; unidade?: string; hint?: string }) {
  const id = useId(); const n = Number(value.replace(/\D/g, '')) || 0;
  const mudar = (d: number) => onChange(String(Math.max(min, d > 0 ? Math.floor(n / passo) * passo + passo : Math.ceil(n / passo) * passo - passo)));
  const bt = 'grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-gold/50 text-goldHi transition-colors duration-300 hover:border-gold hover:bg-gold hover:text-ink disabled:pointer-events-none disabled:opacity-30';
  return (
    <div className="campo min-w-0"><label htmlFor={id} className="label">{label.replace(/ \(.*\)$/, '')}</label>
      <div className="flex min-h-[96px] items-center gap-4">
        <button type="button" data-muda onClick={() => mudar(-1)} disabled={n <= min} aria-label="Menos" className={bt}><Minus size={15} /></button>
        <span className="flex min-w-0 items-baseline justify-center gap-2"><input id={id} aria-label={label} inputMode="numeric" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} placeholder="0" style={{ width: `${Math.max(1, value.length) + 0.4}ch` }} className="fig min-w-0 max-w-[5ch] bg-transparent text-center text-[2.9rem] font-bold leading-none tracking-tighter text-cream outline-none placeholder:text-cream/30 focus-visible:text-goldHi" />{unidade && <span aria-hidden className="shrink-0 text-lg text-cream/70">{unidade}</span>}</span>
        <button type="button" data-muda onClick={() => mudar(1)} aria-label="Mais" className={bt}><Plus size={15} /></button>
      </div>{hint && <p className="hint">{hint}</p>}</div>
  );
}

/** Poucas opções: todas à vista, em vez de escondidas numa lista. */
export function Escolhas({ label, value, onChange, options, hint }: { label: string; value: string; onChange: (v: string) => void; options: string[]; hint?: string }) {
  const id = useId();
  return (
    <div className="campo min-w-0"><p id={id} className="label">{label}</p>
      <div role="radiogroup" aria-labelledby={id} className="mt-3.5 flex flex-wrap gap-2.5">{options.map((o) => { const on = o === value; return (
        <button key={o} type="button" role="radio" aria-checked={on} onClick={() => onChange(o)} className={`inline-flex min-h-[54px] items-center gap-2.5 rounded-full border-2 px-6 text-base font-semibold transition-colors duration-300 ${on ? 'border-gold bg-gold text-ink' : 'border-[#34322E] text-cream/85 hover:border-gold/70 hover:text-goldHi'}`}>{on && <CheckIc size={12} />}{o}</button>); })}</div>
      {hint && <p className="hint">{hint}</p>}</div>
  );
}

/* ---------- Senha ---------- */
export function PasswordField({ icon, label, value, onChange, placeholder, hint, error, autoComplete }: Base & { value: string; onChange: (v: string) => void; placeholder?: string; autoComplete?: string }) {
  const [ver, setVer] = useState(false); const id = useId();
  return (
    <Moldura {...{ id, label, hint, error, icon }}>
      <input id={id} type={ver ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete={autoComplete} aria-invalid={!!error} />
      <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? 'Ocultar senha' : 'Mostrar senha'} className="-mr-2 grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:text-gold">
        {ver ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
    </Moldura>
  );
}

/* ---------- Telefone com indicativo ---------- */
export function PhoneField({ icon, label = 'Telefone / WhatsApp', value, onChange, code = '+258', onCode, error }: Partial<Base> & { value: string; onChange: (v: string) => void; code?: string; onCode?: (v: string) => void }) {
  const id = useId();
  const codes = ['+258', '+351', '+27', '+55', '+244'];
  if (!codes.includes(code)) codes.push(code);
  return (
    <Moldura {...{ id, label, error, icon }}>
      <span className="relative flex shrink-0 items-center border-r border-line pr-3">
        <select aria-label="Indicativo do país" value={code} onChange={(e) => onCode?.(e.target.value)} className="!w-auto cursor-pointer !pr-4">
          {codes.map((c) => <option key={c} value={c} className="bg-card">{c}</option>)}
        </select>
        <ChevronDown size={9} className="pointer-events-none absolute right-3 text-muted" />
      </span>
      <input id={id} type="tel" inputMode="tel" autoComplete="tel-national" value={value} onChange={(e) => onChange(e.target.value)} placeholder="84 123 4567" aria-invalid={!!error} />
    </Moldura>
  );
}

/* ---------- Lista ---------- */
export function SelectField({ icon, label, value, onChange, options, placeholder = 'Selecionar', hint, error }: Base & { value: string; onChange: (v: string) => void; options: (string | { value: string; label: string })[]; placeholder?: string }) {
  const id = useId();
  return (
    <Moldura {...{ id, label, hint, error, icon }}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="cursor-pointer">
        <option value="" className="bg-card">{placeholder}</option>
        {options.map((o) => { const v = typeof o === 'string' ? { value: o, label: o } : o; return <option key={v.value} value={v.value} className="bg-card">{v.label}</option>; })}
      </select>
      <ChevronDown size={11} className="pointer-events-none text-muted" />
    </Moldura>
  );
}

export function TextArea({ label, value, onChange, placeholder, rows = 4 }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  const id = useId();
  return (
    <div><label htmlFor={id} className="label">{label}</label>
      <textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="mt-1 block w-full resize-y rounded-[20px] border-2 border-[#34322E] bg-transparent p-5 text-lg leading-relaxed outline-none transition-colors placeholder:text-cream/40 hover:border-[#5E564A] focus:border-gold" /></div>
  );
}

/* ---------- Pesquisa de listas ---------- */
export function SearchField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <label className="control !min-h-[44px] sm:w-72"><span className="sr-only">{label}</span><Search size={13} className="text-muted" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} className="!py-2.5" /></label>
  );
}

/* ---------- Interruptor ---------- */
export function Switch({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={!!on} aria-label={label} onClick={onClick} className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors duration-300 ${on ? 'border-gold bg-gold' : 'border-line bg-ink'}`}>
      <span className={`absolute left-1 top-1/2 h-[18px] w-[18px] -translate-y-1/2 rounded-full transition-all duration-300 ease-expo ${on ? 'translate-x-5 bg-ink' : 'bg-muted'}`} />
    </button>
  );
}
export function Toggle({ on, onClick, label, hint }: { on: boolean; onClick: () => void; label: string; hint?: string }) {
  return (
    <div className="interruptor flex items-center justify-between gap-5 rounded-xl border border-line px-4 py-3.5">
      <div><div className="text-[15px] font-medium">{label}</div>{hint && <div className="mt-0.5 text-xs text-muted">{hint}</div>}</div>
      <Switch on={on} onClick={onClick} label={label} />
    </div>
  );
}

/* ---------- Caixa de verificação ---------- */
export function Check({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" role="checkbox" aria-checked={on} onClick={onClick} className="group flex items-start gap-3 py-1 text-left">
      <span className={`mt-px grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors ${on ? 'border-gold bg-gold text-ink' : 'border-[#3a3a40] group-hover:border-gold/60'}`}>{on && <CheckIc size={11} />}</span>
      <span className="text-[13px] leading-snug text-cream/75">{children}</span>
    </button>
  );
}

/* ---------- Cartões de opção ---------- */
export function OptionCards({ options, value, onChange, cols = 3, label }: { options: { value: string; label: string; hint?: string; icon?: IconType }[]; value: string; onChange: (v: string) => void; cols?: number; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
      {options.map(({ value: v, label: l, hint, icon: Ic }) => {
        const on = value === v;
        return (
          <button key={v} type="button" role="radio" aria-checked={on} onClick={() => onChange(v)} className={`flex min-h-[132px] flex-col items-start justify-between rounded-[22px] border-2 p-5 text-left transition-colors duration-300 ${on ? 'border-gold bg-gold text-ink' : 'border-[#34322E] text-cream hover:border-gold/70'}`}>
            {Ic && <Ic size={26} className={on ? '' : 'text-gold'} />}
            <span><span className="block text-lg font-semibold leading-tight">{l}</span>{hint && <span className={`mt-1 block text-sm leading-tight ${on ? '' : 'text-muted'}`}>{hint}</span>}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Partes dos formulários grandes ---------- */
export function Grupo({ titulo, texto, children }: { titulo: string; texto?: string; children: React.ReactNode }) {
  return <section data-capitulo={titulo} className="scroll-mt-6"><h3 className="display text-[1.9rem] font-medium leading-tight text-goldHi sm:text-[2.2rem]">{titulo}</h3>{texto && <p className="mt-2 text-[15px] leading-relaxed text-cream/70">{texto}</p>}<div className="mt-7 space-y-8">{children}</div></section>;
}
/** Botões de escolha rápida para um valor. */
export function Rapidos({ label, options, value, onChange }: { label: string; options: [string, string][]; value: string; onChange: (v: string) => void }) {
  return <div role="group" aria-label={label} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0,1fr))` }}>{options.map(([t, v]) => { const on = value === v; return <button key={t} type="button" aria-pressed={on} onClick={() => onChange(v)} className={`num min-h-[54px] rounded-full border-2 px-1 text-[15px] font-semibold transition-colors duration-300 ${on ? 'border-gold bg-gold text-ink' : 'border-[#34322E] text-cream/85 hover:border-gold/70 hover:text-goldHi'}`}>{t}</button>; })}</div>;
}
/** Zona larga para juntar uma foto: tocar ou arrastar. */
export function FotoZona({ value, onChange, label = 'Foto', texto, arco = false }: { value?: string; onChange: (url: string) => void; label?: string; texto: string; arco?: boolean }) {
  const [a, setA] = useState(false); const [err, setErr] = useState(''); const [sobre, setSobre] = useState(false);
  async function enviar(f?: File) {
    if (!f || a) return; setErr(''); setA(true);
    try { onChange(await uploadImage(f)); } catch (x: any) { setErr(x?.response?.data?.message || 'Não foi possível enviar a foto.'); } finally { setA(false); }
  }
  return (
    <div>
      <label onDragOver={(e) => { e.preventDefault(); setSobre(true); }} onDragLeave={() => setSobre(false)} onDrop={(e) => { e.preventDefault(); setSobre(false); enviar(e.dataTransfer.files[0]); }}
        className={`group relative isolate flex min-h-[210px] cursor-pointer items-stretch overflow-hidden rounded-[28px] transition-colors duration-500 focus-within:ring-2 focus-within:ring-goldHi focus-within:ring-offset-4 focus-within:ring-offset-panel ${sobre ? 'bg-goldHi text-ink' : value ? 'bg-card text-cream' : 'bg-gold text-ink hover:bg-goldHi'}`}>
        {!value && <Guilhoche className="-z-10 !text-ink" cx={330} cy={60} rx={190} ry={78} n={48} viewBox="0 0 400 210" opacity={0.3} />}
        <span className="flex min-w-0 flex-1 flex-col justify-between gap-6 p-6 sm:p-8"><span className={`grid h-14 w-14 place-items-center rounded-full transition-transform duration-500 ease-expo group-hover:scale-110 ${value && !sobre ? 'bg-gold text-ink' : 'bg-ink text-goldHi'}`}>{a ? <Spinner size={20} className="animate-spin" /> : <Camera size={20} />}</span>
          <span><span className="display block text-[2rem] font-medium leading-none sm:text-[2.4rem]">{sobre ? 'Largue aqui' : a ? 'A enviar' : value ? 'Trocar foto' : 'Juntar foto'}</span><span className={`mt-3 block text-[15px] leading-relaxed ${value && !sobre ? 'text-cream/75' : ''}`}>{texto}</span></span></span>
        {value && !a && <span className={`relative my-4 mr-4 block w-[38%] max-w-[190px] shrink-0 overflow-hidden ${arco ? 'arco' : 'rounded-[18px]'}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_22%] transition-transform duration-1000 ease-expo group-hover:scale-105" /></span>}
        <input type="file" accept="image/*" className="sr-only" aria-label={`Escolher ${label.toLowerCase()}`} disabled={a} onChange={(e) => { enviar(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      {value && !a && <button type="button" onClick={() => onChange('')} className="link mt-2 min-h-[44px]">Tirar a foto</button>}
      {err && <p role="alert" className="mt-2.5 text-sm text-bad">{err}</p>}
    </div>
  );
}

/* ---------- Foto ---------- */
export function PhotoField({ value, onChange, round = false, label = 'Foto', size = 88, vazio }: { /** o que mostrar sem foto */ vazio?: React.ReactNode; value?: string; onChange: (url: string) => void; round?: boolean; label?: string; size?: number }) {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    setErr(''); setLoading(true);
    try { onChange(await uploadImage(f)); } catch (x: any) { setErr(x?.response?.data?.message || 'Não foi possível enviar a foto.'); }
    finally { setLoading(false); e.target.value = ''; }
  }
  return (
    <div className="relative inline-block">
      <label className="group relative block cursor-pointer" style={{ width: size, height: size }}>
        <span className={`grid h-full w-full place-items-center overflow-hidden border border-line bg-ink transition-colors group-hover:border-gold/60 group-focus-within:border-gold ${round ? 'rounded-full' : 'rounded-xl'}`}>
          {loading ? <Spinner size={18} className="animate-spin text-gold" /> : value
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={value} alt={label} className="h-full w-full object-cover" />
            : vazio ?? <span className="px-2 text-center text-xs text-muted">{label}</span>}
        </span>
        <span className={`absolute grid place-items-center rounded-full border-2 border-panel bg-gold text-ink transition-transform duration-300 ease-expo group-hover:scale-110 ${size > 150 ? 'bottom-[4%] right-[4%] h-12 w-12' : '-bottom-1 -right-1 h-8 w-8'}`}><Camera size={size > 150 ? 17 : 12} /></span>
        <input type="file" accept="image/*" className="sr-only" aria-label={`Escolher ${label.toLowerCase()}`} onChange={onFile} disabled={loading} />
      </label>
      {err && <p role="alert" className={size > 150 ? 'absolute left-1/2 top-full z-10 mt-3 w-max max-w-[300px] -translate-x-1/2 rounded-xl border border-bad/40 bg-ink px-4 py-2.5 text-center text-sm text-bad' : 'mt-2 max-w-[160px] text-xs text-bad'}>{err}</p>}
    </div>
  );
}
