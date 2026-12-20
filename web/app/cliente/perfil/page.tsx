'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { getUser, saveSession } from '../../../lib/auth';
import { Field, PhoneField, SelectField, Toggle, PhotoField } from '../../../components/form';
import { User as UserIc, Mail, Phone, Calendar, Crown, Star, Diamond } from '../../../components/icons';

const vazio = { name: '', phone: '', email: '', birthDate: '', gender: '', notificationsOn: true, avatarUrl: '' };

export default function PerfilCliente() {
  const [f, setF] = useState(vazio);
  const [code, setCode] = useState('+258');
  const [user, setUser] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k: string) => (v: any) => setF((s) => ({ ...s, [k]: v }));

  useEffect(() => {
    const aplicar = (d: any) => {
      setUser(d);
      const tel = String(d.phone || '');
      const m = tel.match(/^(\+\d{1,4})(.*)$/);
      if (m) { setCode(m[1]); }
      setF({
        name: d.name || '', phone: m ? m[2] : tel, email: d.email || '',
        birthDate: d.birthDate ? String(d.birthDate).slice(0, 10) : '',
        gender: d.gender || '', notificationsOn: d.notificationsOn ?? true, avatarUrl: d.avatarUrl || '',
      });
    };
    api.get('/users/me').then((r) => aplicar(r.data)).catch(() => { const u = getUser(); if (u) aplicar(u); });
  }, []);

  async function save() {
    setMsg(''); setSaving(true);
    try {
      const { data } = await api.patch('/users/me', {
        name: f.name, phone: `${code}${f.phone.replace(/\s/g, '')}`, birthDate: f.birthDate || null,
        gender: f.gender || null, notificationsOn: f.notificationsOn, avatarUrl: f.avatarUrl || null,
      });
      const token = localStorage.getItem('accessToken')!;
      saveSession(token, data); setUser(data);
      setOk('Alterações guardadas ✔'); setTimeout(() => setOk(''), 3000);
    } catch { setMsg('Não foi possível gravar. Tente de novo.'); }
    finally { setSaving(false); }
  }

  const desde = user?.createdAt ? new Date(user.createdAt).getFullYear() : '—';

  return (
    <main className="min-h-screen max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between">
        <h1 className="display text-3xl">Dados do Cliente</h1>
        <Link href="/cliente" className="text-sm text-gold hover:text-goldHi">← Voltar</Link>
      </div>
      <p className="text-cream/45 text-sm mt-1">Atualize as suas informações</p>

      {/* cartão de identidade */}
      <div className="frame surface mt-6 p-6 text-center">
        <div className="inline-block"><PhotoField value={f.avatarUrl} onChange={set('avatarUrl')} round size={92} label="Foto" /></div>
        <div className="display text-2xl mt-4">{f.name || '—'}</div>
        {user?.isVip
          ? <div className="inline-flex items-center gap-1.5 text-gold text-sm mt-1"><Crown size={13} /> Cliente VIP <Crown size={13} /></div>
          : <div className="text-cream/40 text-sm mt-1">Cliente</div>}
        <div className="grid grid-cols-3 gap-3 mt-5">
          {[[String(user?.loyaltyPoints ?? 0), 'Pontos'], [String(desde), 'Cliente desde'], [user?.isVip ? 'VIP' : 'Base', 'Nível']].map(([v, k]) => (
            <div key={k} className="rounded-xl bg-white/5 p-3">
              <div className="display text-xl gold-text">{v}</div>
              <div className="text-[11px] text-muted mt-0.5">{k}</div>
            </div>
          ))}
        </div>
      </div>

      {msg && <div className="bg-bad/10 text-bad text-sm rounded-xl p-3 mt-5 border border-bad/20">{msg}</div>}
      {ok && <div className="bg-ok/10 text-ok text-sm rounded-xl p-3 mt-5 border border-ok/20">{ok}</div>}

      <div className="surface p-5 sm:p-6 mt-5 space-y-3">
        <Field icon={UserIc} label="Nome completo" value={f.name} onChange={set('name')} placeholder="Carlos Mendes" />
        <PhoneField icon={Phone} value={f.phone} onChange={set('phone')} code={code} onCode={setCode} />
        <Field icon={Mail} label="Email" value={f.email} onChange={() => {}} placeholder="—" />
        <p className="text-[10px] text-cream/30 -mt-1 ml-1">O email não pode ser alterado aqui.</p>
        <div className="grid grid-cols-2 gap-3">
          <Field icon={Calendar} label="Data de nascimento" type="date" value={f.birthDate} onChange={set('birthDate')} />
          <SelectField icon={Star} label="Sexo" value={f.gender} onChange={set('gender')} placeholder="Selecionar"
            options={['Masculino', 'Feminino', 'Prefiro não dizer']} />
        </div>
        <Toggle on={f.notificationsOn} onClick={() => set('notificationsOn')(!f.notificationsOn)}
          label="Receber notificações" hint="Lembretes, promoções e novidades" />
        <button onClick={save} disabled={saving} className="btn-gold w-full disabled:opacity-60">
          {saving ? 'A guardar…' : 'Salvar Alterações'}
        </button>
      </div>

      <div className="divider mt-10"><Diamond size={9} className="text-gold/40" /></div>
    </main>
  );
}
