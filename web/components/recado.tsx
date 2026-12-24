import Link from 'next/link';
import { Guilhoche } from './guilhoche';
import { Logo } from './logo';

/** Página inteira para quando algo não corre bem. */
export function Recado({ marca, titulo, texto, children }: { /** o que vai em letra gigante, por cima do título */ marca: React.ReactNode; titulo: string; texto: string; children: React.ReactNode }) {
  return (
    <main className="group relative isolate flex min-h-screen flex-col overflow-hidden px-5 py-8 sm:px-10">
      <Guilhoche className="-z-10" cx={600} cy={330} rx={620} ry={270} n={80} viewBox="0 0 1200 800" opacity={0.2} />
      <Link href="/" aria-label="BSN Nolas, página inicial" className="self-start"><Logo claro /></Link>
      <div className="enter m-auto flex w-full max-w-3xl flex-col items-center py-12 text-center">
        {marca}
        <h1 className="display mt-10 text-balance text-[clamp(2.5rem,6vw,4.6rem)] font-medium leading-[1]">{titulo}</h1>
        <p className="mt-5 max-w-md text-[17px] leading-relaxed text-cream/75">{texto}</p>
        <div className="mt-10 flex w-full flex-wrap justify-center gap-3">{children}</div>
      </div>
    </main>
  );
}
export const BT_RECADO = '!min-h-[60px] !rounded-2xl !px-8 !text-base max-sm:w-full';
/** Espelho da casa, na altura das letras gigantes. */
export const Espelho = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <span className="arco relative block aspect-[4/5] h-[clamp(8rem,24vw,17rem)] shrink-0 overflow-hidden border-2 border-gold bg-card"><img src="/images/abertura.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-[72%_center]" /></span>
);
