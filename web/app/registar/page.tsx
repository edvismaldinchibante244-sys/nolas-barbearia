'use client';
import { indo } from '../../lib/sinal';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../lib/api';
import { destino, saveSession, SENHA_MINIMA } from '../../lib/auth';
import { erroApi } from '../../lib/format';
import { AuthLayout, BOTAO_ENTRADA, Passos } from '../../components/auth-aside';
import { Check, Field, PasswordField, PhoneField } from '../../components/form';
import { MemberCard } from '../../components/member-card';
import { Busy, Notice } from '../../components/ui';
import { Arrow, ArrowLeft, Lock, Mail, Phone, User } from '../../components/icons';

export default function RegisterPage() {
  const router = useRouter();
  const [passo, setPasso] = useState(0); const [code, setCode] = useState('+258');
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [terms, setTerms] = useState(false); const [err, setErr] = useState(''); const [loading, setLoading] = useState(false);
  const set = (k: string) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    if (!f.name.trim() || !f.email.trim() || !f.phone.trim()) { setPasso(0); return setErr('Preencha o nome, o email e o telefone.'); }
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) { setPasso(0); return setErr('O email não parece completo. Confirme-o.'); }
    if (passo === 0) return setPasso(1);
    if (f.password.length < SENHA_MINIMA) return setErr('A senha deve ter pelo menos 8 caracteres.');
    if (f.password !== f.confirm) return setErr('As senhas não coincidem.');
    if (!terms) return setErr('Tem de aceitar os Termos de Uso.');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', { name: f.name.trim(), email: f.email.trim(), phone: `${code}${f.phone.replace(/\s/g, '')}`, password: f.password });
      saveSession(data.accessToken, data.user); indo(); router.push(destino('CLIENT'));
    } catch (e: any) { if (e?.response?.status === 409) setPasso(0); setErr(e?.response ? erroApi(e, 'Não foi possível criar a conta.') : 'Sem ligação ao servidor. Confirme que a API está ligada.'); setLoading(false); }
  }
  return (
    <AuthLayout title="Este cartão é seu." subtitle="Cada atendimento junta pontos, e os pontos dão prémios." heading="Criar conta" text="Demora menos de um minuto."
      lado={<MemberCard name={f.name.trim() || 'O seu nome'} points={0} since={new Date().toISOString()} />}>
      <form onSubmit={onSubmit} noValidate className="ficha space-y-6">
        <div className="pb-3"><Passos passos={['Quem é', 'A sua senha']} atual={passo} /></div>
        {err && <Notice tone="bad">{err}</Notice>}
        {passo === 0 ? <div key="a" className="enter-fade space-y-6">
          <Field icon={User} label="Nome completo" value={f.name} onChange={set('name')} autoComplete="name" />
          <Field icon={Mail} label="Email" type="email" value={f.email} onChange={set('email')} autoComplete="email" />
          <PhoneField icon={Phone} value={f.phone} onChange={set('phone')} code={code} onCode={setCode} />
        </div> : <div key="b" className="enter-fade space-y-6">
          <PasswordField icon={Lock} label="Senha" value={f.password} onChange={set('password')} autoComplete="new-password" hint="Pelo menos 8 caracteres." />
          <PasswordField icon={Lock} label="Confirmar senha" value={f.confirm} onChange={set('confirm')} autoComplete="new-password" error={f.confirm && f.confirm !== f.password ? 'As senhas não coincidem.' : undefined} />
          <div className="py-2"><Check on={terms} onClick={() => setTerms(!terms)}>Aceito os Termos de Uso e a Política de Privacidade</Check>
            <p className="flex flex-wrap gap-x-6 pl-8">{([['/termos', 'Ler os termos'], ['/privacidade', 'Ler a política']] as const).map(([h, t]) => <a key={h} href={h} target="_blank" rel="noopener" className="link inline-flex min-h-[40px] items-center">{t}<span className="sr-only"> (abre noutro separador)</span></a>)}</p></div>
        </div>}
        <div className="flex gap-3">
          {passo === 1 && <button type="button" onClick={() => { setErr(''); setPasso(0); }} aria-label="Voltar aos seus dados" className="grid min-h-[68px] w-[68px] shrink-0 place-items-center rounded-[20px] border border-gold/40 text-goldHi transition-colors hover:bg-gold hover:text-ink"><ArrowLeft size={14} /></button>}
          <button disabled={loading} className={BOTAO_ENTRADA}><Busy on={loading} text="A criar conta">{passo ? 'Criar conta' : 'Continuar'} <Arrow size={13} /></Busy></button>
        </div>
        <p className="pt-5 text-center text-[15px] text-cream/70">Já tem conta? <Link href="/login" className="link">Entrar</Link></p>
        <p className="text-center text-[13px] leading-relaxed text-muted">É barbeiro da casa? O proprietário cria-lhe a conta.</p>
      </form>
    </AuthLayout>
  );
}
