'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { getUser } from '../../../lib/auth';
import { useData } from '../../../lib/use-data';
import { dataCurta, erroApi, iniciais } from '../../../lib/format';
import { linkMarcar } from '../../../lib/vagas';
import { ClientShell } from '../../../components/client-shell';
import { Guilhoche } from '../../../components/guilhoche';
import { Photo } from '../../../components/photo';
import { Avatar, Busy, DataState, Empty, Notice, Rows, useConfirm, useToast } from '../../../components/ui';
import { Arrow, CalendarPlus, Check, Star, Trash, UserTie } from '../../../components/icons';

const NOTAS = ['', 'Fraco', 'Podia ser melhor', 'Bom', 'Muito bom', 'Excelente'];
const MAX = 400;
const Estrelas = ({ n, size = 14 }: { n: number; size?: number }) => <span className="flex gap-1.5" role="img" aria-label={`${n} de 5`}>{[1, 2, 3, 4, 5].map((k) => <Star key={k} size={size} className={k <= n ? 'text-gold' : 'text-cream/15'} />)}</span>;

export default function Avaliacoes() {
  const q = useData<any[]>('/barbers', (d) => d.filter((b: any) => b.active !== false));
  const bookings = useData<any[]>('/bookings/me'); const reviews = useData<any[]>('/reviews'); const meus = useData<any[]>('/reviews/me');
  const [user, setUser] = useState<any>(null); useEffect(() => setUser(getUser()), []);
  const [escolhido, setBarberId] = useState(''); const [rating, setRating] = useState(0); const [sobre, setSobre] = useState(0);
  const [comment, setComment] = useState(''); const [busy, setBusy] = useState(false); const [erro, setErro] = useState('');
  const [enviada, setEnviada] = useState<{ rating: number; comment: string; barbeiro: any } | null>(null);

  // vindo de «Avaliar», no histórico: já se sabe quem o atendeu
  useEffect(() => setBarberId(new URLSearchParams(window.location.search).get('barbeiro') || ''), []);
  const [toast, notify] = useToast(); const [dialogo, ask] = useConfirm();

  // uma avaliação por cada atendimento concluído, como na API
  const conta = (l: any[] | null | undefined) => (l || []).reduce((m: Record<string, number>, x) => { m[x.barberId] = (m[x.barberId] || 0) + 1; return m; }, {});
  const feitas = conta(bookings.data?.filter((b) => b.status === 'DONE')); const dadas = conta(meus.data);
  const porAvaliar = (q.data || []).filter((b) => (feitas[b.id] || 0) > (dadas[b.id] || 0));
  const lido = !!(q.data && bookings.data && meus.data); const nada = lido && !porAvaliar.length;
  // quem o atendeu da última vez já vem escolhido
  const ultima = useMemo(() => (bookings.data || []).filter((b) => b.status === 'DONE').sort((a, b) => +new Date(b.date) - +new Date(a.date))[0], [bookings.data]);
  const pode = (id?: string) => porAvaliar.some((b) => b.id === id);
  const barberId = pode(escolhido) ? escolhido : pode(ultima?.barberId) ? ultima.barberId : porAvaliar.length === 1 ? porAvaliar[0].id : '';
  const barbeiro = q.data?.find((b) => b.id === barberId); const nome = user?.name?.split(' ')[0] || 'Você';
  const minhas = meus.data || []; const meusIds = new Set(minhas.map((r) => r.id));
  const outras = (reviews.data || []).filter((r) => r.comment && !meusIds.has(r.id)).slice(0, 3);
  const noSite = new Set((reviews.data || []).filter((r) => r.comment).slice(0, 60).map((r) => r.id)); // a página inicial guarda as sessenta mais recentes
  const mostra = sobre || rating;
  const [hoje, setHoje] = useState(''); useEffect(() => setHoje(dataCurta(new Date())), []);

  async function send(e: React.FormEvent) {
    e.preventDefault(); if (!rating || !barberId) return;
    setBusy(true); setErro('');
    try { await api.post('/reviews', { barberId, rating, comment: comment.trim() }); setEnviada({ rating, comment: comment.trim(), barbeiro }); setComment(''); setRating(0); reviews.reload(); meus.reload(); q.reload(); window.scrollTo({ top: 0 }); }
    catch (e) { setErro(erroApi(e, 'Não foi possível enviar. Tente de novo.')); }
    finally { setBusy(false); }
  }

  async function apagar(r: any) {
    if (!(await ask({ title: 'Apagar a sua avaliação?', text: 'A nota e o comentário desaparecem do site. Depois pode avaliar outra vez este atendimento.', confirm: 'Apagar', danger: true }))) return;
    try { await api.delete(`/reviews/${r.id}`); notify('Avaliação apagada.'); meus.reload(); reviews.reload(); q.reload(); } catch (e) { notify(erroApi(e, 'Não foi possível apagar. Tente de novo.'), 'bad'); }
  }

  if (enviada) return (
    <ClientShell>
      <section className="relative isolate grid min-h-[calc(100vh-84px)] place-items-center overflow-hidden px-5 py-16 text-center">
        <Guilhoche className="-z-10" cx={200} cy={126} rx={260} ry={92} n={60} opacity={0.13} />
        <div className="max-w-[720px]"><div className="enter flex justify-center"><Estrelas n={enviada.rating} size={30} /></div>
          <h1 className="display enter mt-8 text-[clamp(3.2rem,8vw,6rem)] font-medium leading-[.95]" style={{ animationDelay: '.08s' }}>Obrigado, {nome}.</h1>
          <p role="status" className="enter mt-5 text-lg text-cream/80" style={{ animationDelay: '.14s' }}>A sua avaliação foi enviada{enviada.comment ? '. As mais recentes aparecem no site.' : '.'}</p>
          {enviada.comment && <blockquote className="display enter mx-auto mt-10 max-w-[24ch] break-words text-balance text-[1.7rem] italic leading-snug text-goldHi sm:text-[2.2rem]" style={{ animationDelay: '.2s' }}>«{enviada.comment}»</blockquote>}
          <div className="enter mt-12 flex flex-wrap justify-center gap-3" style={{ animationDelay: '.26s' }}><Link href={linkMarcar({ servico: ultima?.serviceId, barbeiro: enviada.barbeiro?.id })} className="btn-gold !min-h-[56px] !px-8"><CalendarPlus size={14} /> Marcar outra vez</Link><button type="button" onClick={() => { setEnviada(null); setBarberId(''); }} className="btn-ghost !min-h-[56px] !px-8">Ver as minhas avaliações</button></div></div>
      </section>
    </ClientShell>
  );

  return (
    <ClientShell>
      {nada ? <section className="cartao relative isolate grid min-h-[560px] place-items-center overflow-hidden border-b border-gold/25 px-5 py-16 text-center">
        <Guilhoche className="-z-10" cx={450} cy={175} rx={330} ry={120} n={60} viewBox="0 0 900 350" opacity={0.17} />
        <div className="enter max-w-[680px]"><div className="flex justify-center"><Estrelas n={minhas.length ? 5 : 0} size={28} /></div>
          <h1 className="display mt-8 text-balance text-[clamp(2.8rem,6.6vw,5.4rem)] font-medium leading-[.98]">{minhas.length ? 'Já avaliou tudo.' : 'Primeiro, o corte.'}</h1>
          <p className="mt-6 text-lg leading-relaxed text-cream/80">{minhas.length ? 'Obrigado. Depois do próximo atendimento pode dar outra nota.' : 'Pode avaliar depois do seu primeiro atendimento. Assim, todas as opiniões são de quem cá esteve.'}</p>
          <Link href="/cliente/marcar" className="btn-gold mt-10 !min-h-[60px] !px-9 text-[15px]"><CalendarPlus size={14} /> Marcar</Link></div>
      </section> :
      <form onSubmit={send}>
        {/* a nota */}
        <section className="cartao relative isolate overflow-hidden border-b border-gold/25">
          <Guilhoche className="-z-10" cx={450} cy={175} rx={330} ry={120} n={60} viewBox="0 0 900 350" opacity={0.17} />
          <div className="enter mx-auto flex max-w-[1360px] flex-col items-center px-4 py-14 text-center sm:px-8 lg:py-20">
            <h1 className="display text-[clamp(3.2rem,7.5vw,6.6rem)] font-medium leading-[.95]">Como correu?</h1>
            <p className="mt-5 text-cream/80">{ultima ? <>O seu {ultima.service?.name} de {dataCurta(ultima.date)}{ultima.barber?.user?.name ? `, com ${ultima.barber.user.name}` : ''}</> : 'Dê a sua nota ao atendimento.'}</p>
            <div role="radiogroup" aria-label="Classificação" onMouseLeave={() => setSobre(0)} className="mt-10 flex sm:gap-2">{[1, 2, 3, 4, 5].map((n) => { const on = n <= mostra; return (
              <button key={n} type="button" role="radio" aria-checked={n === rating} aria-label={`${n} de 5, ${NOTAS[n]}`} onClick={() => setRating(n)} onMouseEnter={() => setSobre(n)} className="group grid h-[64px] w-[64px] place-items-center rounded-2xl sm:h-[104px] sm:w-[104px]"><span className="transition-transform duration-300 ease-expo" style={{ transform: on ? 'scale(1.06)' : undefined, transitionDelay: on ? `${n * 35}ms` : '0ms' }}><Star size={72} className={`h-[42px] w-[48px] transition-[color,transform] duration-300 ease-expo group-hover:scale-110 sm:h-[66px] sm:w-[74px] ${on ? 'text-gold' : 'text-cream/[.14]'}`} /></span></button>); })}</div>
            <p aria-live="polite" className={`display mt-6 h-12 text-[2rem] italic leading-none sm:text-[2.5rem] ${mostra ? 'text-goldHi' : 'text-cream/35'}`}><span key={mostra} className="preenche inline-block">{mostra ? NOTAS[mostra] : 'Toque numa estrela'}</span></p>
          </div>
        </section>

        <div className="mx-auto grid max-w-[1360px] grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-14 px-4 py-14 sm:px-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:px-12 lg:py-20">
          <div className="min-w-0 space-y-14">
            <fieldset><legend className="display text-[2rem] font-medium leading-tight sm:text-[2.5rem]">Quem o atendeu?</legend>
              <DataState q={q} rows={2} what="os barbeiros" empty={<Empty icon={UserTie} title="Sem barbeiros registados" />}>
                <div role="radiogroup" aria-label="Barbeiro" className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">{!lido && <Rows n={2} />}{porAvaliar.map((b) => { const on = b.id === barberId; return (
                  <button key={b.id} type="button" role="radio" aria-checked={on} onClick={() => setBarberId(b.id)} className={`cartao group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-[22px] border-2 text-left transition-[border-color,opacity] duration-300 ${on ? 'border-gold' : `border-line hover:border-gold/60 ${barberId ? 'opacity-60 hover:opacity-100' : ''}`}`}>
                    <Photo src={b.user?.avatarUrl} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-1000 ease-expo group-hover:scale-105" fallback={<span className="relative h-full w-full"><Guilhoche cx={200} cy={195} rx={150} ry={74} n={44} viewBox="0 0 400 500" opacity={0.34} texto={iniciais(b.user?.name)} /></span>} />
                    <span aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-ink via-ink/75 to-transparent" />{on && <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-gold text-ink"><Check size={13} /></span>}
                    <span className="block p-4 sm:p-5"><span className="display block text-xl font-medium leading-tight sm:text-2xl">{b.user?.name}</span><span className="mt-1 block truncate text-[13px] text-cream/75">{b.specialty || b.title}</span></span></button>); })}</div>
              </DataState></fieldset>
            <div><label htmlFor="opiniao" className="display block text-[2rem] font-medium leading-tight sm:text-[2.5rem]">Conte como foi</label><p className="mt-2 text-sm text-muted">Opcional. No site aparecem o seu primeiro nome e a foto do seu perfil. <Link href="/cliente/perfil" className="link !text-sm">{user?.avatarUrl ? 'Mudar a foto' : 'Juntar foto'}</Link></p>
              <textarea id="opiniao" aria-describedby="opiniao-n" value={comment} onChange={(e) => setComment(e.target.value.slice(0, MAX))} rows={4} placeholder="Escreva aqui. O que mais gostou?" className="display mt-6 block w-full resize-none rounded-[22px] border-2 border-gold/45 bg-card p-6 text-[1.4rem] leading-snug text-cream !outline-none transition-colors placeholder:text-cream/55 hover:border-gold/70 focus:border-gold sm:text-[1.7rem]" />
              <p id="opiniao-n" className="num mt-2 text-right text-sm text-muted">{comment.length} de {MAX}</p></div>
          </div>

          <aside className="lg:sticky lg:top-[116px] lg:self-start"><p className="font-semibold">Pré-visualização</p><p className="mt-1 text-sm text-muted">É assim que vai aparecer no site. Escreve-se em «Conte como foi».</p>
            <figure className="cartao relative isolate mt-4 flex min-h-[330px] flex-col justify-between overflow-hidden rounded-[26px] border border-gold/40 p-7 sm:p-9"><Guilhoche className="-z-10" cx={330} cy={50} rx={170} ry={66} opacity={0.24} viewBox="0 0 400 330" />
              <Estrelas n={rating} size={17} /><blockquote className={`display my-8 max-h-[300px] overflow-hidden break-words text-balance italic leading-snug ${comment.length > 160 ? 'text-xl' : 'text-[1.7rem]'} ${comment ? '' : 'text-cream/30'}`}>{comment ? `«${comment}»` : 'O seu comentário'}</blockquote>
              <figcaption className="flex items-center gap-4 border-t border-gold/20 pt-5"><Avatar name={user?.name} src={user?.avatarUrl} size={54} /><span><span className="font-semibold">{nome}</span><span className="mt-1 block text-sm text-cream/70">{hoje}</span></span></figcaption></figure>
            {!comment && rating > 0 && <p className="mt-3 text-sm text-muted">Sem comentário, a nota conta só para a média do barbeiro.</p>}
            {erro && <div className="mt-5"><Notice tone="bad">{erro}</Notice></div>}
            <button disabled={busy || !barberId || !rating} className="btn-gold mt-6 !min-h-[60px] w-full text-[15px]"><Busy on={busy} text="A enviar">Enviar avaliação <Arrow size={13} /></Busy></button>
            {(!rating || !barberId) && <p className="mt-3 text-center text-sm text-muted">{!rating ? 'Falta escolher a nota.' : 'Falta dizer quem o atendeu.'}</p>}
          </aside>
        </div>
      </form>}

      {(minhas.length > 0 || outras.length > 0) && <section className="border-t border-line bg-panel"><div className="mx-auto grid max-w-[1360px] gap-x-16 gap-y-14 px-4 py-16 sm:px-8 lg:grid-cols-2 lg:px-12">
        {([['As suas avaliações', minhas], ['O que outros dizem', outras]] as [string, any[]][]).filter(([, l]) => l.length).map(([t, l]) => <div key={t}><h2 className="display text-[1.9rem] font-medium">{t}</h2><ul className="mt-6 divide-y divide-line border-t border-line">{l.map((r) => <li key={r.id} className="flex gap-5 py-6"><Avatar name={r.client?.name || user?.name} src={r.client ? r.client.avatarUrl : user?.avatarUrl} size={54} /><div className="min-w-0 flex-1"><Estrelas n={r.rating} />{r.comment && <p className="display mt-3 break-words text-xl italic leading-snug">«{r.comment}»</p>}<p className="mt-3 text-sm text-muted">{meusIds.has(r.id) ? '' : `${r.client?.name?.split(' ')[0]}, `}{dataCurta(r.createdAt)}{r.barber?.user?.name ? `, com ${r.barber.user.name}` : ''}{r.hidden && ', escondida do site pela barbearia'}{noSite.has(r.id) && meusIds.has(r.id) && <Link href="/#avaliacoes" className="link ml-4">Ver no site <Arrow size={10} /></Link>}</p>{meusIds.has(r.id) && <button type="button" onClick={() => apagar(r)} aria-label={`Apagar a avaliação de ${dataCurta(r.createdAt)}`} className="mt-3 inline-flex min-h-[44px] items-center gap-2.5 text-sm font-medium text-cream/75 transition-colors hover:text-bad"><Trash size={12} /> Apagar</button>}</div></li>)}</ul></div>)}
      </div></section>}
      {toast}{dialogo}
    </ClientShell>
  );
}
