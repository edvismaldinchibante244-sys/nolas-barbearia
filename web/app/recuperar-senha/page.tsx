'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';
import { AuthAside } from '../../components/auth-aside';
import { Field, PasswordField } from '../../components/form';
import { Mail, Lock, Arrow, Crown, Diamond } from '../../components/icons';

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
    } catch (e: any) { setErr(e?.response?.data?.message || 'Não foi possível enviar o código. Tente novamente.'); }
    finally { setLoading(false); }
  }

  async function reset(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    if (!/^\d{6}$/.test(code)) return setErr('O código tem 6 dígitos.');
    if (pwd.length < 6) return setErr('A nova senha deve ter pelo menos 6 caracteres.');
    if (pwd !== pwd2) return setErr('As senhas não coincidem.');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { identifier: identifier.trim(), code, password: pwd });
      router.push('/login?reset=1');
    } catch (e: any) { setErr(e?.response?.data?.message || 'Código inválido ou expirado.'); }
    finally { setLoading(false); }
  }

  return (
    <main className="min-h-screen grid lg:grid-cols-2 gap-6 p-4 sm:p-6 max-w-6xl mx-auto items-center">
      <AuthAside title="Recupere o seu acesso." subtitle="Enviamos um código para confirmar que a conta é sua. Depois é só escolher uma nova senha." />
      <form onSubmit={step === 1 ? requestCode : reset} className="surface p-6 sm:p-8">
        <div className="text-center mb-6">
          <Crown size={26} className="text-gold mx-auto" />
          <h1 className="display text-2xl mt-2">Recuperar Senha</h1>
          <p className="text-cream/45 text-sm mt-1">{step === 1 ? 'Passo 1 de 2 · Identificação' : 'Passo 2 de 2 · Nova senha'}</p>
        </div>

        <div className="flex items-center gap-2 mb-6" aria-hidden>
          {[1, 2].map((n) => (
            <span key={n} className={`h-1 flex-1 rounded-full transition-colors ${step >= n ? 'bg-gold' : 'bg-white/10'}`} />
          ))}
        </div>

        {err && <div role="alert" className="bg-bad/10 text-bad text-sm rounded-xl p-3 mb-4 border border-bad/20">{err}</div>}
        {info && step === 2 && <div className="bg-ok/10 text-ok text-sm rounded-xl p-3 mb-4 border border-ok/20">{info}</div>}

        {step === 1 ? (
          <div className="flex flex-col gap-3">
            <Field icon={Mail} label="Email ou Telefone" value={identifier} onChange={setId} placeholder="carlos.mendes@email.com" />
            <p className="text-[12px] text-cream/40 leading-relaxed">Vamos enviar um código de 6 dígitos válido por 15 minutos.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <Field icon={Lock} label="Código de verificação" value={code} placeholder="000000"
              onChange={(v: string) => setCode(v.replace(/\D/g, '').slice(0, 6))} />
            <PasswordField icon={Lock} label="Nova senha" value={pwd} onChange={setPwd} placeholder="mínimo 6 caracteres" />
            <PasswordField icon={Lock} label="Confirmar nova senha" value={pwd2} onChange={setPwd2} placeholder="repita a senha" />
            <button type="button" onClick={() => { setStep(1); setCode(''); setErr(''); }} className="text-[12px] text-gold hover:text-goldHi self-start">
              Não recebeu? Reenviar código
            </button>
          </div>
        )}

        <button disabled={loading} className="btn-gold w-full inline-flex items-center justify-center gap-2 mt-6 disabled:opacity-60">
          {loading ? 'Aguarde...' : step === 1 ? <>Enviar Código <Arrow size={18} /></> : <>Alterar Senha <Arrow size={18} /></>}
        </button>

        <p className="text-center text-sm text-cream/50 mt-6">
          Lembrou-se? <Link href="/login" className="text-gold hover:text-goldHi">Entrar</Link>
        </p>
        <div className="divider mt-6"><Diamond size={10} className="text-gold/50" /></div>
      </form>
    </main>
  );
}
