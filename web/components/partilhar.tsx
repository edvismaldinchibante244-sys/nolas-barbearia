'use client';
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { desenharCartaz, type Cartaz } from '../lib/cartaz';
import { Modal, Notice } from './ui';
import { getUser } from '../lib/auth';
import { numeroWa } from '../lib/mensagens';
import { useData } from '../lib/use-data';
import { Check, Download, External, Facebook, Instagram, Note, Spinner, Whatsapp, type IconType } from './icons';

/** Cartaz em ponto pequeno, desenhado com os dados de agora. */
export function Miniatura({ cartaz }: { cartaz: Cartaz }) {
  const [url, setUrl] = useState(''); const chave = JSON.stringify(cartaz);
  useEffect(() => { let vivo = true, u = ''; const t = setTimeout(() => desenharCartaz(JSON.parse(chave), false).then((b) => { if (vivo) { u = URL.createObjectURL(b); setUrl(u); } }).catch(() => {}), 250); return () => { vivo = false; clearTimeout(t); if (u) setTimeout(() => URL.revokeObjectURL(u), 1000); }; }, [chave]);
  // eslint-disable-next-line @next/next/no-img-element
  return <span className="relative block aspect-[4/5] w-full overflow-hidden bg-card">{url ? <img src={url} alt={`Cartaz: ${cartaz.titulo}`} className="enter-fade absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-expo group-hover:scale-[1.03]" /> : <span className="skeleton absolute inset-0" />}</span>;
}

type Destino = 'estado' | 'grupo' | 'cliente' | 'ig-story' | 'ig-post' | 'fb-story' | 'fb-post';
type Passo = { nome: string; app: string; alto?: boolean; botao: string; abre: string; copia?: boolean; pc: string; tel: string };
/** Para onde vai o cartaz: o formato certo, o que se abre e o que falta fazer lá. */
const DESTINOS: Record<Destino, Passo> = {
  estado: { nome: 'Estado', app: 'WhatsApp', alto: true, botao: 'Publicar no estado', abre: 'https://web.whatsapp.com/', copia: true, pc: 'Abra «Estado» no WhatsApp e junte o cartaz. Se lá não der para publicar, cole-o na conversa consigo mesmo e publique pelo telemóvel.', tel: 'Escolha o WhatsApp e depois «O meu estado».' },
  grupo: { nome: 'Grupo', app: 'WhatsApp', botao: 'Enviar para um grupo', abre: 'https://web.whatsapp.com/', copia: true, pc: 'Abra o grupo, carregue em Ctrl + V e envie.', tel: 'Escolha o WhatsApp e depois o grupo. Pode marcar vários.' },
  cliente: { nome: 'Um cliente', app: 'WhatsApp', botao: 'Enviar ao cliente', abre: '', copia: true, pc: 'Na conversa que se abriu, carregue em Ctrl + V e envie.', tel: 'Na conversa que se abriu, junte o cartaz pelo botão de anexar. Está nas suas transferências.' },
  'ig-story': { nome: 'Story', app: 'Instagram', alto: true, botao: 'Levar para o telemóvel', abre: 'https://web.whatsapp.com/', copia: true, pc: 'O Instagram só publica stories pelo telemóvel. Cole o cartaz (Ctrl + V) na conversa consigo mesmo, guarde-o no telemóvel e publique de lá.', tel: 'Escolha o Instagram e depois «Story».' },
  'ig-post': { nome: 'Publicação', app: 'Instagram', botao: 'Publicar no Instagram', abre: 'https://www.instagram.com/', pc: 'No Instagram, carregue em «Criar» e escolha o cartaz nas transferências.', tel: 'Escolha o Instagram e depois «Feed» ou «Publicação».' },
  'fb-story': { nome: 'Story', app: 'Facebook', alto: true, botao: 'Publicar story no Facebook', abre: 'https://www.facebook.com/stories/create', pc: 'No Facebook, escolha «Criar story com foto» e o cartaz nas transferências.', tel: 'Escolha o Facebook e depois «Story».' },
  'fb-post': { nome: 'Publicação', app: 'Facebook', botao: 'Publicar no Facebook', abre: 'https://www.facebook.com/', copia: true, pc: 'No Facebook, abra a caixa de nova publicação e carregue em Ctrl + V.', tel: 'Escolha o Facebook e depois «Feed».' },
};
const APPS: { nome: string; Ic: IconType; d: Destino[] }[] = [{ nome: 'WhatsApp', Ic: Whatsapp, d: ['estado', 'grupo', 'cliente'] }, { nome: 'Instagram', Ic: Instagram, d: ['ig-story', 'ig-post'] }, { nome: 'Facebook', Ic: Facebook, d: ['fb-story', 'fb-post'] }];
type Pessoa = { nome: string; tel: string; vip?: boolean; semAvisos?: boolean };
const simples = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Procurar pelo nome ou pelo número, ou escrever um número que ainda não está no sistema. */
function EscolherCliente({ escolhido, onEscolher }: { escolhido: Pessoa | null; onEscolher: (p: Pessoa | null) => void }) {
  const dono = getUser()?.role === 'OWNER'; const [q, setQ] = useState('');
  const { data, error, reload } = useData<Pessoa[]>(dono ? '/users' : null, (d) => d.filter((u: any) => u.role === 'CLIENT' && numeroWa(u.phone).length >= 9).map((u: any) => ({ nome: u.name, tel: u.phone, vip: u.isVip, semAvisos: u.notificationsOn === false })).sort((a: Pessoa, b: Pessoa) => a.nome.localeCompare(b.nome)));
  if (escolhido) return (
    <div className="mt-6 flex items-center gap-4 rounded-[20px] bg-gold p-4 text-ink"><span className="min-w-0 flex-1"><span className="block truncate text-lg font-bold">{escolhido.nome}</span>{escolhido.nome !== escolhido.tel && <span className="block text-[15px]">{escolhido.tel}</span>}{escolhido.semAvisos && <span className="mt-1 block text-sm font-semibold">Pediu para não receber avisos.</span>}</span>
      <button type="button" onClick={() => onEscolher(null)} className="min-h-[44px] rounded-full bg-ink px-5 text-sm font-semibold text-goldHi focus-visible:outline-ink">Trocar</button></div>);
  const alg = q.replace(/\D/g, ''); const novo = /^[\d\s+()-]+$/.test(q.trim()) && /^(8\d{8}|2588\d{8}|[1-9]\d{10,14})$/.test(alg) ? `+${numeroWa(alg)}` : '';
  const lista = (data || []).filter((p) => !q.trim() || simples(p.nome).includes(simples(q.trim())) || (alg.length > 2 && p.tel.replace(/\D/g, '').includes(alg)));
  return (
    <div className="mt-6">
      <label htmlFor="cli-wa" className="font-semibold">{dono ? 'Para que cliente?' : 'Para que número?'}</label>
      <input id="cli-wa" type={dono ? 'text' : 'tel'} autoComplete="off" value={q} onChange={(e) => setQ(e.target.value.slice(0, 60))} placeholder={dono ? 'Nome ou número' : '84 000 0000'} className="mt-3 block min-h-[56px] w-full rounded-[18px] border-2 border-[#34322E] bg-transparent px-5 text-base outline-none transition-colors hover:border-[#5E564A] focus:border-gold" />
      {novo && !lista.length && <button type="button" onClick={() => onEscolher({ nome: novo, tel: novo })} className="mt-3 min-h-[52px] w-full rounded-[16px] border border-gold px-5 text-left font-semibold text-goldHi transition-colors hover:bg-gold hover:text-ink">Usar o número {novo}</button>}
      {dono && (error ? <p className="mt-3 text-[15px] text-cream/75">Não foi possível abrir a lista de clientes. <button type="button" onClick={reload} className="link">Tentar outra vez</button></p>
        : !data ? <span className="skeleton mt-3 block h-[168px] rounded-[18px]" />
        : lista.length ? <ul aria-label="Clientes" className="mt-3 max-h-[232px] divide-y divide-line overflow-y-auto rounded-[18px] border border-line">{lista.slice(0, 50).map((p) => (
          <li key={p.tel}><button type="button" onClick={() => onEscolher(p)} className="flex min-h-[58px] w-full items-center gap-3 px-5 py-2 text-left transition-colors hover:bg-gold/10"><span className="min-w-0 flex-1"><span className="block truncate font-semibold">{p.nome}</span><span className="block text-sm text-muted">{p.tel}{p.semAvisos && ', não quer avisos'}</span></span>{p.vip && <span className="text-sm font-semibold text-gold">VIP</span>}</button></li>))}</ul>
        : !novo && <p className="mt-3 text-[15px] text-cream/75">{q.trim() ? 'Nenhum cliente com esse nome. Pode escrever o número completo.' : 'Ainda não há clientes com telefone. Escreva o número completo.'}</p>)}
    </div>);
}

/** Escolher para onde vai, ver o cartaz nesse formato e enviar. */
export function Partilhar({ titulo, mensagem, cartaz, ficheiro, onClose }: { titulo: string; mensagem: string; cartaz: Cartaz; /** nome do ficheiro, sem extensão */ ficheiro: string; onClose: () => void }) {
  const [destino, setDestino] = useState<Destino>('estado'); const d = DESTINOS[destino]; const alto = !!d.alto; const [cliente, setCliente] = useState<Pessoa | null>(null);
  const [texto, setTexto] = useState(mensagem); const [falhou, setFalhou] = useState(false);
  const [png, setPng] = useState<{ blob: Blob; url: string; alto: boolean } | null>(null); const [aviso, setAviso] = useState<{ ok: boolean; t: string } | null>(null); const [copiado, setCopiado] = useState(false);
  const chave = JSON.stringify(cartaz);
  useEffect(() => {
    let vivo = true, url = ''; setFalhou(false);
    desenharCartaz(JSON.parse(chave), alto).then((blob) => { if (!vivo) return; url = URL.createObjectURL(blob); setPng({ blob, url, alto }); }).catch(() => vivo && setFalhou(true));
    return () => { vivo = false; if (url) URL.revokeObjectURL(url); };
  }, [chave, alto]);
  const pronto = png && png.alto === alto ? png : null;
  const file = useMemo(() => (pronto ? new File([pronto.blob], `${ficheiro}${alto ? '-story' : ''}.png`, { type: 'image/png' }) : null), [pronto, ficheiro, alto]);

  function guardar() { if (!pronto || !file) return; const a = document.createElement('a'); a.href = pronto.url; a.download = file.name; a.click(); }
  const podeMenu = !!file && typeof navigator !== 'undefined' && !!navigator.canShare?.({ files: [file] });
  const noTelemovel = typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches;
  async function menu() { try { await navigator.share({ files: [file!] }); return true; } catch (e: any) { return e?.name === 'AbortError'; } }
  /** O que segue é sempre o cartaz. Nenhuma destas aplicações deixa um site publicar sozinho: abre-se o sítio certo e o último toque é da pessoa. */
  async function enviar() {
    setAviso(null); if (!file || !pronto) return;
    const conversa = destino === 'cliente'; if (conversa && !cliente) return;
    if (noTelemovel) {
      if (!conversa && podeMenu && await menu()) return;
      guardar(); if (conversa) window.open(`https://wa.me/${numeroWa(cliente!.tel)}`, '_blank', 'noopener');
      setAviso({ ok: true, t: conversa ? d.tel : `O cartaz ficou guardado nas transferências. Abra o ${d.app} e escolha-o de lá.` }); return;
    }
    let copiou = false; if (d.copia) try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': pronto.blob })]); copiou = true; } catch { /* guarda-se em ficheiro */ }
    if (!copiou) guardar();
    // sem texto na ligação: com ele, o WhatsApp mandava só o texto e o cartaz ficava para trás
    window.open(conversa ? `https://web.whatsapp.com/send?phone=${numeroWa(cliente!.tel)}` : d.abre, '_blank', 'noopener');
    setAviso({ ok: true, t: d.copia && !copiou ? `O cartaz ficou guardado nas transferências. No ${d.abre.includes('whatsapp') || conversa ? 'WhatsApp' : d.app}, junte-o pelo botão de anexar.` : `O cartaz está ${copiou ? 'copiado' : 'guardado nas transferências'}. ${d.pc}` });
  }
  async function copiarTexto() { try { await navigator.clipboard.writeText(texto); setCopiado(true); setTimeout(() => setCopiado(false), 2500); } catch { setAviso({ ok: false, t: 'Não foi possível copiar. Selecione o texto e copie-o.' }); } }
  // no fim da página, para nenhuma animação à volta a prender nem o menu a tapar
  return createPortal(
    <Modal title={titulo} description="Escolha para onde vai. O cartaz ajusta-se ao formato." onClose={onClose} width="max-w-[1080px]">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:gap-12">
        <div className="min-w-0">
          <div className="divide-y divide-line border-y border-line">{APPS.map(({ nome, Ic, d: ds }) => (
            <div key={nome} role="group" aria-label={nome} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4"><span className="flex w-[132px] items-center gap-3 font-semibold max-sm:w-full"><Ic size={22} className="text-gold" />{nome}</span>
              <span className="flex flex-wrap gap-1.5 sm:gap-2">{ds.map((k) => <button key={k} type="button" aria-label={`${nome}: ${DESTINOS[k].nome}`} aria-pressed={destino === k} onClick={() => { setDestino(k); setAviso(null); }} className={`min-h-[48px] rounded-full border-2 px-3 text-[15px] font-semibold transition-colors sm:px-5 ${destino === k ? 'border-gold bg-gold text-ink' : 'border-[#34322E] text-cream/85 hover:border-gold/70 hover:text-goldHi'}`}>{DESTINOS[k].nome}</button>)}</span></div>))}</div>
          {destino === 'cliente' && <EscolherCliente escolhido={cliente} onEscolher={(p) => { setCliente(p); setAviso(null); }} />}
          {aviso && <div className="mt-6"><Notice tone={aviso.ok ? 'ok' : 'bad'}>{aviso.t}</Notice></div>}
          <div className="mt-7 grid gap-3 max-lg:sticky max-lg:-bottom-4 max-lg:z-10 max-lg:-mx-6 max-lg:border-t max-lg:border-line max-lg:bg-panel max-lg:px-6 max-lg:py-4">
            <button type="button" onClick={enviar} disabled={!pronto || (destino === 'cliente' && !cliente)} className="btn-gold !min-h-[62px] !text-base">{d.botao}</button>
            {!aviso && <p className="text-[15px] leading-relaxed text-cream/75">{destino === 'cliente' && !cliente ? 'Escolha primeiro o cliente.' : noTelemovel ? d.tel : d.pc}</p>}
          </div>
          <div className="mt-4 flex flex-wrap gap-3"><button type="button" onClick={guardar} disabled={!pronto} className="btn-ghost !min-h-[52px]"><Download size={14} /> Guardar cartaz</button>
            {!noTelemovel && podeMenu && <button type="button" onClick={menu} className="btn-ghost !min-h-[52px]"><External size={14} /> Outra aplicação</button>}</div>
          <details className="mt-7"><summary className="min-h-[44px] cursor-pointer py-2 font-semibold text-goldHi">Texto para acompanhar, se quiser</summary>
            <label htmlFor="msg-wa" className="sr-only">Texto para acompanhar</label>
            <textarea id="msg-wa" value={texto} onChange={(e) => setTexto(e.target.value.slice(0, 1200))} rows={8} className="mt-2 block w-full resize-y rounded-[20px] border-2 border-[#34322E] bg-transparent p-5 text-base leading-relaxed outline-none transition-colors hover:border-[#5E564A] focus:border-gold" />
            <button type="button" onClick={copiarTexto} className="btn-ghost mt-3 !min-h-[52px]">{copiado ? <Check size={14} /> : <Note size={14} />}<span aria-live="polite">{copiado ? 'Texto copiado' : 'Copiar texto'}</span></button></details>
        </div>
        <div className="min-w-0 max-lg:order-first"><div className={`relative mx-auto overflow-hidden rounded-[22px] border border-gold/35 bg-card ${alto ? 'aspect-[9/16] w-full max-w-[210px] lg:max-w-[340px]' : 'aspect-[4/5] w-full max-w-[260px] lg:max-w-none'}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {pronto ? <img src={pronto.url} alt={`Cartaz: ${cartaz.titulo}`} className="enter-fade absolute inset-0 h-full w-full object-cover" /> : <span className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-cream/70">{falhou ? 'Não foi possível desenhar o cartaz. Copie o texto e envie-o.' : <Spinner size={22} className="animate-spin text-gold" />}</span>}
        </div></div>
      </div>
    </Modal>, document.body);
}
