'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { DashShell } from '../../../components/dash-shell';
import { Field, SelectField, Toggle, PhotoField } from '../../../components/form';
import { Photo } from '../../../components/photo';
import { Box, Wallet, Chart } from '../../../components/icons';

const vazio = { name: '', category: 'Higiene', quantity: '', costMt: '', priceMt: '', imageUrl: '', trackStock: true };

export default function Stock() {
  const [items, setItems] = useState<any[]>([]);
  const [f, setF] = useState(vazio);
  const [ok, setOk] = useState('');
  const set = (k: string) => (v: any) => setF((s) => ({ ...s, [k]: v }));
  const load = () => api.get('/products').then((r) => setItems(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  async function create() {
    if (!f.name) return;
    await api.post('/products', { ...f, quantity: Number(f.quantity) || 0, costMt: Number(f.costMt) || 0, priceMt: Number(f.priceMt) || 0, imageUrl: f.imageUrl || null });
    setF(vazio); setOk('Produto cadastrado ✔'); setTimeout(() => setOk(''), 3000); load();
  }
  const adjust = async (p: any, d: number) => { await api.patch(`/products/${p.id}`, { quantity: Math.max(0, p.quantity + d) }); load(); };

  return (
    <DashShell>
      <div className="p-4 sm:p-6 md:p-8 mx-auto max-w-5xl">
        <h1 className="display text-3xl">Cadastro de Produto</h1>
        <p className="text-cream/45 text-sm">Adicione um produto ao stock</p>
        {ok && <div className="bg-ok/10 text-ok text-sm rounded-xl p-3 mt-5 border border-ok/20">{ok}</div>}

        <div className="surface p-5 sm:p-6 mt-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="shrink-0 mx-auto sm:mx-0"><PhotoField value={f.imageUrl} onChange={set('imageUrl')} label="Foto" size={96} /></div>
            <div className="flex-1 space-y-3">
              <Field icon={Box} label="Nome do Produto" value={f.name} onChange={set('name')} placeholder="Shampoo Profissional" />
              <div className="grid grid-cols-2 gap-3">
                <SelectField icon={Box} label="Categoria" value={f.category} onChange={set('category')} placeholder="Selecionar"
                  options={['Higiene', 'Barba', 'Cabelo', 'Equipamento', 'Outros']} />
                <Field icon={Chart} label="Quantidade" value={f.quantity} onChange={set('quantity')} placeholder="10" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field icon={Wallet} label="Preço de Compra (MT)" value={f.costMt} onChange={set('costMt')} placeholder="2.500" />
                <Field icon={Wallet} label="Preço de Venda (MT)" value={f.priceMt} onChange={set('priceMt')} placeholder="3.500" />
              </div>
              <Toggle on={f.trackStock} onClick={() => set('trackStock')(!f.trackStock)} label="Controlar Stock" hint="Avisar quando a quantidade estiver baixa" />
              <button onClick={create} className="btn-gold w-full">Cadastrar Produto</button>
            </div>
          </div>
        </div>

        <h2 className="display text-xl mt-10 mb-4">Em stock <span className="text-cream/30 text-sm">({items.length})</span></h2>
        <div className="space-y-3">
          {items.map((p) => (
            <div key={p.id} className="surface surface-hover p-4 flex flex-wrap items-center gap-3 sm:gap-4">
              <Photo src={p.imageUrl} alt={p.name} className="w-11 h-11 rounded-xl object-cover shrink-0"
                fallback={<div className="w-11 h-11 rounded-xl bg-gold/10 border border-gold/20 grid place-items-center text-gold"><Box size={18} /></div>} />
              <div className="flex-1 min-w-[150px]">
                <div className="font-medium">{p.name}</div>
                <div className="text-xs text-cream/45">{p.category} · venda {p.priceMt} MT</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => adjust(p, -1)} className="w-8 h-8 rounded-lg border border-line hover:border-gold hover:text-gold transition">−</button>
                <span className={`display text-lg w-10 text-center ${p.quantity <= 3 ? 'text-bad' : 'text-cream'}`}>{p.quantity}</span>
                <button onClick={() => adjust(p, 1)} className="w-8 h-8 rounded-lg border border-line hover:border-gold hover:text-gold transition">+</button>
              </div>
            </div>
          ))}
          {items.length === 0 && <div className="surface p-10 text-center text-cream/40 text-sm">Sem produtos em stock.</div>}
        </div>
      </div>
    </DashShell>
  );
}
