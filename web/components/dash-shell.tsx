'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getUser, logout } from '../lib/auth';
import type { User } from '@royal-cut/types';
import { Logo } from './logo';
import { Chart, Users, Scissors, Wallet, Box, Star, Crown, Logout, User as UserIc, Report, Cog } from './icons';

const nav = [
  { t: 'Dashboard', href: '/dashboard', Ic: Chart },
  { t: 'Serviços', href: '/dashboard/servicos', Ic: Scissors },
  { t: 'Barbeiros', href: '/dashboard/barbeiros', Ic: UserIc },
  { t: 'Clientes', href: '/dashboard/clientes', Ic: Users },
  { t: 'Financeiro', href: '/dashboard/financeiro', Ic: Wallet },
  { t: 'Stock', href: '/dashboard/stock', Ic: Box },
  { t: 'Promoções', href: '/dashboard/promocoes', Ic: Star },
  { t: 'Galeria', href: '/dashboard/galeria', Ic: Scissors },
  { t: 'Relatórios', href: '/dashboard/relatorios', Ic: Report },
  { t: 'Configurações', href: '/dashboard/configuracoes', Ic: Cog },
];

export function DashShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => { const u = getUser(); if (!u) router.push('/login'); else setUser(u); }, [router]);
  useEffect(() => { setOpen(false); }, [path]);              // fecha ao navegar
  useEffect(() => {                                           // bloqueia scroll com menu aberto
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const Sidebar = (
    <>
      <div className="py-3"><Logo size="sm" /></div>
      <div className="frame surface p-4 mt-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gold/10 border border-gold/30 grid place-items-center text-gold display shrink-0">{user?.name?.[0] || 'A'}</div>
        <div className="min-w-0">
          <div className="text-sm font-medium flex items-center gap-1 truncate">{user?.name || 'Administrador'} <Crown size={12} className="text-gold shrink-0" /></div>
          <div className="text-xs text-muted">Proprietário</div>
        </div>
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
      <button onClick={() => { logout(); router.push('/'); }}
        className="mt-auto flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-cream/60 hover:text-bad hover:bg-bad/5 transition">
        <Logout size={18} /> Sair
      </button>
    </>
  );

  return (
    <div className="min-h-screen flex">
      {/* barra lateral — computador */}
      <aside className="w-64 shrink-0 border-r border-line/60 bg-panel/40 p-5 hidden lg:flex flex-col sticky top-0 h-screen">
        {Sidebar}
      </aside>

      {/* gaveta — telemóvel/tablet */}
      <div className={`lg:hidden fixed inset-0 z-50 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-ink/80 backdrop-blur-sm" onClick={() => setOpen(false)} />
        <aside className={`absolute left-0 top-0 h-full w-[270px] max-w-[85vw] bg-panel border-r border-line p-5 flex flex-col transition-transform duration-[400ms] ease-[cubic-bezier(.16,1,.3,1)] ${open ? 'translate-x-0' : '-translate-x-full'}`}>
          {Sidebar}
        </aside>
      </div>

      <main className="flex-1 min-w-0">
        {/* topo */}
        <div className="sticky top-0 z-30 flex items-center gap-3 px-4 sm:px-6 py-3 border-b border-line/60 bg-ink/85 backdrop-blur-xl">
          <button onClick={() => setOpen(true)} aria-label="Abrir menu"
            className="lg:hidden w-9 h-9 rounded-xl border border-line grid place-items-center text-cream/80 hover:border-gold/50 hover:text-gold transition shrink-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>

          <div className="flex-1 max-w-md relative hidden sm:block">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="absolute left-3 top-2.5 text-muted"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></svg>
            <input placeholder="Pesquisar..." className="w-full bg-card border border-line rounded-xl py-2 pl-9 pr-3 text-sm focus:border-gold/50 focus:outline-none transition" />
          </div>
          <div className="flex-1 sm:hidden" />

          <button className="relative w-9 h-9 rounded-xl border border-line grid place-items-center text-cream/70 hover:text-gold hover:border-gold/50 transition shrink-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 8a6 6 0 1112 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10 21a2 2 0 004 0" /></svg>
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gold text-ink text-[9px] grid place-items-center font-bold">2</span>
          </button>

          <div className="flex items-center gap-2 pl-2 sm:border-l border-line shrink-0">
            <div className="w-8 h-8 rounded-full bg-gold/10 border border-gold/30 grid place-items-center text-gold text-sm display">{user?.name?.[0] || 'A'}</div>
            <div className="hidden md:block leading-tight">
              <div className="text-xs font-medium">{user?.name || 'Administrador'}</div>
              <div className="text-[10px] text-muted">Proprietário</div>
            </div>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
