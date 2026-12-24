import { Check, Lock } from './icons';

/** As recompensas em fila: vê-se de uma vez o que já ganhou e quanto falta para cada uma. */
export function Caminho({ pontos, recompensas }: { pontos: number; recompensas: { id: string; title: string; cost: number }[] }) {
  const n = recompensas.length; if (!n) return null;
  // cada troço vale o mesmo no desenho, seja qual for a distância em pontos
  const i = recompensas.filter((r) => pontos >= r.cost).length; const antes = i ? recompensas[i - 1].cost : 0;
  const troco = i < n ? (pontos - antes) / (recompensas[i].cost - antes) : 0;
  return (
    <ol className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>{recompensas.map((r, k) => { const tem = k < i; return (
      <li key={r.id} className="min-w-0">
        <div className="flex items-center"><span className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/[.09]"><span className="block h-full origin-left rounded-full bg-gold" style={{ width: `${(k < i ? 1 : k === i ? troco : 0) * 100}%`, animation: `crescer .9s var(--expo) ${k * 140}ms both` }} /></span>
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border sm:h-11 sm:w-11 ${tem ? 'border-gold bg-gold text-ink' : 'border-line bg-card text-muted'}`}>{tem ? <Check size={13} /> : <Lock size={12} />}</span></div>
        <div className="mt-3 pl-1 text-right"><p className={`fig text-lg font-semibold leading-none sm:text-2xl ${tem ? 'text-goldHi' : ''}`}>{r.cost}</p><p className="mt-1.5 text-[11px] leading-snug text-muted sm:text-[13px]">{r.title}</p></div>
      </li>); })}<style>{'@keyframes crescer{from{transform:scaleX(0)}}'}</style></ol>
  );
}
