import { Crown } from './icons';
export function Logo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const big = size === 'md';
  return (
    <div className="flex flex-col items-center leading-none select-none">
      <Crown size={big ? 26 : 20} className="text-gold" />
      <span className={`font-display font-bold tracking-[.18em] gold-text ${big ? 'text-xl mt-1' : 'text-base'}`}>ROYAL CUT</span>
      <span className="text-[9px] tracking-[.42em] text-muted mt-0.5">BARBERSHOP</span>
    </div>
  );
}
