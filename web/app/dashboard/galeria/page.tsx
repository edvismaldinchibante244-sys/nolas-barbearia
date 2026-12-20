'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { uploadImage } from '../../../lib/upload';
import { DashShell } from '../../../components/dash-shell';
import { Photo } from '../../../components/photo';
import { Crown } from '../../../components/icons';

export default function Galeria() {
  const [items, setItems] = useState<any[]>([]);
  const [fila, setFila] = useState<{ nome: string; url?: string; erro?: string }[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [ok, setOk] = useState('');

  const load = () => api.get('/gallery').then((r) => setItems(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  async function escolher(e: React.ChangeEvent<HTMLInputElement>) {
    const ficheiros = Array.from(e.target.files || []);
    if (!ficheiros.length) return;
    setEnviando(true);
    const novos = ficheiros.map((f) => ({ nome: f.name }));
    setFila((q) => [...q, ...novos]);
    for (const f of ficheiros) {
      if (f.size > 10 * 1024 * 1024) {
        setFila((q) => q.map((x) => x.nome === f.name ? { ...x, erro: 'Maior que 10 MB' } : x));
        continue;
      }
      try {
        const url = await uploadImage(f);
        setFila((q) => q.map((x) => x.nome === f.name ? { ...x, url } : x));
      } catch (er: any) {
        setFila((q) => q.map((x) => x.nome === f.name ? { ...x, erro: er?.message || 'Erro' } : x));
      }
    }
    setEnviando(false);
    e.target.value = '';
  }

  async function enviar() {
    const prontos = fila.filter((x) => x.url);
    if (!prontos.length) return;
    for (const p of prontos) await api.post('/gallery', { url: p.url, caption: null });
    setFila([]); setOk(`${prontos.length} foto(s) adicionada(s) ✔`); setTimeout(() => setOk(''), 3000); load();
  }

  const remove = async (id: string) => { await api.delete(`/gallery/${id}`); load(); };

  return (
    <DashShell>
      <div className="p-4 sm:p-6 md:p-8 mx-auto max-w-5xl">
        <h1 className="display text-3xl">Adicionar Fotos</h1>
        <p className="text-cream/45 text-sm">Atualize a galeria da barbearia</p>
        {ok && <div className="bg-ok/10 text-ok text-sm rounded-xl p-3 mt-5 border border-ok/20">{ok}</div>}

        <div className="surface p-5 sm:p-6 mt-6">
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {fila.map((x, i) => (
              <div key={i} className="aspect-square rounded-xl overflow-hidden border border-line relative bg-card">
                {x.url
                  ? <Photo src={x.url} alt={x.nome} className="w-full h-full object-cover" />
                  : <div className={`w-full h-full grid place-items-center text-[10px] px-2 text-center ${x.erro ? 'text-bad' : 'text-cream/40 skeleton'}`}>{x.erro || 'a enviar…'}</div>}
              </div>
            ))}

            <label className="aspect-square rounded-xl border border-dashed border-line hover:border-gold/50 bg-card/50 grid place-items-center cursor-pointer transition group">
              <div className="text-center px-2">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
                  className="text-gold/70 mx-auto group-hover:scale-110 transition-transform">
                  <path d="M12 16V4m0 0L8 8m4-4l4 4" /><path d="M20 16.5A3.5 3.5 0 0016.5 13h-.6A6 6 0 104 17.2" />
                </svg>
                <div className="text-[10px] text-cream/50 mt-1.5">Adicionar Fotos</div>
              </div>
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={escolher} disabled={enviando} />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-5">
            <div className="text-[11px] text-cream/35 leading-relaxed">
              Formatos: JPG, PNG, WEBP · Máx: 10 MB<br />Pode selecionar várias fotos de uma vez
            </div>
            <button onClick={enviar} disabled={!fila.some((x) => x.url) || enviando}
              className="btn-gold disabled:opacity-40 disabled:cursor-not-allowed">
              {enviando ? 'A enviar…' : `Enviar Fotos${fila.filter((x) => x.url).length ? ` (${fila.filter((x) => x.url).length})` : ''}`}
            </button>
          </div>
        </div>

        <h2 className="display text-xl mt-10 mb-4">Galeria <span className="text-cream/30 text-sm">({items.length})</span></h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((g) => (
            <div key={g.id} className="surface overflow-hidden group relative">
              <Photo src={g.url} alt={g.caption || 'Foto'} className="w-full h-44 object-cover transition-transform duration-700 group-hover:scale-110" />
              <button onClick={() => remove(g.id)}
                className="absolute top-2 right-2 bg-ink/85 text-bad text-xs rounded-lg px-2.5 py-1 opacity-0 group-hover:opacity-100 transition">Remover</button>
            </div>
          ))}
          {items.length === 0 && (
            <div className="surface p-12 text-center col-span-full">
              <Crown size={28} className="text-gold/35 mx-auto" />
              <p className="text-cream/45 text-sm mt-3">Galeria vazia</p>
              <p className="text-cream/25 text-xs mt-1">As fotos que adicionar aparecem também na página inicial</p>
            </div>
          )}
        </div>
      </div>
    </DashShell>
  );
}
