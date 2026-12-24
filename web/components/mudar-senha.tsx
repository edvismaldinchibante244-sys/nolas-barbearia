'use client';
import { useState } from 'react';
import { api } from '../lib/api';
import { getUser, saveSession, SENHA_MINIMA } from '../lib/auth';
import { erroApi } from '../lib/format';
import { PasswordField } from './form';
import { Busy, Notice } from './ui';
import { Lock } from './icons';

/** Formulário próprio: não o ponha dentro de outro <form>. */
export function MudarSenha() {
  const [atual, setAtual] = useState(''); const [nova, setNova] = useState(''); const [conf, setConf] = useState('');
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  async function mudar(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    if (!atual) return setMsg({ ok: false, t: 'Escreva a senha atual.' });
    if (nova.length < SENHA_MINIMA) return setMsg({ ok: false, t: 'A nova senha deve ter pelo menos 8 caracteres.' });
    if (nova !== conf) return setMsg({ ok: false, t: 'As senhas novas não coincidem.' });
    setBusy(true);
    try { const { data } = await api.patch('/users/me/password', { current: atual, next: nova }); const u = getUser(); if (data?.accessToken && u) saveSession(data.accessToken, u); setAtual(''); setNova(''); setConf(''); setMsg({ ok: true, t: 'Senha mudada. Nos outros aparelhos terá de entrar de novo.' }); }
    catch (e) { setMsg({ ok: false, t: erroApi(e, 'Não foi possível mudar a senha. Tente de novo.') }); }
    finally { setBusy(false); }
  }
  return (
    <form onSubmit={mudar} noValidate aria-label="Mudar senha" className="space-y-5">
      {msg && <Notice tone={msg.ok ? 'ok' : 'bad'}>{msg.t}</Notice>}
      <PasswordField icon={Lock} label="Senha atual" value={atual} onChange={setAtual} autoComplete="current-password" />
      <div className="grid items-start gap-5 sm:grid-cols-2"><PasswordField icon={Lock} label="Nova senha" value={nova} onChange={setNova} autoComplete="new-password" hint="Pelo menos 8 caracteres." /><PasswordField icon={Lock} label="Repetir a nova senha" value={conf} onChange={setConf} autoComplete="new-password" error={conf && nova !== conf ? 'As senhas não coincidem.' : undefined} /></div>
      <button disabled={busy} className="btn-ghost !min-h-[50px] max-sm:w-full"><Busy on={busy} text="Um momento">Mudar senha</Busy></button>
    </form>
  );
}
