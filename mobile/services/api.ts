import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import type { User } from '@royal-cut/types';

const API_PORT = 3333;

/**
 * Descobre sozinho o endereço do PC.
 * O Expo diz-nos de que host o telemóvel carregou a app (ex.: 192.168.1.5:8081);
 * usamos esse mesmo host com a porta do backend. Assim, mude de rede quando mudar,
 * nunca é preciso editar IPs à mão.
 */
function detectHost(): string | null {
  const c: any = Constants;
  const hostUri: string | undefined =
    c?.expoConfig?.hostUri ||
    c?.expoGoConfig?.debuggerHost ||
    c?.manifest?.debuggerHost ||
    c?.manifest2?.extra?.expoGo?.debuggerHost;
  if (!hostUri) return null;
  const host = String(hostUri).split('@').pop()?.split(':')[0];
  return host && host !== 'localhost' ? host : null;
}

function resolveBaseUrl(): string {
  // 1) valor explícito no .env ganha sempre (útil para servidor remoto)
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  // 2) web: o backend está na mesma máquina
  if (Platform.OS === 'web') return `http://localhost:${API_PORT}/api`;
  // 3) telemóvel real: mesmo host do Expo
  const host = detectHost();
  if (host) return `http://${host}:${API_PORT}/api`;
  // 4) emulador Android (10.0.2.2 aponta para o PC) / iOS simulador
  return Platform.OS === 'android'
    ? `http://10.0.2.2:${API_PORT}/api`
    : `http://localhost:${API_PORT}/api`;
}

export const API_URL = resolveBaseUrl();
export const api = axios.create({ baseURL: API_URL, timeout: 15000 });

if (__DEV__) console.log('[Royal Cut] API:', API_URL);

/** Armazenamento seguro no telemóvel, localStorage na web */
const store = {
  async get(k: string): Promise<string | null> {
    if (Platform.OS === 'web') { try { return globalThis.localStorage?.getItem(k) ?? null; } catch { return null; } }
    try { return await SecureStore.getItemAsync(k); } catch { return null; }
  },
  async set(k: string, v: string) {
    if (Platform.OS === 'web') { try { globalThis.localStorage?.setItem(k, v); } catch {} return; }
    try { await SecureStore.setItemAsync(k, v); } catch {}
  },
  async del(k: string) {
    if (Platform.OS === 'web') { try { globalThis.localStorage?.removeItem(k); } catch {} return; }
    try { await SecureStore.deleteItemAsync(k); } catch {}
  },
};

api.interceptors.request.use(async (config) => {
  const token = await store.get('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export async function saveSession(token: string, user: User) {
  await store.set('accessToken', token);
  await store.set('user', JSON.stringify(user));
}
export async function getUser(): Promise<User | null> {
  const raw = await store.get('user');
  try { return raw ? JSON.parse(raw) : null; } catch { return null; }
}
export async function clearSession() {
  await store.del('accessToken');
  await store.del('user');
}
