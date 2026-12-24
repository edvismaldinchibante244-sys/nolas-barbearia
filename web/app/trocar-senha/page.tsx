'use client';
import { indo } from '../../lib/sinal';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';
import { destino, getUser, logout, saveSession, SENHA_MINIMA } from '../../lib/auth';
import { erroApi } from '../../lib/format';
import { AuthLayout, BOTAO_ENTRADA } from '../../components/auth-aside';
import { PasswordField } from '../../components/form';
import { Busy, Notice } from '../../components/ui';
import { Arrow, Lock } from '../../components/icons';

/** Quem entra com uma senha fácil, como 123456, escolhe aqui uma nova antes de seguir. */
export default function TrocarSenha() {
  const router = useRouter();
  const [atual, setAtual] = useState(''); const [nova, setNova] = useState(''); const [conf, setConf] = useState('');
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { if (!getUser()) router.replace('/login'); }, [router]);

  async function mudar(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    if (!atual) return setErr('Escreva a senha com que acabou de entrar.');
    if (nova.length < SENHA_MINIMA) return setErr(`A nova senha deve ter pelo menos ${SENHA_MINIMA} caracteres.`);
    if (nova !== conf) return setErr('As senhas novas não coincidem.');
    setBusy(true);
    try {
      const { data } = await api.patch('/users/me/password', { current: atual, next: nova }); const u = getUser()!;
      saveSession(data.accessToken, u); indo(); router.replace(destino(u.role));
    } catch (e: any) { setErr(e?.response ? erroApi(e, 'Não foi possível mudar a senha.') : 'Sem ligação ao servidor. Confirme que a API está ligada.'); setBusy(false); }
  }
  return (
    <AuthLayout title="Só mais um passo." subtitle="A sua conta guarda dados que são só seus. Uma senha boa mantém-na assim." heading="Escolher senha nova" text="A senha que usou é fácil de adivinhar. Escolha outra para continuar.">
      <form onSubmit={mudar} noValidate className="ficha space-y-6">
        {err && <Notice tone="bad">{err}</Notice>}
        <PasswordField icon={Lock} label="Senha atual" value={atual} onChange={setAtual} autoComplete="current-password" />
        <PasswordField icon={Lock} label="Nova senha" value={nova} onChange={setNova} autoComplete="new-password" hint={`Pelo menos ${SENHA_MINIMA} caracteres. Três palavras soltas são fáceis de lembrar.`} />
        <PasswordField icon={Lock} label="Repetir a nova senha" value={conf} onChange={setConf} autoComplete="new-password" error={conf && nova !== conf ? 'As senhas não coincidem.' : undefined} />
        <div className="pt-3"><button disabled={busy} className={BOTAO_ENTRADA}><Busy on={busy} text="Um momento">Guardar e continuar <Arrow size={12} /></Busy></button></div>
        <p className="pt-5 text-center"><button type="button" onClick={() => { logout(); indo(); router.replace('/login'); }} className="link">Sair e mudar depois</button></p>
      </form>
    </AuthLayout>
  );
}
