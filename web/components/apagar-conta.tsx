'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../lib/api';
import { logout } from '../lib/auth';
import { erroApi } from '../lib/format';
import { PasswordField } from './form';
import { Busy, Modal, Notice } from './ui';
import { Lock, Trash } from './icons';

/** Botão e janela para o cliente apagar a própria conta. Pede a senha, porque não se pode desfazer. */
export function ApagarConta({ pontos, marcadas }: { pontos: number; /** marcações ainda por acontecer */ marcadas: number }) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false); const [senha, setSenha] = useState(''); const [erro, setErro] = useState(''); const [busy, setBusy] = useState(false);
  const fechar = () => { if (busy) return; setAberto(false); setSenha(''); setErro(''); };
  async function apagar(e: React.FormEvent) {
    e.preventDefault(); setErro('');
    if (!senha) return setErro('Escreva a sua senha para confirmar.');
    setBusy(true);
    try {
      await api.post('/users/me/delete', { password: senha });
      logout(); try { localStorage.removeItem('rc:identificador'); } catch {}
      router.replace('/conta-apagada');
    } catch (e: any) { setErro(e?.response ? erroApi(e, 'Não foi possível apagar a conta. Tente de novo.') : 'Sem ligação ao servidor. A conta não foi apagada.'); setBusy(false); }
  }
  const perde = [
    'O seu nome, email, telefone e fotografia são apagados.',
    pontos > 0 ? `Perde ${pontos === 1 ? 'o seu ponto' : `os seus ${pontos.toLocaleString('pt-PT')} pontos`}.` : '',
    marcadas > 0 ? (marcadas === 1 ? 'A marcação que ainda tem é cancelada.' : `As ${marcadas} marcações que ainda tem são canceladas.`) : '',
    'As suas avaliações saem do site.',
  ].filter(Boolean);
  return (
    <>
      <button type="button" onClick={() => setAberto(true)} className="btn-ghost !min-h-[54px] !px-7 hover:!border-bad/60 hover:!text-bad"><Trash size={14} /> Apagar a minha conta</button>
      {aberto && <Modal title="Apagar a sua conta?" description="Isto não se pode desfazer." onClose={fechar} width="max-w-lg">
        <form onSubmit={apagar} noValidate className="ficha space-y-5">
          <ul className="space-y-2.5 rounded-[20px] border border-bad/35 bg-bad/[.06] p-5 text-[15px] leading-relaxed">{perde.map((t) => <li key={t} className="flex gap-3"><span aria-hidden className="mt-[.62em] h-1.5 w-1.5 shrink-0 rounded-full bg-bad" />{t}</li>)}</ul>
          <p className="text-sm leading-relaxed text-muted">Os valores que pagou ficam nas contas da casa, sem o seu nome.</p>
          {erro && <Notice tone="bad">{erro}</Notice>}
          <PasswordField icon={Lock} label="A sua senha" value={senha} onChange={setSenha} autoComplete="current-password" />
          <div className="flex flex-col-reverse gap-3 sm:flex-row"><button type="button" onClick={fechar} disabled={busy} className="btn-gold !min-h-[56px] flex-1">Ficar com a conta</button><button disabled={busy} className="btn-danger !min-h-[56px] flex-1"><Busy on={busy} text="A apagar">Apagar para sempre</Busy></button></div>
        </form>
      </Modal>}
    </>
  );
}
