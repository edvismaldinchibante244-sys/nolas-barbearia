import { api } from './api';

export const uploadConfigured = true;

export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post('/uploads', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  return data.url as string; // URL servido pelo backend (R2 por trás)
}
