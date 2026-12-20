'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { DashShell } from '../../../components/dash-shell';
import { Field, Toggle, PhotoField } from '../../../components/form';
import { Photo } from '../../../components/photo';
import { Star, Chart, Calendar } from '../../../components/icons';

const vazio = { title: '', description: '', discountPct: '', validUntil: '', imageUrl: '', active: true };

export default function Promocoes() {
  const [items, setItems] = useState<any[]>([]);
  const [f, setF] = useState(vazio);
  const [ok, setOk] = useState('');
  const set = (k: string) => (v: any) => setF((s) => ({ ...s, [k]: v }));
  const load = () => api.get('/promotions').then((r) => setItems(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  async function create() {
    if (!f.title) return;
    await api.post('/promotions', { ...f, discountPct: Number(f.discountPct) || 0, validUntil: f.validUntil ? new Date(f.validUntil).toISOString() : null, imageUrl: f.imageUrl || null });
    setF(vazio); setOk('Promoção criada ✔'); setTimeout(() => setOk(''), 3000); load();
  }
  const toggle = async (p: any) => { await api.patch(`/promotions/${p.id}`, { active: !p.active }); load(); };

  return (
    <DashShell>
      <div className="p-4 sm:p-6 md:p-8 mx-auto max-w-5xl">
        <h1 className="display text-3xl">Nova Promoção</h1>
        <p className="text-cream/45 text-sm">Crie uma promoção para os clientes</p>
        {ok && <div className="bg-ok/10 text-ok text-sm rounded-xl p-3 mt-5 border border-ok/20">{ok}</div>}

        <div className="surface p-5 sm:p-6 mt-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="shrink-0 mx-auto sm:mx-0 relative">
              <PhotoField value={f.imageUrl} onChange={set('imageUrl')} label="Imagem" size={96} />
              {!!Number(f.discountPct) && (
                <span className="absolute -top-2 -left-2 bg-gold text-ink display text-sm font-bold rounded-lg px-2 py-0.5">-{f.discountPct}%</span>
              )}
            </div>
            <div className="flex-1 space-y-3">
              <Field icon={Star} label="Título da Promoção" value={f.title} onChange={set('title')} placeholder="Corte + Barba com 20% OFF" />
              <Field icon={Chart} label="Descrição" value={f.description} onChange={set('description')} placeholder="Aproveite a promoção especial desta semana" />
              <div className="grid grid-cols-2 gap-3">
                <Field icon={Star} label="Desconto (%)" value={f.discountPct} onChange={set('discountPct')} placeholder="20" />
                <Field icon={Calendar} label="Válida até" type="date" value={f.validUntil} onChange={set('validUntil')} />
              </div>
              <Toggle on={f.active} onClick={() => set('active')(!f.active)} label="Ativa" hint="Visível para os clientes" />
              <button onClick={create} className="btn-gold w-full">Criar Promoção</button>
            </div>
          </div>
        </div>

        <h2 className="display text-xl mt-10 mb-4">Promoções <span className="text-cream/30 text-sm">({items.length})</span></h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {items.map((p) => (
            <div key={p.id} className="frame surface surface-hover relative overflow-hidden">
              {p.imageUrl && <Photo src={p.imageUrl} alt={p.title} className="w-full h-28 object-cover opacity-70" />}
              <div className="p-5 relative">
                <div className="absolute -right-10 -top-10 w-32 h-32 bg-gold/10 blur-2xl rounded-full" />
                <div className="flex items-start justify-between relative">
                  <div className="display text-3xl gold-text">-{p.discountPct}%</div>
                  <button onClick={() => toggle(p)} className={`text-xs rounded-full px-3 py-1 border transition ${p.active ? 'text-ok bg-ok/10 border-ok/20' : 'text-muted bg-white/5 border-line'}`}>{p.active ? 'Ativa' : 'Inativa'}</button>
                </div>
                <div className="font-medium mt-3">{p.title}</div>
                <div className="text-sm text-cream/45">{p.description}</div>
                {p.validUntil && <div className="text-xs text-muted mt-2">Válida até {new Date(p.validUntil).toLocaleDateString('pt-PT')}</div>}
              </div>
            </div>
          ))}
          {items.length === 0 && <div className="surface p-10 text-center text-cream/40 text-sm sm:col-span-2">Sem promoções.</div>}
        </div>
      </div>
    </DashShell>
  );
}
