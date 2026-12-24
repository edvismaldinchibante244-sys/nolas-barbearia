'use client';
import { useState } from 'react';
import { linkWa, msgAcesso } from '../lib/mensagens';
import { Modal } from './ui';
import { Check, Note, Whatsapp } from './icons';

export type Acesso = { nome: string; email: string; phone: string; senha: string };

/** Mostra a senha de uma conta acabada de criar. Só aparece aqui: na base de dados fica cifrada. */
export function SenhaInicial({ acesso, onClose }: { acesso: Acesso; onClose: () => void }) {
  const [copiada, setCopiada] = useState(false);
  async function copiar() { try { await navigator.clipboard.writeText(acesso.senha); setCopiada(true); } catch { setCopiada(false); } }
  return (
    <Modal title="Conta criada" description={`Dê esta senha a ${acesso.nome}. Só aparece agora.`} onClose={onClose} width="max-w-lg">
      <p className="num select-all break-all rounded-[20px] border-2 border-dashed border-gold/60 bg-gold/[.07] px-5 py-7 text-center text-[clamp(1.5rem,6vw,2.1rem)] font-semibold tracking-wide text-goldHi">{acesso.senha}</p>
      <p className="mt-5 text-[15px] leading-relaxed text-cream/75">Entra com o email <strong className="break-all font-semibold text-cream">{acesso.email}</strong>. Se a senha se perder, usa «Esqueceu a senha?» na página de entrada.</p>
      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={copiar} className="btn-ghost">{copiada ? <Check size={14} /> : <Note size={14} />}<span aria-live="polite">{copiada ? 'Copiada' : 'Copiar a senha'}</span></button>
        <a href={linkWa(msgAcesso(acesso), acesso.phone)} target="_blank" rel="noreferrer" className="btn-gold"><Whatsapp size={16} /> Enviar por WhatsApp</a>
      </div>
    </Modal>
  );
}
