'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { Service, User as TUser } from '@royal-cut/types';
import { getUser } from '../../lib/auth';
import { useData } from '../../lib/use-data';
import { dataLonga, maiuscula, mt } from '../../lib/format';
import { duracao, precoDaMarcacao } from '../../lib/agenda';
import { precoDe } from '../../lib/promocoes';
import { linkMarcar, nomeDia, proximaVaga, type Vaga } from '../../lib/vagas';
import { Bilhete } from '../../components/bilhete';
import { Caminho } from '../../components/caminho';
import { ClientShell } from '../../components/client-shell';
import { MemberCard } from '../../components/member-card';
import { Servicos } from '../../components/servicos';
import { Avatar, BookingStatus, DataState, Empty, More } from '../../components/ui';
import { Arrow, Refresh, Scissors } from '../../components/icons';

const diasAte = (d: string) => { const a = new Date(); a.setHours(0, 0, 0, 0); const b = new Date(d); b.setHours(0, 0, 0, 0); return Math.round((+b - +a) / 864e5); };

export default function ClienteHome() {
  const [user, setUser] = useState<TUser | null>(null);
  useEffect(() => setUser(getUser()), []);
  const services = useData<Service[]>('/services'); const bookings = useData<any[]>('/bookings/me');
  const me = useData<any>('/users/me'); const rewards = useData<any[]>('/users/rewards');
  const promos = useData<any[]>('/promotions'); const conta = (x: Service) => precoDe(x, promos.data, { vip: !!me.data?.isVip });
  const barbers = useData<any[]>('/barbers', (d) => d.filter((b: any) => b.active !== false));
  const [vagas, setVagas] = useState<{ b: any; v: Vaga }[] | null>(null);

  const next = useMemo(() => {
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    return (bookings.data || []).filter((b) => b.status !== 'DONE' && b.status !== 'CANCELLED' && new Date(b.date) >= hoje).sort((a, b) => +new Date(a.date) - +new Date(b.date) || a.time.localeCompare(b.time))[0] || null;
  }, [bookings.data]);
  // o último corte: serve para repetir e para sugerir vagas do mesmo serviço
  const ultima = useMemo(() => (bookings.data || []).filter((b) => b.status === 'DONE').sort((a, b) => +new Date(b.date) - +new Date(a.date))[0] || null, [bookings.data]);
  const sugerido = services.data?.find((s) => s.id === ultima?.serviceId) || services.data?.[0];
  const podeRepetir = ultima && services.data?.some((s) => s.id === ultima.serviceId) && barbers.data?.some((b) => b.id === ultima.barberId);

  const semMarcacao = !!bookings.data && !next;
  useEffect(() => {
    if (!semMarcacao || !sugerido || !barbers.data) return;
    let vivo = true;
    Promise.all(barbers.data.slice(0, 3).map(async (b) => ({ b, v: await proximaVaga(b.id, sugerido.id).catch(() => null) }))).then((l) => vivo && setVagas(l.filter((x) => x.v)));
    return () => { vivo = false; };
  }, [semMarcacao, sugerido, barbers.data]);

  const nome = user?.name?.split(' ')[0]; const pontos = me.data?.loyaltyPoints ?? 0;
  const falta = next ? diasAte(next.date) : 0;
  const frase = next ? (falta === 0 ? 'É hoje.' : falta === 1 ? 'É já amanhã.' : `Faltam ${falta} dias.`) : 'Está na hora de um corte?';
  const premio = rewards.data?.find((r) => r.cost > pontos);

  return (
    <ClientShell>
      {/* abertura */}
      <section className="relative isolate overflow-hidden border-b border-line">
        {/* a foto fica entre o texto e o cartão, sem tapar ninguém */}
        <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden lg:left-[20%] lg:right-[max(430px,calc(50%-230px))]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/abertura.webp" alt="" className="h-full w-full animate-[kenburns_26s_ease-in-out_infinite_alternate] object-cover object-[60%_20%]" />
          <div className="absolute inset-0 bg-ink/75 lg:bg-transparent lg:bg-[linear-gradient(90deg,#080809_0%,rgba(8,8,9,.35)_38%,rgba(8,8,9,.15)_65%,#080809_100%)]" /><div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink to-transparent" />
        </div>
        <div className="mx-auto grid max-w-[1360px] items-center gap-x-16 grid-cols-[minmax(0,1fr)] gap-y-10 px-4 py-12 sm:px-8 lg:min-h-[560px] lg:grid-cols-[minmax(0,1fr)_420px] lg:px-12 lg:py-16">
          <div>
            <p className="enter text-cream/80">{nome ? `Olá, ${nome}` : 'Olá'}{me.data?.isVip ? ', cliente VIP' : ''}</p>
            <h1 className="display enter mt-3 max-w-[11ch] text-balance text-[clamp(3rem,6.2vw,5.8rem)] font-medium leading-[.96]" style={{ animationDelay: '.08s' }}>{bookings.loading ? ' ' : frase}</h1>
            {next ? <div className="enter mt-7" style={{ animationDelay: '.16s' }}><p className="text-lg text-cream/85">{maiuscula(dataLonga(next.date))}, às {next.time}{next.barber?.user?.name ? `, com ${next.barber.user.name.split(' ')[0]}` : ''}</p><div className="mt-5"><BookingStatus status={next.status} /></div>
              <div className="mt-8 flex flex-wrap gap-3"><Link href="/cliente/historico" className="btn-ghost !min-h-[54px] bg-ink/50 !px-7">Reagendar ou cancelar</Link></div></div>
            : bookings.data && <div className="enter mt-9 flex flex-wrap gap-3" style={{ animationDelay: '.16s' }}><Link href="/cliente/marcar" className="btn-gold !min-h-[56px] !px-8 text-[15px]">Marcar atendimento <Arrow size={13} /></Link>
              {podeRepetir && <Link href={linkMarcar({ servico: ultima.serviceId, barbeiro: ultima.barberId })} className="btn-ghost !min-h-[56px] bg-ink/50 !px-7"><Refresh size={13} /> Repetir o último corte</Link>}</div>}
          </div>
          <div className="enter" style={{ animationDelay: '.22s' }}>
            {next ? <Bilhete titulo="Próxima marcação" d={{ servico: next.service?.name, barbeiro: next.barber?.user?.name, data: maiuscula(dataLonga(next.date)), hora: next.time, duracao: duracao(next), preco: precoDaMarcacao(next), cheio: next.discountPct ? next.service?.priceMt : undefined, promo: next.promotionTitle }} />
              : semMarcacao && sugerido && barbers.data && barbers.data.length > 0 && (
                <section aria-labelledby="vagas" className="rounded-[22px] border border-gold/30 bg-ink/90 p-6 sm:p-7"><h2 id="vagas" className="display text-2xl font-medium">Próximas vagas</h2><p className="mt-1.5 text-sm text-muted">Para {sugerido.name}, {mt(conta(sugerido).preco)}</p>
                  {!vagas ? <div className="mt-6 space-y-3">{[0, 1, 2].map((i) => <span key={i} className="skeleton block h-[74px] !rounded-2xl" />)}</div>
                    : !vagas.length ? <p className="mt-6 text-sm leading-relaxed text-cream/75">Não há horas livres nos próximos sete dias. Veja as semanas seguintes em «Marcar atendimento».</p>
                    : <ul className="mt-6 space-y-3">{vagas.map(({ b, v }) => <li key={b.id}><Link href={linkMarcar({ servico: sugerido.id, barbeiro: b.id, data: v!.dia, hora: v!.hora })} className="group flex items-center gap-4 rounded-2xl border border-line bg-card p-4 transition-colors duration-300 hover:border-gold hover:bg-cardHi"><Avatar name={b.user?.name} src={b.user?.avatarUrl} size={42} /><span className="min-w-0 flex-1"><span className="block truncate font-medium">{b.user?.name}</span><span className="mt-0.5 block text-sm text-muted">{nomeDia(v!.dia)}</span></span><span className="fig text-2xl font-semibold tracking-tight text-goldHi">{v!.hora}</span><Arrow size={12} className="text-gold transition-transform duration-500 ease-expo group-hover:translate-x-1" /></Link></li>)}</ul>}
                </section>)}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
        {/* clube */}
        <section aria-labelledby="clube" className="grid items-center gap-x-16 gap-y-10 py-14 lg:grid-cols-[440px_1fr] lg:py-20">
          <Link href="/cliente/fidelidade" aria-label={`${pontos} pontos. Ver recompensas`} className="block w-full max-w-[460px] rounded-[20px]"><MemberCard name={me.data?.name || user?.name} points={pontos} vip={me.data?.isVip} since={me.data?.createdAt} loading={me.loading} /></Link>
          <div className="min-w-0"><div className="flex flex-wrap items-end justify-between gap-4"><h2 id="clube" className="display max-w-[18ch] text-balance text-[2rem] font-medium leading-[1.05] sm:text-[2.7rem]">{!rewards.data || me.loading ? 'As suas recompensas' : premio ? `Faltam ${premio.cost - pontos} pontos para ${premio.title.toLowerCase()}` : 'Já pode trocar por tudo'}</h2><More href="/cliente/fidelidade">Ver recompensas <Arrow size={11} /></More></div>
            <div className="mt-10">{rewards.data && <Caminho pontos={pontos} recompensas={rewards.data} />}</div></div>
        </section>

        {/* serviços */}
        <section aria-labelledby="menu" className="border-t border-line py-14 lg:py-20">
          <h2 id="menu" className="display text-[2rem] font-medium leading-tight sm:text-[2.7rem]">Escolha o próximo</h2>
          <DataState q={services} what="os serviços" rows={3} empty={<Empty icon={Scissors} title="Sem serviços disponíveis" />}>
            <div className="mt-8 lg:mt-10">{!!services.data?.length && <Servicos escuro lista={services.data.map((x) => ({ id: x.id, name: x.name, category: x.category, description: x.description, imageUrl: x.imageUrl, min: x.durationMin || 30, conta: conta(x) }))} />}</div>
          </DataState>
        </section>
      </div>
    </ClientShell>
  );
}
