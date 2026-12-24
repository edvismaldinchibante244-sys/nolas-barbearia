import Link from 'next/link';
import { API_URL } from '../lib/api';
import { Guilhoche } from './guilhoche';
import { Logo } from './logo';
import { Arrow, ArrowLeft, Mail, Phone, Pin, Whatsapp } from './icons';

export type Casa = { nome: string; pontos: number | null; contactos: { Ic: typeof Phone; t: string; v: string; href?: string }[] };
export type Seccao = { id: string; t: string; c: React.ReactNode };

/** Nome, contactos e regra dos pontos, tal como estão nas Configurações. */
export async function lerCasa(): Promise<Casa> {
  let c: any = null;
  try { const r = await fetch(`${API_URL}/settings`, { cache: 'no-store' }); if (r.ok) c = await r.json(); } catch { /* o texto lê-se na mesma */ }
  const morada = [c?.address, c?.city].filter(Boolean).join(', '); const w = c?.whatsapp?.replace(/\D/g, '');
  return {
    nome: c?.name || 'BSN Nolas Barbearia & Salão', pontos: typeof c?.pointsPerBooking === 'number' ? c.pointsPerBooking : null,
    contactos: [
      w && { Ic: Whatsapp, t: 'WhatsApp', v: c.whatsapp, href: `https://wa.me/${w}` },
      c?.phone && { Ic: Phone, t: 'Telefone', v: c.phone, href: `tel:${c.phone.replace(/\s/g, '')}` },
      c?.email && { Ic: Mail, t: 'Email', v: c.email, href: `mailto:${c.email}` },
      c?.address && { Ic: Pin, t: 'Morada', v: morada },
    ].filter(Boolean) as Casa['contactos'],
  };
}

export const Lista = ({ children }: { children: React.ReactNode[] }) => <ul className="space-y-3">{children.map((c, i) => <li key={i} className="flex gap-4"><span aria-hidden className="mt-[.72em] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" /><span className="min-w-0">{c}</span></li>)}</ul>;

export function Contactos({ casa }: { casa: Casa }) {
  if (!casa.contactos.length) return <p>Fale connosco na barbearia, na Beira.</p>;
  return <ul className="grid gap-3 sm:grid-cols-2">{casa.contactos.map(({ Ic, t, v, href }) => {
    const dentro = <><Ic size={16} className="shrink-0 text-gold" /><span className="min-w-0"><span className="block text-[13px] text-muted">{t}</span><span className="block break-words font-semibold text-cream">{v}</span></span></>;
    const cls = 'flex min-h-[76px] items-center gap-4 rounded-[20px] border border-line bg-card px-5 py-4 text-base leading-snug';
    return <li key={t}>{href ? <a href={href} className={`${cls} transition-colors hover:border-gold`}>{dentro}</a> : <span className={cls}>{dentro}</span>}</li>;
  })}</ul>;
}

/** Texto da casa para ler: o resumo primeiro, em ouro, e depois tudo por capítulos. */
export function Documento({ titulo, data, resumo, seccoes, outro }: { titulo: string; data: string; resumo: [string, string][]; seccoes: Seccao[]; outro: { href: string; t: string } }) {
  const L = 'mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-12';
  return (
    <>
      <header className="cartao group relative isolate overflow-hidden border-b border-gold/25">
        <Guilhoche className="-z-10" cx={1000} cy={170} rx={330} ry={136} n={64} viewBox="0 0 1200 460" opacity={0.2} />
        <div className={`${L} flex items-center justify-between gap-6 py-7`}><Link href="/" aria-label="BSN Nolas, página inicial"><Logo size="sm" claro /></Link><Link href="/" className="inline-flex min-h-[44px] items-center gap-2.5 text-sm text-cream/75 transition-colors hover:text-goldHi"><ArrowLeft size={11} />Voltar ao site</Link></div>
        <div className={`${L} enter pb-32 pt-10 lg:pb-40 lg:pt-20`}><h1 className="display max-w-[12ch] text-balance text-[clamp(3.2rem,9vw,8rem)] font-medium leading-[.92]">{titulo}</h1><p className="mt-7 text-cream/75">Em vigor desde {data}</p></div>
      </header>
      <main className={`${L} pb-28`}>
        <section aria-labelledby="resumo" className="relative z-10 -mt-20 rounded-[32px] bg-gold p-7 text-ink sm:p-10 lg:-mt-24 lg:p-12"><h2 id="resumo" className="display text-[2rem] font-medium sm:text-[2.6rem]">Em poucas palavras</h2>
          <dl className="mt-7 grid gap-x-12 border-t-2 border-ink sm:grid-cols-2">{resumo.map(([t, d]) => <div key={t} className="border-b border-ink/25 py-5"><dt className="text-lg font-bold">{t}</dt><dd className="mt-1 leading-relaxed">{d}</dd></div>)}</dl></section>
        <div className="mt-16 grid gap-x-16 lg:mt-24 lg:grid-cols-[280px_minmax(0,1fr)]">
          <nav aria-label="Capítulos" className="hidden lg:block"><ol className="sticky top-10 border-l border-line">{seccoes.map((s) => <li key={s.id}><a href={`#${s.id}`} className="-ml-px block border-l-2 border-transparent py-2.5 pl-5 text-[15px] text-cream/70 transition-colors hover:border-gold hover:text-goldHi">{s.t}</a></li>)}</ol></nav>
          <div className="min-w-0">{seccoes.map((s, i) => <section key={s.id} id={s.id} aria-labelledby={`t-${s.id}`} className={`scroll-mt-10 ${i ? 'mt-14 border-t border-line pt-14' : ''}`}><h2 id={`t-${s.id}`} className="display text-balance text-[clamp(1.9rem,3.6vw,2.8rem)] font-medium leading-[1.08]">{s.t}</h2><div className="mt-5 max-w-[66ch] space-y-4 text-[17px] leading-[1.75] text-cream/85">{s.c}</div></section>)}
            <Link href={outro.href} className="btn-ghost mt-16 !min-h-[60px] !rounded-2xl !border-gold/40 !px-7 !text-base">{outro.t}<Arrow size={13} /></Link></div>
        </div>
      </main>
    </>
  );
}
