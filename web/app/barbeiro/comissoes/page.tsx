'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { BarberShell, useBarberId } from '../../../components/barber-shell';
import { Wallet, Diamond } from '../../../components/icons';

export default function Comissoes() {
  const barberId = useBarberId();
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => { if (barberId) api.get(`/commissions/barber/${barberId}`).then((r) => setItems(r.data)).catch(() => {}); }, [barberId]);
  const total = items.reduce((s, c) => s + c.amountMt, 0);
  const pending = items.filter((c) => !c.paid).reduce((s, c) => s + c.amountMt, 0);

  return (
    <BarberShell>
      <div className="p-4 sm:p-6 md:p-8 mx-auto max-w-3xl">
        <h1 className="font-display text-3xl">Comissões</h1>
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="frame surface p-5"><div className="text-xs text-cream/50">Total acumulado</div><div className="font-display text-2xl gold-text mt-1">{total} MT</div></div>
          <div className="surface p-5"><div className="text-xs text-cream/50">Por receber</div><div className="font-display text-2xl mt-1">{pending} MT</div></div>
        </div>
        <div className="space-y-3 mt-6">
          {items.length === 0 && <div className="surface p-8 text-center text-cream/50">Sem comissões ainda. Conclua atendimentos para gerar comissões.</div>}
          {items.map((c) => (
            <div key={c.id} className="surface p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-gold/10 border border-gold/20 grid place-items-center text-gold"><Wallet size={18} /></div>
              <div className="flex-1"><div className="font-medium">{c.booking?.service?.name || 'Atendimento'}</div><div className="text-xs text-cream/50">{c.booking?.client?.name} · {new Date(c.createdAt).toLocaleDateString('pt-PT')}</div></div>
              <span className="font-display gold-text">{c.amountMt} MT</span>
              <span className={`text-xs rounded-full px-2.5 py-1 border ${c.paid ? 'text-ok bg-ok/10 border-ok/20' : 'text-warn bg-warn/10 border-warn/20'}`}>{c.paid ? 'Pago' : 'Pendente'}</span>
            </div>
          ))}
        </div>
        <div className="divider mt-10"><Diamond size={10} className="text-gold/50" /></div>
      </div>
    </BarberShell>
  );
}
