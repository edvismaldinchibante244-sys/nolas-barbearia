'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { User } from '@royal-cut/types';
import { getUser } from '../lib/auth';
import { MenuConta } from './menu-conta';
import { MenuTopo } from './menu-topo';
import { Logo } from './logo';
import { CalendarPlus, Gift, History, Home, Star, User as UserIc, type IconType } from './icons';

const paginas: { t: string; href: string; Ic: IconType }[] = [
  { t: 'Início', href: '/cliente', Ic: Home }, { t: 'Marcações', href: '/cliente/historico', Ic: History }, { t: 'Fidelidade', href: '/cliente/fidelidade', Ic: Gift }, { t: 'Avaliar', href: '/cliente/avaliacoes', Ic: Star },
];
const atalhos = [paginas[0], paginas[1], { t: 'Marcar', href: '/cliente/marcar', Ic: CalendarPlus }, paginas[2], { t: 'Perfil', href: '/cliente/perfil', Ic: UserIc }];

/** Área do cliente: navegação no topo, como num site. A barra lateral fica para quem gere a casa. */
export function ClientShell({ children }: { children: React.ReactNode }) {
  const path = usePathname(); const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => { const u = getUser(); if (!u) router.push('/login'); else setUser(u); }, [router]);
  useEffect(() => { const f = () => setUser(getUser()); window.addEventListener('rc:conta', f); return () => window.removeEventListener('rc:conta', f); }, []);
  return (
    <div className="min-h-screen">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:text-ink">Saltar para o conteúdo</a>
      <header className="sticky top-0 z-50 border-b border-line bg-ink">
        <div className="mx-auto flex h-[72px] max-w-[1360px] items-center justify-between gap-8 px-4 sm:px-8 lg:h-[84px] lg:px-12">
          <Link href="/cliente" aria-label="BSN Nolas, a minha área"><Logo size="sm" /></Link>
          <MenuTopo id="cliente" atual="page" ativo={path} itens={paginas.map(({ t, href }) => [t, href])} className="hidden md:flex" />
          <div className="flex items-center gap-3">
            <Link href="/cliente/marcar" className="btn-gold !hidden md:!inline-flex">Marcar</Link>
            <MenuConta user={user} />
          </div>
        </div>
      </header>
      <main id="conteudo" className="pb-24 md:pb-10">{children}</main>
      <nav aria-label="Atalhos" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 rounded-t-[24px] bg-gold px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-16px_34px_-12px_rgba(0,0,0,.85)] md:hidden">{atalhos.map(({ t, href, Ic }, i) => { const on = path === href; return (
        <Link key={href} href={href} aria-current={on ? 'page' : undefined} className="flex h-[70px] flex-col items-center justify-center gap-1 text-xs font-semibold text-ink focus-visible:!outline-offset-[-4px] focus-visible:!outline-ink">{i === 2 ? <span className="-mt-9 grid h-[60px] w-[60px] place-items-center rounded-full border-[5px] border-gold bg-ink text-goldHi"><Ic size={20} /></span> : <span className={`grid h-8 w-12 place-items-center rounded-full transition-colors duration-300 ${on ? 'bg-ink text-goldHi' : ''}`}><Ic size={17} /></span>}{t}</Link>); })}</nav>
    </div>
  );
}
