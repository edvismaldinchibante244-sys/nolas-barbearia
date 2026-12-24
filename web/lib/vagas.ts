import { api } from './api';
import { hojeISO, maiuscula } from './format';

export type Vaga = { dia: string; hora: string } | null;
export const somaDias = (n: number) => { const d = new Date(`${hojeISO()}T12:00:00`); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const nomeDia = (dia: string) => (dia === hojeISO() ? 'Hoje' : dia === somaDias(1) ? 'Amanhã' : maiuscula(new Date(`${dia}T00:00:00`).toLocaleDateString('pt-PT', { weekday: 'long' })));
export const quando = (v: { dia: string; hora: string }) => `${nomeDia(v.dia)} às ${v.hora}`;

/** Primeira hora livre de um barbeiro na próxima semana. */
export async function proximaVaga(barberId: string, serviceId: string): Promise<Vaga> {
  for (let n = 0; n < 7; n++) {
    const dia = somaDias(n);
    const { data } = await api.get('/availability', { params: { barberId, serviceId, date: dia } });
    if (data.times[0]) return { dia, hora: data.times[0] };
  }
  return null;
}
/** Endereço da marcação já preenchida. */
export const linkMarcar = (p: { servico?: string; barbeiro?: string; data?: string; hora?: string }) => `/cliente/marcar?${new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][])}`;
