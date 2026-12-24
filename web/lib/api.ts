import axios from 'axios';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api';
export const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// sessão fora de prazo ou conta apagada noutro aparelho: volta a pedir a entrada, em vez de mostrar erros
api.interceptors.response.use(undefined, (e) => {
  if (typeof window !== 'undefined' && e?.response?.status === 401 && !String(e.config?.url).startsWith('/auth/') && localStorage.getItem('accessToken')) {
    localStorage.removeItem('accessToken'); localStorage.removeItem('user');
    window.location.assign('/login');
  }
  return Promise.reject(e);
});
