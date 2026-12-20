'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import type { Service } from '@royal-cut/types';
import { DashShell } from '../../../components/dash-shell';
import { Field, Toggle, PhotoField } from '../../../components/form';
import { Photo } from '../../../components/photo';
import { Scissors, Clock, Wallet, Arrow } from '../../../components/icons';

const vazio = { name: '', description: '', priceMt: '', durationMin: '30', imageUrl: '', active: true };

export default function GestaoServicos() {
  const [items, setItems] = useState<Service[]>([]);
  const [f, setF] = useState(vazio);
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState('');
  const set = (k: string) => (v: any) => setF((s) => ({ ...s, [k]: v }));

  const load = () => api.get('/services/all').then((r) => setItems(r.data)).catch(() => setMsg('Inicie sessão como dono para gerir serviços.'));
  useEffect(() => { load(); }, []);

  async function create() {
    if (!f.name) return setMsg('Indique o nome do serviço.');
    try {
      await api.post('/services', {
        name: f.name, description: f.description, priceMt: Number(f.priceMt) || 0,
        durationMin: Number(f.durationMin) || 30, imageUrl: f.imageUrl || null, active: f.active,
      });
      setF(vazio); setMsg(''); setOk('Serviço cadastrado ✔'); setTimeout(() => setOk(''), 3000); load();
    } catch { setMsg('Sem permissão. Faça login como admin@royalcut.mz.'); }
  }
  const toggle = async (s: Service) => { await api.patch(`/services/${s.id}`, { active: !s.active }); load(); };
  const remove = async (id: string) => { await api.delete(`/services/${id}`); load(); };

  return (
    <DashShell>
      <div className="p-4 sm:p-6 md:p-8 mx-auto max-w-5xl">
        <h1 className="display text-3xl">Novo Serviço</h1>
        <p className="text-cream/45 text-sm">Cadastre um serviço da barbearia</p>
        {msg && <div className="bg-bad/10 text-bad text-sm rounded-xl p-3 mt-5 border border-bad/20">{msg}</div>}
        {ok && <div className="bg-ok/10 text-ok text-sm rounded-xl p-3 mt-5 border border-ok/20">{ok}</div>}

        <div className="surface p-5 sm:p-6 mt-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="shrink-0 mx-auto sm:mx-0"><PhotoField value={f.imageUrl} onChange={set('imageUrl')} label="Foto do serviço" size={96} /></div>
            <div className="flex-1 space-y-3">
              <Field icon={Scissors} label="Nome do Serviço" value={f.name} onChange={set('name')} placeholder="Corte Moderno" />
              <Field icon={Arrow} label="Descrição" value={f.description} onChange={set('description')} placeholder="Corte moderno com acabamento e estilo" />
              <div className="grid grid-cols-2 gap-3">
                <Field icon={Wallet} label="Preço (MT)" value={f.priceMt} onChange={set('priceMt')} placeholder="1.000" />
                <Field icon={Clock} label="Duração (min)" value={f.durationMin} onChange={set('durationMin')} placeholder="30" />
              </div>
              <Toggle on={f.active} onClick={() => set('active')(!f.active)} label="Ativo no sistema" hint="Visível para os clientes marcarem" />
              <button onClick={create} className="btn-gold w-full">Cadastrar Serviço</button>
            </div>
          </div>
        </div>

        <h2 className="display text-xl mt-10 mb-4">Serviços cadastrados <span className="text-cream/30 text-sm">({items.length})</span></h2>
        <div className="space-y-3">
          {items.map((s) => (
            <div key={s.id} className="surface surface-hover p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4 min-w-[180px] flex-1">
                <Photo src={s.imageUrl} alt={s.name} className="w-12 h-12 rounded-lg object-cover shrink-0"
                  fallback={<div className="w-12 h-12 rounded-lg bg-gold/10 border border-gold/20 grid place-items-center text-gold"><Scissors size={18} /></div>} />
                <div><div className="font-medium">{s.name}</div><div className="text-xs text-cream/45">{s.description} · {s.durationMin} min</div></div>
              </div>
              <div className="flex items-center gap-4">
                <span className="display text-lg gold-text">{s.priceMt} MT</span>
                <button onClick={() => toggle(s)} className={`text-xs rounded-full px-3 py-1 border transition ${s.active ? 'text-ok bg-ok/10 border-ok/20' : 'text-muted bg-white/5 border-line'}`}>{s.active ? 'Ativo' : 'Inativo'}</button>
                <button onClick={() => remove(s.id)} className="text-bad/60 hover:text-bad text-sm transition">Remover</button>
              </div>
            </div>
          ))}
          {items.length === 0 && !msg && <div className="surface p-10 text-center text-cream/40 text-sm">Sem serviços ainda.</div>}
        </div>
      </div>
    </DashShell>
  );
}
