'use client';
import { useState } from 'react';
import { uploadImage, uploadConfigured } from '../lib/upload';

export function ImageUpload({ value, onChange, label = 'Foto', round = false }: { value?: string; onChange: (url: string) => void; label?: string; round?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr(''); setLoading(true);
    try { onChange(await uploadImage(file)); }
    catch (e: any) { setErr(e.message || 'Erro no upload'); }
    finally { setLoading(false); }
  }

  return (
    <div>
      <label className={`block cursor-pointer border border-dashed border-line hover:border-gold/50 bg-card/60 transition overflow-hidden ${round ? 'rounded-full w-20 h-20' : 'rounded-xl'}`}>
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={label} className={round ? 'w-20 h-20 object-cover' : 'w-full h-32 object-cover'} />
        ) : (
          <div className={`grid place-items-center text-center text-cream/40 ${round ? 'w-20 h-20' : 'h-32'}`}>
            <div>
              <div className="text-gold text-lg">⬆</div>
              <div className="text-[10px] mt-1 px-2">{loading ? 'A enviar...' : label}</div>
            </div>
          </div>
        )}
        <input type="file" accept="image/*" className="hidden" onChange={onFile} disabled={loading} />
      </label>
      {!uploadConfigured && <div className="text-[10px] text-warn mt-1">Cloudinary por configurar</div>}
      {err && <div className="text-[10px] text-bad mt-1">{err}</div>}
    </div>
  );
}
