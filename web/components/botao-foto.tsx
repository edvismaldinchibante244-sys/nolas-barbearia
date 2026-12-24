'use client';
import { useState } from 'react';
import { uploadImage } from '../lib/upload';
import { Camera, Spinner } from './icons';

/** Escolher a foto e publicá-la logo, sem abrir o formulário. */
export function BotaoFoto({ nome, tem, onFoto, onErro }: { nome: string; tem: boolean; onFoto: (url: string) => Promise<void>; onErro: (m: string) => void }) {
  const [a, setA] = useState(false);
  async function enviar(e: React.ChangeEvent<HTMLInputElement>) {
    const el = e.target, f = el.files?.[0]; if (!f) return;
    setA(true);
    try { await onFoto(await uploadImage(f)); } catch (x: any) { onErro(x?.response?.data?.message || x?.message || 'Não foi possível enviar a foto.'); }
    finally { setA(false); el.value = ''; }
  }
  return (
    <label className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full px-5 text-sm font-semibold transition-colors duration-300 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-goldHi ${tem ? 'bg-ink/75 text-cream backdrop-blur hover:bg-ink hover:text-goldHi' : 'bg-gold text-ink hover:bg-goldHi'}`}>
      {a ? <Spinner size={14} className="animate-spin" /> : <Camera size={14} />}{a ? 'A enviar' : tem ? 'Trocar foto' : 'Juntar foto'}
      <input type="file" accept="image/*" className="sr-only" aria-label={`Escolher foto de ${nome}`} onChange={enviar} disabled={a} />
    </label>
  );
}
