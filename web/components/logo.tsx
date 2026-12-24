/* eslint-disable @next/next/no-img-element */
/** O brasão da casa. Em tamanho pequeno usa a versão leve. */
export function Brasao({ size, className = '', alt = '' }: { /** lado em píxeis; sem ele, o tamanho vem da className */ size?: number; className?: string; alt?: string }) {
  return <img src={size && size <= 120 ? '/images/logo-pequeno.webp' : '/images/logo.webp'} alt={alt} width={size ?? 900} height={size ?? 900} className={`shrink-0 select-none object-contain ${className}`} draggable={false} />;
}
/** Brasão com o nome ao lado. `claro`: para usar sobre fotografias ou superfícies trabalhadas. */
export function Logo({ size = 'md', claro = false }: { size?: 'sm' | 'md'; claro?: boolean }) {
  const g = size === 'md';
  return (
    <span className="flex select-none items-center gap-3 leading-none">
      <Brasao size={g ? 72 : 56} />
      <span>
        <span className={`block whitespace-nowrap font-display font-semibold tracking-[.1em] ${g ? 'text-[1.3rem]' : 'text-[17px]'}`}>BSN NOLAS</span>
        <span className={`mt-1.5 block whitespace-nowrap font-medium tracking-[.12em] ${g ? 'text-[10px]' : 'text-[9px]'} ${claro ? 'text-goldHi' : 'text-gold'}`}>BARBEARIA & SALÃO</span>
      </span>
    </span>
  );
}
