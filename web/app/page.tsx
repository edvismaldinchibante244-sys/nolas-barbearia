import type { Metadata } from 'next';
import Link from 'next/link';
import { API_URL } from '../lib/api';
import { agoraMaputo, dataCurta, estadoHorario, hojeISO, mt, type Horario } from '../lib/format';
import { precoDe } from '../lib/promocoes';
import { linkWa } from '../lib/mensagens';
import { linkMarcar } from '../lib/vagas';
import { PublicShell } from '../components/public-shell';
import { Equipa } from '../components/equipa';
import { FichaNegocio } from '../components/ficha-negocio';
import { Exposicao, type Obra } from '../components/exposicao';
import { Moldura } from '../components/moldura';
import { Guilhoche } from '../components/guilhoche';
import { Reserva } from '../components/reserva';
import { Brasao } from '../components/logo';
import { Placa } from '../components/placa';
import { Rodape } from '../components/rodape';
import { Servicos } from '../components/servicos';
import { SoDono } from '../components/so-dono';
import { Opinioes } from '../components/opinioes';
import { Pontos, type Premio } from '../components/pontos';
import { Photo } from '../components/photo';
import { ValesSite } from '../components/vales-site';
import { Reveal } from '../components/reveal';
import { Arrow, CalendarPlus, Facebook, Instagram, Mail, Phone, Pin, Star, Tiktok, Whatsapp } from '../components/icons';

export const metadata: Metadata = { alternates: { canonical: '/' } };

/** Tudo o que esta página mostra vem da API. O que não existir não aparece. */
async function ler<T>(path: string, vazio: T): Promise<T> {
  try { const r = await fetch(`${API_URL}${path}`, { cache: 'no-store' }); return r.ok ? await r.json() : vazio; } catch { return vazio; }
}
const rede = (v: string, base: string) => (/^https?:\/\//.test(v) ? v : `${base}${v.replace(/^@/, '')}`);

const Titulo = ({ id, children, lado }: { id?: string; children: React.ReactNode; lado?: React.ReactNode }) => (
  <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 lg:mb-16"><h2 id={id} className="display max-w-[14ch] text-balance text-[clamp(2.7rem,6.4vw,5.6rem)] font-medium leading-[.96]">{children}</h2>{lado}</Reveal>
);
const LARGO = 'mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12';

export default async function PaginaInicial() {
  const [servicos, fotos, equipaToda, promos, cfg, avaliacoes, premios] = await Promise.all([
    ler<any[]>('/services', []), ler<any[]>('/gallery', []), ler<any[]>('/barbers', []), ler<any[]>('/promotions', []), ler<any>('/settings', null), ler<any[]>('/reviews', []), ler<Premio[]>('/rewards', []),
  ]);
  const equipa = equipaToda.filter((b) => b.active !== false);
  const promocoes = promos.filter((p) => p.active && (!p.validUntil || p.validUntil.slice(0, 10) >= hojeISO()));
  const media = avaliacoes.length ? avaliacoes.reduce((s, r) => s + r.rating, 0) / avaliacoes.length : null;
  const horario: Horario | null = cfg?.openingHours && Object.keys(cfg.openingHours).length ? cfg.openingHours : null;
  const estado = estadoHorario(horario); const hoje = agoraMaputo().dia;
  const morada = [cfg?.address, cfg?.city].filter(Boolean).join(', ');
  const whats = cfg?.whatsapp?.replace(/\D/g, '');

  const contactos = [
    whats && { Ic: Whatsapp, t: 'WhatsApp', acao: 'Escrever no WhatsApp', v: cfg.whatsapp, href: linkWa('Olá, BSN Nolas. Gostava de marcar uma hora.', cfg.whatsapp) },
    cfg?.phone && { Ic: Phone, t: 'Telefone', acao: 'Telefonar', v: cfg.phone, href: `tel:${cfg.phone.replace(/\s/g, '')}` },
    cfg?.email && { Ic: Mail, t: 'Email', acao: 'Enviar email', v: cfg.email, href: `mailto:${cfg.email}` },
    morada && { Ic: Pin, t: 'Morada', acao: 'Ver o caminho no mapa', v: morada, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${cfg?.name || 'BSN Nolas'}, ${morada}`)}` },
  ].filter(Boolean) as { Ic: typeof Phone; t: string; acao: string; v: string; href: string }[];
  const redes = [
    cfg?.instagram && { Ic: Instagram, t: 'Instagram', href: rede(cfg.instagram, 'https://instagram.com/') },
    cfg?.facebook && { Ic: Facebook, t: 'Facebook', href: rede(cfg.facebook, 'https://facebook.com/') },
    cfg?.tiktok && { Ic: Tiktok, t: 'TikTok', href: rede(cfg.tiktok, 'https://tiktok.com/@') },
  ].filter(Boolean) as { Ic: typeof Phone; t: string; href: string }[];
  const obras: Obra[] = fotos.length
    ? fotos.slice(0, 14).map((g) => ({ id: g.id, url: g.url, titulo: g.caption, href: '/cliente/marcar', botao: 'Quero um corte assim' }))
    : servicos.filter((s) => s.imageUrl).map((s) => ({ id: s.id, url: s.imageUrl, titulo: s.name, sub: `${mt(precoDe(s, promocoes).preco)}, ${s.durationMin || 30} min`, href: linkMarcar({ servico: s.id }), botao: 'Marcar este' }));
  const links = ([['Serviços', '#servicos'], ['Barbeiros', '#barbeiros'], ['Galeria', '#galeria'], promocoes.length > 0 && ['Promoções', '#promocoes'], avaliacoes.some((r) => r.comment) && ['Opiniões', '#avaliacoes'], ['Contactos', '#contactos']]).filter(Boolean) as [string, string][];

  return (
    <PublicShell links={links}>
      <FichaNegocio cfg={cfg} horario={horario} redes={redes.map((r) => r.href)} />
      <main>
        {/* Abertura: a cena ocupa o ecrã, de noite, à luz dos candeeiros */}
        <section id="inicio" className="relative isolate flex flex-col overflow-hidden bg-ink lg:min-h-[max(100svh,700px)]">
          <div aria-hidden className="cena relative -z-10 h-[min(74svh,640px)] w-full overflow-hidden lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[63%]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/abertura.webp" alt="" fetchPriority="high" className="h-full w-full origin-[60%_35%] animate-[kenburns_26s_ease-in-out_infinite_alternate] object-cover object-[62%_16%] lg:object-[50%_24%]" />
            <span className="candeeiro absolute -top-[12%] left-[8%] h-[75%] w-[75%] bg-[radial-gradient(closest-side,rgba(235,190,100,.34),transparent)] mix-blend-screen" />
          </div>
          <span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,8,9,.86),transparent_20%)]" />
          <div className={`${LARGO} relative flex w-full flex-1 flex-col justify-end pb-8 max-lg:-mt-[210px] sm:max-lg:-mt-[260px] lg:pb-11 lg:pt-[130px]`}>
            {(estado || media !== null) && <div className="enter mb-6 flex flex-wrap items-center gap-3 text-[15px] font-semibold lg:mb-auto">{estado && <span className="flex items-center gap-3 rounded-full border border-gold/45 bg-ink/75 px-5 py-2.5"><span className={`h-2.5 w-2.5 rounded-full ${estado.aberto ? 'animate-pulse bg-ok' : 'bg-gold'}`} />{estado.texto}</span>}{media !== null && <span className="flex items-center gap-2.5 rounded-full border border-gold/45 bg-ink/75 px-5 py-2.5"><Star size={13} className="text-gold" /><span className="fig">{media.toFixed(1)}</span><span className="font-normal text-cream/75">em {avaliacoes.length} {avaliacoes.length === 1 ? 'avaliação' : 'avaliações'}</span></span>}</div>}
            <h1 className="display relative font-medium leading-[.86] tracking-[-.03em] [text-shadow:0_4px_40px_rgba(8,8,9,.65)]">
              <span className="enter block text-[clamp(3.7rem,18.4vw,8rem)] lg:text-[clamp(5rem,min(9.3vw,17svh),10.4rem)]" style={{ animationDelay: '.1s' }}>Mais que<br />um corte,</span>
              <em className="enter block whitespace-nowrap font-normal text-goldHi text-[clamp(2.3rem,12.6vw,6.2rem)] lg:text-[clamp(5rem,min(9.3vw,17svh),10.4rem)]" style={{ animationDelay: '.22s' }}>uma assinatura.</em>
            </h1>
            <p className="enter mt-6 max-w-[46ch] text-[17px] leading-relaxed text-cream/90 lg:mt-8 lg:text-lg" style={{ animationDelay: '.32s' }}>Técnica apurada, hora marcada e um ambiente só seu, no coração da Beira.{whats && <a href={linkWa('Olá, BSN Nolas. Gostava de marcar uma hora.', cfg.whatsapp)} target="_blank" rel="noopener noreferrer" className="link ml-4 inline-flex min-h-[32px] max-sm:ml-0 max-sm:mt-2 max-sm:flex items-center !text-[17px]"><Whatsapp size={17} /> WhatsApp</a>}</p>
            <div className="enter relative mt-8 lg:mt-9" style={{ animationDelay: '.4s' }}>{servicos.length > 0 && equipa.length > 0 ? <Reserva servicos={servicos.map((s) => ({ ...s, priceMt: precoDe(s, promocoes).preco }))} equipa={equipa} /> : <Link href="/cliente/marcar" className="btn-gold !min-h-[64px] !px-10 !text-[17px]">Marcar atendimento <Arrow size={13} /></Link>}</div>
          </div>
        </section>

        {/* Carta de serviços, em ouro */}
        <section id="servicos" aria-labelledby="t-servicos" className="relative isolate overflow-hidden bg-gold text-ink">
          <Guilhoche className="-z-10 !text-ink" cx={860} cy={150} rx={330} ry={130} n={60} viewBox="0 0 1000 700" opacity={0.17} />
          <div className={`${LARGO} py-20 lg:py-28`}>
            <Reveal className="mb-10 lg:mb-14"><h2 id="t-servicos" className="display text-balance text-[clamp(3.3rem,9.6vw,8.8rem)] font-medium leading-[.9]">Serviços e preços</h2><p className="mt-6 max-w-[42ch] text-lg font-medium leading-relaxed">Escolha o que quer fazer e marque logo a hora. Preços em meticais, sem surpresas.</p></Reveal>
            {servicos.length ? <Servicos lista={servicos.map((x) => ({ id: x.id, name: x.name, category: x.category, description: x.description, imageUrl: x.imageUrl, min: x.durationMin || 30, conta: precoDe(x, promocoes) }))} /> : <p className="border-y-2 border-ink py-14">A lista de serviços está indisponível neste momento. {contactos.length > 0 && <a href="#contactos" className="font-semibold underline underline-offset-4">Fale connosco</a>}</p>}
          </div>
        </section>

        {/* Barbeiros */}
        <section id="barbeiros" aria-label="Quem o atende" className="relative isolate overflow-hidden bg-[radial-gradient(90%_70%_at_85%_40%,#1D170D,#080809_70%)]">
          <Guilhoche className="-z-10" cx={1130} cy={430} rx={430} ry={180} n={72} viewBox="0 0 1500 900" opacity={0.17} />
          <div className={`${LARGO} py-20 lg:py-28`}>
            {equipa.length ? <Equipa titulo={<div className="mb-10"><h2 className="display text-balance text-[clamp(3.3rem,6.6vw,6.8rem)] font-medium leading-[.9]">Quem o atende</h2><p className="mt-6 max-w-[42ch] text-lg leading-relaxed text-cream/80">Cada um com a sua mão. Escolha com quem quer marcar.</p></div>} servico={servicos[0]?.id} equipa={equipa.map((x) => ({ id: x.id, nome: x.user?.name || 'Barbeiro', faz: x.specialty || x.title, foto: x.user?.avatarUrl, nota: Number(x.rating) || 0, avaliacoes: x.reviewsCount || 0 }))} /> : <p className="border-y border-line py-14 text-muted">A equipa será apresentada em breve.</p>}
          </div>
        </section>

        {/* Galeria: as fotos da casa ou, enquanto não houver, as dos serviços (sem dizer que são trabalhos feitos aqui) */}
        <section id="galeria" aria-labelledby="t-galeria" className="overflow-hidden border-t border-gold/25 bg-[linear-gradient(180deg,#15110B,#0B0A08_55%,#080809)] pb-24 pt-20 lg:pb-32 lg:pt-28">
          {obras.length ? <>
            <Reveal className={`${LARGO} text-center`}><h2 id="t-galeria" className="display text-balance text-[clamp(3rem,8.6vw,7.8rem)] font-medium leading-[.92]">{fotos.length ? 'O nosso trabalho' : 'Escolha o seu estilo'}</h2><p className="mx-auto mt-5 max-w-md text-[17px] leading-relaxed text-cream/75">{fotos.length ? 'Cortes feitos nas nossas cadeiras. Toque numa foto para a ver em grande.' : 'Veja o que fazemos e marque o que mais gostar.'}</p></Reveal>
            <Exposicao obras={obras} exemplos={!fotos.length} />
          </> : <div className={`${LARGO} grid items-center gap-12 lg:grid-cols-2`}>
            <Reveal><Moldura className="mx-auto aspect-[4/5] w-full max-w-[440px]"><span className="cartao grid h-full place-items-center p-6"><Brasao className="h-auto w-full max-w-[340px]" /></span></Moldura></Reveal>
            <Reveal delay={100} className="max-lg:text-center"><h2 id="t-galeria" className="display text-balance text-[clamp(3rem,7vw,6.2rem)] font-medium leading-[.94]">O próximo corte pode ser o seu</h2><p className="mt-6 max-w-md text-lg leading-relaxed text-cream/80 max-lg:mx-auto">As fotografias dos nossos cortes vão aparecer aqui.</p><Link href="/cliente/marcar" className="btn-gold mt-9 !min-h-[60px] !px-10 !text-base">Marcar o meu <Arrow size={13} /></Link></Reveal></div>}
        </section>

        {/* Promoções */}
        {promocoes.length > 0 && <section id="promocoes" aria-labelledby="t-promos" className={`${LARGO} py-24 lg:py-32`}>
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-6 lg:mb-16"><h2 id="t-promos" className="display text-[clamp(3.3rem,9.6vw,8.8rem)] font-medium leading-[.9]">Promoções</h2><p className="max-w-[34ch] text-lg leading-relaxed text-cream/80 lg:pb-3">{promocoes.length === 1 ? 'Um vale à sua espera.' : `${promocoes.length} vales à sua espera.`} Escolha a hora e venha usá-{promocoes.length === 1 ? 'lo' : 'los'}.</p></Reveal>
          <ValesSite promos={promocoes} servicos={servicos} />
        </section>}

        {/* Avaliações reais */}
        <Opinioes notas={[1, 2, 3, 4, 5].map((k) => avaliacoes.filter((r) => r.rating === k).length)} ditas={avaliacoes.filter((r) => r.comment).slice(0, 60).map((r) => ({ id: r.id, rating: r.rating, comment: r.comment, createdAt: r.createdAt, nome: r.client?.name?.split(' ')[0] || 'Cliente', foto: r.client?.avatarUrl }))} />

        {/* Fidelidade */}
        <Pontos premios={premios} porVisita={Number(cfg?.pointsPerBooking) || 0} />

        {/* Contactos e horário: a placa da porta de um lado, como falar connosco do outro */}
        <section id="contactos" aria-labelledby="t-cont" className="group relative isolate overflow-hidden bg-[linear-gradient(180deg,#080809,#15110B_60%,#0B0A08)]">
          <Guilhoche className="-z-10" cx={1010} cy={420} rx={470} ry={200} n={72} viewBox="0 0 1400 1000" opacity={0.2} />
          <div className={`${LARGO} grid items-center gap-x-20 gap-y-16 pb-[190px] pt-20 sm:pb-[240px] lg:pb-[290px] lg:pt-28 ${horario ? 'lg:grid-cols-[minmax(0,1fr)_430px] xl:grid-cols-[minmax(0,1fr)_470px]' : ''}`}>
            <Reveal className="min-w-0">
              {estado && <p className={`inline-flex items-center gap-3.5 rounded-full px-6 py-3.5 text-[17px] font-semibold ${estado.aberto ? 'bg-ok/15 text-ok' : 'border border-gold/50 text-goldHi'}`}><span className={`h-3 w-3 rounded-full ${estado.aberto ? 'animate-pulse bg-ok' : 'bg-gold'}`} />{estado.texto}</p>}
              <h2 id="t-cont" className="display mt-7 max-w-[10ch] text-balance text-[clamp(3.3rem,8.4vw,7.6rem)] font-medium leading-[.9]">{estado && !estado.aberto ? 'Venha ter connosco' : 'A cadeira está à sua espera'}</h2>
              <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:mt-12 lg:grid-cols-1 xl:grid-cols-2">
                <Link href="/cliente/marcar" className={`flex min-h-[104px] items-center gap-5 rounded-[24px] bg-gold p-5 text-ink transition-colors duration-300 hover:bg-goldHi sm:p-6 ${contactos.length % 2 ? '' : 'sm:max-lg:col-span-2 xl:col-span-2'}`}><span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-ink text-goldHi"><CalendarPlus size={19} /></span><span className="min-w-0 flex-1"><span className="block text-xl font-bold">Marcar pelo site</span><span className="mt-0.5 block text-[15px]">A qualquer hora, sem telefonar</span></span><Arrow size={16} /></Link>
                {contactos.map(({ Ic, t, v, href, acao }) => <a key={t} href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="flex min-h-[104px] items-center gap-5 rounded-[24px] border border-gold/30 bg-ink/60 p-5 transition-colors duration-300 hover:border-gold hover:bg-ink sm:p-6"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-gold/50 text-goldHi"><Ic size={19} /></span><span className="min-w-0 flex-1"><span className="block text-[15px] text-cream/75">{acao}</span><span className="fig mt-0.5 block break-words text-base sm:text-lg font-semibold leading-snug [overflow-wrap:anywhere]">{v}</span></span></a>)}
              </div>
              {redes.length > 0 && <div className="mt-7 flex items-center gap-3"><span className="mr-2 text-[15px] text-cream/75">Siga-nos</span>{redes.map(({ Ic, t, href }) => <a key={t} href={href} target="_blank" rel="noopener noreferrer" aria-label={t} className="icon-btn !h-14 !w-14 !rounded-full"><Ic size={19} /></a>)}</div>}
              {!contactos.length && <SoDono><Link href="/dashboard/configuracoes" className="mt-3 flex min-h-[80px] items-center gap-5 rounded-[24px] border-2 border-dashed border-gold/60 p-5 text-goldHi transition-colors hover:border-gold sm:p-6"><Phone size={18} className="shrink-0" /><span className="min-w-0 flex-1"><span className="block font-semibold">Faltam os contactos da casa</span><span className="mt-0.5 block text-sm text-cream/75">Só o proprietário vê este aviso. Toque para os preencher.</span></span><Arrow size={14} /></Link></SoDono>}
            </Reveal>
            {horario && <Reveal delay={120} className="mx-auto w-full max-w-[470px]"><Placa publica nome="BSN Nolas Barbearia e Salão" horario={horario} hoje={hoje} /></Reveal>}
          </div>
        </section>
      </main>
      <Rodape site={links} estado={estado?.texto} morada={morada ? `${morada}, Moçambique` : undefined} redes={redes} />
    </PublicShell>
  );
}
