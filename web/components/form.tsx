'use client';
import { useState } from 'react';
import { uploadImage } from '../lib/upload';

/* ---------- Campo com ícone + etiqueta + valor (estilo do mockup) ---------- */
export function Field({ icon: Ic, label, value, onChange, type = 'text', placeholder, hint }: any) {
  return (
    <label className="block bg-card border border-line rounded-xl px-3.5 py-2.5 transition-colors focus-within:border-gold/60 focus-within:bg-[#15151A]">
      <div className="flex items-center gap-2.5">
        {Ic && <Ic size={17} className="text-gold/70 shrink-0" />}
        <div className="flex-1 min-w-0">
          <div className="text-[10px] text-cream/40 tracking-wide">{label}</div>
          <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
            className="w-full bg-transparent text-cream text-sm outline-none placeholder:text-cream/25 mt-0.5" />
        </div>
      </div>
      {hint && <div className="text-[10px] text-cream/30 mt-1 ml-[27px]">{hint}</div>}
    </label>
  );
}

/* ---------- Senha com olho ---------- */
export function PasswordField({ icon: Ic, label, value, onChange, placeholder }: any) {
  const [show, setShow] = useState(false);
  return (
    <label className="block bg-card border border-line rounded-xl px-3.5 py-2.5 transition-colors focus-within:border-gold/60 focus-within:bg-[#15151A]">
      <div className="flex items-center gap-2.5">
        {Ic && <Ic size={17} className="text-gold/70 shrink-0" />}
        <div className="flex-1 min-w-0">
          <div className="text-[10px] text-cream/40 tracking-wide">{label}</div>
          <input type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
            className="w-full bg-transparent text-cream text-sm outline-none placeholder:text-cream/25 mt-0.5" />
        </div>
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ocultar senha' : 'Ver senha'}
          className="text-cream/40 hover:text-gold transition shrink-0">
          {show
            ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" /><path d="M9.4 5.2A9.5 9.5 0 0112 5c5 0 9 4.5 9 7a12 12 0 01-2.4 3.3M6.3 6.6C3.9 8.2 3 10.5 3 12c0 2.5 4 7 9 7a9.6 9.6 0 003.9-.8" /></svg>
            : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 12s3.6-7 9-7 9 7 9 7-3.6 7-9 7-9-7-9-7z" /><circle cx="12" cy="12" r="2.6" /></svg>}
        </button>
      </div>
    </label>
  );
}

/* ---------- Telefone com indicativo ---------- */
export function PhoneField({ icon: Ic, label = 'Telefone / WhatsApp', value, onChange, code = '+258', onCode }: any) {
  const codes = ['+258', '+351', '+27', '+55', '+244'];
  return (
    <label className="block bg-card border border-line rounded-xl px-3.5 py-2.5 transition-colors focus-within:border-gold/60 focus-within:bg-[#15151A]">
      <div className="flex items-center gap-2.5">
        {Ic && <Ic size={17} className="text-gold/70 shrink-0" />}
        <div className="flex-1 min-w-0">
          <div className="text-[10px] text-cream/40 tracking-wide">{label}</div>
          <div className="flex items-center gap-2 mt-0.5">
            <select value={code} onChange={(e) => onCode?.(e.target.value)}
              className="bg-transparent text-cream text-sm outline-none border-r border-line pr-2 cursor-pointer">
              {codes.map((c) => <option key={c} value={c} className="bg-card">{c}</option>)}
            </select>
            <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="84 123 4567"
              className="flex-1 bg-transparent text-cream text-sm outline-none placeholder:text-cream/25" />
          </div>
        </div>
      </div>
    </label>
  );
}

/* ---------- Lista pendente ---------- */
export function SelectField({ icon: Ic, label, value, onChange, options, placeholder = '—' }: any) {
  return (
    <label className="block bg-card border border-line rounded-xl px-3.5 py-2.5 transition-colors focus-within:border-gold/60">
      <div className="flex items-center gap-2.5">
        {Ic && <Ic size={17} className="text-gold/70 shrink-0" />}
        <div className="flex-1 min-w-0">
          <div className="text-[10px] text-cream/40 tracking-wide">{label}</div>
          <select value={value} onChange={(e) => onChange(e.target.value)}
            className="w-full bg-transparent text-cream text-sm outline-none mt-0.5 cursor-pointer">
            <option value="" className="bg-card">{placeholder}</option>
            {options.map((o: any) => (
              <option key={o.value ?? o} value={o.value ?? o} className="bg-card">{o.label ?? o}</option>
            ))}
          </select>
        </div>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-cream/30 shrink-0"><path d="M6 9l6 6 6-6" /></svg>
      </div>
    </label>
  );
}

/* ---------- Interruptor ---------- */
export function Toggle({ on, onClick, label, hint }: any) {
  return (
    <div className="flex items-center justify-between bg-card border border-line rounded-xl px-4 py-3">
      <div>
        <div className="text-sm text-cream/85">{label}</div>
        {hint && <div className="text-[10px] text-cream/35 mt-0.5">{hint}</div>}
      </div>
      <button type="button" onClick={onClick} role="switch" aria-checked={!!on}
        className={`w-12 h-7 rounded-full relative shrink-0 transition-colors duration-300 ${on ? 'bg-gold' : 'bg-white/10'}`}>
        <span className={`absolute top-1 w-5 h-5 rounded-full bg-ink transition-all duration-300 ${on ? 'left-6' : 'left-1'}`} />
      </button>
    </div>
  );
}

/* ---------- Caixa de verificação ---------- */
export function Check({ on, onClick, children }: any) {
  return (
    <button type="button" onClick={onClick} className="flex items-start gap-2.5 text-left group">
      <span className={`w-[18px] h-[18px] rounded-[5px] border shrink-0 mt-0.5 grid place-items-center transition-all ${on ? 'bg-gold border-gold' : 'border-line group-hover:border-gold/50'}`}>
        {on && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0B0B0D" strokeWidth="3.2" strokeLinecap="round"><path d="M20 6L9 17l-5-5" /></svg>}
      </span>
      <span className="text-[12px] text-cream/55 leading-snug">{children}</span>
    </button>
  );
}

/* ---------- Cartões de opção (Tipo de Conta / Forma de Pagamento) ---------- */
export function OptionCards({ options, value, onChange, cols = 3 }: any) {
  return (
    <div className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
      {options.map((o: any) => {
        const on = value === o.value;
        const Ic = o.icon;
        return (
          <button key={o.value} type="button" onClick={() => onChange(o.value)}
            className={`rounded-xl border p-3 text-center transition-all duration-300 ${on ? 'border-gold bg-gold/10 shadow-gold' : 'border-line bg-card hover:border-gold/40'}`}>
            {Ic && <Ic size={20} className={`mx-auto ${on ? 'text-gold' : 'text-cream/50'}`} />}
            <div className={`text-[12px] font-medium mt-1.5 ${on ? 'text-goldHi' : 'text-cream/80'}`}>{o.label}</div>
            {o.hint && <div className="text-[9px] text-cream/35 mt-0.5 leading-tight">{o.hint}</div>}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Foto com botão de câmara ---------- */
export function PhotoField({ value, onChange, round = false, label = 'Foto', size = 88 }: any) {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    setErr(''); setLoading(true);
    try { onChange(await uploadImage(f)); } catch (x: any) { setErr(x?.message || 'Erro no upload'); }
    finally { setLoading(false); }
  }
  return (
    <div className="inline-block">
      <label className="relative block cursor-pointer group" style={{ width: size, height: size }}>
        <div className={`w-full h-full overflow-hidden border border-line bg-card grid place-items-center transition-colors group-hover:border-gold/50 ${round ? 'rounded-full' : 'rounded-xl'}`}>
          {value
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={value} alt={label} className="w-full h-full object-cover" />
            : <span className="text-[10px] text-cream/35 px-2 text-center">{loading ? 'A enviar…' : label}</span>}
        </div>
        <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-gold grid place-items-center border-2 border-ink">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#0B0B0D" strokeWidth="1.9"><path d="M3 8.5A2 2 0 015 6.5h1.6l1-1.6h4.8l1 1.6H19a2 2 0 012 2V17a2 2 0 01-2 2H5a2 2 0 01-2-2V8.5z" /><circle cx="12" cy="12.5" r="3" /></svg>
        </span>
        <input type="file" accept="image/*" className="hidden" onChange={onFile} disabled={loading} />
      </label>
      {err && <div className="text-[10px] text-bad mt-1 max-w-[120px]">{err}</div>}
    </div>
  );
}
