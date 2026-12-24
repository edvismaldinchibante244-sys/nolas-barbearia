'use client';
import { PhotoField } from './form';

/** Mantido por compatibilidade: usa o mesmo campo de foto do resto do sistema. */
export function ImageUpload({ value, onChange, label = 'Foto', round = false }: { value?: string; onChange: (url: string) => void; label?: string; round?: boolean }) {
  return <PhotoField value={value} onChange={onChange} label={label} round={round} />;
}
