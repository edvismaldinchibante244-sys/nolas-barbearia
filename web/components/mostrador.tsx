'use client';
import { useEffect, useState } from 'react';

const C = 340, R = 262, INI = -225, VOLTA = 270, TRACOS = 108;
const ponto = (g: number, r: number) => { const a = (g * Math.PI) / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)].map((n) => +n.toFixed(2)); };

/** Os pontos num mostrador de relógio: cada recompensa é uma marca na volta. */
export function Mostrador({ pontos, recompensas, loading }: { pontos: number; recompensas: { id: string; title: string; cost: number }[]; loading?: boolean }) {
  const n = recompensas.length || 1; const i = recompensas.filter((r) => pontos >= r.cost).length; const antes = i ? recompensas[i - 1].cost : 0;
  const alvo = loading || !recompensas.length ? 0 : i >= n ? 1 : (i + (pontos - antes) / (recompensas[i].cost - antes)) / n;
  const [f, setF] = useState(0);
  useEffect(() => { const t = setTimeout(() => setF(alvo), 120); return () => clearTimeout(t); }, [alvo]);
  const [x0, y0] = ponto(INI, R), [x1, y1] = ponto(INI + VOLTA, R); const arco = `M${x0} ${y0} A${R} ${R} 0 1 1 ${x1} ${y1}`;
  return (
    <div className="group relative mx-auto aspect-square w-full max-w-[600px]" role="img" aria-label={`${pontos} pontos. ${recompensas.map((r) => `${r.title} aos ${r.cost}`).join(', ')}.`}>
      <svg viewBox="0 0 680 680" className="h-full w-full text-gold">
        <g fill="none" stroke="currentColor" strokeWidth=".6" opacity=".3" style={{ transformOrigin: `${C}px ${C}px` }} className="transition-transform duration-[2400ms] ease-expo group-hover:rotate-[20deg]">{Array.from({ length: 48 }, (_, k) => <ellipse key={k} cx={C} cy={C} rx="206" ry="118" transform={`rotate(${k * 3.75} ${C} ${C})`} />)}</g>
        {Array.from({ length: TRACOS + 1 }, (_, k) => { const p = k / TRACOS, g = INI + VOLTA * p; const [a, b] = ponto(g, 232), [c, d] = ponto(g, k % 9 ? 241 : 247); return <line key={k} x1={a} y1={b} x2={c} y2={d} strokeWidth={k % 9 ? 1.4 : 2.4} strokeLinecap="round" className={`transition-colors duration-700 ${p <= f && f > 0 ? 'stroke-gold' : 'stroke-[#3a3833]'}`} style={{ transitionDelay: `${p * 900}ms` }} />; })}
        <path d={arco} fill="none" className="stroke-[#26241f]" strokeWidth="9" strokeLinecap="round" />
        <path d={arco} fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" pathLength={100} strokeDasharray={`${f * 100} 200`} opacity={f > 0 ? 1 : 0} style={{ transition: 'stroke-dasharray 1.6s var(--expo)' }} />
        {recompensas.map((r, k) => { const g = INI + (VOLTA * (k + 1)) / n; const [x, y] = ponto(g, R), [tx, ty] = ponto(g, R + 46); const tem = pontos >= r.cost; return (
          <g key={r.id}><circle cx={x} cy={y} r="15" strokeWidth="3" className={tem ? 'fill-gold stroke-ink' : 'fill-[#121110] stroke-[#5b5038]'} />{tem && <path d={`M${x - 5.5} ${y + 0.5} l4 4 l7.5 -8`} fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink" />}
            <text x={tx} y={ty} dy=".35em" textAnchor="middle" fontSize="25" className={`fig font-sans font-semibold ${tem ? 'fill-goldHi' : 'fill-cream/75'}`}>{r.cost}</text></g>); })}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center"><span className="fig text-[clamp(4.6rem,21vw,8.6rem)] font-semibold leading-[.85] tracking-tighter text-goldHi">{loading ? '—' : pontos.toLocaleString('pt-PT')}</span><span className="mt-4 text-cream/75">pontos</span></div>
    </div>
  );
}
