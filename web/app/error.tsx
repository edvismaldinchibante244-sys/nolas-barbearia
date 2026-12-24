'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { BT_RECADO, Espelho, Recado } from '../components/recado';
import { Refresh } from '../components/icons';

export default function Erro({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <Recado marca={<Espelho />} titulo="Algo falhou do nosso lado" texto="A página não abriu como devia. Tente de novo. Se continuar, volte ao início e siga por outro caminho.">
      <button type="button" onClick={reset} className={`btn-gold ${BT_RECADO}`}><Refresh size={14} />Tentar de novo</button>
      <Link href="/" className={`btn-ghost ${BT_RECADO}`}>Ir para o início</Link>
    </Recado>
  );
}
