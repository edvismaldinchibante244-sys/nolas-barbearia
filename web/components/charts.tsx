'use client';
import { useMemo, useState } from 'react';

/* ---------- utilitários ---------- */
const fmtMt = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(n % 1_000_000 ? 1 : 0)}M`
  : n >= 1000 ? `${(n / 1000).toFixed(n % 1000 && n < 10000 ? 1 : 0)}k`
  : String(n);

/** Catmull-Rom → Bézier: dá curvas suaves em vez de linhas quebradas */
function smoothPath(pts: [number, number][]) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
  }
  return d;
}

/* ---------- Gráfico de área ---------- */
export function AreaChart({ values, labels, unit = 'MT' }: { values: number[]; labels: string[]; unit?: string }) {
  const W = 620, H = 230, PL = 48, PR = 14, PT = 18, PB = 30;
  const [hover, setHover] = useState<number | null>(null);

  const { pts, line, area, ticks, max } = useMemo(() => {
    const max = Math.max(...values, 1);
    const nice = Math.ceil(max / 4) * 4 || 4;
    const x = (i: number) => PL + (i * (W - PL - PR)) / Math.max(values.length - 1, 1);
    const y = (v: number) => H - PB - (v / nice) * (H - PT - PB);
    const pts = values.map((v, i) => [x(i), y(v)] as [number, number]);
    const line = smoothPath(pts);
    const area = pts.length ? `${line} L${pts[pts.length - 1][0]},${H - PB} L${pts[0][0]},${H - PB} Z` : '';
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({ v: nice * f, y: y(nice * f) }));
    return { pts, line, area, ticks, max: nice };
  }, [values]);

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 230 }}
        onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="lineStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#A67C1A" /><stop offset="50%" stopColor="#F6DF9B" /><stop offset="100%" stopColor="#D4AF37" />
          </linearGradient>
        </defs>

        {/* grelha + eixo Y */}
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={PL} x2={W - PR} y1={t.y} y2={t.y} stroke="#24242C" strokeWidth="1" strokeDasharray="3 7" />
            <text x={PL - 10} y={t.y + 3.5} textAnchor="end" fontSize="9.5" fill="#6E6E78">{fmtMt(t.v)}</text>
          </g>
        ))}

        <path d={area} fill="url(#areaFill)" style={{ animation: 'fadeIn 1.1s .25s both' }} />
        <path d={line} fill="none" stroke="url(#lineStroke)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={1}
          style={{ animation: 'draw 1.4s cubic-bezier(.16,1,.3,1) forwards' }} />

        {/* pontos */}
        {pts.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={hover === i ? 5.5 : 3} fill={hover === i ? '#F6DF9B' : '#D4AF37'}
            stroke="#0B0B0D" strokeWidth="2" style={{ transition: 'r .2s', animation: `fadeIn .4s ${0.9 + i * 0.04}s both` }} />
        ))}

        {/* linha de leitura */}
        {hover !== null && pts[hover] && (
          <line x1={pts[hover][0]} x2={pts[hover][0]} y1={PT} y2={H - PB} stroke="#D4AF37" strokeOpacity=".35" strokeWidth="1" strokeDasharray="3 4" />
        )}

        {/* zonas de deteção do rato */}
        {pts.map((p, i) => (
          <rect key={`h${i}`} x={p[0] - (W - PL - PR) / (2 * Math.max(values.length - 1, 1))} y={0}
            width={(W - PL - PR) / Math.max(values.length - 1, 1)} height={H} fill="transparent"
            onMouseEnter={() => setHover(i)} style={{ cursor: 'crosshair' }} />
        ))}

        {/* rótulos X */}
        {labels.map((l, i) => (
          <text key={i} x={pts[i]?.[0]} y={H - 9} textAnchor="middle" fontSize="9.5"
            fill={hover === i ? '#F4F1EA' : '#5E5E68'} style={{ transition: 'fill .2s' }}>{l}</text>
        ))}
      </svg>

      {/* tooltip */}
      {hover !== null && pts[hover] && (
        <div className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full"
          style={{ left: `${(pts[hover][0] / W) * 100}%`, top: `${(pts[hover][1] / H) * 230 - 12}px` }}>
          <div className="bg-card border border-gold/35 rounded-xl px-3 py-2 shadow-gold whitespace-nowrap">
            <div className="text-[10px] text-cream/50">{labels[hover]}</div>
            <div className="display text-base gold-text">{values[hover].toLocaleString('pt-PT')} {unit}</div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes draw { to { stroke-dashoffset: 0 } }
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
      `}</style>
    </div>
  );
}

/* ---------- Donut ---------- */
export function Donut({ segments, total, caption = 'marcações' }:
  { segments: { label: string; value: number; color: string; count?: number }[]; total: number; caption?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const R = 46, C = 2 * Math.PI * R;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0">
        <svg viewBox="0 0 120 120" className="w-36 h-36 -rotate-90">
          <circle cx="60" cy="60" r={R} fill="none" stroke="#22222A" strokeWidth="13" />
          {segments.map((s, i) => {
            const len = (s.value / 100) * C;
            const el = (
              <circle key={i} cx="60" cy="60" r={R} fill="none" stroke={s.color}
                strokeWidth={hover === i ? 17 : 13} strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset}
                strokeLinecap="butt" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
                style={{
                  cursor: 'pointer', transition: 'stroke-width .25s, opacity .25s',
                  opacity: hover === null || hover === i ? 1 : 0.35,
                  animation: `sweep 1s cubic-bezier(.16,1,.3,1) ${i * 0.12}s both`,
                }} />
            );
            offset += len; return el;
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center pointer-events-none">
          <div>
            <div className="display text-2xl gold-text">{hover !== null ? `${segments[hover].value}%` : total}</div>
            <div className="text-[10px] text-muted">{hover !== null ? segments[hover].label.split(' ')[0] : caption}</div>
          </div>
        </div>
      </div>

      <div className="space-y-2.5 w-full">
        {segments.map((s, i) => (
          <div key={s.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
            className="flex items-center gap-2.5 text-sm cursor-pointer rounded-lg px-2 -mx-2 py-1 transition-colors hover:bg-white/5"
            style={{ opacity: hover === null || hover === i ? 1 : 0.45 }}>
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }} />
            <span className="text-cream/80 truncate">{s.label}</span>
            <span className="ml-auto display text-cream/50 shrink-0">{s.value}%</span>
          </div>
        ))}
      </div>

      <style>{`@keyframes sweep { from { stroke-dasharray: 0 ${C} } }`}</style>
    </div>
  );
}

/* ---------- Sparkline ---------- */
export function Spark({ data, color }: { data: number[]; color: string }) {
  const w = 90, h = 28;
  const max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => [(i * w) / Math.max(data.length - 1, 1), h - ((v - min) / (max - min || 1)) * h] as [number, number]);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-7" preserveAspectRatio="none">
      <path d={smoothPath(pts)} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.85"
        pathLength={1} strokeDasharray={1} strokeDashoffset={1} style={{ animation: 'draw 1.2s cubic-bezier(.16,1,.3,1) .3s forwards' }} />
    </svg>
  );
}
