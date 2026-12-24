'use client';
import { useState } from 'react';
import { api } from '../../../lib/api';
import { useData } from '../../../lib/use-data';
import { dataCurta, erroApi } from '../../../lib/format';
import { DashShell } from '../../../components/dash-shell';
import { Guilhoche } from '../../../components/guilhoche';
import { Avatar, DataState, Empty, Page, useConfirm, useToast } from '../../../components/ui';
import { Eye, EyeOff, Star } from '../../../components/icons';

const Estrelas = ({ n, size = 15 }: { n: number; size?: number }) => <span className="flex gap-1.5" role="img" aria-label={`${n} de 5`}>{[1, 2, 3, 4, 5].map((k) => <Star key={k} size={size} className={k <= n ? 'text-gold' : 'text-cream/15'} />)}</span>;

export default function GestaoAvaliacoes() {
  const q = useData<any[]>('/reviews/all'); const [filtro, setFiltro] = useState<'todas' | 'site' | 'escondidas' | 'baixas'>('todas');
  const [toast, notify] = useToast(); const [dialogo, ask] = useConfirm(); const [ate, setAte] = useState(24);
  const todas = q.data || [];
  const passa = { todas: () => true, site: (r: any) => !!r.comment && !r.hidden, escondidas: (r: any) => !!r.hidden, baixas: (r: any) => r.rating <= 2 };
  const filtros: [typeof filtro, string][] = [['todas', 'Todas'], ['site', 'No site'], ['escondidas', 'Escondidas'], ['baixas', '1 e 2 estrelas']];
  const lista = todas.filter(passa[filtro]); const media = todas.reduce((s, r) => s + r.rating, 0) / (todas.length || 1);

  async function mudar(r: any) {
    if (!r.hidden && !(await ask({ title: 'Esconder o comentário?', text: `As palavras de ${r.client?.name} deixam de aparecer no site. A nota continua a contar para a média, e pode voltar a mostrar quando quiser.`, confirm: 'Esconder' }))) return;
    try { await api.patch(`/reviews/${r.id}`, { hidden: !r.hidden }); notify(r.hidden ? 'O comentário voltou ao site.' : 'O comentário saiu do site.'); q.reload(); }
    catch (e) { notify(erroApi(e, 'Não foi possível mudar. Tente de novo.'), 'bad'); }
  }
  return (
    <DashShell>
      <Page largo>
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
          <div><h1 className="display text-[clamp(3rem,6.4vw,5.8rem)] font-medium leading-[.95]">Avaliações</h1><p className="mt-4 max-w-[52ch] text-cream/70">O que dizem os clientes atendidos. Pode esconder um comentário ofensivo; a nota conta sempre.</p></div>
          {!!todas.length && <div className="flex items-end gap-5"><p className="fig text-[4.6rem] font-bold leading-[.8] tracking-tighter text-goldHi">{media.toFixed(1)}</p><div><Estrelas n={Math.round(media)} size={17} /><p className="num mt-2 text-sm text-cream/70">em {todas.length} {todas.length === 1 ? 'avaliação' : 'avaliações'}</p></div></div>}
        </header>

        <div role="group" aria-label="Mostrar" className="no-scrollbar -mx-4 mt-10 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">{filtros.map(([k, t]) => { const on = filtro === k; return (
          <button key={k} type="button" aria-pressed={on} onClick={() => { setFiltro(k); setAte(24); }} className={`flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-full border px-5 text-sm font-medium transition-colors duration-300 ${on ? 'border-gold bg-gold text-ink' : 'border-line text-cream/80 hover:border-gold/60 hover:text-goldHi'}`}>{t}<span className={`fig ${on ? 'font-bold' : 'text-gold'}`}>{q.data ? todas.filter(passa[k]).length : '—'}</span></button>); })}</div>

        <div className="mt-7">
          <DataState q={q} what="as avaliações" empty={<Empty icon={Star} title="Ainda não há avaliações">Depois de um atendimento concluído, o cliente pode avaliar na conta dele.</Empty>}>
            {!lista.length ? <p className="grid min-h-[200px] place-items-center rounded-[28px] border border-dashed border-line px-6 text-center text-sm text-muted">{filtro === 'escondidas' ? 'Não há comentários escondidos.' : filtro === 'baixas' ? 'Nenhuma avaliação com 1 ou 2 estrelas.' : 'Ainda não há comentários no site.'}</p> :
            <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{lista.slice(0, ate).map((r, i) => (
              <li key={r.id} className="cartao enter relative isolate flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[26px] border border-gold/30 p-7" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
                <Guilhoche className="-z-10" cx={330} cy={50} rx={170} ry={66} opacity={0.2} viewBox="0 0 400 330" />
                <div><div className="flex min-h-[28px] items-center justify-between gap-4"><Estrelas n={r.rating} size={17} />{r.hidden && <span className="rounded-full border border-warn/50 px-3 py-1 text-[13px] font-medium text-warn">Escondida</span>}</div>
                  {r.comment ? <blockquote className={`display mt-6 break-words italic leading-snug ${r.comment.length > 110 ? 'text-lg' : 'text-[1.55rem]'} ${r.hidden ? 'text-cream/50' : ''}`}>«{r.comment}»</blockquote> : <p className="mt-6 text-cream/60">Só deu a nota, sem comentário.</p>}</div>
                <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-gold/20 pt-5"><div className="flex min-w-0 items-center gap-4"><Avatar name={r.client?.name} src={r.client?.avatarUrl} size={48} /><p className="min-w-0"><span className="block truncate font-semibold">{r.client?.name}</span><span className="num block text-sm text-cream/70">{dataCurta(r.createdAt)}{r.barber?.user?.name ? `, com ${r.barber.user.name}` : ''}</span></p></div>
                  {r.comment && <button type="button" onClick={() => mudar(r)} aria-label={`${r.hidden ? 'Mostrar' : 'Esconder'} o comentário de ${r.client?.name}`} className="btn-ghost btn-sm">{r.hidden ? <><Eye size={13} /> Mostrar no site</> : <><EyeOff size={13} /> Esconder</>}</button>}</div>
              </li>))}</ul>}
            {lista.length > ate && <div className="mt-9 text-center"><button type="button" onClick={() => setAte((n) => n + 24)} className="btn-ghost">Mostrar mais {Math.min(24, lista.length - ate)}</button></div>}
          </DataState>
        </div>
      </Page>
      {toast}{dialogo}
    </DashShell>
  );
}
