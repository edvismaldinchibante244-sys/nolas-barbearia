'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { BarberShell, useBarberId } from '../../../components/barber-shell';
import { User as UserIc } from '../../../components/icons';

export default function MeusClientes() {
  const barberId = useBarberId();
  const [clients, setClients] = useState<any[]>([]);
  useEffect(() => {
    if (!barberId) return;
    api.get(`/bookings/barber/${barberId}`).then((r) => {
      const map = new Map<string, any>();
      r.data.forEach((b: any) => { if (b.client) map.set(b.client.name, { name: b.client.name, last: b.date, count: (map.get(b.client.name)?.count || 0) + 1 }); });
      setClients([...map.values()]);
    }).catch(() => {});
  }, [barberId]);

  return (
    <BarberShell>
      <div className="p-4 sm:p-6 md:p-8 mx-auto max-w-3xl">
        <h1 className="font-display text-3xl">Meus Clientes</h1>
        <p className="text-cream/50 text-sm">Clientes que já atendeu</p>
        <div className="space-y-3 mt-6">
          {clients.length === 0 && <div className="surface p-8 text-center text-cream/50">Ainda sem clientes.</div>}
          {clients.map((c, i) => (
            <div key={i} className="surface p-4 flex items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-gold/10 border border-gold/20 grid place-items-center text-gold"><UserIc size={18} /></div>
              <div className="flex-1"><div className="font-medium">{c.name}</div><div className="text-xs text-cream/50">Último: {new Date(c.last).toLocaleDateString('pt-PT')}</div></div>
              <span className="font-display gold-text">{c.count}×</span>
            </div>
          ))}
        </div>
      </div>
    </BarberShell>
  );
}
