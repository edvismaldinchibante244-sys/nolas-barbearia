'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api';

/** Lê um endpoint da API e distingue «a carregar», «falhou» e «vazio». Passe `null` para esperar. */
export function useData<T = any>(path: string | null, select?: (d: any) => T) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState(false);
  const sel = useRef(select); sel.current = select;
  const reload = useCallback(async () => {
    if (!path) return;
    try {
      const r = await api.get(path);
      setData(sel.current ? sel.current(r.data) : r.data); setError(false);
    } catch { setError(true); }
  }, [path]);
  useEffect(() => { reload(); }, [reload]);
  return { data, error, loading: data === null && !error, reload, setData };
}
