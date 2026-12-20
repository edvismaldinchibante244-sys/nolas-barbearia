'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../lib/api';
import { saveSession } from '../../lib/auth';
import { AuthAside } from '../../components/auth-aside';
import { Field, PasswordField, PhoneField, Check, OptionCards } from '../../components/form';
import { User, Mail, Lock, Phone, Arrow, Crown, Scissors } from '../../components/icons';

const TIPOS = [
  { value: 'CLIENT', label: 'Cliente', hint: 'Marcar serviços', icon: User },
  { value: 'BARBER', label: 'Barbeiro', hint: 'Atender clientes', icon: Scissors },
  { value: 'OWNER', label: 'Proprietário', hint: 'Gerir a barbearia', icon: Crown },
];

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState('CLIENT');
  const [code, setCode] = useState('+258');
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [terms, setTerms] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k: string) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    if (!f.name || !f.email || !f.phone || !f.password) return setErr('Preencha todos os campos.');
    if (f.password.length < 6) return setErr('A senha deve ter pelo menos 6 caracteres.');
    if (f.password !== f.confirm) return setErr('As senhas não coincidem.');
    if (!terms) return setErr('Tem de aceitar os Termos de Uso.');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', {
        name: f.name, email: f.email, phone: `${code}${f.phone.replace(/\s/g, '')}`, password: f.password,
      });
      saveSession(data.accessToken, data.user);
      router.push('/cliente');
    } catch (e: any) { setErr(e?.response?.data?.message || 'Falha no registo'); }
    finally { setLoading(false); }
  }

  return (
    <main className="min-h-screen grid lg:grid-cols-2 gap-6 p-4 sm:p-6 max-w-6xl mx-auto items-center">
      <AuthAside title="Gestão completa da sua barbearia." subtitle="Marcações · Clientes · Serviços · Barbeiros · Finanças · Relatórios" />
      <form onSubmit={onSubmit} className="surface p-6 sm:p-8">
        <div className="text-center mb-6">
          <Crown size={26} className="text-gold mx-auto" />
          <h1 className="display text-2xl mt-2">Criar Conta</h1>
          <p className="text-cream/45 text-sm mt-1">Junte-se à Royal Cut</p>
        </div>

        <div className="text-[11px] text-cream/50 mb-2">Tipo de Conta</div>
        <OptionCards options={TIPOS} value={role} onChange={setRole} cols={3} />
        {role !== 'CLIENT' && (
          <p className="text-[10px] text-warn mt-2">Contas de barbeiro e proprietário são criadas pelo dono na área de gestão. Esta conta será registada como cliente.</p>
        )}

        {err && <div className="bg-bad/10 text-bad text-sm rounded-xl p-3 my-4 border border-bad/20">{err}</div>}

        <div className="space-y-3 mt-5">
          <Field icon={User} label="Nome completo" value={f.name} onChange={set('name')} placeholder="Carlos Mendes" />
          <Field icon={Mail} label="Email" type="email" value={f.email} onChange={set('email')} placeholder="nome@email.com" />
          <PhoneField icon={Phone} value={f.phone} onChange={set('phone')} code={code} onCode={setCode} />
          <PasswordField icon={Lock} label="Senha" value={f.password} onChange={set('password')} placeholder="mínimo 6 caracteres" />
          <PasswordField icon={Lock} label="Confirmar senha" value={f.confirm} onChange={set('confirm')} placeholder="repita a senha" />
        </div>

        <div className="mt-4">
          <Check on={terms} onClick={() => setTerms(!terms)}>
            Aceito os <span className="text-gold">Termos de Uso</span> e a <span className="text-gold">Política de Privacidade</span>
          </Check>
        </div>

        <button disabled={loading} className="btn-gold w-full inline-flex items-center justify-center gap-2 mt-6 disabled:opacity-60">
          {loading ? 'A criar...' : <>Criar Conta <Arrow size={18} /></>}
        </button>
        <p className="text-center text-sm text-cream/45 mt-5">Já tem uma conta? <Link href="/login" className="text-gold hover:text-goldHi">Entrar</Link></p>
      </form>
    </main>
  );
}
