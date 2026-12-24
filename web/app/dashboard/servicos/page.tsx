'use client';
import { useState } from 'react';
import type { Service } from '@royal-cut/types';
import { api } from '../../../lib/api';
import { useData } from '../../../lib/use-data';
import { tempo } from '../../../lib/agenda';
import { GRUPOS, grupoDe } from '../../../lib/grupos';
import { useQueryOnce } from '../../../lib/use-query';
import { erroApi, inteiro, mt } from '../../../lib/format';
import { BotaoFoto } from '../../../components/botao-foto';
import { DashShell } from '../../../components/dash-shell';
import { Guilhoche } from '../../../components/guilhoche';
import { Photo } from '../../../components/photo';
import { Contador, Escolhas, Field, FotoZona, Grupo, Rapidos, SearchField, Switch, Toggle, ValorField } from '../../../components/form';
import { Busy, DataState, Drawer, Empty, Page, useConfirm, useToast } from '../../../components/ui';
import { Clock, Coins, Note, Pencil, Plus, Scissors, Tag, Trash } from '../../../components/icons';

const vazio = { name: '', description: '', priceMt: '', durationMin: '30', category: GRUPOS[0], imageUrl: '', active: true };

const DURACOES = ['30', '45', '60', '90'];
const VOLTAS = [52, 78, 34, 64];
/** o cartão «Novo serviço» ocupa o que sobra na última linha */
const RESTO_2 = ['md:col-span-2', 'md:col-span-1'], RESTO_3 = ['xl:col-span-3', 'xl:col-span-2', 'xl:col-span-1'];

export default function GestaoServicos() {
  const top = useData<any[]>('/stats/top-services', (d) => d.items);
  const [filtro, setFiltro] = useState<'todos' | 'visiveis' | 'escondidos' | 'semfoto'>('todos');
  const q = useData<Service[]>('/services/all');
  const [aberto, setAberto] = useState<null | 'novo' | string>(null);
  const [f, setF] = useState(vazio);
  const [termo, setTermo] = useState('');
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const [toast, notify] = useToast(); const [dialogo, ask] = useConfirm();
  const set = (k: string) => (v: any) => setF((s) => ({ ...s, [k]: v }));

  const novo = () => { setF(vazio); setMsg(''); setAberto('novo'); };
  useQueryOnce('novo', novo);
  const editar = (s: any) => { setF({ name: s.name, description: s.description || '', priceMt: String(s.priceMt), durationMin: String(s.durationMin ?? 30), category: grupoDe(s), imageUrl: s.imageUrl || '', active: s.active }); setMsg(''); setAberto(s.id); };

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim()) return setMsg('Indique o nome do serviço.');
    if (!inteiro(f.priceMt)) return setMsg('Indique o preço em meticais.');
    setBusy(true); setMsg('');
    const corpo = { name: f.name.trim(), description: f.description, priceMt: inteiro(f.priceMt), durationMin: inteiro(f.durationMin) || 30, category: f.category || GRUPOS[0], imageUrl: f.imageUrl || null, active: f.active };
    try {
      if (aberto === 'novo') await api.post('/services', corpo); else await api.patch(`/services/${aberto}`, corpo);
      notify(aberto === 'novo' ? 'Serviço adicionado.' : 'Serviço atualizado.'); setAberto(null); q.reload();
    } catch (e) { setMsg(erroApi(e, 'Não foi possível guardar. Entre como proprietário e tente de novo.')); }
    finally { setBusy(false); }
  }
  async function alternar(s: Service) {
    try { await api.patch(`/services/${s.id}`, { active: !s.active }); q.reload(); notify(s.active ? `${s.name} deixou de estar visível.` : `${s.name} está visível para marcação.`); }
    catch (e) { notify(erroApi(e, 'Não foi possível alterar o serviço.'), 'bad'); }
  }
  async function remover(s: Service) {
    if (!(await ask({ title: 'Remover serviço', text: `«${s.name}» será apagado de forma definitiva. Para o esconder sem perder nada, desative-o.`, confirm: 'Remover', danger: true }))) return;
    try { await api.delete(`/services/${s.id}`); q.reload(); notify('Serviço removido.'); }
    catch { notify('Este serviço já tem marcações e não pode ser apagado. Desative-o em vez disso.', 'bad'); }
  }
  const todos = q.data || []; const visiveis = todos.filter((s) => s.active);
  const passa = { todos: () => true, visiveis: (s: Service) => !!s.active, escondidos: (s: Service) => !s.active, semfoto: (s: Service) => !s.imageUrl };
  const filtros: [typeof filtro, string][] = [['todos', 'Todos'], ['visiveis', 'No site'], ['escondidos', 'Escondidos'], ['semfoto', 'Sem foto']];
  const pedidos = (s: Service) => top.data?.find((t) => t.name === s.name)?.count || 0;
  const maisPedido = top.data?.[0]?.name;
  async function mudarFoto(s: any, imageUrl: string) {
    try { await api.patch(`/services/${s.id}`, { imageUrl }); notify(`Foto de «${s.name}» publicada.`); q.reload(); } catch (e) { notify(erroApi(e, 'A foto não ficou guardada.'), 'bad'); }
  }
  const lista = (q.data || []).filter((s) => passa[filtro](s) && `${s.name} ${grupoDe(s)}`.toLowerCase().includes(termo.trim().toLowerCase()));

  return (
    <DashShell>
      <Page largo>
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
          <div><h1 className="display text-[clamp(3rem,6.4vw,5.8rem)] font-medium leading-[.95]">Serviços</h1><p className="mt-4 text-cream/70">O que os clientes podem marcar, com preço e duração.</p></div>
          {!!visiveis.length && <dl className="flex gap-9 sm:gap-12">{[[String(visiveis.length), 'no site'], [mt(Math.min(...visiveis.map((s) => s.priceMt))), 'o mais barato'], [mt(Math.max(...visiveis.map((s) => s.priceMt))), 'o mais caro']].map(([v, t]) => <div key={t} className="flex flex-col-reverse"><dt className="mt-1.5 text-[13px] text-muted">{t}</dt><dd className="fig whitespace-nowrap text-[1.5rem] font-semibold leading-none tracking-tight sm:text-[2.1rem]">{v}</dd></div>)}</dl>}
        </header>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label="Mostrar" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">{filtros.map(([k, t]) => { const n = todos.filter(passa[k]).length, on = filtro === k; return (
            <button key={k} type="button" aria-pressed={on} onClick={() => setFiltro(k)} className={`flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-full border px-5 text-sm font-medium transition-colors duration-300 ${on ? 'border-gold bg-gold text-ink' : 'border-line text-cream/80 hover:border-gold/60 hover:text-goldHi'}`}>{t}<span className={`fig ${on ? 'font-bold' : 'text-gold'}`}>{q.data ? n : '—'}</span></button>); })}</div>
          <SearchField label="Procurar serviço" value={termo} onChange={setTermo} />
        </div>

        <div className="mt-7">
          <DataState q={q} what="os serviços" empty={<Empty icon={Scissors} title="Ainda não há serviços" action={<button onClick={novo} className="btn-gold btn-sm">Adicionar o primeiro</button>}>Os serviços ativos aparecem no site e na marcação.</Empty>}>
            <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {lista.map((s, i) => (
                <li key={s.id} className="enter group relative isolate flex min-h-[470px] flex-col justify-between overflow-hidden rounded-[28px] border border-gold/25 transition-colors duration-500 hover:border-gold/70" style={{ animationDelay: `${Math.min(i, 8) * 70}ms` }}>
                  <div className={`cartao absolute inset-0 -z-10 transition-[filter,opacity] duration-700 ${s.active ? '' : 'opacity-50 grayscale'}`}>
                    <Photo src={s.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_22%] transition-transform duration-1000 ease-expo group-hover:scale-105" fallback={<Guilhoche cx={200} cy={186} rx={150} ry={VOLTAS[i % 4]} n={44} viewBox="0 0 400 470" opacity={0.6} />} />
                    <div className="absolute inset-x-0 bottom-0 h-[78%] bg-gradient-to-t from-ink via-ink/85 to-transparent" />
                    {s.imageUrl && <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/70 to-transparent" />}
                  </div>
                  <div className="flex items-start justify-between gap-3 p-5">
                    <BotaoFoto nome={s.name} tem={!!s.imageUrl} onFoto={(url) => mudarFoto(s, url)} onErro={(m) => notify(m, 'bad')} />
                    <span className="flex min-h-[44px] items-center gap-3 rounded-full bg-ink/75 pl-4 pr-2 text-[13px] font-medium backdrop-blur">{s.active ? 'No site' : 'Escondido'}<Switch on={!!s.active} onClick={() => alternar(s)} label={`${s.name} visível para clientes`} /></span>
                  </div>
                  <div className="p-6 sm:p-7">
                    <p className="mb-2 text-sm font-medium text-goldHi">{grupoDe(s)}</p>
                    {pedidos(s) > 0 && <p className="num mb-3 text-[13px] text-goldHi">{s.name === maisPedido ? 'O mais pedido, ' : ''}{pedidos(s)} {pedidos(s) === 1 ? 'marcação' : 'marcações'}</p>}
                    <h2 className="display text-balance text-[2.2rem] font-medium leading-[1.02]">{s.name}</h2>
                    <p className="mt-2.5 line-clamp-2 text-[15px] leading-relaxed text-cream/75">{s.description || 'Sem descrição.'}</p>
                    <div className="mt-5 flex items-end justify-between gap-3 border-t border-gold/30 pt-5">
                      <div><p className="fig whitespace-nowrap text-[1.75rem] font-bold leading-none tracking-tight text-goldHi">{mt(s.priceMt)}</p><p className="num mt-2 flex items-center gap-2 text-[13px] text-cream/75"><Clock size={11} className="text-gold" />{tempo(s.durationMin)}</p></div>
                      <div className="flex gap-2"><button type="button" onClick={() => editar(s)} aria-label={`Editar ${s.name}`} className="btn border border-cream/25 bg-ink/50 !px-4 text-cream hover:border-gold hover:text-goldHi"><Pencil size={12} /> Editar</button><button type="button" onClick={() => remover(s)} aria-label={`Remover ${s.name}`} title="Remover" className="icon-btn !h-11 !w-11 !border-cream/25 bg-ink/50 hover:!border-bad/60 hover:!text-bad"><Trash size={13} /></button></div>
                    </div>
                  </div>
                </li>
              ))}
              {!lista.length && <li className="grid min-h-[200px] place-items-center rounded-[28px] border border-dashed border-line px-6 text-center text-sm text-muted md:col-span-2 xl:col-span-3">{termo ? `Nenhum serviço corresponde a «${termo}».` : filtro === 'semfoto' ? 'Todos os serviços têm foto.' : filtro === 'escondidos' ? 'Não há serviços escondidos.' : 'Nenhum serviço está visível no site.'}</li>}
              <li className={`${RESTO_2[lista.length % 2]} ${RESTO_3[lista.length % 3]}`}>
                <button type="button" onClick={novo} className="group relative isolate flex h-full min-h-[220px] w-full flex-col justify-between gap-10 overflow-hidden rounded-[28px] bg-gold p-7 text-left text-ink transition-colors duration-500 hover:bg-goldHi sm:p-9">
                  <Guilhoche className="-z-10 !text-ink" cx={330} cy={60} rx={170} ry={70} n={46} viewBox="0 0 400 252" opacity={0.4} />
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-ink text-goldHi transition-transform duration-700 ease-expo group-hover:rotate-90"><Plus size={20} /></span>
                  <span><span className="display block text-[clamp(2.2rem,4vw,3.4rem)] font-medium leading-none">Novo serviço</span><span className="mt-3 block max-w-sm text-[15px] leading-relaxed">Junte o nome, o preço e uma foto. Fica logo pronto para marcar.</span></span>
                </button>
              </li>
            </ul>
          </DataState>
        </div>
      </Page>
      {aberto && (
        <Drawer title={aberto === 'novo' ? 'Novo serviço' : 'Editar serviço'} onClose={() => setAberto(null)} onSubmit={guardar} erro={msg}
          nota={f.active ? 'Pré-visualização' : 'Escondido do site'}
          lado={<div className="w-full max-w-[520px]">
            <div className="relative isolate overflow-hidden rounded-[32px] bg-gold p-9 text-ink"><Guilhoche className="-z-10 !text-ink" cx={330} cy={70} rx={170} ry={70} n={46} viewBox="0 0 400 520" opacity={0.4} />
              <span className="arco cartao relative block aspect-[4/5] w-[min(260px,32vh)] overflow-hidden border-2 border-ink"><Photo src={f.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" fallback={<span className="relative grid h-full w-full place-items-center"><Guilhoche cx={100} cy={118} rx={88} ry={44} n={30} viewBox="0 0 200 250" opacity={0.6} /><Scissors size={26} className="relative text-goldHi" /></span>} /></span>
              <p className="display mt-7 break-words text-[clamp(2.2rem,3.6vw,3.4rem)] font-medium leading-none">{f.name.trim() || 'Nome do serviço'}</p>
              {f.description && <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed">{f.description}</p>}
              <p className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t-2 border-ink/80 pt-5"><span className="fig text-[2.2rem] font-bold leading-none tracking-tight">{mt(inteiro(f.priceMt))}</span><span className="num flex items-center gap-2 text-[15px] font-medium"><Clock size={13} />{inteiro(f.durationMin) || 30} min</span></p>
            </div></div>}
          footer={<><button type="button" onClick={() => setAberto(null)} className="btn-ghost">Cancelar</button><button disabled={busy} className="btn-gold"><Busy on={busy}>{aberto === 'novo' ? 'Adicionar serviço' : 'Guardar alterações'}</Busy></button></>}>
          <Grupo titulo="O serviço">
            <FotoZona arco value={f.imageUrl} onChange={set('imageUrl')} texto="Uma foto sua deste trabalho. Fica melhor ao alto." />
            <Field nobre label="Nome" value={f.name} onChange={set('name')} placeholder="Corte moderno" />
            <Escolhas label="Grupo" value={f.category} onChange={set('category')} options={GRUPOS} hint="Onde aparece na tabela de preços." />
            <Field icon={Note} label="Descrição" value={f.description} onChange={set('description')} placeholder="Corte com acabamento à navalha" />
          </Grupo>
          <Grupo titulo="Preço e tempo" texto="A duração define quantas horas livres os clientes veem.">
            <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2"><ValorField label="Preço (MT)" value={f.priceMt} onChange={set('priceMt')} />
              <Contador label="Duração (min)" value={f.durationMin} onChange={set('durationMin')} passo={15} min={15} unidade="min" /></div>
            <Rapidos label="Durações habituais" options={DURACOES.map((d) => [`${d} min`, d])} value={f.durationMin} onChange={set('durationMin')} />
          </Grupo>
          <Grupo titulo="No site"><Toggle on={f.active} onClick={() => set('active')(!f.active)} label="Visível para clientes" hint="Aparece no site e na marcação" /></Grupo>
        </Drawer>
      )}
      {toast}{dialogo}
    </DashShell>
  );
}
