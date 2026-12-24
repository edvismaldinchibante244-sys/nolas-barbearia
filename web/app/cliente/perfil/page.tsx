'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../../../lib/api';
import { getUser, logout, saveSession } from '../../../lib/auth';
import { useData } from '../../../lib/use-data';
import { erroApi, iniciais } from '../../../lib/format';
import { ClientShell } from '../../../components/client-shell';
import { Field, PhoneField, PhotoField, Toggle } from '../../../components/form';
import { Guilhoche } from '../../../components/guilhoche';
import { ApagarConta } from '../../../components/apagar-conta';
import { MudarSenha } from '../../../components/mudar-senha';
import { Busy, useToast } from '../../../components/ui';
import { Arrow, Calendar, Crown, Logout, Mail, Phone, User as UserIc } from '../../../components/icons';

type Dados = { name: string; phone: string; code: string; email: string; birthDate: string; gender: string; notificationsOn: boolean; avatarUrl: string };
const VAZIO: Dados = { name: '', phone: '', code: '+258', email: '', birthDate: '', gender: '', notificationsOn: true, avatarUrl: '' };
const ler = (d: any): Dados => {
  const tel = String(d.phone || ''); const m = tel.match(/^(\+258|\+351|\+27|\+55|\+244)(.*)$/);
  return { name: d.name || '', phone: m ? m[2] : tel, code: m ? m[1] : '+258', email: d.email || '', birthDate: d.birthDate ? String(d.birthDate).slice(0, 10) : '', gender: d.gender || '', notificationsOn: d.notificationsOn ?? true, avatarUrl: d.avatarUrl || '' };
};

export default function PerfilCliente() {
  const router = useRouter(); const bookings = useData<any[]>('/bookings/me');
  const [f, setF] = useState<Dados>(VAZIO); const [antes, setAntes] = useState<Dados>(VAZIO);
  const [user, setUser] = useState<any>(null); const [saving, setSaving] = useState(false);
  const [toast, notify] = useToast();
  const set = (k: keyof Dados) => (v: any) => setF((s) => ({ ...s, [k]: v }));
  const aplicar = (d: any) => { setUser(d); const l = ler(d); setF(l); setAntes(l); };
  useEffect(() => { api.get('/users/me').then((r) => aplicar(r.data)).catch(() => { const u = getUser(); if (u) aplicar(u); }); }, []);

  const mudou = !!user && JSON.stringify(f) !== JSON.stringify(antes);
  // sair da página com alterações por guardar pede confirmação ao navegador
  useEffect(() => { if (!mudou) return; const h = (e: BeforeUnloadEvent) => e.preventDefault(); window.addEventListener('beforeunload', h); return () => window.removeEventListener('beforeunload', h); }, [mudou]);
  const feitas = useMemo(() => (bookings.data || []).filter((b) => b.status === 'DONE'), [bookings.data]);
  const falta = [!antes.avatarUrl && 'a foto', !antes.birthDate && 'a data de nascimento'].filter(Boolean);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim() || !f.phone.trim()) return notify('Preencha o nome e o telefone.', 'bad');
    setSaving(true);
    try {
      const { data } = await api.patch('/users/me', { name: f.name.trim(), phone: `${f.phone.startsWith('+') ? '' : f.code}${f.phone.replace(/\s/g, '')}`, birthDate: f.birthDate || null, gender: f.gender || null, notificationsOn: f.notificationsOn, avatarUrl: f.avatarUrl || null });
      saveSession(localStorage.getItem('accessToken')!, data); aplicar(data); notify('Alterações guardadas.');
    } catch (e) { notify(erroApi(e, 'Não foi possível guardar. Tente de novo.'), 'bad'); }
    finally { setSaving(false); }
  }
  const factos: [React.ReactNode, string][] = [[user ? (user.loyaltyPoints ?? 0).toLocaleString('pt-PT') : '—', 'pontos'], [bookings.data ? feitas.length : '—', feitas.length === 1 ? 'atendimento' : 'atendimentos'], [user?.createdAt ? new Date(user.createdAt).getFullYear() : '—', 'cliente desde']];
  const secao = 'grid gap-x-16 gap-y-8 border-b border-line py-14 lg:grid-cols-[320px_minmax(0,1fr)] lg:py-20';
  const lado = (id: string, t: string, d: string) => <div><h2 id={id} className="display text-[2.1rem] font-medium leading-[1.03] sm:text-[2.6rem]">{t}</h2><p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-muted">{d}</p></div>;

  return (
    <ClientShell>
      {/* quem é */}
      <section className="cartao relative isolate overflow-hidden border-b border-gold/25">
        <div className="mx-auto grid max-w-[1360px] items-center gap-x-20 gap-y-8 px-4 py-14 sm:px-8 md:grid-cols-[auto_minmax(0,1fr)] lg:px-12 lg:py-20">
          <div className="enter group relative mx-auto grid h-[270px] w-[270px] place-items-center sm:h-[340px] sm:w-[340px]">
            <Guilhoche cx={200} cy={200} rx={196} ry={150} n={56} viewBox="0 0 400 400" opacity={0.42} />
            <PhotoField value={f.avatarUrl} onChange={set('avatarUrl')} round size={214} label="Foto" vazio={<span className="display text-[4.6rem] text-goldHi">{iniciais(f.name) || ' '}</span>} />
          </div>
          <div className="enter min-w-0 max-md:text-center" style={{ animationDelay: '.1s' }}>
            {user?.isVip && <p className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-gold/60 bg-ink/50 px-4 py-1.5 text-sm font-semibold text-goldHi"><Crown size={13} /> Cliente VIP</p>}
            <h1 className="display text-balance break-words text-[clamp(2.7rem,6vw,5.4rem)] font-medium leading-[.96]">{f.name || ' '}</h1>
            <dl className="mt-9 flex flex-wrap gap-x-12 gap-y-5 max-md:justify-center">{factos.map(([v, t]) => <div key={t} className="flex flex-col-reverse"><dt className="mt-2 text-sm text-cream/70">{t}</dt><dd className="fig text-[2.3rem] font-semibold leading-none tracking-tight text-goldHi">{v}</dd></div>)}</dl>
            {user && falta.length > 0 && <p className="mt-8 text-sm text-cream/80">Falta juntar {falta.join(' e ')}.</p>}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
        <form id="perfil" onSubmit={save}>
          <section aria-labelledby="dados" className={secao}>{lado('dados', 'Os seus dados', 'O barbeiro usa-os para o reconhecer e para lhe ligar se houver uma mudança.')}
            <div className="grande grid gap-x-12 gap-y-9 sm:grid-cols-2">
              <div className="sm:col-span-2"><Field icon={UserIc} label="Nome completo" value={f.name} onChange={set('name')} autoComplete="name" /></div>
              <PhoneField icon={Phone} value={f.phone} onChange={set('phone')} code={f.code} onCode={set('code')} />
              <Field icon={Calendar} label="Data de nascimento" type="date" value={f.birthDate} onChange={set('birthDate')} />
              <div className="sm:col-span-2"><Field icon={Mail} label="Email" value={f.email} hint="É com este email que entra. Não pode ser alterado aqui." /></div>
              <div className="sm:col-span-2"><p id="sexo" className="mb-4 text-sm text-muted">Sexo</p><div role="radiogroup" aria-labelledby="sexo" className="flex flex-wrap gap-2.5">{['Masculino', 'Feminino', 'Outro', 'Prefiro não dizer'].map((g) => <button key={g} type="button" role="radio" aria-checked={f.gender === g} onClick={() => set('gender')(g)} className={`min-h-[48px] rounded-full border px-6 text-[15px] transition-colors duration-200 ${f.gender === g ? 'border-gold bg-gold font-semibold text-ink' : 'border-line text-cream/80 hover:border-gold/60'}`}>{g}</button>)}</div></div>
            </div></section>
          <section aria-labelledby="avisos" className={secao}>{lado('avisos', 'Avisos', 'Escolha se quer receber emails sobre as suas marcações.')}
            <div className="self-center"><Toggle on={f.notificationsOn} onClick={() => set('notificationsOn')(!f.notificationsOn)} label="Avisos por email" hint="Quando a marcação é confirmada, muda ou é cancelada, e na véspera" /></div></section>
        </form>
        <section aria-labelledby="senha" className={secao}>{lado('senha', 'Mudar a senha', 'Se ainda usa a que lhe deram na barbearia, escolha uma só sua.')}<div className="grande"><MudarSenha /></div></section>
        <section aria-labelledby="sessao" className={secao}>{lado('sessao', 'Sair', 'Termine a sessão se este aparelho não é seu.')}<div className="flex flex-wrap items-center gap-3 self-center"><button type="button" onClick={() => { logout(); router.push('/'); }} className="btn-ghost !min-h-[54px] !px-7 hover:!border-bad/60 hover:!text-bad"><Logout size={14} /> Terminar sessão</button><Link href="/cliente" className="link px-3">Voltar ao início <Arrow size={11} /></Link></div></section>
        <section aria-labelledby="apagar" className={`${secao} !border-b-0`}>{lado('apagar', 'Apagar a conta', 'Tira os seus dados do sistema, de vez.')}<div className="self-center"><ApagarConta pontos={user?.loyaltyPoints ?? 0} marcadas={(bookings.data || []).filter((b) => b.status === 'PENDING' || b.status === 'CONFIRMED').length} /></div></section>
      </div>

      {mudou && <div role="region" aria-label="Alterações por guardar" className="enter-pop fixed inset-x-3 bottom-[96px] z-[45] mx-auto flex max-w-[640px] items-center justify-between gap-4 rounded-2xl border border-gold/50 bg-cardHi p-3 pl-5 shadow-float md:bottom-7">
        <span className="text-sm font-medium max-sm:hidden">Tem alterações por guardar</span><span className="flex gap-2.5 max-sm:w-full"><button type="button" onClick={() => setF(antes)} className="btn-ghost">Desfazer</button><button type="submit" form="perfil" disabled={saving} className="btn-gold max-sm:flex-1"><Busy on={saving}>Guardar alterações</Busy></button></span></div>}
      {toast}
    </ClientShell>
  );
}
