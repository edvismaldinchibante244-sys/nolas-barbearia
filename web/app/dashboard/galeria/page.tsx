'use client';
import { useRef, useState } from 'react';
import { api } from '../../../lib/api';
import { uploadImage } from '../../../lib/upload';
import { useData } from '../../../lib/use-data';
import { erroApi } from '../../../lib/format';
import { Guilhoche } from '../../../components/guilhoche';
import { Moldura } from '../../../components/moldura';
import { Field } from '../../../components/form';
import { DashShell } from '../../../components/dash-shell';
import { Photo } from '../../../components/photo';
import { Busy, DataState, Modal, Page, useConfirm, useToast } from '../../../components/ui';
import { Arrow, ArrowLeft, Close, Note, Plus, Spinner, Star, Trash, Upload } from '../../../components/icons';

type NaFila = { id: string; nome: string; url?: string; erro?: string; legenda?: string };
/** quantas fotos a página inicial mostra */
const NO_SITE = 14;
// larguras e alturas a variar, como numa parede de quadros; cada linha soma 12
const PAREDE = ['xl:col-span-5', 'xl:col-span-4', 'xl:col-span-3', 'xl:col-span-3', 'xl:col-span-5', 'xl:col-span-4'];
const desce = (i: number) => (i % 3 === 1 ? 'xl:mt-14' : i % 3 === 2 ? 'xl:mt-6' : '');

export default function Galeria() {
  const q = useData<any[]>('/gallery');
  const [fila, setFila] = useState<NaFila[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [sobre, setSobre] = useState(false); const ficheiro = useRef<HTMLInputElement>(null);
  const [aberta, setAberta] = useState<string | null>(null); const [legenda, setLegenda] = useState(''); const [busy, setBusy] = useState(false);
  const [toast, notify] = useToast(); const [dialogo, ask] = useConfirm();

  async function escolher(ficheiros: File[]) {
    const fotos = ficheiros.filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type));
    if (fotos.length < ficheiros.length) notify('Só são aceites fotos JPG, PNG ou WEBP.', 'bad');
    if (!fotos.length) return;
    setEnviando(true);
    const novos = fotos.map((f, i) => ({ id: `${Date.now()}-${i}`, nome: f.name }));
    setFila((l) => [...l, ...novos]);
    const marcar = (id: string, x: Partial<NaFila>) => setFila((l) => l.map((y) => (y.id === id ? { ...y, ...x } : y)));
    for (let i = 0; i < fotos.length; i++) {
      if (fotos[i].size > 10 * 1024 * 1024) { marcar(novos[i].id, { erro: 'Maior que 10 MB' }); continue; }
      try { marcar(novos[i].id, { url: await uploadImage(fotos[i]) }); } catch (e) { marcar(novos[i].id, { erro: erroApi(e, 'Falhou') }); }
    }
    setEnviando(false);
  }
  const prontas = fila.filter((x) => x.url);
  async function publicar() {
    setEnviando(true);
    let n = 0;
    // cada foto sai da fila assim que é publicada: se uma falhar, repetir não duplica as outras
    try { for (const p of [...prontas].reverse()) { await api.post('/gallery', { url: p.url, caption: p.legenda?.trim() || null }); n++; setFila((l) => l.filter((x) => x.id !== p.id)); } setFila([]); notify(n === 1 ? 'Foto publicada.' : `${n} fotos publicadas.`); }
    catch (e) { notify(erroApi(e, 'Nem todas as fotos foram publicadas.'), 'bad'); }
    finally { setEnviando(false); q.reload(); }
  }
  async function remover(id: string) {
    if (!(await ask({ title: 'Remover foto', text: 'A foto deixa de aparecer no site.', confirm: 'Remover', danger: true }))) return;
    try { await api.delete(`/gallery/${id}`); setAberta(null); q.reload(); notify('Foto removida.'); } catch (e) { notify(erroApi(e, 'Não foi possível remover.'), 'bad'); }
  }

  const fotos = q.data || []; const pos = fotos.findIndex((g) => g.id === aberta); const foto = pos >= 0 ? fotos[pos] : null;
  const abrir = (g: any) => { setAberta(g.id); setLegenda(g.caption || ''); };
  async function guardarLegenda(e: React.FormEvent) {
    e.preventDefault(); if (!foto) return; setBusy(true);
    try { await api.patch(`/gallery/${foto.id}`, { caption: legenda.trim() || null }); q.reload(); notify('Legenda guardada.'); } catch (x) { notify(erroApi(x, 'A legenda não ficou guardada.'), 'bad'); } finally { setBusy(false); }
  }
  // o site mostra as mais recentes primeiro: passar para a frente é dar-lhe a data de agora
  async function primeiro(g: any) {
    try { await api.patch(`/gallery/${g.id}`, { createdAt: new Date().toISOString() }); setAberta(null); q.reload(); notify('Esta foto é agora a primeira no site.'); } catch (x) { notify(erroApi(x, 'Não foi possível mudar a ordem.'), 'bad'); }
  }
  const escolherFotos = () => ficheiro.current?.click();

  return (
    <DashShell>
      <Page largo>
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
          <div><h1 className="display text-[clamp(3rem,6.4vw,5.8rem)] font-medium leading-[.95]">Galeria</h1><p className="mt-4 text-cream/70">A parede da casa. O que pendurar aqui aparece na página inicial.</p></div>
          {!!fotos.length && <dl className="flex gap-9 sm:gap-12">{([[fotos.length, fotos.length === 1 ? 'foto' : 'fotos'], [Math.min(fotos.length, NO_SITE), 'no site'], [fotos.filter((g) => g.caption).length, 'com legenda']] as [number, string][]).map(([v, k]) => <div key={k} className="flex flex-col-reverse justify-end"><dt className="mt-1.5 text-[13px] text-muted">{k}</dt><dd className="fig text-[2.1rem] font-semibold leading-none tracking-tight">{v}</dd></div>)}</dl>}
        </header>

        <label onDragOver={(e) => { e.preventDefault(); setSobre(true); }} onDragLeave={() => setSobre(false)} onDrop={(e) => { e.preventDefault(); setSobre(false); if (!enviando) escolher(Array.from(e.dataTransfer.files)); }}
          className={`group relative isolate mt-10 flex min-h-[190px] cursor-pointer flex-wrap items-center gap-x-10 gap-y-6 overflow-hidden rounded-[28px] p-7 text-ink transition-[background-color,transform] duration-500 ease-expo focus-within:outline focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-goldHi sm:p-10 ${sobre ? 'scale-[1.015] bg-goldHi' : 'bg-gold hover:bg-goldHi'}`}>
          <Guilhoche className="-z-10 !text-ink" cx={690} cy={60} rx={170} ry={70} n={46} viewBox="0 0 800 200" opacity={0.36} />
          <span className={`grid h-20 w-20 shrink-0 place-items-center rounded-full bg-ink text-goldHi transition-transform duration-700 ease-expo ${sobre ? 'scale-125' : 'group-hover:-translate-y-1'}`}>{enviando ? <Spinner size={26} className="animate-spin" /> : <Upload size={28} />}</span>
          <span className="min-w-0"><span className="display block text-[clamp(2.2rem,4.6vw,4rem)] font-medium leading-none">{sobre ? 'Largue aqui' : enviando ? 'A enviar' : 'Pendurar fotos'}</span><span className="mt-3 block text-[15px] leading-relaxed">Arraste para aqui ou toque para escolher. JPG, PNG ou WEBP, até 10 MB cada.</span></span>
          <input ref={ficheiro} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" disabled={enviando} onChange={(e) => { escolher(Array.from(e.target.files || [])); e.target.value = ''; }} />
        </label>

        {fila.length > 0 && (
          <section aria-labelledby="fila" className="mt-14">
            <div className="flex flex-wrap items-end justify-between gap-5"><div><h2 id="fila" className="display text-[1.9rem] font-medium sm:text-[2.4rem]">Prontas a pendurar</h2><p className="mt-2 text-sm text-cream/70">Ainda não estão no site. A legenda é opcional.</p></div>
              <div className="flex gap-2.5"><button type="button" onClick={() => setFila([])} disabled={enviando} className="btn-ghost">Descartar</button><button type="button" onClick={publicar} disabled={!prontas.length || enviando} className="btn-gold !min-h-[52px] !px-7"><Busy on={enviando} text="A enviar">Publicar {prontas.length === 1 ? '1 foto' : `${prontas.length} fotos`}</Busy></button></div></div>
            <ul className="mt-9 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{fila.map((x) => (
              <li key={x.id} className="enter">
                <Moldura className="aspect-[4/5]" vazia={!x.url}>{x.url ? <Photo src={x.url} alt={x.nome} className="h-full w-full object-cover" /> : <span className={`grid h-full place-items-center px-3 text-center text-sm ${x.erro ? 'text-bad' : 'text-gold'}`}>{x.erro || <Spinner size={22} className="animate-spin" />}</span>}</Moldura>
                <div className="mt-4 flex items-end gap-3"><label className="min-w-0 flex-1"><span className="sr-only">Legenda de {x.nome}</span><input value={x.legenda || ''} maxLength={60} disabled={!x.url} onChange={(e) => setFila((l) => l.map((y) => (y.id === x.id ? { ...y, legenda: e.target.value } : y)))} placeholder={x.url ? 'Legenda, por exemplo Degradê baixo' : x.nome} className="w-full border-b border-gold/40 bg-transparent py-2.5 text-[15px] outline-none transition-colors placeholder:text-cream/45 focus:border-gold" /></label>
                  <button type="button" onClick={() => setFila((l) => l.filter((y) => y.id !== x.id))} disabled={enviando} aria-label={`Tirar ${x.nome} da fila`} className="icon-btn"><Close size={12} /></button></div>
              </li>))}</ul>
          </section>
        )}

        <DataState q={q} what="a galeria" empty={
          <section aria-labelledby="vazia" className="mt-16">
            <div className="text-center"><h2 id="vazia" className="display text-balance text-[clamp(2rem,3.8vw,3.2rem)] font-medium leading-tight">A parede está à espera</h2><p className="mx-auto mt-3 max-w-md leading-relaxed text-cream/75">Bastam três fotos boas dos seus cortes para dar vida à página inicial.</p></div>
            <div className="mx-auto mt-14 grid max-w-[1040px] grid-cols-3 items-start gap-4 sm:gap-10">{[['aspect-[4/5]', 'mt-6'], ['aspect-[3/4]', ''], ['aspect-[4/5]', 'mt-10']].map(([a, m], i) => <button key={i} type="button" onClick={escolherFotos} disabled={enviando} aria-label={`Escolher a ${i + 1}.ª foto`} className={`group enter block w-full ${m}`} style={{ animationDelay: `${i * 110}ms` }}><Moldura vazia className={a}><span className="grid h-full place-items-center"><span className="grid h-11 w-11 place-items-center rounded-full bg-gold text-ink transition-transform duration-700 ease-expo group-hover:rotate-90 sm:h-16 sm:w-16"><Plus size={18} /></span></span></Moldura></button>)}</div>
          </section>}>
          <section aria-labelledby="parede" className="mt-16">
            <h2 id="parede" className="display text-[1.9rem] font-medium sm:text-[2.4rem]">Na parede</h2>
            {fotos.length > NO_SITE && <p className="mt-2 text-sm text-cream/70">A página inicial mostra as primeiras {NO_SITE}. Abra uma foto para a passar para a frente.</p>}
            <ul className="mt-10 grid items-start gap-x-8 gap-y-14 sm:grid-cols-2 xl:grid-cols-12 xl:gap-x-10">{fotos.map((g, i) => (
              <li key={g.id} className={`enter ${PAREDE[i % 6]} ${desce(i)} ${i >= NO_SITE ? 'opacity-55' : ''}`} style={{ animationDelay: `${Math.min(i, 8) * 70}ms` }}>
                <button type="button" onClick={() => abrir(g)} aria-label={`Abrir ${g.caption || `foto ${i + 1}`}`} className="group block w-full text-left">
                  <Moldura className="h-[380px] sm:h-[430px]"><Photo src={g.url} alt="" className="h-full w-full object-cover transition-transform duration-1000 ease-expo group-hover:scale-105" /></Moldura>
                  <span className="mx-auto mt-6 flex w-fit max-w-full items-center gap-3 rounded-sm bg-gold px-5 py-2.5 text-ink shadow-[0_10px_18px_-6px_rgba(0,0,0,.9)]"><span className="fig text-sm font-bold">{i + 1}</span><span aria-hidden className="h-4 w-px bg-ink/40" /><span className={`truncate text-[15px] ${g.caption ? 'font-semibold' : ''}`}>{g.caption || 'Juntar legenda'}</span></span>
                </button>
              </li>))}</ul>
          </section>
        </DataState>
      </Page>
      {foto && (
        <Modal title={foto.caption || `Foto ${pos + 1}`} description={pos < NO_SITE ? `É a ${pos + 1}.ª no site, de ${fotos.length}.` : 'Está fora do site: só aparecem as primeiras 14.'} width="max-w-4xl" onClose={() => setAberta(null)}>
          <div className="grid gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <Moldura><Photo src={foto.url} alt={foto.caption || 'Foto da galeria'} className="mx-auto max-h-[58vh] min-h-[200px] w-full object-contain" /></Moldura>
            <div className="flex flex-col gap-7">
              <form onSubmit={guardarLegenda} className="grande"><Field icon={Note} label="Legenda" value={legenda} onChange={setLegenda} maxLength={60} placeholder="Degradê baixo" hint="Aparece sobre a foto na página inicial." /><button disabled={busy || legenda.trim() === (foto.caption || '')} className="btn-gold mt-5 w-full"><Busy on={busy}>Guardar legenda</Busy></button></form>
              <div className="mt-auto grid gap-2.5">{pos > 0 && <button type="button" onClick={() => primeiro(foto)} className="btn-ghost"><Star size={13} /> Pôr em primeiro</button>}<button type="button" onClick={() => remover(foto.id)} className="btn-danger"><Trash size={13} /> Remover foto</button></div>
              {fotos.length > 1 && <div className="flex items-center justify-between border-t border-line pt-5"><button type="button" disabled={!pos} onClick={() => abrir(fotos[pos - 1])} className="link min-h-[44px] disabled:opacity-30"><ArrowLeft size={12} /> Anterior</button><button type="button" disabled={pos === fotos.length - 1} onClick={() => abrir(fotos[pos + 1])} className="link min-h-[44px] disabled:opacity-30">Seguinte <Arrow size={12} /></button></div>}
            </div>
          </div>
        </Modal>
      )}
      {toast}{dialogo}
    </DashShell>
  );
}
