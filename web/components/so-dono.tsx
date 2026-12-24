'use client';
import { useEffect, useState } from 'react';
import { getUser } from '../lib/auth';

/** Mostra o conteúdo só a quem entrou como proprietário. É um atalho, não uma proteção. */
export function SoDono({ children }: { children: React.ReactNode }) {
  const [dono, setDono] = useState(false);
  useEffect(() => { setDono(getUser()?.role === 'OWNER'); }, []);
  return dono ? <>{children}</> : null;
}
