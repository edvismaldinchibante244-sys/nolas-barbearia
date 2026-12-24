import { Guilhoche } from './guilhoche';
import { Photo } from './photo';

/** Vale de desconto: de ouro quando está no site, apagado quando está guardado. */
export function Vale({ pct, titulo, texto, validade, foto, ligado, onde, children, coluna = false }: { /** a que serviços se aplica */ onde?: string; pct: number; titulo: string; texto?: string; validade: string; foto?: string | null; ligado: boolean; children?: React.ReactNode; /** mais estreito, para a pré-visualização */ coluna?: boolean }) {
  return (
    <div className="group grid drop-shadow-[0_24px_34px_rgba(0,0,0,.6)] md:grid-cols-[minmax(0,.62fr)_minmax(0,1.6fr)]">
      <div className={`vale-e relative isolate grid place-content-center overflow-hidden px-6 py-9 text-center md:py-12 ${ligado ? 'bg-gold text-ink' : 'cartao'}`}>
        <Guilhoche className={`-z-10 ${ligado ? '!text-ink' : ''}`} cx={150} cy={140} rx={170} ry={92} n={52} viewBox="0 0 300 280" opacity={ligado ? 0.2 : 0.22} />
        <p className={`fig whitespace-nowrap font-bold leading-[.82] tracking-tighter ${coluna ? 'text-[5rem]' : 'text-[clamp(5.6rem,10vw,9.4rem)]'} ${ligado ? '' : 'apagado'}`}>{pct}<span className="text-[.5em]">%</span></p>
        <p className={`mt-4 text-[15px] ${ligado ? 'font-semibold' : 'text-cream/70'}`}>de desconto</p>
      </div>
      <div className={`vale-d relative flex min-w-0 ${ligado ? 'bg-gold text-ink' : 'cartao-base'}`}>
        <span aria-hidden className={`absolute max-md:inset-x-5 max-md:top-0 max-md:border-t-2 md:inset-y-5 md:left-0 md:border-l-2 border-dotted ${ligado ? 'border-ink/55' : 'border-gold/45'}`} />
        <div className={`flex min-w-0 flex-1 flex-col justify-between gap-8 ${coluna ? 'p-7' : 'p-7 sm:p-10'}`}>
          <div><p className={`text-sm ${ligado ? 'font-semibold' : 'text-goldHi'}`}>{validade}</p><h3 className={`display mt-3 text-balance break-words font-medium leading-[1.02] ${coluna ? 'text-[1.9rem]' : 'text-[clamp(2rem,3.6vw,3.3rem)]'}`}>{titulo}</h3>{texto && <p className={`mt-3 max-w-xl leading-relaxed ${ligado ? '' : 'text-cream/75'}`}>{texto}</p>}{onde && <p className={`mt-4 max-w-xl text-sm leading-relaxed ${ligado ? 'font-semibold' : 'text-goldHi'}`}>{onde}</p>}</div>
          {children}
        </div>
        {foto && <Photo src={foto} alt="" className={`w-[30%] shrink-0 object-cover max-lg:hidden ${coluna ? 'hidden' : ''} ${ligado ? '' : 'opacity-50 grayscale'}`} />}
      </div>
    </div>
  );
}
