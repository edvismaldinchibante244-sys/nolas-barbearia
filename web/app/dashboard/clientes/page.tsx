'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { DashShell } from '../../../components/dash-shell';
import { Field, SelectField, Toggle } from '../../../components/form';
import { User as UserIc, Crown, Mail, Phone, Calendar, Star, Pencil, Plus, Close, Search } from '../../../components/icons';

const vazio = { name: '', email: '', phone: '', birthDate: '', gender: '', isVip: false, loyaltyPoints: '0' };
const statusPt: Record<string, string> = { PENDING: 'Pendente', CONFIRMED: 'Confirmado', IN_PROGRESS: 'Em atendimento', DONE: 'Concluído', CANCELLED: 'Cancelado' };

export default function Clientes() {
  const [items, setItems] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [mode, setMode] = useState<null | 'new' | string>(null);
  const [f, setF] = useState<any>(vazio);
  const [history, setHistory] = useState<any[]>([]);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (v: any) => setF((s: any) => ({ ...s, [k]: v }));

  const load = () => api.get('/users').then((r) => setItems(r.data.filter((u: any) => u.role === 'CLIENT'))).catch(() => {});
  useEffect(() => { load(); }, []);
  const filtered = items.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.phone?.includes(q) || c.email?.includes(q.toLowerCase()));

  function openNew() { setMode('new'); setF(vazio); setHistory([]); setErr(''); }
  function openEdit(c: any) {
    setMode(c.id); setErr('');
    setF({ name: c.name, email: c.email, phone: c.phone || '', birthDate: c.birthDate ? c.birthDate.slice(0, 10) : '', gender: c.gender || '', isVip: !!c.isVip, loyaltyPoints: String(c.loyaltyPoints ?? 0) });
    setHistory([]);
    api.get(`/bookings/client/${c.id}`).then((r) => setHistory(r.data)).catch(() => {});
  }

  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    if (!f.name.trim() || !f.email.trim() || !f.phone.trim()) return setErr('Preencha nome, email e telefone.');
    setBusy(true);
    const body = { ...f, loyaltyPoints: Number(f.loyaltyPoints) || 0 };
    try {
      if (mode === 'new') await api.post('/users', body);
      else await api.patch(`/users/${mode}`, body);
      setOk(mode === 'new' ? 'Cliente cadastrado. Senha inicial: 123456' : 'Cliente atualizado.');
      setTimeout(() => setOk(''), 4000);
      setMode(null); load();
    } catch (e: any) { setErr(e?.response?.data?.message || 'Erro ao guardar. Faça login como proprietário.'); }
    finally { setBusy(false); }
  }

  const spent = history.filter((h) => h.status === 'DONE').reduce((s, h) => s + Number(h.service?.price || 0), 0);

  return (
    <DashShell>
      <div className="p-4 sm:p-6 md:p-8 mx-auto max-w-5xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div><h1 className="display text-3xl">Gestão de Clientes</h1><p className="text-cream/50 text-sm">{items.length} clientes registados</p></div>
          <div className="flex gap-2">
            <label className="relative">
              <span className="sr-only">Pesquisar clientes</span>
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-cream/40" />
              <input className="bg-card border border-line rounded-xl py-2.5 pl-9 pr-3 w-full sm:w-56 text-sm focus:border-gold/60 outline-none" placeholder="Pesquisar..." value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <button onClick={openNew} className="btn-gold text-sm inline-flex items-center gap-1.5 whitespace-nowrap"><Plus size={16} /> Novo Cliente</button>
          </div>
        </div>

        {ok && <div role="status" className="bg-ok/10 text-ok text-sm rounded-xl p-3 mt-5 border border-ok/20">{ok}</div>}

        <div className="flex flex-col gap-3 mt-6">
          {filtered.map((c) => (
            <div key={c.id} className="surface p-4 flex items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-gold/10 border border-gold/20 grid place-items-center text-gold shrink-0"><UserIc size={18} /></div>
              <div className="flex-1 min-w-0">
                <div className="font-medium flex items-center gap-1">{c.name} {c.isVip && <Crown size={13} className="text-gold" />}</div>
                <div className="text-xs text-cream/50 truncate">{c.email} · {c.phone}</div>
              </div>
              <div className="hidden sm:block text-right text-xs text-muted">
                <div className="text-gold">{c.loyaltyPoints ?? 0} pts</div>
                Desde {new Date(c.createdAt).toLocaleDateString('pt-PT')}
              </div>
              <button onClick={() => openEdit(c)} aria-label={`Editar ${c.name}`} className="w-9 h-9 rounded-lg border border-line grid place-items-center text-cream/60 hover:text-gold hover:border-gold/40"><Pencil size={16} /></button>
            </div>
          ))}
          {filtered.length === 0 && <div className="surface p-8 text-center text-cream/50">Nenhum cliente.</div>}
        </div>
      </div>

      {mode && (
        <div className="fixed inset-0 z-50 bg-ink/80 backdrop-blur-sm flex justify-end" role="dialog" aria-modal="true" aria-labelledby="cli-title">
          <form onSubmit={save} className="bg-card border-l border-line w-full max-w-md h-full overflow-y-auto p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 id="cli-title" className="display text-2xl">{mode === 'new' ? 'Cadastrar Cliente' : 'Editar Cliente'}</h2>
                <p className="text-xs text-cream/50 mt-1">{mode === 'new' ? 'O cliente poderá entrar com a senha 123456.' : 'Atualize os dados e veja o histórico.'}</p>
              </div>
              <button type="button" onClick={() => setMode(null)} aria-label="Fechar" className="text-cream/50 hover:text-cream"><Close size={18} /></button>
            </div>
            {err && <div role="alert" className="bg-bad/10 text-bad text-sm rounded-xl p-3 border border-bad/20">{err}</div>}

            <Field icon={UserIc} label="Nome completo" value={f.name} onChange={set('name')} placeholder="Carlos Mendes" />
            <Field icon={Mail} label="Email" type="email" value={f.email} onChange={set('email')} placeholder="carlos@email.com" />
            <Field icon={Phone} label="Telefone / WhatsApp" value={f.phone} onChange={set('phone')} placeholder="+258 84 123 4567" />
            <div className="grid grid-cols-2 gap-3">
              <Field icon={Calendar} label="Data de nascimento" type="date" value={f.birthDate} onChange={set('birthDate')} />
              <SelectField icon={UserIc} label="Sexo" value={f.gender} onChange={set('gender')}
                options={[{ value: 'Masculino', label: 'Masculino' }, { value: 'Feminino', label: 'Feminino' }, { value: 'Outro', label: 'Outro' }]} />
            </div>
            <Field icon={Star} label="Pontos de fidelidade" type="number" value={f.loyaltyPoints} onChange={set('loyaltyPoints')} />
            <Toggle on={f.isVip} onClick={() => set('isVip')(!f.isVip)} label="Cliente VIP" hint="Destaque e benefícios exclusivos" />

            <button disabled={busy} className="btn-gold w-full disabled:opacity-60">{busy ? 'A guardar...' : mode === 'new' ? 'Cadastrar Cliente' : 'Salvar Alterações'}</button>

            {mode !== 'new' && (
              <section className="mt-2">
                <div className="flex items-center justify-between">
                  <h3 className="display text-lg">Histórico</h3>
                  <span className="text-xs text-cream/50">{history.length} marcações · {spent.toLocaleString('pt-PT')} MT gastos</span>
                </div>
                <div className="flex flex-col gap-2 mt-3">
                  {history.map((h) => (
                    <div key={h.id} className="border border-line rounded-xl p-3 flex items-center justify-between text-sm">
                      <div>
                        <div>{h.service?.name}</div>
                        <div className="text-[11px] text-cream/50">{new Date(h.date).toLocaleDateString('pt-PT')} · {h.time}{h.barber?.user?.name ? ` · ${h.barber.user.name}` : ''}</div>
                      </div>
                      <span className="text-[11px] text-cream/60">{statusPt[h.status] || h.status}</span>
                    </div>
                  ))}
                  {history.length === 0 && <p className="text-xs text-cream/40">Sem marcações.</p>}
                </div>
              </section>
            )}
          </form>
        </div>
      )}
    </DashShell>
  );
}
