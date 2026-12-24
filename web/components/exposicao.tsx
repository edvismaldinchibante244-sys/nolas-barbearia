'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { getUser } from '../lib/auth';
import { Guilhoche } from './guilhoche';
import { Moldura } from './moldura';
import { Photo } from './photo';
import { Modal } from './ui';
import { Arrow, ArrowLeft, Camera } from './icons';

export type Obra = { id: string; url: string; titulo?: string | null; sub?: string; href: string; botao: string };

/** A galeria do site: a foto do meio em moldura de ouro, as vizinhas na penumbra. `exemplos`: ainda não há fotos da casa, mostram-se as dos serviços. */
export function Exposicao({ obras, exemplos = false }: { obras: Obra[]; exemplos?: boolean }) {
  const n = obras.length; const [em, setEm] = useState(0); const [aberta, setAberta] = useState(false); const [dono, setDono] = useState(false);
  const toque = useRef<number | null>(null); const arrastou = useRef(false); const tira = useRef<HTMLDivElement>(null);
  useEffect(() => { setDono(getUser()?.role === 'OWNER'); }, []);
  const ir = (d: number) => setEm((x) => (x + d + n) % n);
  // a miniatura escolhida fica à vista, sem mexer no resto da página
  useEffect(() => { const t = tira.current, b = t?.children[em] as HTMLElement | undefined; if (t && b) t.scrollTo({ left: b.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); }, [em]);
  const o = obras[em]; const nome = o.titulo || `Foto ${em + 1}`;
  const seta = 'grid h-14 w-14 shrink-0 place-items-center rounded-full border border-gold/50 text-goldHi transition-colors duration-300 hover:bg-gold hover:text-ink sm:h-16 sm:w-16';
  return (
    <div role="group" aria-roledescription="galeria" aria-label="Fotografias" onKeyDown={(e) => { if (aberta || n < 2) return; if (e.key === 'ArrowRight') ir(1); if (e.key === 'ArrowLeft') ir(-1); }}>
      <div className="group relative isolate touch-pan-y overflow-hidden pb-14 pt-16"
        onPointerDown={(e) => { toque.current = e.clientX; arrastou.current = false; }} onPointerCancel={() => { toque.current = null; }}
        onPointerUp={(e) => { if (toque.current === null) return; const d = e.clientX - toque.current; toque.current = null; if (Math.abs(d) > 45 && n > 1) { arrastou.current = true; ir(d < 0 ? 1 : -1); } }}
        onClickCapture={(e) => { if (arrastou.current) { e.preventDefault(); e.stopPropagation(); arrastou.current = false; } }}>
        <Guilhoche className="-z-20 [mask-image:linear-gradient(transparent,#000_18%,#000_70%,transparent)]" cx={800} cy={420} rx={760} ry={330} n={84} viewBox="0 0 1600 840" opacity={0.17} />
        <span aria-hidden className="absolute left-1/2 top-0 -z-10 h-full w-[min(1100px,130vw)] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(211,172,91,.24),transparent)]" />
        <div className="relative mx-auto aspect-[3/4] w-[min(74vw,470px)]">{obras.map((x, i) => {
          let d = (i - em + n) % n; if (n > 2 && d > n / 2) d -= n; if (n === 2 && em === 1 && i === 0) d = -1;
          const longe = Math.abs(d), centro = d === 0, vista = longe <= (n > 4 ? 2 : 1);
          return (
            <button key={x.id} type="button" tabIndex={centro ? 0 : -1} aria-hidden={!centro} onClick={() => (centro ? setAberta(true) : setEm(i))} aria-label={centro ? `Ver ${nome} em grande` : undefined} draggable={false}
              className={`absolute inset-0 block transition-[transform,opacity,filter] duration-700 ease-expo ${centro ? 'cursor-zoom-in' : 'brightness-[.42] hover:brightness-75'} ${vista ? '' : 'pointer-events-none'}`}
              style={{ transform: `translateX(${Math.sign(d) * (longe === 1 ? 88 : 156)}%) scale(${centro ? 1 : longe === 1 ? 0.78 : 0.6})`, opacity: vista ? 1 : 0, zIndex: 10 - longe }}>
              <Moldura className="h-full"><Photo src={x.url} alt={centro ? x.titulo || 'Corte feito na BSN Nolas' : ''} className="pointer-events-none h-full w-full select-none object-cover object-[50%_30%]" /></Moldura>
            </button>);
        })}</div>
      </div>

      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between gap-5">
          {n > 1 ? <button type="button" onClick={() => ir(-1)} aria-label="Foto anterior" className={seta}><ArrowLeft size={17} /></button> : <span />}
          <div aria-live="polite" className="min-w-0 flex-1 text-center"><p key={o.id} className="display enter text-balance break-words text-[clamp(2rem,5.4vw,4.4rem)] font-medium leading-[1.02]">{nome}</p>{o.sub && <p className="num mt-3 text-[17px] text-goldHi">{o.sub}</p>}</div>
          {n > 1 ? <button type="button" onClick={() => ir(1)} aria-label="Foto seguinte" className={seta}><Arrow size={17} /></button> : <span />}
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href={o.href} className="btn-gold !min-h-[60px] !rounded-2xl !px-9 !text-base max-sm:w-full">{o.botao}<Arrow size={13} /></Link>{dono && <Link href="/dashboard/galeria" className="btn-ghost !min-h-[60px] !rounded-2xl !px-7 !text-base max-sm:w-full"><Camera size={15} />{exemplos ? 'Publicar fotos da casa' : 'Gerir as fotos'}</Link>}</div>
        {n > 1 && <div ref={tira} className="no-scrollbar relative mt-12 flex gap-3 overflow-x-auto p-1 [&>:first-child]:ml-auto [&>:last-child]:mr-auto">{obras.map((x, i) => (
          <button key={x.id} type="button" onClick={() => setEm(i)} aria-label={`Mostrar ${x.titulo || `foto ${i + 1}`}`} aria-current={i === em ? 'true' : undefined}
            className={`arco relative aspect-[4/5] w-[68px] shrink-0 overflow-hidden border-2 transition-[border-color,opacity] duration-300 sm:w-[84px] ${i === em ? 'border-gold' : 'border-transparent opacity-45 hover:opacity-100'}`}><Photo src={x.url} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_25%]" /></button>))}</div>}
      </div>
      {aberta && <Modal title={nome} description={n > 1 ? `Foto ${em + 1} de ${n}` : undefined} onClose={() => setAberta(false)} width="max-w-3xl"><Photo src={o.url} alt={nome} className="mx-auto max-h-[70vh] min-h-[200px] max-w-full rounded-xl object-contain" /></Modal>}
    </div>
  );
}
