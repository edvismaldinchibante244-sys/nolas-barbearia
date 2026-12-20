'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { Calendar, Diamond } from '../../../components/icons';

const meta: Record<string, { t: string; c: string }> = {
  PENDING: { t: 'Pendente', c: 'text-warn bg-warn/10 border-warn/20' },
  CONFIRMED: { t: 'Confirmado', c: 'text-ok bg-ok/10 border-ok/20' },
  IN_PROGRESS: { t: 'Em Atendimento', c: 'text-gold bg-gold/10 border-gold/20' },
  DONE: { t: 'Concluído', c: 'text-cream/60 bg-white/5 border-line' },
  CANCELLED: { t: 'Cancelado', c: 'text-bad bg-bad/10 border-bad/20' },
};

export default function Historico() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => { api.get('/bookings/me').then((r) => setItems(r.data)).catch(() => {}); }, []);

  return (
    <main className="min-h-screen max-w-3xl mx-auto px-6 py-8">
      <div className="flex justify-between items-center">
        <h1 className="font-display text-3xl">Histórico</h1>
        <Link href="/cliente" className="text-sm text-gold hover:text-goldHi">← Voltar</Link>
      </div>
      {items.length === 0 && (
        <div className="surface p-10 text-center mt-8">
          <Calendar size={34} className="text-gold/60 mx-auto" />
          <p className="text-cream/60 mt-4">Ainda não tem marcações.</p>
          <Link href="/cliente/marcar" className="btn-gold inline-flex mt-5 text-sm">Marcar agora</Link>
        </div>
      )}
      <div className="space-y-3 mt-6">
        {items.map((x) => {
          const m = meta[x.status] || meta.PENDING;
          return (
            <div key={x.id} className="surface p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-gold/10 border border-gold/20 grid place-items-center text-gold"><Calendar size={18} /></div>
                <div>
                  <div className="font-medium">{x.service?.name}</div>
                  <div className="text-xs text-cream/50">{new Date(x.date).toLocaleDateString('pt-PT')} · {x.time}{x.barber?.user?.name ? ` · ${x.barber.user.name}` : ''}</div>
                </div>
              </div>
              <span className={`text-xs rounded-full px-3 py-1 border ${m.c}`}>{m.t}</span>
            </div>
          );
        })}
      </div>
      <div className="divider mt-12"><Diamond size={10} className="text-gold/50" /></div>
    </main>
  );
}
