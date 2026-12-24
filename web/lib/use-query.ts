'use client';
import { useEffect, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

/** Lê um parâmetro do endereço (?novo=1, ?q=…) uma vez, limpa-o e entrega o valor. */
export function useQueryOnce(key: string, fn: (v: string) => void) {
  const v = useSearchParams().get(key); const path = usePathname(); const router = useRouter();
  const cb = useRef(fn); cb.current = fn;
  useEffect(() => { if (v !== null) { cb.current(v); router.replace(path, { scroll: false }); } }, [v, path, router]);
}
