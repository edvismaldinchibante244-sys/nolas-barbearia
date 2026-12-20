'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { DashShell } from '../../../components/dash-shell';
import { User as UserIc, Crown } from '../../../components/icons';

export default function Clientes() {
  const [items, setItems] = useState<any[]>([]);
  const [q, setQ] = useState('');
  useEffect(() => { api.get('/users').then((r) => setItems(r.data.filter((u: any) => u.role === 'CLIENT'))).catch(() => {}); }, []);
  const filtered = items.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.phone?.includes(q));

  return (
    <DashShell>
      <div className="p-4 sm:p-6 md:p-8 mx-auto max-w-4xl">
        <div className="flex items-center justify-between">
          <div><h1 className="font-display text-3xl">Clientes</h1><p className="text-cream/50 text-sm">{items.length} clientes registados</p></div>
          <input className="bg-card border border-line rounded-xl p-2.5 w-56" placeholder="Pesquisar..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="space-y-3 mt-6">
          {filtered.map((c) => (
            <div key={c.id} className="surface p-4 flex items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-gold/10 border border-gold/20 grid place-items-center text-gold"><UserIc size={18} /></div>
              <div className="flex-1"><div className="font-medium flex items-center gap-1">{c.name} {c.isVip && <Crown size={13} className="text-gold" />}</div><div className="text-xs text-cream/50">{c.email} · {c.phone}</div></div>
              <div className="text-right text-xs text-muted">Desde {new Date(c.createdAt).toLocaleDateString('pt-PT')}</div>
            </div>
          ))}
          {filtered.length === 0 && <div className="surface p-8 text-center text-cream/50">Nenhum cliente.</div>}
        </div>
      </div>
    </DashShell>
  );
}
