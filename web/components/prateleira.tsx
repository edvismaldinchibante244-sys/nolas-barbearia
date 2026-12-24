import { Photo } from './photo';

/** Desenhos simples por categoria, só enquanto o produto não tem foto. */
const FORMA: Record<string, React.ReactNode> = {
  Higiene: <><path d="M75 52V30M50 30h38a6 6 0 0 1 6 6" fill="none" strokeWidth="7" strokeLinecap="round" /><rect x="60" y="50" width="30" height="22" rx="4" /><rect x="33" y="72" width="84" height="127" rx="14" /><rect x="45" y="108" width="60" height="56" rx="4" className="fill-gold/20" /><path d="M57 126h36M57 138h36M57 150h20" /></>,
  Barba: <><rect x="64" y="24" width="22" height="46" rx="11" /><rect x="58" y="66" width="34" height="24" rx="4" /><path d="M42 118c0-18 16-16 16-28h34c0 12 16 10 16 28v67a14 14 0 0 1-14 14H56a14 14 0 0 1-14-14z" /><rect x="42" y="128" width="66" height="46" className="fill-gold/20" /><path d="M56 144h38M56 157h24" /></>,
  Cabelo: <><rect x="20" y="104" width="110" height="32" rx="7" /><path d="M20 120h110" opacity=".5" /><rect x="26" y="136" width="98" height="63" rx="14" /><rect x="40" y="150" width="70" height="32" rx="4" className="fill-gold/20" /><path d="M54 162h42M54 172h26" /></>,
  Equipamento: <><path d="M46 50V30M55 50V26M64 50V26M75 50V26M86 50V26M95 50V26M104 50V30" strokeWidth="4" strokeLinecap="round" /><rect x="40" y="48" width="70" height="20" rx="4" /><path d="M46 68h58l-7 117a15 15 0 0 1-15 14H68a15 15 0 0 1-15-14z" /><rect x="67" y="92" width="16" height="34" rx="8" className="fill-gold/30" /></>,
};
const OUTRO = <><path d="M28 88h94v111H28z" /><path d="M28 88l14-22h66l14 22M75 66v52" /><rect x="58" y="88" width="34" height="30" className="fill-gold/20" /></>;

/** O produto pousado na prateleira dourada. */
export function NaPrateleira({ nome, categoria, foto, apagado, className = '' }: { nome: string; categoria?: string; foto?: string | null; apagado?: boolean; className?: string }) {
  return (
    <div className={className}>
      <div className="relative flex h-[250px] items-end justify-center overflow-hidden">
        <span aria-hidden className="absolute -bottom-24 left-1/2 h-64 w-72 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(211,172,91,.28),transparent)]" />
        <span className={`relative block transition-[transform,filter,opacity] duration-700 ease-expo group-hover:-translate-y-1.5 ${apagado ? 'opacity-40 grayscale' : ''}`}>
          <Photo src={foto} alt={nome} className={foto ? 'h-[226px] w-[196px] rounded-t-[22px] border-2 border-b-0 border-gold/45 object-cover' : '!bg-transparent'} fallback={
            <svg aria-hidden viewBox="0 0 150 200" className="h-[218px] w-auto fill-[#221C12] stroke-gold" strokeWidth="2.2" strokeLinejoin="round">{FORMA[categoria || ''] || OUTRO}</svg>} />
        </span>
      </div>
      <Tabua />
    </div>
  );
}
export const Tabua = () => <div aria-hidden className="relative z-10 h-3.5 bg-gradient-to-b from-goldHi via-gold to-goldLo shadow-[0_22px_34px_-6px_rgba(0,0,0,.95)]" />;
