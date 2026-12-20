'use client';
import type { User } from '@royal-cut/types';

export function saveSession(token: string, user: User) {
  localStorage.setItem('accessToken', token);
  localStorage.setItem('user', JSON.stringify(user));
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
