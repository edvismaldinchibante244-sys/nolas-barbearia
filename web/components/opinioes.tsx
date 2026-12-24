'use client';
import { useState } from 'react';
import { dataCurta, iniciais } from '../lib/format';
import { Guilhoche } from './guilhoche';
import { Photo } from './photo';
import { Arrow, ArrowLeft, Star } from './icons';

export type Opiniao = { id: string; rating: number; comment: string; createdAt: string; nome: string; foto?: string | null };
const PASSO = 9;
const fila = (size: number, cor: string) => <span className={`flex w-max gap-1.5 ${cor}`}>{[1, 2, 3, 4, 5].map((k) => <Star key={k} size={size} />)}</span>;
/** As estrelas cheias ficam por cima das vazias, cortadas na nota certa: 4,5 são quatro e meia. */
const Estrelas = ({ n, size }: { n: number; size: number }) => <span className="relative block w-max" role="img" aria-label={`${n.toLocaleString('pt-PT', { maximumFractionDigits: 1 })} de 5`}>{fila(size, 'text-ink/15')}<span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(n / 5) * 100}%` }}>{fila(size, 'text-[#8A5F12]')}</span></span>;
const Cara = ({ o, letras = 76 }: { o: Opiniao; letras?: number }) => <Photo src={o.foto} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_25%]" fallback={<span className="cartao relative block h-full w-full"><Guilhoche cx={100} cy={122} rx={86} ry={letras * 0.62} n={34} viewBox="0 0 200 250" opacity={0.5} texto={iniciais(o.nome)} /></span>} />;

/** O que dizem os clientes, em papel claro: a nota da casa, uma opinião em destaque com o retrato, e as caras das outras para tocar. */
export function Opinioes({ notas, ditas }: { /** quantas avaliações há de cada nota, de 1 a 5 */ notas: number[]; ditas: Opiniao[] }) {
  const [em, setEm] = useState(0); const [abertas, setAbertas] = useState(0);
  if (!ditas.length) return null;
  const total = notas.reduce((s, q) => s + q, 0); const media = notas.reduce((s, q, i) => s + q * (i + 1), 0) / total;
  const o = ditas[em]; const n = ditas.length; const m = Math.min(n, 12); const ir = (d: number) => setEm((x) => (x + d + m) % m);
  const caras = ditas.slice(0, m); const letra = o.comment.length > 180 ? 'text-[clamp(1.5rem,2.3vw,2.1rem)]' : o.comment.length > 90 ? 'text-[clamp(1.8rem,3.1vw,2.9rem)]' : 'text-[clamp(2.1rem,4.2vw,4rem)]';
  const seta = 'grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-ink transition-colors hover:bg-ink hover:text-goldHi focus-visible:!outline-ink';
  return (
    <section id="avaliacoes" aria-labelledby="t-av" className="relative bg-cream text-ink">
      <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <h2 id="t-av" className="display max-w-[13ch] text-balance text-[clamp(3.3rem,9vw,8.2rem)] font-medium leading-[.9]">O que dizem os clientes</h2>
        <div className="mt-12 grid gap-x-16 gap-y-14 border-t-2 border-ink pt-10 lg:mt-16 lg:grid-cols-[280px_minmax(0,1fr)] lg:pt-14">
          <div><div className="flex items-end gap-6 lg:block"><p className="fig text-[clamp(6rem,10vw,8.6rem)] font-bold leading-[.8] tracking-tighter">{media.toFixed(1)}</p><div className="lg:mt-8"><Estrelas n={media} size={21} /><p className="num mt-3 text-[17px]">em {total} {total === 1 ? 'avaliação' : 'avaliações'}</p></div></div>
            {total > 1 && <dl className="mt-8 space-y-2">{[5, 4, 3, 2, 1].map((k) => { const q = notas[k - 1]; return <div key={k} className="flex items-center gap-3 text-[15px]"><dt className="num flex w-9 items-center gap-1.5 font-semibold">{k}<Star size={10} /><span className="sr-only"> estrelas</span></dt><dd className="flex flex-1 items-center gap-3"><span aria-hidden className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10"><span className="block h-full rounded-full bg-ink" style={{ width: `${(q / total) * 100}%` }} /></span><span className="num w-7 text-right">{q}</span></dd></div>; })}</dl>}</div>

          <div className="min-w-0">
            <figure className="grid items-center gap-x-12 gap-y-7 sm:grid-cols-[minmax(0,210px)_minmax(0,1fr)] lg:min-h-[340px] xl:grid-cols-[260px_minmax(0,1fr)]">
              <span key={`f${o.id}`} className="arco enter-fade relative block aspect-[4/5] w-[170px] overflow-hidden border-2 border-ink bg-ink sm:w-full"><Cara o={o} /></span>
              <div key={o.id} aria-live="polite" className="enter min-w-0"><Estrelas n={o.rating} size={18} /><blockquote className={`display mt-5 text-balance break-words font-medium italic leading-[1.12] ${letra}`}>«{o.comment}»</blockquote><figcaption className="mt-6 flex flex-wrap gap-x-4 text-[17px]"><span className="font-bold">{o.nome}</span><span className="num text-ink/70">{dataCurta(o.createdAt)}</span></figcaption></div>
            </figure>
            {n > 1 && <div className="mt-10 flex items-center gap-5 border-t border-ink/25 pt-7">
              <button type="button" onClick={() => ir(-1)} aria-label="Opinião anterior" className={`${seta} max-sm:hidden`}><ArrowLeft size={15} /></button>
              <div className="no-scrollbar flex min-w-0 flex-1 gap-3 overflow-x-auto p-1">{caras.map((x, i) => <button key={x.id} type="button" onClick={() => setEm(i)} aria-label={`Opinião de ${x.nome}`} aria-current={i === em ? 'true' : undefined} className={`arco relative aspect-[4/5] w-[62px] shrink-0 overflow-hidden border-2 transition-[border-color,opacity] duration-300 focus-visible:!outline-ink ${i === em ? 'border-ink' : 'border-transparent opacity-50 hover:opacity-100'}`}><Cara o={x} letras={96} /></button>)}</div>
              <button type="button" onClick={() => ir(1)} aria-label="Opinião seguinte" className={`${seta} max-sm:hidden`}><Arrow size={15} /></button></div>}
          </div>
        </div>

        {n > 3 && (abertas ? <><ul className="enter mt-16 gap-5 sm:columns-2 lg:columns-3">{ditas.slice(0, abertas).map((x) => (
          <li key={x.id} className="mb-5 break-inside-avoid rounded-[24px] bg-white/70 p-6 shadow-[0_1px_0_rgba(8,8,9,.12)]"><Estrelas n={x.rating} size={14} /><p className="mt-4 break-words text-[17px] leading-relaxed">{x.comment}</p>
            <p className="mt-5 flex items-center gap-4"><span className="arco relative block aspect-[4/5] w-11 shrink-0 overflow-hidden bg-ink"><Cara o={x} letras={96} /></span><span><span className="block font-bold">{x.nome}</span><span className="num block text-sm text-ink/70">{dataCurta(x.createdAt)}</span></span></p></li>))}</ul>
          {abertas < n && <p className="mt-6 text-center"><button type="button" onClick={() => setAbertas(abertas + PASSO)} className="inline-flex min-h-[60px] items-center rounded-2xl border-2 border-ink px-9 font-semibold transition-colors hover:bg-ink hover:text-goldHi focus-visible:!outline-ink">Mostrar mais {Math.min(PASSO, n - abertas)}</button></p>}</>
          : <p className="mt-14 text-center"><button type="button" onClick={() => setAbertas(PASSO)} className="inline-flex min-h-[64px] items-center gap-3 rounded-2xl bg-ink px-9 text-[17px] font-semibold text-goldHi transition-colors hover:bg-cardHi focus-visible:!outline-ink max-sm:w-full max-sm:justify-center">Ver mais opiniões<Arrow size={14} className="rotate-90" /></button></p>)}
      </div>
    </section>
  );
}
