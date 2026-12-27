'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { DashboardStats } from '@royal-cut/types';
import { useData } from '../../lib/use-data';
import { getUser } from '../../lib/auth';
import { useAgora } from '../../lib/agenda';
import { dataCurta, dataLonga, estadoHorario, maiuscula, mt } from '../../lib/format';
import { Cadeiras } from '../../components/cadeiras';
import { DashShell, STOCK_BAIXO } from '../../components/dash-shell';
import { DayBoard, useAgendaEquipa } from '../../components/day-board';
import { AvisoMensalidade } from '../../components/mensalidade';
import { Guilhoche } from '../../components/guilhoche';
import { Barras, Colunas, COR } from '../../components/charts';
import { Avatar, DataState, Empty, LoadError, More, Page, Panel } from '../../components/ui';
import { Arrow, Box, Calendar, Chart, CheckCircle, Clock, Crown, Images, Phone, Plus, Scissors, Users, UserTie, Wallet, type IconType } from '../../components/icons';

const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

export default function Dashboard() {
  const st = useData<DashboardStats>('/stats/dashboard');
  const rev = useData<{ labels: string[]; values: number[]; hasData: boolean }>('/stats/revenue');
  const top = useData<any[]>('/stats/top-services', (d) => d.items);
  const barbers = useData<any[]>('/barbers');
  const clients = useData<any[]>('/users', (d) => d.filter((u: any) => u.role === 'CLIENT').slice(0, 5));
  const services = useData<any[]>('/services'); const products = useData<any[]>('/products'); const gallery = useData<any[]>('/gallery');
  const agenda = useAgendaEquipa(barbers.data); const agora = useAgora();
  const [dia, setDia] = useState<Date | null>(null); const [aberta, setAberta] = useState<any | null>(null);
  const [ola, setOla] = useState({ s: 'Painel', d: '' });
  useEffect(() => {
    const h = new Date().getHours(); const nome = getUser()?.name?.split(' ')[0];
    setDia(new Date());
    setOla({ s: `${h < 12 ? 'Bom dia' : h < 19 ? 'Boa tarde' : 'Boa noite'}${nome ? `, ${nome}` : ''}`, d: maiuscula(dataLonga(new Date())) });
  }, []);

  const s = st.data;
  const mes = rev.data?.values.at(-1) ?? 0, antes = rev.data?.values.at(-2) ?? 0; const m = dia?.getMonth() ?? 0;
  const conta = [
    { t: 'Receita', v: s?.revenueMt || 0, sinal: '' }, { t: 'Despesas', v: s?.expensesMt || 0, sinal: '−' }, { t: 'Comissões', v: s?.commissionsMt || 0, sinal: '−' },
  ];
  const equipa = (barbers.data || []).filter((b) => b.active !== false);
  const casa = agenda.horario && Object.keys(agenda.horario).length ? estadoHorario(agenda.horario) : null;
  const verDia = (d: string) => { setDia(new Date(d)); document.getElementById('agenda')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  // só o que os dados mostram que falta fazer; o que não carregou não conta como falta
  const hoje0 = dia ? new Date(new Date().setHours(0, 0, 0, 0)).getTime() : 0;
  const marc = Object.values(agenda.todas || {}).flat().sort((a, b) => a.date.localeCompare(b.date));
  const atrasadas = marc.filter((b) => new Date(b.date).getTime() < hoje0 && !['DONE', 'CANCELLED'].includes(b.status));
  const pendentes = marc.filter((b) => b.status === 'PENDING' && new Date(b.date).getTime() >= hoje0);
  const semFoto = (services.data || []).filter((x) => !x.imageUrl).length; const cfg = agenda.cfg;
  const acabar = (products.data || []).filter((p: any) => p.trackStock && p.quantity <= STOCK_BAIXO).length;
  const tarefas: { Ic: IconType; t: string; d: string; href?: string; fazer?: () => void }[] = [
    ...(atrasadas.length ? [{ Ic: Clock, t: plural(atrasadas.length, 'atendimento por fechar', 'atendimentos por fechar'), d: 'De dias anteriores. Conclua para contar na receita.', fazer: () => verDia(atrasadas[0].date) }] : []),
    ...(pendentes.length ? [{ Ic: Calendar, t: plural(pendentes.length, 'marcação por confirmar', 'marcações por confirmar'), d: 'Abra a marcação no dia e confirme.', fazer: () => verDia(pendentes[0].date) }] : []),
    ...(acabar ? [{ Ic: Box, t: plural(acabar, 'produto a acabar', 'produtos a acabar'), d: 'Veja o que falta repor no stock.', href: '/dashboard/stock' }] : []),
    ...(cfg && !cfg.falhou && !cfg.phone && !cfg.whatsapp ? [{ Ic: Phone, t: 'Faltam os contactos', d: 'Sem telefone nem WhatsApp, o cliente não consegue ligar.', href: '/dashboard/configuracoes' }] : []),
    ...(semFoto ? [{ Ic: Scissors, t: plural(semFoto, 'serviço sem foto', 'serviços sem foto'), d: 'As fotos aparecem na página inicial.', href: '/dashboard/servicos' }] : []),
    ...(gallery.data && !gallery.data.length ? [{ Ic: Images, t: 'A galeria está vazia', d: 'Mostre os seus cortes a quem visita o site.', href: '/dashboard/galeria' }] : []),
  ];
  const aVer = !!agenda.todas && !!cfg && !services.loading && !products.loading && !gallery.loading;
  const totais: [string, React.ReactNode][] = [['marcações', s?.bookings], ['clientes', s?.clients], ['em stock', s?.productsInStock]];

  return (
    <DashShell>
      <Page largo>
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-cream/70">{ola.d || '\u00a0'}{casa && <span className="flex items-center gap-2 text-goldHi"><span aria-hidden className={`h-2 w-2 rounded-full ${casa.aberto ? 'bg-ok' : 'bg-gold/50'}`} />{casa.texto}</span>}</p>
            <h1 className="display mt-3 text-balance text-[clamp(2.5rem,5.4vw,5rem)] font-medium leading-[.98]">{ola.s}</h1>
          </div>
          {st.error && !s ? <button type="button" onClick={st.reload} className="btn-ghost btn-sm">Voltar a carregar os totais</button> : <dl className="flex gap-9 sm:gap-12">{totais.map(([t, v]) => <div key={t} className="flex flex-col-reverse"><dt className="mt-1.5 text-[13px] text-muted">{t}</dt><dd className="fig text-[2.1rem] font-semibold leading-none tracking-tight">{s ? v : '—'}</dd></div>)}</dl>}
        </header>
        <AvisoMensalidade />

        <div className="mt-10 grid gap-10 xl:grid-cols-[minmax(340px,.82fr)_1.9fr] xl:gap-12">
          <section aria-label="Receita do mês" className="group relative isolate flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[28px] bg-gold p-7 text-ink sm:p-9">
            <Guilhoche className="-z-10 !text-ink" cx={330} cy={64} rx={150} ry={62} n={44} viewBox="0 0 400 420" opacity={0.42} />
            <h2 className="text-[15px] font-semibold">Receita de {MES[m]}</h2>
            <div>
              <p className="fig text-[clamp(3rem,5.6vw,4.9rem)] font-bold leading-[.9] tracking-tighter xl:text-[clamp(3rem,4.4vw,4.6rem)]">{rev.loading ? '—' : rev.error ? 'Sem ligação' : <>{mes.toLocaleString('pt-PT')} <span className="text-[.42em] tracking-tight">MT</span></>}</p>
              <p className="mt-4 text-[15px] leading-relaxed">{rev.error ? 'Não foi possível ler a receita.' : <>{!!antes && <span className="block">Em {MES[(m + 11) % 12]}: {mt(antes)}</span>}<span className="block">Desde o início: {mt(s?.revenueMt)}</span></>}</p>
              <div className="mt-7 flex flex-wrap gap-2.5">
                <Link href="/dashboard/financeiro?novo=pagamento" className="btn bg-ink text-goldHi hover:bg-cardHi"><Wallet size={14} /> Registar pagamento</Link>
                <Link href="/dashboard/servicos?novo=1" className="btn border border-ink/45 hover:border-ink hover:bg-ink/10"><Plus size={13} /> Novo serviço</Link>
              </div>
            </div>
          </section>
          <section aria-labelledby="cadeiras" className="min-w-0">
            <div className="mb-5 flex items-center justify-between gap-4"><h2 id="cadeiras" className="display text-[1.7rem] font-medium">Nas cadeiras agora</h2><More href="/dashboard/barbeiros">Gerir equipa</More></div>
            <DataState q={barbers} what="a equipa" rows={3} empty={<Empty icon={UserTie} title="Sem barbeiros" action={<Link href="/dashboard/barbeiros?novo=1" className="btn-ghost btn-sm">Adicionar barbeiro</Link>} />}>
              {agenda.falhou && !agenda.todas ? <LoadError onRetry={agenda.ler} what="as marcações" /> : agenda.todas && agenda.cfg && agora !== null ? <Cadeiras barbeiros={equipa} todas={agenda.todas} horario={agenda.horario} agora={agora} onAbrir={setAberta} /> : <div className="skeleton h-[320px] rounded-[28px]" />}
            </DataState>
          </section>
        </div>

        <div id="agenda" className="mt-14 scroll-mt-24"><DayBoard barbers={barbers} reloadBarbers={barbers.reload} agenda={agenda} dia={dia} setDia={setDia} aberta={aberta} setAberta={setAberta} onChanged={() => { st.reload(); rev.reload(); top.reload(); }} /></div>

        <section aria-labelledby="fazer" className="mt-14">
          <h2 id="fazer" className="display text-[1.7rem] font-medium sm:text-[2.1rem]">Precisa de si</h2>
          {!aVer ? <div className="skeleton mt-6 h-28 rounded-2xl" /> : !tarefas.length ? <p className="mt-5 flex items-center gap-3 text-cream/80"><CheckCircle size={17} className="text-ok" />Tudo em dia. Não há nada à sua espera.</p> : (
            <ul className="mt-6 grid border-t border-gold/40 md:grid-cols-2 md:gap-x-12">{tarefas.map(({ Ic, t, d, href, fazer }) => {
              const c = <><Ic size={20} className="shrink-0 text-gold" /><span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold transition-colors group-hover:text-goldHi">{t}</span><span className="mt-1 block text-sm text-muted">{d}</span></span><Arrow size={14} className="shrink-0 text-gold transition-transform duration-500 ease-expo group-hover:translate-x-1.5" /></>;
              const cl = 'group flex min-h-[88px] w-full items-center gap-5 border-b border-line py-5 text-left';
              return <li key={t}>{href ? <Link href={href} className={cl}>{c}</Link> : <button type="button" onClick={fazer} className={cl}>{c}</button>}</li>; })}</ul>
          )}
        </section>

        <div className="mt-14 grid gap-5 xl:grid-cols-[1.75fr_1fr]">
          <Panel title="Receita por mês" action={<More href="/dashboard/relatorios">Relatórios <Arrow size={11} /></More>}>
            {rev.loading ? <div className="skeleton h-[330px]" /> : rev.error ? <LoadError onRetry={rev.reload} what="a receita" />
              : rev.data?.hasData ? <Colunas height={300} series={[{ k: 'r', nome: 'Receita', cor: COR.entrou, grupo: 0 }]} pontos={rev.data.values.map((v, i) => ({ curto: rev.data!.labels[i], nome: `${rev.data!.labels[i]}${i === rev.data!.values.length - 1 ? ', mês atual' : ''}`, v: { r: v } }))} />
              : <Empty icon={Chart} title="Ainda não há pagamentos" action={<Link href="/dashboard/financeiro?novo=pagamento" className="btn-ghost btn-sm">Registar o primeiro</Link>}>Cada atendimento concluído ou pagamento registado aparece aqui.</Empty>}
          </Panel>

          <section className="cartao flex flex-col rounded-2xl border border-gold/35 p-8 sm:p-10">
            <h2 className="display text-[1.7rem] font-medium">Resultado</h2>
            <dl className="mt-6 flex-1 text-sm">
              {conta.map((c) => <div key={c.t} className="flex justify-between gap-4 border-b border-dotted border-gold/40 py-4"><dt className="text-cream/75">{c.t}</dt><dd className="num font-medium">{c.v ? c.sinal : ''} {mt(c.v)}</dd></div>)}
            </dl>
            <div className="mt-8"><p className="text-sm text-cream/75">Lucro líquido</p>
              <p className={`fig mt-2 text-[clamp(2.2rem,3.6vw,3.2rem)] font-semibold leading-none tracking-tight ${(s?.profitMt || 0) < 0 ? 'text-bad' : 'text-goldHi'}`}>{st.loading ? '—' : mt(s?.profitMt)}</p></div>
          </section>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <Panel title="Serviços mais procurados" action={<More href="/dashboard/servicos">Gerir</More>}>
            <DataState q={top} what="os serviços" rows={3} empty={<Empty icon={Scissors} title="Sem marcações ainda">A lista ordena-se com as marcações reais.</Empty>}><Barras itens={(top.data || []).map((x: any) => ({ id: x.name, nome: x.name, n: x.count, nota: `${x.pct}%` }))} valor={(n) => plural(n, 'marcação', 'marcações').replace('marcações', 'marc.').replace('marcação', 'marc.')} /></DataState>
          </Panel>
          <Panel title="Clientes recentes" action={<More href="/dashboard/clientes">Ver todos</More>}>
            <DataState q={clients} what="os clientes" rows={3} empty={<Empty icon={Users} title="Sem clientes ainda" />}>
              <ul className="divide-y divide-line">{clients.data?.map((c) => (
                <li key={c.id} className="flex items-center gap-3.5 py-3"><Avatar name={c.name} src={c.avatarUrl} />
                  <div className="min-w-0 flex-1"><p className="flex items-center gap-2 text-sm font-medium"><span className="truncate">{c.name}</span>{c.isVip && <Crown size={11} className="text-gold" />}</p><p className="num mt-0.5 text-xs text-muted">{c.phone}</p></div>
                  <span className="text-xs text-muted">{dataCurta(c.createdAt)}</span></li>
              ))}</ul>
            </DataState>
          </Panel>
        </div>
      </Page>
    </DashShell>
  );
}
