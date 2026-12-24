'use client';
import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { iniciais, ESTADO, type Tom } from '../lib/format';
import { Guilhoche } from './guilhoche';
import { Logo } from './logo';
import { Alert as AlertIc, CheckCircle, Close, Eye, Refresh, Spinner, Star, type IconType } from './icons';

/* ================= Página ================= */
/** `largo`: alinha com o menu do topo da área do cliente. */
export function Page({ children, narrow = false, largo = false }: { children: React.ReactNode; narrow?: boolean; largo?: boolean }) {
  return <div className={`enter mx-auto w-full pb-16 ${largo ? 'max-w-[1360px] px-4 pt-10 sm:px-8 lg:px-12 lg:pt-16' : `px-4 pt-7 sm:px-6 lg:px-10 lg:pt-10 ${narrow ? 'max-w-3xl' : 'max-w-[1280px]'}`}`}>{children}</div>;
}

export function PageHeader({ title, description, actions }: { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="display text-balance text-[2rem] font-medium leading-tight sm:text-[2.4rem]">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5 max-sm:w-full max-sm:[&>.btn-ghost]:flex-1 max-sm:[&>.btn-ghost]:px-3 max-sm:[&>.btn-gold]:flex-1 max-sm:[&>.btn-gold]:px-3">{actions}</div>}
    </header>
  );
}

/* ================= Painel ================= */
export function Panel({ title, action, children, className = '', flush = false }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string; flush?: boolean }) {
  return (
    <section className={`surface min-w-0 overflow-hidden ${className}`}>
      {title && (
        <div className="flex min-h-[64px] items-center justify-between gap-4 px-5 pt-2 sm:px-6">
          <h2 className="display text-lg font-medium">{title}</h2>
          {action}
        </div>
      )}
      <div className={flush ? '' : `px-5 pb-6 sm:px-6 ${title ? 'pt-2' : 'pt-6'}`}>{children}</div>
    </section>
  );
}

/* ================= Indicadores =================
   Uma só faixa dividida por linhas, em vez de quatro cartões soltos. */
export type Indicador = { label: string; value: React.ReactNode; icon?: IconType; note?: React.ReactNode; tone?: 'gold' | 'bad' | 'ok' };
export function Stats({ items, loading = false }: { items: Indicador[]; loading?: boolean }) {
  const cor = { gold: 'text-goldHi', bad: 'text-bad', ok: 'text-ok' };
  return (
    <dl className={`surface grid grid-cols-2 gap-px overflow-hidden bg-line ${items.length === 3 ? 'sm:grid-cols-3' : 'lg:grid-cols-4'}`}>
      {items.map(({ label, value, icon: Ic, note, tone }, i) => (
        <div key={label} className={`bg-card p-5 sm:p-6 ${items.length === 3 && i === 2 ? 'col-span-2 sm:col-span-1' : ''}`}>
          <dt className="flex items-center gap-2.5 text-[13px] text-muted">{Ic && <Ic size={14} className="text-gold" />}{label}</dt>
          <dd className={`fig mt-3 text-[1.35rem] font-semibold leading-none tracking-tight sm:text-[1.7rem] ${tone ? cor[tone] : ''}`}>
            {loading ? <span className="skeleton block h-7 w-24" /> : value}
          </dd>
          {note && <dd className="mt-2.5 text-xs text-muted">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}

/* ================= Etiquetas ================= */
const TONS: Record<Tom, string> = {
  ok: 'border-ok/30 text-ok', warn: 'border-warn/30 text-warn', bad: 'border-bad/30 text-bad', gold: 'border-gold/40 text-goldHi', neutral: 'border-line text-muted',
};
export function Badge({ tone = 'neutral', children }: { tone?: Tom; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${TONS[tone]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />{children}
    </span>
  );
}
export const BookingStatus = ({ status }: { status: string }) => {
  const e = ESTADO[status] || ESTADO.PENDING;
  return <Badge tone={e.tom}>{e.t}</Badge>;
};

export function Avatar({ name = '', src, size = 40 }: { name?: string; src?: string | null; size?: number }) {
  const [falhou, setFalhou] = useState(false);
  useEffect(() => setFalhou(false), [src]);
  return (
    <span className="grid shrink-0 place-items-center overflow-hidden rounded-full border border-gold/30 bg-gold/[.07] font-semibold text-goldHi" style={{ width: size, height: size, fontSize: size * 0.34 }}>
      {src && !falhou
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={src} alt="" className="h-full w-full object-cover" onError={() => setFalhou(true)} />
        : iniciais(name) || '—'}
    </span>
  );
}

/** Mostra a nota só quando existem avaliações; sem elas diz «Sem avaliações». */
export function Rating({ value, count }: { value?: number; count?: number }) {
  if (!count) return <span className="text-xs text-muted">Sem avaliações</span>;
  return <span className="num inline-flex items-center gap-1.5 text-sm"><Star size={12} className="text-gold" />{(value || 0).toFixed(1)}<span className="text-xs text-muted">({count})</span></span>;
}

/* ================= Vazio, erro, a carregar ================= */
export function Empty({ icon: Ic, title, children, action }: { icon: IconType; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="grid place-items-center px-6 py-14 text-center">
      <Ic size={26} className="text-gold/70" />
      <p className="mt-4 text-[15px] font-medium">{title}</p>
      {children && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
export function LoadError({ onRetry, what = 'estes dados' }: { onRetry: () => void; what?: string }) {
  return (
    <Empty icon={AlertIc} title={`Não foi possível carregar ${what}`} action={<button type="button" onClick={onRetry} className="btn-ghost btn-sm"><Refresh size={13} /> Tentar novamente</button>}>
      Confirme que a API está ligada e que a sua sessão ainda está ativa.
    </Empty>
  );
}
export function Rows({ n = 4 }: { n?: number }) {
  return <div className="space-y-px p-5" aria-label="A carregar" role="status">{Array.from({ length: n }, (_, i) => <div key={i} className="flex items-center gap-4 py-2.5"><span className="skeleton h-10 w-10 shrink-0 !rounded-full" /><span className="skeleton h-3.5 flex-1" /><span className="skeleton hidden h-3.5 w-24 sm:block" /></div>)}</div>;
}
/** Escolhe sozinho entre a carregar, erro, vazio e conteúdo. */
export function DataState({ q, empty, what, rows, children }: { q: { data: any; error: boolean; loading: boolean; reload: () => void }; empty: React.ReactNode; what?: string; rows?: number; children: React.ReactNode }) {
  if (q.loading) return <Rows n={rows} />;
  if (q.error && !q.data) return <LoadError onRetry={q.reload} what={what} />;
  if (!q.data || (Array.isArray(q.data) && !q.data.length)) return <>{empty}</>;
  return <>{children}</>;
}

/* ================= Mensagens ================= */
export function Notice({ tone, children }: { tone: 'ok' | 'bad'; children: React.ReactNode }) {
  const Ic = tone === 'ok' ? CheckCircle : AlertIc;
  return (
    <div role={tone === 'ok' ? 'status' : 'alert'} className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed ${tone === 'ok' ? 'border-ok/25 bg-ok/[.07] text-ok' : 'border-bad/25 bg-bad/[.07] text-bad'}`}>
      <Ic size={14} className="mt-1" /><div className="min-w-0">{children}</div>
    </div>
  );
}

/** Confirmação breve no canto do ecrã. Uso: const [toast, notify] = useToast(); */
export function useToast(): [React.ReactNode, (t: string, tone?: 'ok' | 'bad') => void] {
  const [m, setM] = useState<{ t: string; tone: 'ok' | 'bad'; k: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const notify = useCallback((t: string, tone: 'ok' | 'bad' = 'ok') => {
    clearTimeout(timer.current); setM({ t, tone, k: Date.now() });
    timer.current = setTimeout(() => setM(null), tone === 'ok' ? 3800 : 6500);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  const Ic = m?.tone === 'bad' ? AlertIc : CheckCircle;
  return [
    <div key="toast" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-20 z-[80] flex justify-center lg:inset-x-auto lg:bottom-8 lg:right-8">
      {m && <div key={m.k} className="enter-pop pointer-events-auto flex max-w-md items-center gap-3 rounded-xl border border-line bg-cardHi px-4 py-3.5 text-sm shadow-float"><Ic size={15} className={m.tone === 'bad' ? 'text-bad' : 'text-ok'} />{m.t}</div>}
    </div>, notify,
  ];
}

/* ================= Diálogos ================= */
function useDialog(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const fechar = useRef(onClose); fechar.current = onClose;
  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    const focaveis = () => Array.from(ref.current?.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),input:not(:disabled):not([type=file]),select,textarea') || []).filter((e) => e.offsetParent !== null);
    (ref.current?.querySelector<HTMLElement>('[data-autofocus],.dialog-body input:not([type=file]),.dialog-body select') || focaveis()[0])?.focus({ preventScroll: true });
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); fechar.current(); }
      if (e.key !== 'Tab') return;
      const f = focaveis(); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; document.addEventListener('keydown', tecla);
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', tecla); antes?.focus?.({ preventScroll: true }); };
  }, []);
  return ref;
}

/** Criar e editar em ecrã inteiro: o formulário de um lado e, do outro, o resultado a mudar enquanto se escreve. */
export function Drawer({ title, description, onClose, onSubmit, footer, lado, nota = 'Pré-visualização', erro, children }: { /** o que se está a fazer, já com o aspeto final */ lado: React.ReactNode; nota?: string; erro?: string; title: string; description?: string; onClose: () => void; onSubmit: (e: React.FormEvent) => void; footer: React.ReactNode; children: React.ReactNode }) {
  const mexeu = useRef(false); const [sair, setSair] = useState(false); const [ver, setVer] = useState(false);
  // sair com a tecla Escape ou no X pergunta primeiro, se já houver alterações
  const fechar = () => (mexeu.current && !sair ? setSair(true) : onClose());
  const ref = useDialog(fechar); const id = useId();
  // índice das partes do formulário, lido do que está no ecrã
  const corpo = useRef<HTMLDivElement>(null); const [partes, setPartes] = useState<string[]>([]); const [parte, setParte] = useState(0); const pedido = useRef(0); const indice = useRef<HTMLOListElement>(null);
  const seccoes = () => Array.from(corpo.current?.querySelectorAll<HTMLElement>('[data-capitulo]') || []);
  useEffect(() => { const n = seccoes().map((s) => s.dataset.capitulo!); setPartes((a) => (a.join() === n.join() ? a : n)); });
  useEffect(() => { const o = indice.current, b = o?.children[parte] as HTMLElement | undefined; if (o && b) o.scrollTo({ left: b.offsetLeft - o.offsetLeft - 20, behavior: 'smooth' }); }, [parte]);
  const aoRolar = () => { const c = corpo.current; if (!c || Date.now() < pedido.current) return; const topo = c.getBoundingClientRect().top + 140; const fim = c.scrollTop + c.clientHeight >= c.scrollHeight - 4; const l = seccoes(); setParte(fim ? l.length - 1 : Math.max(0, l.filter((s) => s.getBoundingClientRect().top <= topo).length - 1)); };
  const irPara = (i: number) => { const s = seccoes()[i], c = corpo.current; if (!s || !c) return; setParte(i); pedido.current = Date.now() + 900; c.scrollTo({ top: c.scrollTop + s.getBoundingClientRect().top - c.getBoundingClientRect().top - 28, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); s.querySelector<HTMLElement>('input:not([type=file]),select,textarea,button')?.focus({ preventScroll: true }); };
  const marcar = (e: React.SyntheticEvent) => { if (e.type === 'change' || (e.target as HTMLElement).closest('[role=checkbox],[role=switch],[role=radio],[aria-pressed],[data-muda]')) { mexeu.current = true; setSair(false); } };
  return (
    <div ref={ref} className="fixed inset-0 z-[60] bg-ink lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(560px,44vw)]" role="dialog" aria-modal="true" aria-labelledby={id}>
      <div className={`${ver ? 'max-lg:absolute max-lg:inset-0 max-lg:z-10' : 'max-lg:hidden'} palco relative isolate overflow-hidden bg-[#0B0A08]`}>
        <Guilhoche className="-z-10" cx={500} cy={500} rx={470} ry={200} n={84} viewBox="0 0 1000 1000" opacity={0.13} />
        <span aria-hidden className="absolute left-1/2 top-1/2 -z-10 h-[90%] w-[90%] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(211,172,91,.2),transparent)]" />
        <div className="absolute inset-x-6 top-6 z-10 flex items-center justify-between gap-4 sm:inset-x-9 sm:top-8"><Logo size="sm" /><p aria-live="polite" className="rounded-full border border-gold/40 bg-ink/80 px-4 py-2 text-right text-[13px] text-cream/85">{nota}</p></div>
        <div aria-hidden className="no-scrollbar grid h-full place-items-center overflow-y-auto px-6 py-24 sm:px-12"><div className="enter grid w-full place-items-center">{lado}</div></div>
        <button type="button" onClick={() => setVer(false)} className="btn-gold absolute inset-x-5 bottom-5 z-10 !min-h-[56px] lg:!hidden">Voltar ao formulário</button>
      </div>
      <form onSubmit={onSubmit} onChange={marcar} onClick={marcar} noValidate className="enter-drawer flex h-full min-h-0 flex-col border-gold/25 bg-panel lg:border-l">
        <div className="mx-auto flex w-full max-w-[680px] items-start justify-between gap-5 px-5 pb-5 pt-6 sm:px-10 sm:pt-9">
          <div className="min-w-0"><h2 id={id} className="display text-balance text-[clamp(2.1rem,3.6vw,3.3rem)] font-medium leading-[1.02]">{title}</h2>{description && <p className="mt-2.5 leading-relaxed text-cream/70">{description}</p>}</div>
          <div className="flex shrink-0 gap-2"><button type="button" onClick={() => setVer(true)} aria-label="Ver como fica" title="Ver como fica" className="icon-btn !h-12 !w-12 !rounded-full lg:!hidden"><Eye size={16} /></button><button type="button" onClick={fechar} aria-label="Fechar" className="icon-btn !h-12 !w-12 !rounded-full"><Close size={15} /></button></div>
        </div>
        {partes.length > 1 && <nav aria-label="Partes do formulário" className="border-b border-gold/25"><ol ref={indice} className="no-scrollbar mx-auto flex max-w-[680px] gap-7 overflow-x-auto px-5 sm:px-10">{partes.map((t, i) => <li key={t} className="shrink-0"><button type="button" onClick={() => irPara(i)} aria-current={i === parte ? 'step' : undefined} className={`relative min-h-[52px] text-[15px] font-medium transition-colors ${i === parte ? 'text-goldHi' : 'text-cream/60 hover:text-cream'}`}>{t}<span aria-hidden className={`absolute inset-x-0 bottom-0 h-[3px] origin-left rounded-full bg-gold transition-transform duration-500 ease-expo ${i === parte ? 'scale-x-100' : 'scale-x-0'}`} /></button></li>)}</ol></nav>}
        <div ref={corpo} onScroll={aoRolar} className="dialog-body ficha min-h-0 flex-1 overflow-y-auto"><div className="mx-auto w-full max-w-[680px] space-y-16 px-5 pb-16 pt-9 sm:px-10">{children}</div></div>
        <div className="border-t border-gold/25 bg-panel">
          {erro && !sair && <div className="mx-auto max-w-[680px] px-5 pt-4 sm:px-10"><Notice tone="bad">{erro}</Notice></div>}
          {sair ? <div role="alert" className="mx-auto flex max-w-[680px] flex-wrap items-center justify-between gap-x-5 gap-y-3 px-5 py-5 sm:px-10"><p className="font-semibold">Sair sem guardar?</p><div className="flex gap-3"><button type="button" onClick={() => setSair(false)} className="btn-gold !min-h-[52px]">Continuar</button><button type="button" onClick={onClose} className="btn-danger !min-h-[52px]">Sair</button></div></div>
            : <div className="mx-auto flex w-full max-w-[680px] gap-3 px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-5 sm:px-10 [&>*]:!min-h-[60px] [&>*]:!rounded-2xl [&>*]:!text-[15px] [&>:first-child]:px-6 sm:[&>:first-child]:px-9 [&>:last-child]:flex-1">{footer}</div>}
        </div>
      </form>
    </div>
  );
}

export function Modal({ title, description, onClose, children, width = 'max-w-md' }: { title: string; description?: React.ReactNode; onClose: () => void; children: React.ReactNode; width?: string }) {
  const ref = useDialog(onClose); const id = useId();
  return (
    <div ref={ref} className="fixed inset-0 z-[70] grid grid-cols-[minmax(0,1fr)] place-items-center overflow-y-auto p-4" role="dialog" aria-modal="true" aria-labelledby={id}>
      <div className="enter-fade fixed inset-0 bg-black/70" onClick={onClose} />
      <div className={`enter-pop relative w-full min-w-0 ${width} rounded-2xl border border-line bg-panel p-6 shadow-float`}>
        <div className="flex items-start justify-between gap-4">
          <div><h2 id={id} className="display text-xl font-medium">{title}</h2>{description && <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>}</div>
          <button type="button" onClick={onClose} aria-label="Fechar" className="icon-btn"><Close size={15} /></button>
        </div>
        <div className="dialog-body mt-6">{children}</div>
      </div>
    </div>
  );
}

/** Substitui o confirm() do navegador. Uso: if (!(await ask({...}))) return; */
type Pergunta = { title: string; text: string; confirm: string; danger?: boolean };
export function useConfirm(): [React.ReactNode, (p: Pergunta) => Promise<boolean>] {
  const [p, setP] = useState<(Pergunta & { r: (v: boolean) => void }) | null>(null);
  const ask = useCallback((q: Pergunta) => new Promise<boolean>((r) => setP({ ...q, r })), []);
  const fim = (v: boolean) => { p?.r(v); setP(null); };
  return [p && (
    <Modal key="confirm" title={p.title} description={p.text} onClose={() => fim(false)}>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" data-autofocus onClick={() => fim(false)} className="btn-ghost">Voltar</button>
        <button type="button" onClick={() => fim(true)} className={p.danger ? 'btn-danger' : 'btn-gold'}>{p.confirm}</button>
      </div>
    </Modal>
  ), ask];
}

/* ================= Diversos ================= */
export function Tabs<T extends string>({ value, onChange, items, label }: { value: T; onChange: (v: T) => void; items: { value: T; label: string; count?: number }[]; label: string }) {
  return (
    <div role="group" aria-label={label} className="no-scrollbar flex gap-7 overflow-x-auto border-b border-line">
      {items.map((t) => (
        <button key={t.value} type="button" aria-pressed={value === t.value} onClick={() => onChange(t.value)}
          className={`-mb-px flex shrink-0 items-center gap-2 border-b pb-3.5 pt-1 text-sm transition-colors ${value === t.value ? 'border-gold text-goldHi' : 'border-transparent text-muted hover:text-cream'}`}>
          {t.label}{t.count !== undefined && <span className="num text-xs opacity-70">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
export const Busy = ({ on, children, text = 'A guardar' }: { on: boolean; children: React.ReactNode; text?: string }) =>
  on ? <><Spinner size={14} className="animate-spin" /> {text}</> : <>{children}</>;
export const More = ({ href, children }: { href: string; children: React.ReactNode }) => <Link href={href} className="link">{children}</Link>;
export function Meter({ value, label }: { value: number; label: string }) {
  const v = Math.max(0, Math.min(100, value));
  return <div role="progressbar" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} className="h-1 overflow-hidden rounded-full bg-white/[.08]"><div className="h-full rounded-full bg-gold transition-[width] duration-1000 ease-expo" style={{ width: `${v}%` }} /></div>;
}
