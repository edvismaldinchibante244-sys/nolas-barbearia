'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { DashShell } from '../../../components/dash-shell';
import { Field, PhoneField, SelectField, PhotoField } from '../../../components/form';
import { Photo } from '../../../components/photo';
import { User as UserIc, Mail, Phone, Scissors, Wallet, Star, Pencil } from '../../../components/icons';

const vazio = { name: '', email: '', phone: '', specialty: '', commissionPct: '30', avatarUrl: '', active: 'true' };

export default function Barbeiros() {
  const [items, setItems] = useState<any[]>([]);
  const [f, setF] = useState(vazio);
  const [code, setCode] = useState('+258');
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState('');
  const set = (k: string) => (v: any) => setF((s) => ({ ...s, [k]: v }));

  const load = () => api.get('/barbers').then((r) => setItems(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const [editId, setEditId] = useState<string | null>(null);

  function startEdit(b: any) {
    const phone: string = b.user?.phone || '';
    const m = phone.match(/^(\+\d{3})(.*)$/);
    setCode(m ? m[1] : '+258');
    setF({ name: b.user?.name || '', email: b.user?.email || '', phone: m ? m[2] : phone, specialty: b.specialty || '', commissionPct: String(b.commissionPct ?? 30), avatarUrl: b.user?.avatarUrl || '', active: String(b.active !== false) });
    setEditId(b.id); setMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function cancelEdit() { setEditId(null); setF(vazio); setMsg(''); }

  async function create() {
    if (!f.name || !f.email || !f.phone) return setMsg('Preencha nome, email e telefone.');
    const body = { ...f, phone: `${code}${f.phone.replace(/\s/g, '')}`, active: f.active === 'true' };
    try {
      if (editId) await api.patch(`/barbers/${editId}`, body);
      else await api.post('/barbers', body);
      setOk(editId ? 'Barbeiro atualizado.' : 'Barbeiro cadastrado.'); setTimeout(() => setOk(''), 3000);
      setF(vazio); setEditId(null); setMsg(''); load();
    } catch (e: any) { setMsg(e?.response?.data?.message || 'Erro. Faça login como dono.'); }
  }

  return (
    <DashShell>
      <div className="p-4 sm:p-6 md:p-8 mx-auto max-w-5xl">
        <h1 className="display text-3xl">{editId ? 'Editar Barbeiro' : 'Cadastrar Barbeiro'}</h1>
        <p className="text-cream/45 text-sm">Adicione um novo barbeiro à equipa</p>
        {msg && <div className="bg-bad/10 text-bad text-sm rounded-xl p-3 mt-5 border border-bad/20">{msg}</div>}
        {ok && <div className="bg-ok/10 text-ok text-sm rounded-xl p-3 mt-5 border border-ok/20">{ok}</div>}

        <div className="surface p-5 sm:p-6 mt-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="shrink-0 mx-auto sm:mx-0"><PhotoField value={f.avatarUrl} onChange={set('avatarUrl')} round label="Foto" size={96} /></div>
            <div className="flex-1 space-y-3">
              <Field icon={UserIc} label="Nome completo" value={f.name} onChange={set('name')} placeholder="Miguel Santos" />
              <PhoneField icon={Phone} label="Telefone" value={f.phone} onChange={set('phone')} code={code} onCode={setCode} />
              <Field icon={Mail} label="Email" type="email" value={f.email} onChange={set('email')} placeholder="miguel@royalcut.mz" />
              <Field icon={Scissors} label="Especialidade" value={f.specialty} onChange={set('specialty')} placeholder="Corte, Barba e Visagismo" />
              <div className="grid grid-cols-2 gap-3">
                <Field icon={Wallet} label="Comissão (%)" value={f.commissionPct} onChange={set('commissionPct')} placeholder="30" />
                <SelectField icon={Star} label="Status" value={f.active} onChange={set('active')} placeholder="Selecionar"
                  options={[{ value: 'true', label: 'Ativo' }, { value: 'false', label: 'Inativo' }]} />
              </div>
              <button onClick={create} className="btn-gold w-full">{editId ? 'Salvar Alterações' : 'Cadastrar Barbeiro'}</button>
              {editId
                ? <button onClick={cancelEdit} className="w-full text-sm text-cream/50 hover:text-cream py-1">Cancelar edição</button>
                : <p className="text-[10px] text-cream/35 text-center">Senha inicial do barbeiro: <b className="text-cream/60">123456</b></p>}
            </div>
          </div>
        </div>

        <h2 className="display text-xl mt-10 mb-4">Equipa <span className="text-cream/30 text-sm">({items.length})</span></h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {items.map((b) => (
            <div key={b.id} className="surface surface-hover p-5 flex items-center gap-4">
              <Photo src={b.user?.avatarUrl} alt={b.user?.name} className="w-12 h-12 rounded-full object-cover shrink-0"
                fallback={<div className="w-12 h-12 rounded-full bg-gold/10 border border-gold/20 grid place-items-center text-gold"><UserIc /></div>} />
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{b.user?.name}</div>
                <div className="text-xs text-cream/45 truncate">{b.specialty || b.title}</div>
                <div className="text-xs text-muted mt-0.5">Comissão {b.commissionPct}% · {b.user?.phone}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="inline-flex items-center gap-1 text-gold"><Star size={14} /> {b.rating?.toFixed(1)}</div>
                <div className="text-[10px] text-muted">{b.reviewsCount} aval.</div>
              </div>
              <button onClick={() => startEdit(b)} aria-label={`Editar ${b.user?.name}`} className="w-9 h-9 rounded-lg border border-line grid place-items-center text-cream/60 hover:text-gold hover:border-gold/40 shrink-0"><Pencil size={16} /></button>
            </div>
          ))}
          {items.length === 0 && <div className="surface p-10 text-center text-cream/40 text-sm sm:col-span-2">Sem barbeiros.</div>}
        </div>
      </div>
    </DashShell>
  );
}
