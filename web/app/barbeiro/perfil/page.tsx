'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { getUser, saveSession } from '../../../lib/auth';
import { erroApi, iniciais } from '../../../lib/format';
import { MudarSenha } from '../../../components/mudar-senha';
import { BarberShell, useBarber } from '../../../components/barber-shell';
import { Field, FotoZona, Grupo, PhoneField } from '../../../components/form';
import { Guilhoche } from '../../../components/guilhoche';
import { Photo } from '../../../components/photo';
import { Busy, Page, useToast } from '../../../components/ui';
import { Mail, Phone, Scissors, Star, User as UserIc } from '../../../components/icons';

export default function PerfilBarbeiro() {
  const me = useBarber();
  const [f, setF] = useState({ name: '', phone: '', email: '', avatarUrl: '' });
  const [code, setCode] = useState('+258'); const [antes, setAntes] = useState(''); const [saving, setSaving] = useState(false);
  const [toast, notify] = useToast();
  const set = (k: string) => (v: any) => setF((s) => ({ ...s, [k]: v }));

  useEffect(() => {
    const aplicar = (d: any) => {
      const tel = String(d.phone || ''); const m = tel.match(/^(\+258|\+351|\+27|\+55|\+244)(.*)$/);
      if (m) setCode(m[1]);
      const x = { name: d.name || '', phone: m ? m[2] : tel, email: d.email || '', avatarUrl: d.avatarUrl || '' };
      setF(x); setAntes(JSON.stringify([x, m ? m[1] : '+258']));
    };
    api.get('/users/me').then((r) => aplicar(r.data)).catch(() => { const u = getUser(); if (u) aplicar(u); });
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim() || !f.phone.trim()) return notify('Preencha o nome e o telefone.', 'bad');
    setSaving(true);
    try {
      const { data } = await api.patch('/users/me', { name: f.name, phone: `${f.phone.startsWith('+') ? '' : code}${f.phone.replace(/\s/g, '')}`, avatarUrl: f.avatarUrl || null });
      saveSession(localStorage.getItem('accessToken')!, data); setAntes(JSON.stringify([f, code])); notify('Perfil atualizado. O site já mostra os novos dados.');
    } catch (e) { notify(erroApi(e, 'Não foi possível guardar o perfil.'), 'bad'); }
    finally { setSaving(false); }
  }

  const mudou = !!antes && JSON.stringify([f, code]) !== antes;
  const desfazer = () => { const [x, c] = JSON.parse(antes); setF(x); setCode(c); };
  const factos: [React.ReactNode, string][] = [[me?.reviewsCount ? <span key="n" className="inline-flex items-center gap-2.5"><Star size={26} className="text-gold" />{me.rating.toFixed(1)}</span> : '—', me?.reviewsCount ? `${me.reviewsCount} ${me.reviewsCount === 1 ? 'avaliação' : 'avaliações'}` : 'sem avaliações'], [me ? `${me.commissionPct}%` : '—', 'de comissão']];

  return (
    <BarberShell>
      <section className="cartao relative isolate overflow-hidden border-b border-gold/25">
        <Guilhoche className="-z-10" cx={1010} cy={250} rx={330} ry={136} n={64} viewBox="0 0 1200 520" opacity={0.16} />
        <div className="mx-auto grid max-w-[1264px] items-center gap-x-16 gap-y-9 px-4 py-12 sm:px-8 md:grid-cols-[auto_minmax(0,1fr)] lg:py-16">
          <span className="enter arco group relative mx-auto block aspect-[4/5] w-[230px] overflow-hidden border-2 border-gold sm:w-[290px]"><Photo src={f.avatarUrl} alt="" className="absolute inset-0 h-full w-full object-cover" fallback={<Guilhoche cx={100} cy={122} rx={86} ry={46} n={36} viewBox="0 0 200 250" opacity={0.6} texto={iniciais(f.name)} />} /></span>
          <div className="min-w-0 max-md:text-center"><p className="text-sm text-cream/70">Assim o veem os clientes</p><h1 className="display mt-3 text-balance break-words text-[clamp(2.8rem,6.4vw,5.8rem)] font-medium leading-[.95]">{f.name.trim() || 'Perfil'}</h1><p className="mt-4 text-xl text-goldHi">{me?.specialty || me?.title || '\u00a0'}</p>
            <dl className="mt-9 flex gap-12 max-md:justify-center">{factos.map(([v, t]) => <div key={t} className="flex flex-col-reverse justify-end"><dt className="mt-2 text-sm text-muted">{t}</dt><dd className="fig text-[2.6rem] font-semibold leading-none tracking-tight">{v}</dd></div>)}</dl></div>
        </div>
      </section>
      <div className={`mx-auto max-w-[760px] px-4 py-14 sm:px-8 ${mudou ? 'pb-44 lg:pb-32' : ''}`}>
        <form id="perfil" onSubmit={save} noValidate className="ficha space-y-10">
          <Grupo titulo="O seu retrato" texto="É a primeira coisa que o cliente vê ao escolher o barbeiro."><FotoZona arco value={f.avatarUrl} onChange={set('avatarUrl')} texto="Ao alto, com o rosto bem iluminado." /></Grupo>
          <Grupo titulo="Os seus dados">
            <Field icon={UserIc} label="Nome completo" value={f.name} onChange={set('name')} autoComplete="name" />
            <PhoneField icon={Phone} label="Telefone" value={f.phone} onChange={set('phone')} code={code} onCode={setCode} />
            <Field icon={Mail} label="Email" value={f.email} hint="O email de acesso não pode ser alterado aqui." />
            <Field icon={Scissors} label="Especialidade" value={me?.specialty || me?.title || ''} hint="Definida pelo proprietário, tal como a comissão." />
          </Grupo>
        </form>
        <div className="ficha mt-10"><Grupo titulo="A sua senha" texto="Se ainda usa a senha inicial, mude-a já."><MudarSenha /></Grupo></div>
      </div>
      {mudou && (
        <div className="enter fixed inset-x-0 bottom-0 z-30 border-t border-gold/50 bg-panel px-4 py-3.5 max-lg:bottom-[calc(64px+env(safe-area-inset-bottom))] sm:px-8 lg:left-[var(--menu)]"><div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4"><p className="text-sm text-cream/85 max-sm:sr-only">Tem alterações por guardar.</p>
          <div className="flex gap-2.5 max-sm:w-full max-sm:[&>*]:flex-1"><button type="button" onClick={desfazer} disabled={saving} className="btn-ghost !min-h-[50px]">Desfazer</button><button form="perfil" disabled={saving} className="btn-gold !min-h-[50px] !px-7"><Busy on={saving}>Guardar alterações</Busy></button></div></div></div>
      )}
      {toast}
    </BarberShell>
  );
}
