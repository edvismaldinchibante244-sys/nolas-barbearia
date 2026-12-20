'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getUser, logout } from '../lib/auth';
import type { User } from '@royal-cut/types';
import { Logo } from './logo';
import { Calendar, Users, Wallet, User as UserIc, Logout, Crown } from './icons';

const nav = [
  { t: 'Minha Agenda', href: '/barbeiro', Ic: Calendar },
  { t: 'Meus Clientes', href: '/barbeiro/clientes', Ic: Users },
  { t: 'Comissões', href: '/barbeiro/comissoes', Ic: Wallet },
  { t: 'Perfil', href: '/barbeiro/perfil', Ic: UserIc },
];

export function BarberShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => { const u = getUser(); if (!u) router.push('/login'); else setUser(u); }, [router]);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);

  const Inner = (
    <>
      <div className="py-3"><Logo size="sm" /></div>
      <div className="frame surface p-4 mt-4 text-center">
        <div className="w-14 h-14 rounded-full bg-gold/10 border border-gold/30 grid place-items-center text-gold display text-xl mx-auto">{user?.name?.[0] || 'B'}</div>
        <div className="text-sm font-medium mt-2 truncate">{user?.name || 'Barbeiro'}</div>
        <div className="text-xs text-muted">Barbeiro Profissional</div>
        <div className="inline-flex items-center gap-1 text-[10px] text-ok mt-1"><span className="w-1.5 h-1.5 rounded-full bg-ok" /> Online</div>
      </div>
      <nav className="flex flex-col gap-1 mt-5">
        {nav.map((n) => {
          const active = path === n.href;
          return (
            <Link key={n.t} href={n.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-300 ${active ? 'bg-gold/10 text-goldHi border border-gold/25' : 'text-cream/60 hover:text-cream hover:bg-white/5 border border-transparent'}`}>
              <n.Ic size={18} /> {n.t}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto">
        <div className="text-xs text-cream/35 italic display text-center px-2 mb-4">"Excelência em cada detalhe." <Crown size={12} className="text-gold inline" /></div>
        <button onClick={() => { logout(); router.push('/'); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-cream/60 hover:text-bad hover:bg-bad/5 transition">
          <Logout size={18} /> Sair
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 shrink-0 border-r border-line/60 bg-panel/40 p-5 hidden lg:flex flex-col sticky top-0 h-screen">{Inner}</aside>

      <div className={`lg:hidden fixed inset-0 z-50 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-ink/80 backdrop-blur-sm" onClick={() => setOpen(false)} />
        <aside className={`absolute left-0 top-0 h-full w-[270px] max-w-[85vw] bg-panel border-r border-line p-5 flex flex-col transition-transform duration-[400ms] ease-[cubic-bezier(.16,1,.3,1)] ${open ? 'translate-x-0' : '-translate-x-full'}`}>{Inner}</aside>
      </div>

      <main className="flex-1 min-w-0">
        <div className="sticky top-0 z-30 flex items-center gap-3 px-4 sm:px-6 py-3 border-b border-line/60 bg-ink/85 backdrop-blur-xl lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Abrir menu"
            className="w-9 h-9 rounded-xl border border-line grid place-items-center text-cream/80 hover:border-gold/50 hover:text-gold transition">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <div className="flex items-center gap-2"><Crown size={16} className="text-gold" /><span className="display text-sm gold-text tracking-widest">ROYAL CUT</span></div>
          <div className="flex-1" />
          <div className="w-8 h-8 rounded-full bg-gold/10 border border-gold/30 grid place-items-center text-gold text-sm display">{user?.name?.[0] || 'B'}</div>
        </div>
        {children}
      </main>
    </div>
  );
}

export function useBarberId() {
  const [barberId, setId] = useState<string | null>(null);
  useEffect(() => {
    const u = getUser();
    if (!u) return;
    import('../lib/api').then(({ api }) =>
      api.get('/barbers').then((r) => {
        const mine = r.data.find((b: any) => b.userId === u.id);
        setId(mine?.id || null);
      }).catch(() => {})
    );
  }, []);
  return barberId;
}
