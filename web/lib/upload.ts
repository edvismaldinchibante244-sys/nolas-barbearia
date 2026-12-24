import { api } from './api';

export const uploadConfigured = true;

export async function uploadImage(file: File): Promise<string> {
  const recusa = (message: string) => Object.assign(new Error(message), { response: { data: { message } } });
  if (!/^image\/(jpeg|png|webp|gif|avif)$/.test(file.type)) throw recusa('Use uma foto JPG, PNG ou WEBP.');
  if (file.size > 10 * 1024 * 1024) throw recusa('A foto tem mais de 10 MB. Escolha uma mais leve.');
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post('/uploads', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  return data.url as string; // URL servido pelo backend (R2 por trás)
}
