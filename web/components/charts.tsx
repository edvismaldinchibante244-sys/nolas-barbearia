'use client';
import { useState } from 'react';

const curto = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toLocaleString('pt-PT', { maximumFractionDigits: 1 })} M`
  : n >= 1000 ? `${(n / 1000).toLocaleString('pt-PT', { maximumFractionDigits: 1 })} k` : String(n);

/** Topo do eixo «redondo»: 1, 1,5, 2, 2,5, 3, 4 ou 5 × 10ⁿ por divisão */
function topo(max: number) {
  const passo = Math.max(max, 1) / 4, p = 10 ** Math.floor(Math.log10(passo));
  return (([1, 1.5, 2, 2.5, 3, 4, 5, 10].find((m) => m * p >= passo) || 10) * p) * 4;
}

/** Cores dos gráficos, escolhidas para se distinguirem sobre fundo escuro, também por quem é daltónico. */
export const COR = { entrou: '#BC933B', comissoes: '#4A8AD0', despesas: '#C95F50' };
const eixo = (n: number, max: number) => (max >= 10_000 ? curto(n) : n.toLocaleString('pt-PT', { maximumFractionDigits: 1 }));
const MT = (n: number) => `${n < 0 ? '−' : ''}${Math.abs(Math.round(n)).toLocaleString('pt-PT')} MT`;

export type Serie = { k: string; nome: string; cor: string; /** séries com o mesmo grupo empilham-se na mesma coluna */ grupo: number };
export type Ponto = { curto: string; nome: string; /** só alguns nomes cabem no eixo quando há muitos dias */ marca?: boolean; v: Record<string, number>; aria?: string };

export const Legenda = ({ series }: { series: Serie[] }) => <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-cream/80">{series.map((s) => <li key={s.k} className="flex items-center gap-2.5"><span aria-hidden className="h-3 w-3 rounded-[3px]" style={{ background: s.cor }} />{s.nome}</li>)}</ul>;

/** Colunas com escala à esquerda, linhas de leitura e uma etiqueta com todos os valores da coluna tocada. */
export function Colunas({ pontos, series, total, sel = null, onSel, height = 320 }: { pontos: Ponto[]; series: Serie[]; /** linha final da etiqueta */ total?: { k: string; nome: string }; sel?: number | null; onSel?: (i: number | null) => void; height?: number }) {
  const [on, setOn] = useState<number | null>(null); const n = pontos.length;
  const grupos = [...new Set(series.map((s) => s.grupo))]; const alto = (p: Ponto, g: number) => series.filter((s) => s.grupo === g).reduce((t, s) => t + (p.v[s.k] || 0), 0);
  const max = topo(Math.max(...pontos.flatMap((p) => grupos.map((g) => alto(p, g))), 0)); const vistos = on ?? sel; const p = on === null ? null : pontos[on];
  const maior = pontos.reduce((m, x, i) => (alto(x, 0) > alto(pontos[m], 0) ? i : m), 0);
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 sm:gap-x-5" onMouseLeave={() => setOn(null)}>
      <div aria-hidden className="num flex flex-col justify-between text-right text-xs text-muted sm:text-[13px]" style={{ height }}>{[4, 3, 2, 1, 0].map((k) => <span key={k} className="h-0 leading-[0]">{eixo((max * k) / 4, max)}</span>)}</div>
      <div className="relative" style={{ height }}>
        <div aria-hidden className="absolute inset-0 flex flex-col justify-between">{[4, 3, 2, 1, 0].map((k) => <span key={k} className={`h-px ${k ? 'bg-line' : 'bg-cream/35'}`} />)}</div>
        <div className="relative flex h-full">{pontos.map((x, i) => (
          <button key={x.nome} type="button" aria-pressed={onSel ? sel === i : undefined} aria-label={x.aria || `${x.nome}: ${series.map((s) => `${s.nome} ${MT(x.v[s.k] || 0)}`).join(', ')}`} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(null)} onClick={() => (onSel ? onSel(sel === i ? null : i) : setOn(i))}
            className={`relative flex h-full min-w-0 flex-1 items-end justify-center gap-[2px] rounded-t-md transition-colors duration-200 focus-visible:!outline-offset-[-2px] ${vistos === i ? 'bg-white/[.05]' : ''}`}>
            {grupos.map((g) => { const h = alto(x, g); return h > 0 && (
              <span key={g} className={`flex w-[38%] max-w-[22px] origin-bottom flex-col-reverse gap-[2px] overflow-hidden rounded-t-[4px] transition-opacity duration-200 ${vistos === null || vistos === i ? '' : 'opacity-35'}`} style={{ height: `max(3px, ${(h / max) * 100}%)`, animation: `subir .8s var(--expo) ${Math.min(i * 22, 320)}ms both` }}>
                {series.filter((s) => s.grupo === g && x.v[s.k] > 0).map((s) => <span key={s.k} className="min-h-[2px] w-full" style={{ flex: `${x.v[s.k]} 1 0%`, background: s.cor }} />)}</span>); })}
            {i === maior && on === null && alto(x, 0) > 0 && <span aria-hidden className={`num pointer-events-none absolute whitespace-nowrap text-[13px] max-sm:hidden font-semibold text-cream ${i > n * 0.85 ? 'right-1' : i < n * 0.1 ? 'left-1' : ''}`} style={{ bottom: `calc(${(alto(x, 0) / max) * 100}% + 8px)` }}>{MT(alto(x, 0))}</span>}
          </button>))}</div>
        {p && on !== null && <div role="status" className="pointer-events-none absolute top-2 z-10 w-[230px] rounded-xl border border-gold/30 bg-ink p-4 shadow-float" style={(on + 0.5) / n > 0.5 ? { right: `calc(${100 - ((on + 0.5) / n) * 100}% + 26px)` } : { left: `calc(${((on + 0.5) / n) * 100}% + 26px)` }}>
          <p className="text-sm font-semibold">{p.nome}</p>
          <dl className="mt-3 space-y-2 text-sm">{series.map((s) => <div key={s.k} className="flex items-center gap-2.5"><span aria-hidden className="h-2.5 w-2.5 rounded-[3px]" style={{ background: s.cor }} /><dt className="flex-1 text-cream/75">{s.nome}</dt><dd className="num font-semibold">{MT(p.v[s.k] || 0)}</dd></div>)}
            {total && <div className="flex justify-between border-t border-line pt-2.5"><dt className="text-cream/75">{p.v[total.k] < 0 ? 'Prejuízo' : total.nome}</dt><dd className={`num font-semibold ${p.v[total.k] < 0 ? 'text-bad' : ''}`}>{MT(p.v[total.k])}</dd></div>}</dl></div>}
      </div>
      <span />
      <div aria-hidden className="num mt-3 flex text-center text-xs text-muted sm:text-[13px]">{pontos.map((x, i) => <span key={x.nome} className={`relative h-5 min-w-0 flex-1 ${vistos === i ? 'font-semibold text-cream' : ''}`}><span className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap ${x.marca === false && vistos !== i ? 'hidden' : ''} ${n === 12 && i % 2 === 0 && vistos !== i ? 'max-sm:hidden' : ''}`}>{x.curto}</span></span>)}</div>
      <style>{'@keyframes subir{from{transform:scaleY(0)}}'}</style>
    </div>
  );
}

/** Barras deitadas, do maior para o menor: nome, barra e um número na ponta. */
export function Barras({ itens, valor = (n) => String(n), cor = COR.entrou }: { itens: { id: string; nome: string; n: number; nota?: string; antes?: React.ReactNode }[]; valor?: (n: number) => string; cor?: string }) {
  const max = Math.max(...itens.map((i) => i.n), 0) || 1;
  return (
    <ol className="space-y-6">{itens.map((s, i) => (
      <li key={s.id} className="flex items-center gap-4">{s.antes}<div className="min-w-0 flex-1">
        <p className="flex items-baseline justify-between gap-4"><span className="truncate text-[15px] font-medium">{s.nome}</span>{s.nota && <span className="num shrink-0 text-[13px] text-muted">{s.nota}</span>}</p>
        <div className="mt-2 flex items-center gap-3"><span className="relative h-3.5 min-w-0 flex-1"><span aria-hidden className="absolute inset-y-0 left-0 w-px bg-cream/35" /><span className="absolute inset-y-0 left-0 origin-left rounded-r-[4px]" style={{ width: s.n ? `max(3px, ${(s.n / max) * 100}%)` : 0, background: cor, animation: `crescer .8s var(--expo) ${i * 60}ms both` }} /></span><span className="num w-[84px] shrink-0 text-right text-[15px] font-semibold">{valor(s.n)}</span></div></div></li>))}
      <style>{'@keyframes crescer{from{transform:scaleX(0)}}'}</style></ol>
  );
}

/** Linha pequena, sem eixos, para mostrar o andamento ao lado de um número. */
export function Linha({ valores }: { valores: number[] }) {
  const max = Math.max(...valores, 0), min = Math.min(...valores, 0), a = max - min || 1; const x = (i: number) => 2 + (i / Math.max(1, valores.length - 1)) * 92, y = (v: number) => 30 - ((v - min) / a) * 26;
  return <svg aria-hidden viewBox="0 0 100 34" preserveAspectRatio="none" className="h-9 w-full overflow-visible"><path d={valores.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('')} fill="none" stroke="#8C6D33" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" /><path d={`M${x(valores.length - 1)} ${y(valores.at(-1) || 0)}h.01`} stroke="#EBD5A0" strokeWidth="8" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg>;
}

/* ---------- Anel de progresso ---------- */
export function Ring({ value, label, size = 128 }: { value: number; label: string; size?: number }) {
  const R = 46, C = 2 * Math.PI * R;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${value}%`}>
      <svg viewBox="0 0 104 104" className="h-full w-full -rotate-90"><circle cx="52" cy="52" r={R} fill="none" className="stroke-line" strokeWidth="5" />
        <circle cx="52" cy="52" r={R} fill="none" className="stroke-gold transition-[stroke-dashoffset] duration-1000 ease-expo" strokeWidth="5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - value / 100)} opacity={value ? 1 : 0} /></svg>
      <div className="absolute inset-0 grid place-content-center text-center"><span className="num text-2xl font-semibold leading-none">{value}%</span><span className="mt-1.5 text-[11px] text-muted">{label}</span></div>
    </div>
  );
}
