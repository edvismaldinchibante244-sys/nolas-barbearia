import Link from 'next/link';
import { Logo } from './logo';
import { ArrowLeft } from './icons';

/** Moldura das páginas de entrada: o espelho da casa de um lado, o formulário em grande do outro. */
export function AuthLayout({ title, subtitle, heading, text, lado, children }: { title: string; subtitle: string; heading: string; text: string; /** peça que assenta sobre o espelho */ lado?: React.ReactNode; children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.08fr_1fr]">
      <div className="relative isolate hidden overflow-hidden lg:block">
        <div className="sticky top-0 isolate flex h-screen min-h-[640px] flex-col justify-between overflow-hidden px-10 py-9 xl:px-16 xl:py-11">
          <div aria-hidden className="absolute inset-0 -z-10 [mask-image:linear-gradient(90deg,#000_72%,transparent)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/abertura.webp" alt="" className="h-full w-full origin-[60%_35%] animate-[kenburns_26s_ease-in-out_infinite_alternate] object-cover object-[50%_18%]" />
            <span className="candeeiro absolute -left-[5%] -top-[15%] h-[80%] w-[95%] bg-[radial-gradient(closest-side,rgba(235,190,100,.34),transparent)] mix-blend-screen" />
            <span className={`absolute inset-0 ${lado ? 'bg-[linear-gradient(180deg,rgba(8,8,9,.6),transparent_24%,rgba(8,8,9,.55)_52%,#080809_92%)]' : 'bg-[linear-gradient(180deg,rgba(8,8,9,.6),transparent_24%,transparent_46%,rgba(8,8,9,.9)_82%,#080809)]'}`} />
          </div>
          <Link href="/" aria-label="BSN Nolas, página inicial" className="self-start"><Logo claro /></Link>
          <div className="enter">
            {lado && <div className="mb-9 w-full max-w-[430px] rounded-[20px] shadow-[0_34px_60px_-10px_rgba(0,0,0,.95)]">{lado}</div>}
            <p className={`display max-w-[11ch] text-balance font-medium leading-[.9] tracking-[-.02em] [text-shadow:0_4px_40px_rgba(8,8,9,.7)] ${lado ? 'text-[clamp(3rem,min(5.2vw,9svh),5.6rem)]' : 'text-[clamp(4rem,min(7.4vw,14svh),8.4rem)]'}`}>{title}</p>
            <p className="mt-6 max-w-[42ch] text-lg leading-relaxed text-cream/90">{subtitle}</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <div className="relative isolate h-[min(46svh,390px)] overflow-hidden px-5 py-6 lg:hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/abertura.webp" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover object-[60%_18%]" />
          <span className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-transparent via-55% to-ink/65" />
          <Link href="/" aria-label="BSN Nolas, página inicial"><Logo size="sm" claro /></Link>
        </div>
        <div className="hidden justify-end px-10 pt-9 lg:flex"><Link href="/" className="inline-flex min-h-[44px] items-center gap-2.5 text-sm text-cream/75 transition-colors hover:text-goldHi"><ArrowLeft size={11} />Voltar ao site</Link></div>
        <div className="enter relative mx-auto w-full max-w-[560px] px-5 pb-14 max-lg:-mt-14 sm:px-8 lg:my-auto lg:py-10">
          <h1 className="display text-balance text-[clamp(3.1rem,5.4vw,5.2rem)] font-medium leading-[.95]">{heading}</h1><p className="mb-9 mt-4 text-[17px] text-cream/70">{text}</p>{children}
        </div>
      </div>
    </main>
  );
}

/** Botão principal destas páginas. */
export const BOTAO_ENTRADA = 'btn-gold w-full !min-h-[68px] !rounded-[20px] !text-[17px]';

/** Onde está no caminho: duas barras com o nome de cada passo. */
export function Passos({ passos, atual }: { passos: string[]; atual: number }) {
  return <ol className="flex gap-3">{passos.map((p, i) => <li key={p} aria-current={i === atual ? 'step' : undefined} className="flex-1"><span aria-hidden className={`block h-1 rounded-full transition-colors duration-500 ${i <= atual ? 'bg-gold' : 'bg-line'}`} /><span className={`mt-2.5 block text-sm ${i === atual ? 'font-semibold text-goldHi' : 'text-muted'}`}>{p}</span></li>)}</ol>;
}
