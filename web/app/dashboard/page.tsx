'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { api } from '../../lib/api';
import { DashShell } from '../../components/dash-shell';
import { Photo } from '../../components/photo';
import type { DashboardStats } from '@royal-cut/types';
import { Chart, Calendar, Users, Wallet, Box, Scissors, Star, User as UserIc, Arrow, Crown, Diamond } from '../../components/icons';
import { AreaChart, Donut, Spark } from '../../components/charts';

const empty: DashboardStats = { clients: 0, barbers: 0, services: 0, bookings: 0, revenueMt: 0, expensesMt: 0, commissionsMt: 0, profitMt: 0, productsInStock: 0 };




export default function Dashboard() {
  const [s, setS] = useState<DashboardStats>(empty);
  const [barbers, setBarbers] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [rev, setRev] = useState<{ labels: string[]; values: number[]; hasData: boolean }>({ labels: [], values: [], hasData: false });
  const [top, setTop] = useState<{ items: { name: string; count: number; pct: number }[]; hasData: boolean }>({ items: [], hasData: false });
  useEffect(() => {
    api.get('/stats/dashboard').then((r) => setS(r.data)).catch(() => {});
    api.get('/barbers').then((r) => setBarbers(r.data)).catch(() => {});
    api.get('/services').then((r) => setServices(r.data)).catch(() => {});
    api.get('/users').then((r) => setClients(r.data.filter((u: any) => u.role === 'CLIENT').slice(0, 5))).catch(() => {});
    api.get('/stats/revenue').then((r) => setRev(r.data)).catch(() => {});
    api.get('/stats/top-services').then((r) => setTop(r.data)).catch(() => {});
  }, []);
  const mt = (n: number) => `${n.toLocaleString('pt-PT')} MT`;
  const greeting = useMemo(() => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 19 ? 'Boa tarde' : 'Boa noite'; }, []);
  const today = new Date().toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' });

  const kpis = [
    { t: 'Receita Total', v: mt(s.revenueMt), Ic: Chart, color: '#3FBF7F', bg: 'rgba(63,191,127,.14)', spark: [3, 5, 4, 6, 7, 6, 9] },
    { t: 'Marcações', v: String(s.bookings), Ic: Calendar, color: '#5B9BE0', bg: 'rgba(91,155,224,.14)', spark: [4, 4, 6, 5, 7, 8, 8] },
    { t: 'Clientes', v: String(s.clients), Ic: Users, color: '#B07BE0', bg: 'rgba(176,123,224,.14)', spark: [2, 3, 3, 5, 6, 7, 9] },
    { t: 'Lucro Líquido', v: mt(s.profitMt), Ic: Wallet, color: '#D4AF37', bg: 'rgba(212,175,55,.14)', spark: [3, 4, 5, 5, 6, 8, 9] },
  ];
  const TONS = ['#F6DF9B', '#D4AF37', '#B8942B', '#8A6D1A', '#6B550F'];
  const donut = top.items.map((it, i) => ({ label: it.name, value: it.pct, color: TONS[i % TONS.length] }));

  return (
    <DashShell>
      <div className="p-4 sm:p-6 md:p-8 mx-auto max-w-7xl mx-auto">
        {/* Saudação + Ações Rápidas */}
        <div className="grid lg:grid-cols-[1.65fr_1fr] gap-4">
          <div className="frame surface shadow-soft relative overflow-hidden p-7 flex flex-col justify-between min-h-[190px]">
            <div className="absolute -right-10 -top-16 w-72 h-72 bg-gold/10 blur-3xl rounded-full" />
            <div className="relative">
              <div className="text-[11px] tracking-[.25em] text-gold/80 uppercase">Royal Cut Barbershop · {today}</div>
              <h1 className="font-display text-3xl sm:text-4xl mt-2 leading-tight">
                {greeting}, <span className="gold-text">Administrador</span> <Crown size={24} className="text-gold inline" />
              </h1>
              <p className="text-cream/55 text-sm mt-2 max-w-md">Estilo. Confiança. Elegância. Aqui está o resumo completo do seu negócio hoje.</p>
            </div>
            <div className="relative flex flex-wrap gap-3 mt-5">
              <Link href="/dashboard/servicos" className="btn-gold !py-2.5 text-sm inline-flex items-center gap-2">Ver Serviços <Arrow size={15} /></Link>
              <Link href="/dashboard/financeiro" className="btn-ghost !py-2.5 text-sm inline-flex items-center gap-2"><Wallet size={15} /> Registar pagamento</Link>
            </div>
          </div>

          <div className="surface p-5 flex flex-col justify-between">
            <div className="font-display text-base flex items-center gap-2 mb-3">
              <Star size={16} className="text-gold" /> Ações Rápidas
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { label: 'Serviços', Ic: Scissors, href: '/dashboard/servicos' },
                { label: 'Clientes', Ic: Users, href: '/dashboard/clientes' },
                { label: 'Barbeiros', Ic: UserIc, href: '/dashboard/barbeiros' },
                { label: 'Financeiro', Ic: Wallet, href: '/dashboard/financeiro' },
                { label: 'Stock', Ic: Box, href: '/dashboard/stock' },
                { label: 'Promoções', Ic: Star, href: '/dashboard/promocoes' },
              ].map((act) => (
                <Link
                  key={act.label}
                  href={act.href}
                  className="rounded-xl bg-white/[0.03] border border-line hover:border-gold/40 p-3 flex flex-col items-center justify-center gap-1.5 text-center transition"
                >
                  <act.Ic size={17} className="text-gold" />
                  <span className="text-[11px] text-cream/80">{act.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* KPIs com sparkline */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          {kpis.map((k) => (
            <div key={k.t} className="surface p-5 hover:-translate-y-0.5 transition">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl grid place-items-center" style={{ background: k.bg, color: k.color, boxShadow: `inset 0 0 0 1px ${k.color}33` }}><k.Ic size={22} /></div>
                <div className="w-20" style={{ color: k.color }}><Spark data={k.spark} color={k.color} /></div>
              </div>
              <div className="text-xs text-cream/50 mt-4">{k.t}</div>
              <div className="font-display text-2xl mt-0.5">{k.v}</div>
            </div>
          ))}
        </div>

        {/* Gráficos */}
        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-4 mt-4">
          <div className="surface p-6">
            <div className="flex items-center justify-between mb-2"><div className="font-display text-xl">Evolução das Receitas</div><span className="text-gold text-sm inline-flex items-center gap-1 hover:text-goldHi cursor-default">Detalhes <Arrow size={14} /></span></div>
            {rev.hasData ? (<>
              <AreaChart values={rev.values} labels={rev.labels} />
              <p className="text-[10px] text-muted/50 mt-3">Receita real dos últimos 12 meses, a partir dos pagamentos registados.</p>
            </>) : (
              <div className="h-52 grid place-items-center text-center">
                <div>
                  <Chart size={30} className="text-gold/30 mx-auto" />
                  <p className="text-cream/45 text-sm mt-3">Ainda sem pagamentos registados</p>
                  <Link href="/dashboard/financeiro" className="text-gold text-xs hover:text-goldHi inline-flex items-center gap-1 mt-2">Registar o primeiro <Arrow size={13} /></Link>
                </div>
              </div>
            )}
          </div>
          <div className="surface p-6">
            <div className="font-display text-xl mb-6">Serviços Mais Procurados</div>
            {top.hasData ? <Donut segments={donut} total={top.items.reduce((a, b) => a + b.count, 0)} /> : (
              <div className="h-36 grid place-items-center text-center">
                <div>
                  <Scissors size={26} className="text-gold/30 mx-auto" />
                  <p className="text-cream/45 text-sm mt-2">Sem marcações ainda</p>
                  <p className="text-cream/25 text-xs mt-0.5">O gráfico enche-se com as marcações reais</p>
                </div>
              </div>
            )}
            <div className="divider my-6"><Diamond size={10} className="text-gold/50" /></div>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl bg-white/5 p-3"><div className="font-display text-xl gold-text">{s.services}</div><div className="text-xs text-muted">Serviços</div></div>
              <div className="rounded-xl bg-white/5 p-3"><div className="font-display text-xl gold-text">{s.barbers}</div><div className="text-xs text-muted">Barbeiros</div></div>
            </div>
          </div>
        </div>

        {/* Equipa + Clientes recentes */}
        <div className="grid lg:grid-cols-2 gap-4 mt-4">
          <div className="surface p-6">
            <div className="flex items-center justify-between mb-4"><div className="font-display text-xl">A Nossa Equipa</div><Link href="/dashboard/barbeiros" className="text-gold text-sm inline-flex items-center gap-1">Gerir <Arrow size={14} /></Link></div>
            <div className="space-y-3">
              {barbers.map((b) => (
                <div key={b.id} className="flex items-center gap-3 rounded-xl hover:bg-white/5 p-2 -m-2 transition">
                  <div className="w-11 h-11 rounded-full overflow-hidden border border-gold/20 bg-gold/10 grid place-items-center text-gold"><Photo src={b.user?.avatarUrl} alt={b.user?.name} className="w-11 h-11 object-cover" fallback={<UserIc size={18} />} /></div>
                  <div className="flex-1"><div className="text-sm font-medium">{b.user?.name}</div><div className="text-xs text-muted">{b.specialty || b.title} · {b.commissionPct}%</div></div>
                  <div className="text-gold text-sm inline-flex items-center gap-1"><Star size={13} /> {b.rating?.toFixed(1)}</div>
                </div>
              ))}
              {barbers.length === 0 && <div className="text-cream/40 text-sm">Sem barbeiros.</div>}
            </div>
          </div>
          <div className="surface p-6">
            <div className="flex items-center justify-between mb-4"><div className="font-display text-xl">Clientes Recentes</div><Link href="/dashboard/clientes" className="text-gold text-sm inline-flex items-center gap-1">Ver todos <Arrow size={14} /></Link></div>
            <div className="space-y-3">
              {clients.map((c) => (
                <div key={c.id} className="flex items-center gap-3 rounded-xl hover:bg-white/5 p-2 -m-2 transition">
                  <div className="w-11 h-11 rounded-full bg-gold/10 border border-gold/20 grid place-items-center text-gold font-display">{c.name?.[0]}</div>
                  <div className="flex-1"><div className="text-sm font-medium flex items-center gap-1">{c.name} {c.isVip && <Crown size={12} className="text-gold" />}</div><div className="text-xs text-muted">{c.phone}</div></div>
                  <div className="text-xs text-muted">{new Date(c.createdAt).toLocaleDateString('pt-PT')}</div>
                </div>
              ))}
              {clients.length === 0 && <div className="text-cream/40 text-sm">Sem clientes ainda.</div>}
            </div>
          </div>
        </div>

        {/* Nossos Serviços + Programa de Fidelidade */}
        <div className="grid lg:grid-cols-[1.65fr_1fr] gap-4 mt-4 mb-4">
          <div className="surface p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="font-display text-xl flex items-center gap-2"><Scissors size={18} className="text-gold" /> Nossos Serviços</div>
              <Link href="/dashboard/servicos" className="text-gold text-sm inline-flex items-center gap-1">Ver Todos <Arrow size={14} /></Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {services.slice(0, 4).map((sv) => (
                <div key={sv.id} className="rounded-xl bg-white/[0.03] border border-line p-3">
                  <div className="w-full h-20 rounded-lg bg-gold/10 border border-gold/20 overflow-hidden grid place-items-center text-gold mb-2">
                    <Photo src={sv.imageUrl} alt={sv.name} className="w-full h-full object-cover" fallback={<Scissors size={20} />} />
                  </div>
                  <div className="text-xs font-medium truncate">{sv.name}</div>
                  <div className="font-display text-sm gold-text mt-0.5">{sv.priceMt} MT</div>
                </div>
              ))}
              {services.length === 0 && <div className="col-span-4 text-cream/40 text-sm">Sem serviços registados.</div>}
            </div>
          </div>

          <div className="frame surface p-6 flex flex-col justify-center">
            <div className="flex items-center gap-2 font-display text-xl text-gold">
              <Crown size={20} /> Programa de Fidelidade
            </div>
            <p className="text-cream/60 text-xs mt-2">
              Recompense os clientes frequentes com pontos e promoções exclusivas na Royal Cut.
            </p>
            <div className="mt-4">
              <Link href="/dashboard/promocoes" className="btn-gold !py-2 !px-4 text-xs inline-flex items-center gap-1.5">
                Gerir Promoções <Arrow size={13} />
              </Link>
            </div>
          </div>
        </div>

        {/* Métricas finais */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 mb-4">
          {[[Box, 'Produtos em Stock', `${s.productsInStock} itens`, '#5B9BE0'], [Wallet, 'Despesas do Mês', mt(s.expensesMt), '#E06A5A'], [Scissors, 'Comissões', mt(s.commissionsMt), '#D4AF37']].map(([Ic, t, v, col]: any, i) => (
            <div key={i} className="surface p-5 flex items-center gap-4"><div className="w-11 h-11 rounded-xl grid place-items-center" style={{ background: `${col}22`, color: col }}><Ic size={18} /></div><div><div className="text-xs text-cream/50">{t}</div><div className="font-display text-lg">{v}</div></div></div>
          ))}
        </div>
      </div>
    </DashShell>
  );
}
