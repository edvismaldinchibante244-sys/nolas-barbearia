'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { desenharImpresso, imprimir, LUGARES, pdfDe, type Lugar } from '../lib/impressos';
import { contactoDe, linkWa, moradaDe, numeroWa, sitePublico } from '../lib/mensagens';
import { Notice } from './ui';
import { Download, Spinner } from './icons';

type Destino = 'site' | 'marcar' | 'whatsapp';
const DESTINOS: { k: Destino; nome: string; diz: string }[] = [
  { k: 'site', nome: 'Site da barbearia', diz: 'abre o site, com os serviços, os preços e o botão para marcar.' },
  { k: 'marcar', nome: 'Página para marcar', diz: 'começa logo a escolher o serviço e a hora.' },
  { k: 'whatsapp', nome: 'WhatsApp', diz: 'abre a conversa consigo no WhatsApp, com o pedido já escrito.' },
];
const pilula = (on: boolean) => `min-h-[48px] rounded-full border-2 px-5 text-[15px] font-semibold transition-colors ${on ? 'border-gold bg-gold text-ink' : 'border-[#34322E] text-cream/85 hover:border-gold/70 hover:text-goldHi'}`;

/** Folhas com código QR para pôr na barbearia. */
export function Impressos({ casa }: { casa: any }) {
  const [lugar, setLugar] = useState<Lugar>('parede'); const [claro, setClaro] = useState(false); const [url, setUrl] = useState(''); const [ocupado, setOcupado] = useState<'' | 'imprimir' | 'pdf'>(''); const [erro, setErro] = useState('');
  const site = sitePublico(); const [escolha, setEscolha] = useState<Destino>('site'); const destino: Destino = site ? escolha : 'whatsapp'; const tel = contactoDe(casa), certo = numeroWa(tel).length >= 11, l = LUGARES[lugar];
  const ligacao = destino === 'site' ? `${site}/` : destino === 'marcar' ? `${site}/cliente/marcar` : linkWa('Olá, quero marcar uma hora.', tel); const morada = moradaDe(casa);
  useEffect(() => {
    if (!certo) return; let vivo = true, u = '';
    desenharImpresso(lugar, { ligacao, tel, morada, claro }, lugar === 'montra' ? 3.4 : 4.8).then((c) => c.toBlob((b) => { if (vivo && b) { u = URL.createObjectURL(b); setUrl(u); setErro(''); } })).catch(() => vivo && setErro('Não foi possível desenhar a folha. Atualize a página e tente outra vez.'));
    return () => { vivo = false; if (u) setTimeout(() => URL.revokeObjectURL(u), 1000); };
  }, [lugar, claro, ligacao, tel, morada, certo]);
  async function fazer(o: 'imprimir' | 'pdf') {
    setOcupado(o); setErro('');
    try {
      const tela = await desenharImpresso(lugar, { ligacao, tel, morada, claro }, lugar === 'montra' ? 8 : 12);
      if (o === 'imprimir') await imprimir(tela, l.papelNome); else { const b = await pdfDe(tela, l.papel), u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = `qr-${lugar}-bsn-nolas.pdf`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10_000); }
    } catch { setErro('Não foi possível preparar a folha. Tente outra vez.'); } finally { setOcupado(''); }
  }
  return (
    <section aria-labelledby="imprimir" className="mt-16 grid items-start gap-x-14 gap-y-9 rounded-[28px] border border-line bg-[#101012] p-5 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,430px)]">
      <div><h2 id="imprimir" className="display text-[2rem] font-medium leading-tight sm:text-[2.6rem]">Código QR para a barbearia</h2>
        <p className="mt-3 max-w-[56ch] text-cream/70">O cliente aponta a câmara do telemóvel e {DESTINOS.find((d) => d.k === destino)!.diz}</p>
        {!certo ? <div className="mt-7"><Notice tone="bad">Falta o número de WhatsApp da barbearia. <Link href="/dashboard/configuracoes" className="link">Escrever o número</Link></Notice></div> : <>
          {site && <><p className="mt-8 font-semibold">O que abre</p><div role="group" aria-label="O que abre" className="mt-3 flex flex-wrap gap-2">{DESTINOS.map((d) => <button key={d.k} type="button" aria-pressed={destino === d.k} onClick={() => setEscolha(d.k)} className={pilula(destino === d.k)}>{d.nome}</button>)}</div></>}
          <p className="mt-8 font-semibold">Onde vai ficar</p><div role="group" aria-label="Onde vai ficar" className="mt-3 flex flex-wrap gap-2">{(Object.keys(LUGARES) as Lugar[]).map((k) => <button key={k} type="button" aria-pressed={lugar === k} onClick={() => setLugar(k)} className={pilula(lugar === k)}>{LUGARES[k].nome}</button>)}</div>
          <p className="mt-4 text-[15px] leading-relaxed text-cream/75"><strong className="font-semibold text-cream">{l.tamanho}.</strong> {l.como}</p>
          <p className="mt-8 font-semibold">Fundo</p><div role="group" aria-label="Fundo" className="mt-3 flex flex-wrap gap-2"><button type="button" aria-pressed={!claro} onClick={() => setClaro(false)} className={pilula(!claro)}>Preto e dourado</button><button type="button" aria-pressed={claro} onClick={() => setClaro(true)} className={pilula(claro)}>Claro, gasta menos tinta</button></div>
          {destino === 'whatsapp' && <p className="mt-8 border-l-2 border-gold pl-5 leading-relaxed">Este código abre o WhatsApp do <strong className="whitespace-nowrap text-goldHi">{tel}</strong>. Antes de imprimir, confirme que é o número certo. <Link href="/dashboard/configuracoes" className="link">Mudar número</Link></p>}
          {destino !== 'whatsapp' && <p className="mt-8 border-l-2 border-gold pl-5 leading-relaxed">Este código abre <strong className="break-all text-goldHi">{ligacao.replace('https://', '').replace(/\/$/, '')}</strong>. Se um dia mudar o endereço do site, imprima as folhas outra vez.</p>}
          {erro && <div className="mt-6"><Notice tone="bad">{erro}</Notice></div>}
          <div className="mt-8 flex flex-wrap gap-3"><button type="button" disabled={!!ocupado} onClick={() => fazer('imprimir')} className="btn-gold !min-h-[62px] !px-9 !text-base max-sm:w-full">{ocupado === 'imprimir' && <Spinner size={17} className="animate-spin" />} Imprimir</button>
            <button type="button" disabled={!!ocupado} onClick={() => fazer('pdf')} className="btn-ghost !min-h-[62px] !px-7 max-sm:w-full">{ocupado === 'pdf' ? <Spinner size={15} className="animate-spin" /> : <Download size={15} />} Guardar em PDF</button></div></>}
      </div>
      {certo && <div className="mx-auto w-full max-w-[430px] overflow-hidden rounded-[14px] border border-gold/30 bg-card" style={{ aspectRatio: `${l.papel[0]}/${l.papel[1]}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {url ? <img src={url} alt={`Folha para ${l.nome.toLowerCase()}, com código QR: ${l.frase}`} className="h-full w-full object-contain" /> : <span className="skeleton block h-full" />}</div>}
    </section>);
}
