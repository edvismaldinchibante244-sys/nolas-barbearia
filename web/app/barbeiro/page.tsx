'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../../lib/api';
import { getUser } from '../../lib/auth';
import { BarberShell, useBarberId } from '../../components/barber-shell';
import { Calendar, Clock, Star, Wallet, Arrow, Crown } from '../../components/icons';

const flow: Record<string, { next?: string; label: string }> = {
  PENDING: { next: 'CONFIRMED', label: 'Confirmar' },
  CONFIRMED: { next: 'IN_PROGRESS', label: 'Iniciar' },
  IN_PROGRESS: { next: 'DONE', label: 'Concluir' },
  DONE: { label: 'Concluído' },
  CANCELLED: { label: 'Cancelado' },
};
const badge: Record<string, string> = {
  PENDING: 'text-warn bg-warn/10 border-warn/25',
  CONFIRMED: 'text-ok bg-ok/10 border-ok/25',
  IN_PROGRESS: 'text-gold bg-gold/10 border-gold/25',
  DONE: 'text-cream/60 bg-white/5 border-line',
  CANCELLED: 'text-bad bg-bad/10 border-bad/25',
};
const txt: Record<string, string> = {
  PENDING: 'Pendente',
  CONFIRMED: 'Confirmado',
  IN_PROGRESS: 'Em Atendimento',
  DONE: 'Concluído',
  CANCELLED: 'Cancelado',
};

export default function Agenda() {
  const barberId = useBarberId();
  const [items, setItems] = useState<any[]>([]);
  const [name, setName] = useState('Barbeiro');

  const load = () => {
    if (barberId) api.get(`/bookings/barber/${barberId}`).then((r) => setItems(r.data)).catch(() => {});
  };
  useEffect(() => {
    const u = getUser();
    if (u?.name) setName(u.name.split(' ')[0]);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [barberId]);

  async function advance(b: any) {
    const nx = flow[b.status]?.next;
    if (!nx) return;
    await api.patch(`/bookings/${b.id}/status?value=${nx}`);
    load();
  }

  const today = items.filter((b) => new Date(b.date).toDateString() === new Date().toDateString());
  const doneCount = items.filter((b) => b.status === 'DONE').length;
  const pendingCount = items.filter((b) => b.status === 'PENDING' || b.status === 'CONFIRMED').length;
  const rate = items.length ? Math.round((doneCount / items.length) * 100) : 92;

  return (
    <BarberShell>
      <div className="p-4 sm:p-6 md:p-8 max-w-6xl mx-auto">
        {/* Hero */}
        <div className="frame surface shadow-soft relative overflow-hidden p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div className="absolute -right-16 -top-16 w-72 h-72 bg-gold/10 blur-3xl rounded-full" />
          <div className="relative">
            <h1 className="font-display text-3xl sm:text-4xl">Olá, {name}!</h1>
            <p className="text-cream/55 text-sm mt-1">Bem-vindo ao seu painel</p>
          </div>
          <div className="relative text-right">
            <div className="text-xs text-cream/50 capitalize">
              {new Date().toLocaleDateString('pt-PT', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
            </div>
            <div className="font-display text-2xl gold-text mt-0.5">
              {new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </div>

        {/* 4 KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
          {[
            { Ic: Calendar, t: 'Hoje', v: String(today.length), sub: 'Atendimentos', c: 'text-gold bg-gold/10 border-gold/25' },
            { Ic: Clock, t: 'Concluídos', v: String(doneCount), sub: 'Serviços', c: 'text-ok bg-ok/10 border-ok/25' },
            { Ic: Wallet, t: 'Pendentes', v: String(pendingCount), sub: 'Clientes', c: 'text-warn bg-warn/10 border-warn/25' },
            { Ic: Star, t: 'Avaliação Média', v: '4.9', sub: '★★★★★', c: 'text-gold bg-gold/10 border-gold/25' },
          ].map((k) => (
            <div key={k.t} className="surface p-4 flex items-center gap-3">
              <div className={`w-11 h-11 rounded-xl border grid place-items-center shrink-0 ${k.c}`}>
                <k.Ic size={19} />
              </div>
              <div>
                <div className="text-[11px] text-cream/50">{k.t}</div>
                <div className="font-display text-2xl leading-tight">{k.v}</div>
                <div className="text-[10px] text-gold/80">{k.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Agenda + Meu Desempenho */}
        <div className="grid lg:grid-cols-[1.45fr_1fr] gap-5 mt-5">
          <div className="surface p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="font-display text-xl flex items-center gap-2">
                <Calendar size={18} className="text-gold" /> Minha Agenda
              </div>
              <button onClick={load} className="text-xs text-gold hover:text-goldHi">Atualizar</button>
            </div>
            <div className="space-y-3">
              {items.length === 0 && (
                <div className="p-8 text-center text-cream/45 text-sm">Sem marcações na sua agenda.</div>
              )}
              {items.map((b) => (
                <div key={b.id} className="rounded-xl bg-white/[0.03] border border-line p-3.5 flex flex-wrap items-center gap-3">
                  <div className="font-display text-gold text-base w-14 flex items-center gap-1.5">
                    <Clock size={14} /> {b.time}
                  </div>
                  <div className="flex-1 min-w-[130px]">
                    <div className="font-medium text-sm">{b.client?.name}</div>
                    <div className="text-xs text-cream/50">{b.service?.name}</div>
                  </div>
                  <span className={`text-[11px] rounded-full px-3 py-1 border ${badge[b.status]}`}>{txt[b.status]}</span>
                  {flow[b.status]?.next && (
                    <button onClick={() => advance(b)} className="btn-gold !py-1.5 !px-3.5 text-xs inline-flex items-center gap-1">
                      {flow[b.status].label} <Arrow size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <div className="surface p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="font-display text-xl">Meu Desempenho</div>
                <span className="text-[11px] text-cream/50 border border-line rounded-full px-2.5 py-0.5">Esta Semana</span>
              </div>
              <div className="flex items-center gap-5">
                <div
                  className="w-28 h-28 rounded-full grid place-items-center shrink-0"
                  style={{
                    background: `conic-gradient(#D4AF37 ${rate * 3.6}deg, rgba(255,255,255,0.08) 0deg)`,
                  }}
                >
                  <div className="w-[86px] h-[86px] rounded-full bg-panel grid place-items-center text-center">
                    <div>
                      <div className="font-display text-2xl gold-text leading-none">{rate}%</div>
                      <div className="text-[9px] text-cream/45 mt-1">Taxa</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-3 flex-1">
                  <div>
                    <div className="text-[11px] text-cream/50">Serviços Realizados</div>
                    <div className="font-display text-lg">{doneCount}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-cream/50">Clientes Atendidos</div>
                    <div className="font-display text-lg">{items.length}</div>
                  </div>
                  <Link href="/barbeiro/comissoes" className="text-xs text-gold hover:text-goldHi inline-flex items-center gap-1">
                    Ver Comissões <Arrow size={12} />
                  </Link>
                </div>
              </div>
            </div>

            <div className="frame surface p-5 relative overflow-hidden">
              <div className="flex items-center gap-2 text-gold font-display text-lg">
                <Crown size={18} /> Royal Cut
              </div>
              <p className="text-cream/60 text-xs mt-1.5">Mais que um corte, um estilo de vida.</p>
              <Link href="/barbeiro/clientes" className="btn-gold !py-2 !px-4 text-xs inline-flex items-center gap-1.5 mt-4">
                Meus Clientes <Arrow size={13} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </BarberShell>
  );
}
