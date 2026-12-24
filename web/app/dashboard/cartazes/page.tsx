'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useData } from '../../../lib/use-data';
import { hojeISO } from '../../../lib/format';
import { partilhaAviso, partilhaHorario, partilhaMarcar, partilhaPromocao, partilhaTabela, type Partilha } from '../../../lib/mensagens';
import { DashShell } from '../../../components/dash-shell';
import { Field, TextArea } from '../../../components/form';
import { Impressos } from '../../../components/impressos';
import { Miniatura, Partilhar } from '../../../components/partilhar';
import { LoadError, Page } from '../../../components/ui';
import { Whatsapp } from '../../../components/icons';

const IDEIAS: [string, string][] = [['Encerrados no feriado', 'Estamos fechados a 25 de dezembro. Voltamos no dia seguinte, no horário normal.'], ['Novo horário', 'A partir de segunda-feira abrimos mais cedo. Marque já a sua hora.'], ['Boas festas', 'Obrigado por confiar em nós durante este ano. Desejamos-lhe um Natal feliz.']];

/** Tudo o que a casa costuma partilhar, em cartazes feitos com os dados de agora. */
export default function Cartazes() {
  const casa = useData<any>('/settings'); const servicos = useData<any[]>('/services'); const promos = useData<any[]>('/promotions');
  const [aberto, setAberto] = useState<Partilha | null>(null); const [titulo, setTitulo] = useState(IDEIAS[0][0]); const [texto, setTexto] = useState(IDEIAS[0][1]);
  const pronto = !!casa.data && !!servicos.data && !!promos.data; const falhou = !pronto && (casa.error || servicos.error || promos.error);
  const ativas = (promos.data || []).filter((p) => p.active && (!p.validUntil || p.validUntil.slice(0, 10) >= hojeISO()));
  const lista: { id: string; nome: string; p: Partilha }[] = pronto ? [
    ...ativas.map((p) => ({ id: p.id, nome: 'Promoção', p: partilhaPromocao(p, servicos.data, casa.data) })),
    ...(servicos.data!.length ? [{ id: 'tabela', nome: 'Tabela de preços', p: partilhaTabela(servicos.data!, casa.data) }] : []),
    { id: 'horario', nome: 'Horário', p: partilhaHorario(casa.data) }, { id: 'marcar', nome: 'Convite para marcar', p: partilhaMarcar(casa.data) }] : [];
  const aviso = partilhaAviso(titulo || 'O seu aviso', texto, casa.data);
  return (
    <DashShell>
      <Page largo>
        <header><h1 className="display text-[clamp(3rem,6.4vw,5.8rem)] font-medium leading-[.95]">Cartazes</h1><p className="mt-4 max-w-[60ch] text-cream/70">Prontos para o WhatsApp, o Instagram e o Facebook. Usam os preços, o horário e os contactos que estão no sistema.</p></header>
        {falhou ? <div className="surface mt-10"><LoadError onRetry={() => { casa.reload(); servicos.reload(); promos.reload(); }} what="os cartazes" /></div> : !pronto ? <div className="skeleton mt-10 h-[560px] rounded-[28px]" /> : <>
          <ul className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 2xl:grid-cols-4">{lista.map(({ id, nome, p }) => (
            <li key={id}><button type="button" onClick={() => setAberto(p)} aria-label={`Partilhar ${nome.toLowerCase()}: ${p.cartaz.titulo}`} className="group block w-full overflow-hidden rounded-[24px] border border-gold/30 bg-[#101012] text-left transition-colors duration-500 hover:border-gold">
              <Miniatura cartaz={p.cartaz} /><span className="flex min-h-[72px] items-center justify-between gap-3 px-4 py-3 sm:px-6"><span className="min-w-0"><span className="block font-semibold">{nome}</span>{nome === 'Promoção' && <span className="mt-0.5 block truncate text-sm text-muted">{p.cartaz.titulo}</span>}</span><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold text-ink max-sm:hidden"><Whatsapp size={18} /></span></span></button></li>))}</ul>
          {!ativas.length && <p className="mt-6 text-[15px] text-cream/75">Não há promoções no site. <Link href="/dashboard/promocoes" className="link">Ligar uma promoção</Link></p>}

          <Impressos casa={casa.data} />

          <section aria-labelledby="aviso" className="mt-16 grid items-start gap-x-14 gap-y-9 rounded-[28px] border border-line bg-[#101012] p-5 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
            <div><h2 id="aviso" className="display text-[2rem] font-medium leading-tight sm:text-[2.6rem]">Escreva o seu aviso</h2><p className="mt-3 text-cream/70">Feriados, mudanças de horário, boas festas. O cartaz muda enquanto escreve.</p>
              <div role="group" aria-label="Ideias" className="mt-7 flex flex-wrap gap-2.5">{IDEIAS.map(([t, x]) => <button key={t} type="button" aria-pressed={titulo === t} onClick={() => { setTitulo(t); setTexto(x); }} className={`min-h-[48px] rounded-full border-2 px-5 text-[15px] font-semibold transition-colors ${titulo === t ? 'border-gold bg-gold text-ink' : 'border-[#34322E] text-cream/85 hover:border-gold/70 hover:text-goldHi'}`}>{t}</button>)}</div>
              <div className="ficha mt-9 space-y-8"><Field nobre label="Título" value={titulo} onChange={(v) => setTitulo(v.slice(0, 60))} placeholder="Encerrados no feriado" /><TextArea label="Texto" value={texto} onChange={(v) => setTexto(v.slice(0, 200))} rows={4} /></div>
              <button type="button" disabled={!titulo.trim()} onClick={() => setAberto(partilhaAviso(titulo, texto, casa.data))} className="btn-gold mt-8 !min-h-[62px] !px-9 !text-base max-sm:w-full"><Whatsapp size={18} /> Partilhar aviso</button></div>
            <div className="group overflow-hidden rounded-[22px] border border-gold/30"><Miniatura cartaz={aviso.cartaz} /></div>
          </section>
        </>}
      </Page>
      {aberto && <Partilhar {...aberto} onClose={() => setAberto(null)} />}
    </DashShell>
  );
}
