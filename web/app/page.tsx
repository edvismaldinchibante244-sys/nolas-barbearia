import Link from 'next/link';
import { API_URL } from '../lib/api';
import { PublicShell } from '../components/public-shell';
import { Photo } from '../components/photo';
import { Reveal } from '../components/reveal';
import { Scissors, Razor, Crown, Star, Arrow, Diamond, ImageIc, Phone, Whatsapp, User as UserIc } from '../components/icons';

async function getJson(path: string) {
  try { const r = await fetch(`${API_URL}${path}`, { cache: 'no-store' }); return r.ok ? r.json() : []; }
  catch { return []; }
}

const fallbackServices = [
  { id: '1', name: 'Corte Clássico', description: 'Corte moderno e elegante', priceMt: 1000, durationMin: 30 },
  { id: '2', name: 'Barba Premium', description: 'Barba completa e estilizada', priceMt: 800, durationMin: 30 },
  { id: '3', name: 'Corte + Barba', description: 'Pacote completo', priceMt: 1400, durationMin: 60 },
  { id: '4', name: 'Tratamento Capilar', description: 'Cuidado e fortalecimento', priceMt: 800, durationMin: 45 },
];

const DESTAQUES = [
  { Ic: Scissors, t: 'Cortes Modernos' },
  { Ic: Razor, t: 'Barba Premium' },
  { Ic: Star, t: 'Tratamento Facial' },
  { Ic: Diamond, t: 'Estilo & Confiança' },
];

export default async function Home() {
  const [live, gallery, barbers, promos] = await Promise.all([
    getJson('/services'), getJson('/gallery'), getJson('/barbers'), getJson('/promotions'),
  ]);
  const services = (live.length ? live : fallbackServices) as any[];
  const fotos = gallery as any[];
  const equipa = barbers as any[];
  const promocoes = (promos as any[]).filter((p) => p.active);

  const Titulo = ({ n, eyebrow, children }: any) => (
    <Reveal>
      <div className="eyebrow flex items-center gap-3"><span className="w-8 h-px bg-gold/50" /> {n} — {eyebrow}</div>
      <h2 className="display text-[clamp(1.9rem,4vw,2.9rem)] mt-3 mb-10 font-semibold">{children}</h2>
    </Reveal>
  );

  return (
    <PublicShell>
      {/* HERO */}
      <section id="inicio" className="px-5 sm:px-8 pt-8 pb-10 lg:pt-12 lg:pb-12">
        <div className="grid lg:grid-cols-[1.05fr_.95fr] xl:gap-12 gap-8 items-center">
          <div className="flex flex-col justify-center py-4 lg:py-8">
            <div className="reveal d1 eyebrow flex items-center gap-3 mb-6"><span className="w-8 h-px bg-gold/60 shrink-0" /> Barbearia premium <span className="text-cream/35">·</span> Beira</div>
            <h1 className="reveal d1 display font-extrabold text-[clamp(2.8rem,6.2vw,5.1rem)] leading-[0.94] text-balance">
              Mais que um corte, <span className="gold-text italic font-semibold">uma assinatura.</span>
            </h1>
            <p className="reveal d2 mt-6 text-cream/60 text-base sm:text-lg max-w-md leading-relaxed">
              Técnica apurada, atenção ao detalhe e um espaço feito para se sentir no seu melhor.
            </p>
            <div className="reveal d3 mt-8 flex flex-wrap items-center gap-4">
              <Link href="/cliente/marcar" className="btn-gold inline-flex items-center gap-2.5">
                Marcar Atendimento <Arrow size={18} />
              </Link>
              <a href="#galeria" className="inline-flex items-center gap-3 text-cream/75 hover:text-goldHi transition group">
                <span className="w-11 h-11 rounded-full border border-line grid place-items-center group-hover:border-gold/60 transition">
                  <ImageIc size={17} className="text-gold" />
                </span>
                <span className="text-sm">Ver Galeria</span>
              </a>
            </div>
            <div className="reveal d4 mt-9 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-cream/45">
              <span className="w-2 h-2 rounded-full bg-gold" />
              <span>Atendimento com hora marcada</span>
              <span className="hidden sm:inline text-cream/20">/</span>
              <span>Beira, Moçambique</span>
            </div>
          </div>

          {/* mosaico */}
          <div className="reveal d2 grid grid-cols-3 grid-rows-2 gap-3 min-h-[380px] lg:min-h-[460px] xl:min-h-[520px]">
              <div className={`${fotos.length >= 3 ? 'col-span-2' : 'col-span-3'} row-span-2 rounded-2xl overflow-hidden border border-line relative group`}>
              <Photo src={fotos[0]?.url || '/images/barber-hero.png'} alt="Barbeiro a preparar um corte na Royal Cut" className="w-full h-full object-cover transition-transform duration-[1.2s] group-hover:scale-105"
                fallback={<div className="text-center px-5"><Razor size={48} className="text-gold/55 mx-auto" /><div className="display text-base mt-3 text-cream/60">Royal Cut</div><div className="text-[10px] text-muted mt-1">Adicione fotos na Galeria</div></div>} />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/10 pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
                <div>
                  <span className="eyebrow text-[9px]">O cuidado está nos detalhes</span>
                  <p className="display text-xl sm:text-2xl text-cream mt-2">Precisão. Presença.</p>
                </div>
                <span className="shrink-0 border border-cream/25 bg-ink/45 backdrop-blur-sm px-3 py-2 text-[10px] tracking-[.22em] uppercase text-cream/80">Royal Cut</span>
              </div>
            </div>
            {fotos.length >= 3 && [fotos[1]?.url, fotos[2]?.url].map((u, i) => (
              <div key={i} className="rounded-2xl overflow-hidden border border-line group">
                <Photo src={u} alt={fotos[i + 1]?.caption || 'Detalhe de um corte realizado na Royal Cut'} className="w-full h-full object-cover transition-transform duration-[1.2s] group-hover:scale-110" fallback={<Diamond size={15} className="text-gold/25" />} />
              </div>
            ))}
          </div>
        </div>

        {/* faixa de destaques */}
        <Reveal delay={120}>
          <div className="surface mt-7 grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-line/60">
            {DESTAQUES.map(({ Ic, t }) => (
              <div key={t} className="flex items-center gap-3 px-5 py-5 justify-center text-cream/75 group cursor-default">
                <Ic size={20} className="text-gold transition-transform duration-500 group-hover:scale-110" />
                <span className="text-[13px]">{t}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* SERVIÇOS */}
      <section id="servicos" className="px-5 sm:px-8 py-16 border-t border-line/40">
        <Titulo n="01" eyebrow="O que fazemos">Nossos Serviços</Titulo>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {services.map((srv, i) => (
            <Reveal key={srv.id || i} delay={i * 85}>
              <div className="group surface surface-hover overflow-hidden h-full">
                <div className="overflow-hidden">
                  <Photo src={srv.imageUrl} alt={srv.name} className="w-full h-40 object-cover transition-transform duration-[1.1s] group-hover:scale-110"
                    fallback={<div className="w-full h-40 grid place-items-center text-gold/35">{[<Scissors key="a" size={28} />, <Razor key="b" size={28} />, <Crown key="c" size={28} />, <Star key="d" size={28} />][i % 4]}</div>} />
                </div>
                <div className="p-5">
                  <div className="display text-lg">{srv.name}</div>
                  <div className="text-[12px] text-cream/45 mt-1">{srv.description}</div>
                  <div className="divider my-4"><Diamond size={8} className="text-gold/50" /></div>
                  <div className="flex items-end justify-between">
                    <div><span className="display text-2xl gold-text">{srv.priceMt}</span><span className="text-xs text-cream/40 ml-1">MT</span></div>
                    <span className="text-[11px] text-cream/30">{srv.durationMin ?? 30} min</span>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* GALERIA */}
      <section id="galeria" className="px-5 sm:px-8 py-16 border-t border-line/40">
        <Titulo n="02" eyebrow="O nosso trabalho">Galeria</Titulo>
        <Reveal>
          <figure className="surface overflow-hidden">
            <Photo
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Painel%20Luxuoso%20da%20Royal%20Cut-qPixKvHwM3ac7xwfXtlh9MeZ02hY8j.png"
              alt="Painel visual da Royal Cut Barbershop com cortes, interior, produtos e promoção."
              className="block h-auto w-full object-contain"
            />
            <figcaption className="px-4 py-3 text-sm text-cream/55">Painel Luxuoso da Royal Cut</figcaption>
          </figure>
        </Reveal>
        {fotos.length > 0 && (
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {fotos.slice(0, 8).map((g, i) => (
              <Reveal key={g.id || i} delay={i * 55}>
                <div className="group overflow-hidden rounded-2xl border border-line">
                  <Photo src={g.url} alt={g.caption || 'Foto de um trabalho da Royal Cut'} className="h-44 w-full object-cover transition-transform duration-[1.1s] group-hover:scale-110" />
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* BARBEIROS */}
      <section id="barbeiros" className="px-5 sm:px-8 py-16 border-t border-line/40">
        <Titulo n="03" eyebrow="Quem o atende">Nossos Barbeiros</Titulo>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {equipa.map((b, i) => (
            <Reveal key={b.id} delay={i * 85}>
              <div className="surface surface-hover p-6 flex items-center gap-5">
                <Photo src={b.user?.avatarUrl} alt={b.user?.name} className="w-20 h-20 rounded-full object-cover shrink-0 border border-gold/25"
                  fallback={<div className="w-20 h-20 rounded-full bg-gold/10 border border-gold/25 grid place-items-center text-gold"><UserIc size={26} /></div>} />
                <div className="min-w-0">
                  <div className="display text-lg truncate">{b.user?.name}</div>
                  <div className="text-[12px] text-cream/45 mt-0.5">{b.specialty || b.title}</div>
                  <div className="flex items-center gap-1.5 mt-2 text-gold text-sm">
                    <Star size={14} /> {b.rating?.toFixed(1)} <span className="text-cream/30 text-xs">({b.reviewsCount})</span>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
          {equipa.length === 0 && <div className="surface p-12 text-center text-cream/40 text-sm sm:col-span-2 xl:col-span-3">A equipa aparece aqui assim que forem cadastrados barbeiros.</div>}
        </div>
      </section>

      {/* PROMOÇÕES */}
      <section id="promocoes" className="px-5 sm:px-8 py-16 border-t border-line/40">
        <Titulo n="04" eyebrow="Vantagens">Promoções</Titulo>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {promocoes.map((p, i) => (
            <Reveal key={p.id} delay={i * 85}>
              <div className="frame surface surface-hover overflow-hidden h-full">
                {p.imageUrl && <Photo src={p.imageUrl} alt={p.title} className="w-full h-32 object-cover opacity-75" />}
                <div className="p-6 relative">
                  <div className="absolute -right-10 -top-10 w-32 h-32 bg-gold/10 blur-2xl rounded-full" />
                  <div className="display text-4xl gold-text relative">-{p.discountPct}%</div>
                  <div className="font-medium mt-2">{p.title}</div>
                  <div className="text-[12px] text-cream/45 mt-1">{p.description}</div>
                  {p.validUntil && <div className="text-[11px] text-muted mt-3">Válida até {new Date(p.validUntil).toLocaleDateString('pt-PT')}</div>}
                </div>
              </div>
            </Reveal>
          ))}
          {promocoes.length === 0 && (
            <Reveal>
              <div className="frame surface p-10 sm:col-span-2 xl:col-span-3 relative overflow-hidden">
                <div className="absolute -right-20 -top-20 w-80 h-80 bg-gold/10 blur-[90px] rounded-full" />
                <div className="relative max-w-md">
                  <Crown size={28} className="text-gold" />
                  <h3 className="display text-3xl mt-4">Programa <span className="gold-text italic">VIP</span></h3>
                  <p className="text-cream/55 mt-3 font-light">Prioridade na agenda, descontos até 30% e atendimento exclusivo.</p>
                  <Link href="/registar" className="btn-gold inline-flex items-center gap-2 mt-7">Tornar-me cliente <Arrow size={17} /></Link>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* SOBRE */}
      <section id="sobre" className="px-5 sm:px-8 py-16 border-t border-line/40">
        <Titulo n="05" eyebrow="A casa">Sobre Nós</Titulo>
        <Reveal>
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div className="surface p-8">
              <p className="text-cream/60 leading-relaxed font-light">
                A Royal Cut nasceu na Beira com uma ideia simples: tratar cada cliente como convidado. Juntamos técnica,
                produtos de qualidade e um ambiente onde se sente à vontade — porque um bom corte começa muito antes da tesoura.
              </p>
              <div className="divider my-6"><Diamond size={9} className="text-gold/50" /></div>
              <div className="grid grid-cols-3 gap-4 text-center">
                {[['4.9', 'Avaliação'], ['1.2k+', 'Clientes'], [String(equipa.length || 3), 'Barbeiros']].map(([v, k]) => (
                  <div key={k}><div className="display text-2xl gold-text">{v}</div><div className="text-[11px] text-cream/40 mt-1">{k}</div></div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden border border-line h-72">
              <Photo src={fotos[3]?.url} alt="Royal Cut" className="w-full h-full object-cover"
                fallback={<div className="text-center"><Crown size={34} className="text-gold/45 mx-auto" /><div className="text-[11px] text-muted mt-2">Beira · Moçambique</div></div>} />
            </div>
          </div>
        </Reveal>
      </section>

      {/* CONTACTOS */}
      <section id="contactos" className="px-5 sm:px-8 py-16 border-t border-line/40">
        <Titulo n="06" eyebrow="Fale connosco">Contactos</Titulo>
        <div className="grid sm:grid-cols-3 gap-5">
          {[
            { Ic: Phone, t: 'Telefone', v: '+258 84 000 0000' },
            { Ic: Whatsapp, t: 'WhatsApp', v: 'Mensagem direta' },
            { Ic: Crown, t: 'Morada', v: 'Beira, Moçambique' },
          ].map(({ Ic, t, v }, i) => (
            <Reveal key={t} delay={i * 80}>
              <div className="surface surface-hover p-6 text-center">
                <div className="w-12 h-12 rounded-xl bg-gold/10 border border-gold/20 grid place-items-center text-gold mx-auto"><Ic size={20} /></div>
                <div className="text-[11px] text-cream/40 mt-4">{t}</div>
                <div className="text-sm mt-1">{v}</div>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="divider mt-14"><Diamond size={9} className="text-gold/40" /></div>
        <p className="text-center text-[12px] text-cream/30 mt-5">Royal Cut Barbershop · Qualidade. Confiança. Elegância.</p>
      </section>
    </PublicShell>
  );
}
