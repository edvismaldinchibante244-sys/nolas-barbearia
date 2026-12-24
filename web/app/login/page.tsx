'use client';
import { indo } from '../../lib/sinal';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../lib/api';
import { destino, saveSession } from '../../lib/auth';
import { erroApi } from '../../lib/format';
import { AuthLayout, BOTAO_ENTRADA } from '../../components/auth-aside';
import { Check, Field, PasswordField } from '../../components/form';
import { Busy, Notice } from '../../components/ui';
import { Arrow, Lock, Mail } from '../../components/icons';

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setId] = useState(''); const [password, setPwd] = useState('');
  const [remember, setRemember] = useState(true);
  const [err, setErr] = useState(''); const [info, setInfo] = useState(''); const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('reset')) setInfo('Senha alterada. Já pode entrar com a nova.');
    try { setId(localStorage.getItem('rc:identificador') || ''); } catch {}
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    if (!identifier.trim() || !password) return setErr('Preencha o email ou telefone e a senha.');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { identifier: identifier.trim(), password });
      saveSession(data.accessToken, data.user);
      try { remember ? localStorage.setItem('rc:identificador', identifier.trim()) : localStorage.removeItem('rc:identificador'); } catch {}
      indo(); router.push(data.trocarSenha ? '/trocar-senha' : destino(data.user.role));
    } catch (e: any) { setErr(e?.response ? erroApi(e, 'Email ou senha incorretos.') : 'Sem ligação ao servidor. Confirme que a API está ligada.'); setLoading(false); }
  }
  return (
    <AuthLayout title="O seu lugar está guardado." subtitle="Marque, reagende e acompanhe os seus atendimentos num só sítio." heading="Entrar" text="Use o email ou o telefone da sua conta.">
      <form onSubmit={onSubmit} noValidate className="ficha space-y-6">
        {info && <Notice tone="ok">{info}</Notice>}{err && <Notice tone="bad">{err}</Notice>}
        <Field icon={Mail} label="Email ou telefone" value={identifier} onChange={setId} autoComplete="username" />
        <PasswordField icon={Lock} label="Senha" value={password} onChange={setPwd} autoComplete="current-password" />
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pb-3 pt-1"><Check on={remember} onClick={() => setRemember(!remember)}>Lembrar o meu email</Check><Link href="/recuperar-senha" className="link">Esqueceu a senha?</Link></div>
        <button disabled={loading} className={BOTAO_ENTRADA}><Busy on={loading} text="A entrar">Entrar <Arrow size={12} /></Busy></button>
        <div className="pt-6"><p className="mb-3 text-center text-[15px] text-cream/70">Primeira vez na BSN Nolas?</p><Link href="/registar" className="btn-ghost w-full !min-h-[60px] !rounded-[20px] !border-gold/40 !text-base">Criar conta</Link></div>
      </form>
    </AuthLayout>
  );
}
