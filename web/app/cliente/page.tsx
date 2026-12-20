'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';
import { getUser, logout } from '../../lib/auth';
import type { Service, User as TUser } from '@royal-cut/types';
import { Logo } from '../../components/logo';
import { Crown, Calendar, Clock, Star, Scissors, Razor, Arrow, Logout, Diamond } from '../../components/icons';

export default function ClienteHome() {
  const router = useRouter();
  const [user, setUser] = useState<TUser | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [next, setNext] = useState<any>(null);

  useEffect(() => {
    const u = getUser();
    if (!u) { router.push('/login'); return; }
    setUser(u);
    api.get('/services').then((r) => setServices(r.data)).catch(() => {});
    api.get('/bookings/me').then((r) => setNext(r.data?.find((b: any) => b.status !== 'DONE' && b.status !== 'CANCELLED') || null)).catch(() => {});
  }, [router]);

  const actions = [
    { t: 'Serviços', Ic: Scissors, href: '/cliente/marcar' },
    { t: 'Histórico', Ic: Clock, href: '/cliente/historico' },
    { t: 'Avaliações', Ic: Star, href: '/cliente/avaliacoes' },
    { t: 'Marcar', Ic: Calendar, href: '/cliente/marcar', hi: true },
    { t: 'Fidelidade', Ic: Diamond, href: '/cliente/fidelidade' },
    { t: 'Meu Perfil', Ic: Crown, href: '/cliente/perfil' },
  ];

  return (
    <main className="min-h-screen max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <header className="flex items-center justify-between">
        <div className="scale-90 origin-left"><Logo size="sm" /></div>
        <button onClick={() => { logout(); router.push('/'); }} className="inline-flex items-center gap-2 text-sm text-cream/60 hover:text-goldHi">
          <Logout size={18} /> Sair
        </button>
      </header>

      {/* Hero de boas-vindas */}
      <div className="frame surface shadow-gold mt-6 p-6 sm:p-8 relative overflow-hidden flex flex-wrap items-center justify-between gap-6">
        <div className="absolute -right-12 -top-12 w-72 h-72 bg-gold/10 blur-3xl rounded-full" />
        <div className="relative flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gold/10 border-2 border-gold/40 grid place-items-center text-gold font-display text-2xl shrink-0">
            {user?.name?.[0] || 'C'}
          </div>
          <div>
            <p className="text-xs tracking-[.2em] text-gold/80 uppercase">Bem-vindo de volta</p>
            <h1 className="font-display text-3xl sm:text-4xl mt-0.5">
              {user?.name?.split(' ')[0] || 'Cliente'}! {user?.isVip && <span className="text-gold">♛</span>}
            </h1>
            <p className="text-cream/55 text-sm mt-1">Cuide do seu visual com o melhor estilo da Royal Cut.</p>
          </div>
        </div>
        <Link href="/cliente/marcar" className="btn-gold relative inline-flex items-center gap-2">
          Marcar Agora <Arrow size={16} />
        </Link>
      </div>

      {/* 5 Ações rápidas */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mt-5">
        {actions.map((a) => (
          <Link
            key={a.t}
            href={a.href}
            className={`surface p-4 flex flex-col items-center justify-center gap-2.5 text-center hover:-translate-y-0.5 transition ${a.hi ? 'border-gold/45 shadow-gold' : ''}`}
          >
            <div className={`w-11 h-11 rounded-xl grid place-items-center ${a.hi ? 'bg-gold-grad text-ink' : 'bg-gold/10 border border-gold/20 text-gold'}`}>
              <a.Ic size={19} />
            </div>
            <span className="text-xs text-cream/85 font-medium">{a.t}</span>
          </Link>
        ))}
      </div>

      {/* Minhas Marcações + Saldo de Pontos */}
      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-5 mt-6">
        <div className="surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl flex items-center gap-2">
              <Calendar size={18} className="text-gold" /> Minhas Marcações
            </h2>
            <Link href="/cliente/historico" className="text-xs text-gold hover:text-goldHi inline-flex items-center gap-1">
              Ver Todos <Arrow size={12} />
            </Link>
          </div>
          {next ? (
            <div className="rounded-xl bg-white/[0.03] border border-gold/25 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-gold/10 border border-gold/25 grid place-items-center text-center shrink-0">
                  <div>
                    <div className="font-display text-lg gold-text leading-none">{new Date(next.date).getDate()}</div>
                    <div className="text-[10px] text-cream/55 uppercase">
                      {new Date(next.date).toLocaleDateString('pt-PT', { month: 'short' })}
                    </div>
                  </div>
                </div>
                <div>
                  <div className="font-medium">{next.service?.name || 'Atendimento'}</div>
                  <div className="text-xs text-cream/55 mt-0.5">{next.time}</div>
                </div>
              </div>
              <span className="text-xs rounded-full px-3 py-1 border text-ok bg-ok/10 border-ok/25">Confirmada</span>
            </div>
          ) : (
            <div className="rounded-xl bg-white/[0.03] border border-line p-6 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-cream/55">Ainda não tem nenhuma marcação agendada.</span>
              <Link href="/cliente/marcar" className="btn-ghost text-xs inline-flex items-center gap-1.5">
                Marcar agora <Arrow size={13} />
              </Link>
            </div>
          )}
        </div>

        <div className="frame surface p-6 flex flex-col items-center justify-center text-center">
          <div className="text-xs text-cream/55 uppercase tracking-widest">Meu Saldo de Pontos</div>
          <Star size={28} className="text-gold mt-3" />
          <div className="font-display text-4xl gold-text mt-2">{(user as any)?.loyaltyPoints ?? 0}</div>
          <div className="text-xs text-cream/50">Pontos</div>
          <Link href="/cliente/perfil" className="btn-gold !py-2 !px-5 text-xs inline-flex items-center gap-1.5 mt-4">
            Ver Perfil <Arrow size={13} />
          </Link>
        </div>
      </div>

      {/* Meus Serviços Favoritos */}
      <div className="flex items-center justify-between mt-8 mb-4">
        <h2 className="font-display text-2xl">Meus Serviços Favoritos</h2>
        <Link href="/cliente/marcar" className="text-gold hover:text-goldHi text-sm inline-flex items-center gap-1">
          Ver todos <Arrow size={14} />
        </Link>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {services.slice(0, 4).map((s, i) => (
          <Link key={s.id} href="/cliente/marcar" className="surface p-4 hover:border-gold/35 transition block">
            <div className="w-full h-28 rounded-xl bg-gold/10 border border-gold/20 grid place-items-center text-gold overflow-hidden mb-3">
              {s.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={s.imageUrl} alt={s.name} className="w-full h-full object-cover" />
              ) : (
                [<Scissors key="a" size={24} />, <Razor key="b" size={24} />, <Crown key="c" size={24} />, <Star key="d" size={24} />][i % 4]
              )}
            </div>
            <div className="font-medium text-sm truncate">{s.name}</div>
            <div className="font-display text-lg gold-text mt-1">{s.priceMt} MT</div>
          </Link>
        ))}
      </div>

      <div className="divider mt-10"><Diamond size={10} className="text-gold/50" /></div>
    </main>
  );
}
