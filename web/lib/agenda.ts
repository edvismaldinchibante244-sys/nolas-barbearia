'use client';
import { useEffect, useState } from 'react';
import { agoraMaputo } from './format';

/** Ajudas partilhadas pelas vistas de agenda. */
export const minutos = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
export const relogio = (n: number) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
export const duracao = (b: any) => b.service?.durationMin || 30;
/** O preço combinado na marcação, já com desconto; nas antigas, o do serviço. */
export const precoDaMarcacao = (b: any): number => b?.priceMt ?? b?.service?.priceMt ?? 0;
export const mesmoDia = (a: string | Date, b: string | Date) => new Date(a).toDateString() === new Date(b).toDateString();
export const maisDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** 25 → «25 min», 90 → «1 h 30» */
export const tempo = (n: number) => (n < 60 ? `${n} min` : `${Math.floor(n / 60)} h${n % 60 ? ` ${String(n % 60).padStart(2, '0')}` : ''}`);

export const PASSO: Record<string, { next: string; label: string }> = {
  PENDING: { next: 'CONFIRMED', label: 'Confirmar' }, CONFIRMED: { next: 'IN_PROGRESS', label: 'Iniciar' }, IN_PROGRESS: { next: 'DONE', label: 'Concluir' },
};

/** Minuto atual em Moçambique; atualiza-se sozinho. null antes de abrir no navegador. */
export function useAgora() {
  const [m, setM] = useState<number | null>(null);
  useEffect(() => { const f = () => setM(minutos(agoraMaputo().hora)); f(); const t = setInterval(f, 30_000); return () => clearInterval(t); }, []);
  return m;
}
