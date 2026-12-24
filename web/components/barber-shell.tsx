'use client';
import { useEffect, useState } from 'react';
import { getUser } from '../lib/auth';
import { AppShell, type NavItem } from './app-shell';
import { Calendar, Coins, User as UserIc, Users } from './icons';

const nav: NavItem[] = [
  { t: 'Agenda', href: '/barbeiro', Ic: Calendar },
  { t: 'Clientes', href: '/barbeiro/clientes', Ic: Users },
  { t: 'Comissões', href: '/barbeiro/comissoes', Ic: Coins },
  { t: 'Perfil', href: '/barbeiro/perfil', Ic: UserIc },
];

export const BarberShell = ({ children }: { children: React.ReactNode }) =>
  <AppShell groups={[{ items: nav }]} tabs={nav} role="Barbeiro">{children}</AppShell>;

/** undefined = a procurar · null = esta conta não tem ficha de barbeiro */
export function useBarber() {
  const [barber, setBarber] = useState<any | null | undefined>(undefined);
  useEffect(() => {
    const u = getUser();
    if (!u) return;
    import('../lib/api').then(({ api }) => api.get('/barbers')
      .then((r) => setBarber(r.data.find((b: any) => b.userId === u.id) || null)).catch(() => setBarber(null)));
  }, []);
  return barber;
}
export function useBarberId(): string | null { return useBarber()?.id || null; }
