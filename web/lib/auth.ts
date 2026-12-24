'use client';
import type { User } from '@royal-cut/types';

/** Igual ao que o servidor exige. */
export const SENHA_MINIMA = 8;
export function saveSession(token: string, user: User) {
  localStorage.setItem('accessToken', token);
  localStorage.setItem('user', JSON.stringify(user));
  window.dispatchEvent(new Event('rc:conta')); // o menu mostra logo o nome e a foto novos
}
export function getUser(): User | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}
export function logout() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('user');
}
/** Para onde vai cada conta depois de entrar. O cliente volta à marcação que deixou a meio. */
export function destino(role: string) {
  let volta: string | null = null;
  try { volta = sessionStorage.getItem('voltar'); sessionStorage.removeItem('voltar'); } catch {}
  if (role === 'OWNER') return '/dashboard';
  if (role === 'BARBER') return '/barbeiro';
  return volta?.startsWith('/cliente/') ? volta : '/cliente';
}
