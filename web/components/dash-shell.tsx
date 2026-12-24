'use client';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { AppShell, type Aviso, type NavGroup } from './app-shell';
import { Box, Chart, Cog, Images, Report, Scissors, Star, Tag, Users, UserTie, Wallet, Whatsapp } from './icons';

const groups: NavGroup[] = [
  { items: [{ t: 'Painel', href: '/dashboard', Ic: Chart }] },
  { title: 'Barbearia', items: [
    { t: 'Serviços', href: '/dashboard/servicos', Ic: Scissors },
    { t: 'Barbeiros', href: '/dashboard/barbeiros', Ic: UserTie },
    { t: 'Clientes', href: '/dashboard/clientes', Ic: Users },
    { t: 'Stock', href: '/dashboard/stock', Ic: Box },
  ] },
  { title: 'Negócio', items: [
    { t: 'Financeiro', href: '/dashboard/financeiro', Ic: Wallet },
    { t: 'Relatórios', href: '/dashboard/relatorios', Ic: Report },
  ] },
  { title: 'Site', items: [
    { t: 'Promoções', href: '/dashboard/promocoes', Ic: Tag },
    { t: 'Cartazes', href: '/dashboard/cartazes', Ic: Whatsapp },
    { t: 'Avaliações', href: '/dashboard/avaliacoes', Ic: Star },
    { t: 'Galeria', href: '/dashboard/galeria', Ic: Images },
    { t: 'Configurações', href: '/dashboard/configuracoes', Ic: Cog },
  ] },
];
/** quantidade a partir da qual um produto com controlo de stock gera aviso */
export const STOCK_BAIXO = 3;

export function DashShell({ children }: { children: React.ReactNode }) {
  const [alerts, setAlerts] = useState<Aviso[]>([]);
  useEffect(() => {
    api.get('/products').then((r) => setAlerts(r.data.filter((p: any) => p.trackStock && p.quantity <= STOCK_BAIXO)
      .map((p: any) => ({ t: p.quantity ? `${p.name}: restam ${p.quantity}` : `${p.name}: esgotado`, href: '/dashboard/stock' })))).catch(() => {});
  }, []);
  return (
    <AppShell groups={groups} role="Proprietário" alerts={alerts}
      onSearch={() => api.get('/users').then((r) => r.data.filter((u: any) => u.role === 'CLIENT').map((u: any) => ({ t: u.name, sub: u.phone || 'Cliente', href: `/dashboard/clientes?q=${encodeURIComponent(u.name)}` })))}>
      {children}
    </AppShell>
  );
}
