'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { getUser, saveSession } from '../../../lib/auth';
import { BarberShell, useBarberId } from '../../../components/barber-shell';
import { Field, PhoneField, PhotoField } from '../../../components/form';
import { User as UserIc, Mail, Phone, Scissors, Star, Wallet, Diamond } from '../../../components/icons';

const vazio = { name: '', phone: '', email: '', avatarUrl: '' };

export default function PerfilBarbeiro() {
  const barberId = useBarberId();
  const [f, setF] = useState(vazio);
  const [code, setCode] = useState('+258');
  const [me, setMe] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k: string) => (v: any) => setF((s) => ({ ...s, [k]: v }));

  useEffect(() => {
    const aplicar = (d: any) => {
      const tel = String(d.phone || '');
      const m = tel.match(/^(\+\d{1,4})(.*)$/);
      if (m) setCode(m[1]);
      setF({ name: d.name || '', phone: m ? m[2] : tel, email: d.email || '', avatarUrl: d.avatarUrl || '' });
    };
    api.get('/users/me').then((r) => aplicar(r.data)).catch(() => { const u = getUser(); if (u) aplicar(u); });
  }, []);

  useEffect(() => {
    if (!barberId) return;
    api.get('/barbers').then((r) => setMe(r.data.find((b: any) => b.id === barberId))).catch(() => {});
  }, [barberId]);

  async function save() {
    setMsg(''); setSaving(true);
    try {
      const { data } = await api.patch('/users/me', {
        name: f.name, phone: `${code}${f.phone.replace(/\s/g, '')}`, avatarUrl: f.avatarUrl || null,
      });
      const token = localStorage.getItem('accessToken')!;
      saveSession(token, data);
      setOk('Perfil atualizado ✔'); setTimeout(() => setOk(''), 3000);
    } catch { setMsg('Não foi possível gravar.'); }
    finally { setSaving(false); }
  }

  return (
    <BarberShell>
      <div className="p-4 sm:p-6 md:p-8 mx-auto max-w-2xl">
        <h1 className="display text-3xl">Meu Perfil</h1>
        <p className="text-cream/45 text-sm">Atualize as suas informações</p>

        <div className="frame surface mt-6 p-6 text-center">
          <div className="inline-block"><PhotoField value={f.avatarUrl} onChange={set('avatarUrl')} round size={92} label="Foto" /></div>
          <div className="display text-2xl mt-4">{f.name || '—'}</div>
          <div className="text-cream/45 text-sm mt-1">{me?.specialty || me?.title || 'Barbeiro Profissional'}</div>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-ok mt-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-ok" /> Online
          </div>
          <div className="grid grid-cols-3 gap-3 mt-5">
            {[[me?.rating?.toFixed(1) ?? '5.0', 'Avaliação', Star], [String(me?.reviewsCount ?? 0), 'Avaliações', UserIc], [`${me?.commissionPct ?? 30}%`, 'Comissão', Wallet]].map(([v, k, Ic]: any) => (
              <div key={k} className="rounded-xl bg-white/5 p-3">
                <Ic size={14} className="text-gold/60 mx-auto" />
                <div className="display text-lg gold-text mt-1">{v}</div>
                <div className="text-[10px] text-muted">{k}</div>
              </div>
            ))}
          </div>
        </div>

        {msg && <div className="bg-bad/10 text-bad text-sm rounded-xl p-3 mt-5 border border-bad/20">{msg}</div>}
        {ok && <div className="bg-ok/10 text-ok text-sm rounded-xl p-3 mt-5 border border-ok/20">{ok}</div>}

        <div className="surface p-5 sm:p-6 mt-5 space-y-3">
          <Field icon={UserIc} label="Nome completo" value={f.name} onChange={set('name')} placeholder="Miguel Santos" />
          <PhoneField icon={Phone} label="Telefone" value={f.phone} onChange={set('phone')} code={code} onCode={setCode} />
          <Field icon={Mail} label="Email" value={f.email} onChange={() => {}} placeholder="—" />
          <p className="text-[10px] text-cream/30 -mt-1 ml-1">O email não pode ser alterado aqui.</p>
          <Field icon={Scissors} label="Especialidade" value={me?.specialty || me?.title || ''} onChange={() => {}} placeholder="—" />
          <p className="text-[10px] text-cream/30 -mt-1 ml-1">A especialidade e a comissão são definidas pelo proprietário.</p>
          <button onClick={save} disabled={saving} className="btn-gold w-full disabled:opacity-60">
            {saving ? 'A guardar…' : 'Salvar Alterações'}
          </button>
        </div>

        <div className="divider mt-10"><Diamond size={9} className="text-gold/40" /></div>
      </div>
    </BarberShell>
  );
}
