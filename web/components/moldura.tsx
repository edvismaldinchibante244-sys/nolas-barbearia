/** Quadro de galeria: moldura de ouro, margem escura e a luz do candeeiro por cima. */
export function Moldura({ children, className = '', vazia = false }: { children: React.ReactNode; className?: string; /** só o contorno, à espera de foto */ vazia?: boolean }) {
  return (
    <span className={`relative block ${className}`}>
      <span aria-hidden className="pointer-events-none absolute inset-x-0 -top-14 h-40 bg-[radial-gradient(closest-side,rgba(235,213,160,.26),transparent)]" />
      <span className={`relative block h-full p-2.5 sm:p-3 ${vazia ? 'border-2 border-dashed border-gold/55 transition-colors duration-500 group-hover:border-gold' : 'bg-[linear-gradient(135deg,#EBD5A0,#D3AC5B_22%,#8C6D33_50%,#D3AC5B_78%,#EBD5A0)] shadow-[0_34px_40px_-14px_rgba(0,0,0,.95)]'}`}>
        <span className={`block h-full p-2.5 sm:p-4 ${vazia ? '' : 'bg-[#0B0A09] shadow-[inset_0_0_0_1px_rgba(0,0,0,.6),inset_0_6px_18px_rgba(0,0,0,.9)]'}`}><span className="relative block h-full overflow-hidden">{children}</span></span>
      </span>
    </span>
  );
}
