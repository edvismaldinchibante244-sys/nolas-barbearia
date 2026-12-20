'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../lib/api';
import { saveSession } from '../../lib/auth';
import { AuthAside } from '../../components/auth-aside';
import { Field, PasswordField, Check } from '../../components/form';
import { Mail, Lock, Arrow, Crown, Diamond } from '../../components/icons';

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setId] = useState('');
  const [password, setPwd] = useState('');
  const [remember, setRemember] = useState(true);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { identifier, password });
      saveSession(data.accessToken, data.user);
      router.push(data.user.role === 'OWNER' ? '/dashboard' : data.user.role === 'BARBER' ? '/barbeiro' : '/cliente');
    } catch (e: any) { setErr(e?.response?.data?.message || 'Credenciais inválidas'); }
    finally { setLoading(false); }
  }

  const social = (nome: string) => () => setErr(`Entrar com ${nome} ainda não está disponível. Use o email e a senha.`);

  return (
    <main className="min-h-screen grid lg:grid-cols-2 gap-6 p-4 sm:p-6 max-w-6xl mx-auto items-center">
      <AuthAside title="Bem-vindo de volta." subtitle="Aceda à sua conta e marque o seu próximo atendimento na Royal Cut." />
      <form onSubmit={onSubmit} className="surface p-6 sm:p-8">
        <div className="text-center mb-7">
          <Crown size={26} className="text-gold mx-auto" />
          <h1 className="display text-2xl mt-2">Entrar no Sistema</h1>
          <p className="text-cream/45 text-sm mt-1">Acesse a sua conta</p>
        </div>

        {err && <div className="bg-bad/10 text-bad text-sm rounded-xl p-3 mb-4 border border-bad/20">{err}</div>}

        <div className="space-y-3">
          <Field icon={Mail} label="Email ou Telefone" value={identifier} onChange={setId} placeholder="admin@royalcut.mz" />
          <PasswordField icon={Lock} label="Senha" value={password} onChange={setPwd} placeholder="a sua senha" />
        </div>

        <div className="flex items-center justify-between mt-4">
          <Check on={remember} onClick={() => setRemember(!remember)}>Lembrar-me</Check>
          <button type="button" onClick={() => setErr('Recuperação de senha em breve. Peça ao administrador para a repor.')}
            className="text-[12px] text-gold hover:text-goldHi">Esqueceu a senha?</button>
        </div>

        <button disabled={loading} className="btn-gold w-full inline-flex items-center justify-center gap-2 mt-6 disabled:opacity-60">
          {loading ? 'A entrar...' : <>Entrar <Arrow size={18} /></>}
        </button>

        <div className="divider my-6"><span className="text-[11px] text-cream/35">ou continue com</span></div>

        <div className="grid grid-cols-3 gap-2.5">
          {[['Google', '#EA4335'], ['Facebook', '#1877F2'], ['Apple', '#FFFFFF']].map(([n, c]) => (
            <button key={n} type="button" onClick={social(n)}
              className="border border-line rounded-xl py-2.5 text-[12px] text-cream/70 hover:border-gold/40 hover:text-cream transition flex items-center justify-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: c }} /> {n}
            </button>
          ))}
        </div>

        <p className="text-center text-sm text-cream/45 mt-6">Não tem conta? <Link href="/registar" className="text-gold hover:text-goldHi">Criar conta</Link></p>
        <div className="divider mt-6"><Diamond size={9} className="text-gold/40" /></div>
        <p className="text-center text-[11px] text-muted/50 mt-3">Teste: admin@royalcut.mz · 123456</p>
      </form>
    </main>
  );
}
