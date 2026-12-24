'use client';
import { indo } from '../../lib/sinal';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';
import { SENHA_MINIMA } from '../../lib/auth';
import { erroApi } from '../../lib/format';
import { AuthLayout, BOTAO_ENTRADA, Passos } from '../../components/auth-aside';
import { CodigoField } from '../../components/codigo';
import { Busy, Notice } from '../../components/ui';
import { Field, PasswordField } from '../../components/form';
import { Mail, Lock, Arrow } from '../../components/icons';

export default function RecuperarSenha() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [identifier, setId] = useState('');
  const [code, setCode] = useState('');
  const [pwd, setPwd] = useState('');
  const [pwd2, setPwd2] = useState('');
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    if (!identifier.trim()) return setErr('Indique o seu email ou telefone.');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { identifier: identifier.trim() });
      setInfo(data?.message || 'Se a conta existir, enviámos um código de recuperação.');
      setStep(2);
    } catch (e: any) { setErr(erroApi(e, 'Não foi possível enviar o código. Tente novamente.')); }
    finally { setLoading(false); }
  }

  async function reset(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    if (!/^\d{6}$/.test(code)) return setErr('O código tem 6 dígitos.');
    if (pwd.length < SENHA_MINIMA) return setErr('A nova senha deve ter pelo menos 8 caracteres.');
    if (pwd !== pwd2) return setErr('As senhas não coincidem.');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { identifier: identifier.trim(), code, password: pwd });
      indo(); router.push('/login?reset=1');
    } catch (e: any) { setErr(erroApi(e, 'Código inválido ou expirado.')); setLoading(false); }
  }

  return (
    <AuthLayout title="Acontece a todos." subtitle="Enviamos um código para confirmar que a conta é sua. Depois é só escolher uma nova senha."
      heading={step === 1 ? 'Recuperar senha' : 'Senha nova'} text={step === 1 ? 'Diga-nos de quem é a conta.' : 'Escreva o código e escolha a senha nova.'}>
      <form onSubmit={step === 1 ? requestCode : reset} noValidate className="ficha space-y-6">
        <div className="pb-3"><Passos passos={['A sua conta', 'Senha nova']} atual={step - 1} /></div>
        {err && <Notice tone="bad">{err}</Notice>}
        {info && step === 2 && <Notice tone="ok">{info}</Notice>}
        {step === 1 ? (
          <Field icon={Mail} label="Email ou telefone" value={identifier} onChange={setId} autoComplete="username" hint="O código vai para o email da conta e é válido por 15 minutos." />
        ) : <>
          <div className="pb-3"><CodigoField value={code} onChange={setCode} /><button type="button" onClick={() => { setStep(1); setCode(''); setErr(''); }} className="link mt-4">Não recebeu? Pedir novo código</button></div>
          <PasswordField icon={Lock} label="Nova senha" value={pwd} onChange={setPwd} autoComplete="new-password" hint="Pelo menos 8 caracteres." />
          <PasswordField icon={Lock} label="Confirmar nova senha" value={pwd2} onChange={setPwd2} autoComplete="new-password" error={pwd2 && pwd !== pwd2 ? 'As senhas não coincidem.' : undefined} />
        </>}
        <button disabled={loading} className={BOTAO_ENTRADA}><Busy on={loading} text="Um momento">{step === 1 ? 'Enviar código' : 'Alterar senha'} <Arrow size={12} /></Busy></button>
        <p className="pt-5 text-center text-[15px] text-cream/70">Lembrou-se? <Link href="/login" className="link">Entrar</Link></p>
      </form>
    </AuthLayout>
  );
}
