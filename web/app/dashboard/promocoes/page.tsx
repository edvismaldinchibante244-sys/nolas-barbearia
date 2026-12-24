'use client';
import { useState } from 'react';
import { api } from '../../../lib/api';
import { agrupar, nomeNoGrupo } from '../../../lib/grupos';
import { partilhaPromocao } from '../../../lib/mensagens';
import { Partilhar } from '../../../components/partilhar';
import { useData } from '../../../lib/use-data';
import { useQueryOnce } from '../../../lib/use-query';
import { dataCurta, erroApi, hojeISO, inteiro, mt } from '../../../lib/format';
import { BotaoFoto } from '../../../components/botao-foto';
import { Guilhoche } from '../../../components/guilhoche';
import { Vale } from '../../../components/vale';
import { DashShell } from '../../../components/dash-shell';
import { Field, FotoZona, Grupo, Rapidos, Switch, Toggle, ValorField } from '../../../components/form';
import { Busy, DataState, Drawer, Empty, Page, useConfirm, useToast } from '../../../components/ui';
import { Calendar, Note, Pencil, Percent, Plus, Tag, Trash, Whatsapp } from '../../../components/icons';

const vazio = { title: '', description: '', discountPct: '', validUntil: '', imageUrl: '', active: true, vipOnly: false, serviceIds: [] as string[] };

const DESCONTOS = ['10', '15', '20', '30', '50'];
const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const daqui = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const fimDoMes = () => { const d = new Date(); return iso(new Date(d.getFullYear(), d.getMonth() + 1, 0)); };
/** «Acaba hoje», «Faltam 3 dias», «Válida até 31/12/2026» */
function validade(q?: string | null) {
  if (!q) return 'Sem data limite';
  const dias = Math.round((Date.parse(q.slice(0, 10)) - Date.parse(hojeISO())) / 864e5);
  return dias < 0 ? `Expirou a ${dataCurta(q)}` : dias === 0 ? 'Acaba hoje' : dias === 1 ? 'Acaba amanhã' : dias <= 14 ? `Faltam ${dias} dias, até ${dataCurta(q)}` : `Válida até ${dataCurta(q)}`;
}

const Escolha = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button type="button" role="checkbox" aria-checked={on} onClick={onClick} className={`min-h-[52px] rounded-full border-2 px-5 text-[15px] font-semibold transition-colors ${on ? 'border-gold bg-gold text-ink' : 'border-[#34322E] text-cream/80 hover:border-gold/60'}`}>{children}</button>
);

export default function Promocoes() {
  const q = useData<any[]>('/promotions'); const servicos = useData<any[]>('/services');
  const [aberto, setAberto] = useState<null | 'novo' | string>(null);
  const [f, setF] = useState(vazio);
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const [toast, notify] = useToast(); const [dialogo, ask] = useConfirm();
  const set = (k: string) => (v: any) => setF((s) => ({ ...s, [k]: v }));
  const novo = () => { setF(vazio); setMsg(''); setAberto('novo'); };
  useQueryOnce('novo', novo);
  const editar = (p: any) => { setF({ title: p.title, description: p.description || '', discountPct: String(p.discountPct), validUntil: p.validUntil ? p.validUntil.slice(0, 10) : '', imageUrl: p.imageUrl || '', active: p.active, vipOnly: !!p.vipOnly, serviceIds: (p.services || []).map((s: any) => s.id) }); setMsg(''); setAberto(p.id); };

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!f.title.trim()) return setMsg('Indique o título da promoção.');
    if (f.serviceIds.length && !inteiro(f.discountPct)) return setMsg('Indique o desconto.');
    if (inteiro(f.discountPct) > 100) return setMsg('O desconto não pode passar de 100%.');
    // gravar um desconto sem serviços parecia dar certo, mas nenhum preço baixava
    if (inteiro(f.discountPct) && !f.serviceIds.length && !(await ask({ title: 'Nenhum preço vai baixar', text: `Não escolheu nenhum serviço para os ${inteiro(f.discountPct)}% de desconto. Volte e escolha-os em «Onde e para quem», ou guarde só como anúncio.`, confirm: 'Guardar só o anúncio' }))) return setMsg('Escolha os serviços em «Onde e para quem».');
    setBusy(true); setMsg('');
    const corpo = { ...f, discountPct: inteiro(f.discountPct), validUntil: f.validUntil ? new Date(f.validUntil).toISOString() : null, imageUrl: f.imageUrl || null };
    try {
      if (aberto === 'novo') await api.post('/promotions', corpo); else await api.patch(`/promotions/${aberto}`, corpo);
      notify(aberto === 'novo' ? 'Promoção criada.' : 'Promoção atualizada.'); setAberto(null); q.reload();
    } catch (e) { setMsg(erroApi(e, 'Não foi possível guardar a promoção.')); }
    finally { setBusy(false); }
  }
  const alternar = async (p: any) => { try { await api.patch(`/promotions/${p.id}`, { active: !p.active }); q.reload(); notify(p.active ? `«${p.title}» saiu do site.` : `«${p.title}» está no site.`); } catch (e) { notify(erroApi(e, 'Não foi possível alterar.'), 'bad'); } };
  async function remover(p: any) {
    if (!(await ask({ title: 'Remover promoção', text: `«${p.title}» será apagada de forma definitiva.`, confirm: 'Remover', danger: true }))) return;
    try { await api.delete(`/promotions/${p.id}`); q.reload(); notify('Promoção removida.'); } catch (e) { notify(erroApi(e, 'Não foi possível remover.'), 'bad'); }
  }
  async function mudarFoto(p: any, imageUrl: string) {
    try { await api.patch(`/promotions/${p.id}`, { imageUrl }); notify(`Foto de «${p.title}» guardada.`); q.reload(); } catch (e) { notify(erroApi(e, 'A foto não ficou guardada.'), 'bad'); }
  }
  const casa = useData<any>('/settings'); const [aPartilhar, setAPartilhar] = useState<any | null>(null); const partilhar = setAPartilhar;
  const expirou = (p: any) => p.validUntil && p.validUntil.slice(0, 10) < hojeISO();
  const todas = q.data || []; const noSite = todas.filter((p) => p.active && !expirou(p)), guardadas = todas.filter((p) => !noSite.includes(p));
  const d = Math.min(100, inteiro(f.discountPct));

  const nServ = servicos.data?.length || 0;
  /** Um grupo inteiro diz-se pelo nome do grupo, em vez de repetir os serviços todos. */
  const emGrupos = (l: any[]) => { const ids = new Set(l.map((s) => s.id)); const g = agrupar(servicos.data || []).flatMap(([nome, x]) => { const t = x.filter((s: any) => ids.has(s.id)); return t.length === x.length && x.length > 1 ? [`${nome} (todos)`] : t.map((s: any) => s.name); }); return (g.length ? g : l.map((s) => s.name)).join(' · '); };
  const onde = (p: any) => { const l = p.services || []; return !l.length ? 'Só anunciada. Escolha os serviços em Editar para o desconto entrar sozinho.' : `${p.vipOnly ? 'Clientes VIP, em ' : 'Entra sozinho em '}${l.length >= nServ && nServ > 1 ? 'todos os serviços' : emGrupos(l)}`; };
  const exemplo = servicos.data?.find((s) => f.serviceIds.includes(s.id)); const base = exemplo?.priceMt || 1000;

  const vale = (p: any, i: number) => { const on = noSite.includes(p); const bt = `inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors duration-300 ${on ? 'border-ink/50 hover:border-ink hover:bg-ink hover:text-goldHi' : 'border-gold/35 text-cream hover:border-gold hover:text-goldHi'}`; const ic = `${bt} !px-0 w-11 justify-center`; return (
    <li key={p.id} className="enter" style={{ animationDelay: `${Math.min(i, 6) * 90}ms` }}>
      <Vale pct={p.discountPct} titulo={p.title} texto={p.description} validade={validade(p.validUntil)} foto={p.imageUrl} ligado={on} onde={onde(p)}>
        <div className="flex flex-wrap items-center gap-2">
          {expirou(p) ? <button type="button" onClick={() => editar(p)} className="btn-gold !rounded-full"><Calendar size={13} /> Dar nova data</button>
            : <span className="flex min-h-[44px] items-center gap-3 rounded-full bg-ink pl-5 pr-2 text-sm font-semibold text-cream">{on ? 'No site' : 'Desligada'}<Switch on={p.active} onClick={() => alternar(p)} label={`${p.title} ativa`} /></span>}
          <button type="button" onClick={() => editar(p)} aria-label={`Editar ${p.title}`} className={bt}><Pencil size={12} /> Editar</button>
          {on && <button type="button" onClick={() => partilhar(p)} aria-label={`Partilhar ${p.title}`} className={bt}><Whatsapp size={15} /> Partilhar</button>}
          {!p.imageUrl && !on && <BotaoFoto nome={p.title} tem={false} onFoto={(url) => mudarFoto(p, url)} onErro={(m) => notify(m, 'bad')} />}
          {p.imageUrl && <BotaoFoto nome={p.title} tem onFoto={(url) => mudarFoto(p, url)} onErro={(m) => notify(m, 'bad')} />}
          <button type="button" onClick={() => remover(p)} aria-label={`Remover ${p.title}`} title="Remover" className={`${ic} md:ml-auto`}><Trash size={13} /></button>
        </div>
      </Vale>
    </li>); };
  const grupo = (t: string, l: any[]) => !!l.length && <section className="mt-14 first:mt-12"><h2 className="display text-[1.9rem] font-medium">{t}</h2><ul className="mt-6 space-y-6">{l.map(vale)}</ul></section>;

  return (
    <DashShell>
      <Page largo>
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
          <div><h1 className="display text-[clamp(3rem,6.4vw,5.8rem)] font-medium leading-[.95]">Promoções</h1><p className="mt-4 text-cream/70">Vales de ouro estão no site. Os apagados estão guardados.</p></div>
          {!!todas.length && <dl className="flex gap-9 sm:gap-12">{([[noSite.length, 'no site'], [guardadas.length, guardadas.length === 1 ? 'guardada' : 'guardadas']] as [number, string][]).map(([v, k]) => <div key={k} className="flex flex-col-reverse justify-end"><dt className="mt-1.5 text-[13px] text-muted">{k}</dt><dd className="fig text-[2.1rem] font-semibold leading-none tracking-tight">{v}</dd></div>)}</dl>}
        </header>
        <DataState q={q} what="as promoções" empty={<div className="surface mt-12"><Empty icon={Tag} title="Ainda não há promoções" action={<button onClick={novo} className="btn-gold btn-sm">Criar a primeira</button>}>Crie um vale e ele aparece logo no site.</Empty></div>}>
          <div>
            {!noSite.length && <p className="mt-10 rounded-[24px] border border-gold/40 bg-gold/[.07] px-6 py-5 leading-relaxed"><strong className="font-semibold">Nenhuma promoção está no site.</strong> <span className="text-cream/75">Ligue uma no interruptor e ela acende.</span></p>}
            {grupo('No site agora', noSite)}
            {grupo('Guardadas', guardadas)}
            <button type="button" onClick={novo} className={`group relative isolate mt-8 flex min-h-[180px] w-full flex-wrap items-center gap-x-10 gap-y-6 overflow-hidden rounded-[28px] p-7 text-left transition-colors duration-500 sm:p-10 ${noSite.length ? 'border-2 border-dashed border-gold/50 hover:border-gold hover:bg-gold/[.07]' : 'bg-gold text-ink hover:bg-goldHi'}`}>
              {!noSite.length && <Guilhoche className="-z-10 !text-ink" cx={690} cy={60} rx={170} ry={70} n={46} viewBox="0 0 800 200" opacity={0.36} />}
              <span className={`grid h-20 w-20 shrink-0 place-items-center rounded-full transition-transform duration-700 ease-expo group-hover:rotate-90 ${noSite.length ? 'bg-gold text-ink' : 'bg-ink text-goldHi'}`}><Plus size={24} /></span>
              <span><span className={`display block text-[clamp(2.2rem,4.6vw,4rem)] font-medium leading-none ${noSite.length ? 'text-goldHi' : ''}`}>Nova promoção</span><span className={`mt-3 block text-[15px] ${noSite.length ? 'text-cream/70' : ''}`}>Escolha o desconto, a data e o nome.</span></span>
            </button>
          </div>
        </DataState>
      </Page>
      {aberto && (
        <Drawer title={aberto === 'novo' ? 'Nova promoção' : 'Editar promoção'} onClose={() => setAberto(null)} onSubmit={guardar} erro={msg} nota={f.active ? 'Pré-visualização' : 'Guardada, fora do site'}
          lado={<div className="w-full max-w-[640px]"><Vale coluna pct={d} titulo={f.title.trim() || 'Título da promoção'} texto={f.description} validade={validade(f.validUntil)} foto={f.imageUrl} ligado={f.active} onde={!f.serviceIds.length ? 'Só anunciada. Escolha os serviços para o desconto entrar sozinho.' : onde({ vipOnly: f.vipOnly, services: (servicos.data || []).filter((s) => f.serviceIds.includes(s.id)) })} />
            {!!d && <p className="num mt-9 text-center text-lg text-cream/85">{exemplo ? `${exemplo.name}: em vez de ${mt(base)}` : `Num serviço de ${mt(base)}`}, o cliente paga <strong className="font-semibold text-goldHi">{mt((base * (100 - d)) / 100)}</strong>.</p>}</div>}
          footer={<><button type="button" onClick={() => setAberto(null)} className="btn-ghost">Cancelar</button><button disabled={busy} className="btn-gold"><Busy on={busy}>{aberto === 'novo' ? 'Criar promoção' : 'Guardar alterações'}</Busy></button></>}>
          <Grupo titulo="O vale">
            <Field nobre label="Título" value={f.title} onChange={set('title')} placeholder="Corte e barba com 20% de desconto" />
            <Field icon={Note} label="Descrição" value={f.description} onChange={set('description')} placeholder="Só esta semana, de terça a quinta" />
          </Grupo>
          <Grupo titulo="O desconto">
            <ValorField unidade="%" label="Desconto (%)" value={f.discountPct} onChange={set('discountPct')} />
            <Rapidos label="Descontos habituais" options={DESCONTOS.map((x) => [`${x}%`, x])} value={f.discountPct} onChange={set('discountPct')} />
          </Grupo>
          <Grupo titulo="Onde e para quem" texto={f.serviceIds.length ? 'O preço baixa sozinho na marcação e no pagamento.' : 'Falta escolher os serviços. Sem eles, nenhum preço baixa.'}>
            <div role="group" aria-label="Em que serviços entra o desconto">
            {nServ > 1 && <Escolha on={f.serviceIds.length === nServ} onClick={() => set('serviceIds')(f.serviceIds.length === nServ ? [] : servicos.data!.map((s) => s.id))}>Todos os serviços</Escolha>}
            {agrupar(servicos.data || []).map(([g, l]) => { const ids: string[] = l.map((s: any) => s.id), n = ids.filter((x) => f.serviceIds.includes(x)).length, tudo = n === ids.length; const outros = f.serviceIds.filter((x) => !ids.includes(x)); return (
              <div key={g} role="group" aria-label={g} className="mt-6 border-t border-line pt-5"><div className="flex min-h-[44px] flex-wrap items-center justify-between gap-x-4"><p className="font-semibold">{g} <span className="num ml-1 font-normal text-muted">{n} de {ids.length}</span></p>
                {ids.length > 1 && <button type="button" onClick={() => set('serviceIds')(tudo ? outros : [...outros, ...ids])} aria-label={`${tudo ? 'Tirar' : 'Escolher'} todos: ${g}`} className="link min-h-[44px]">{tudo ? 'Tirar todos' : 'Escolher todos'}</button>}</div>
                <div className="mt-2 flex flex-wrap gap-2">{l.map((s: any) => { const on = f.serviceIds.includes(s.id); return <Escolha key={s.id} on={on} onClick={() => set('serviceIds')(on ? f.serviceIds.filter((x) => x !== s.id) : [...f.serviceIds, s.id])}>{nomeNoGrupo(s.name)}</Escolha>; })}</div></div>); })}
            </div>
            <Toggle on={f.vipOnly} onClick={() => set('vipOnly')(!f.vipOnly)} label="Só para clientes VIP" hint="Os VIP escolhem-se na página Clientes" />
          </Grupo>
          <Grupo titulo="Até quando">
            <Field icon={Calendar} label="Válida até" type="date" value={f.validUntil} onChange={set('validUntil')} />
            <Rapidos label="Datas rápidas" options={[['7 dias', daqui(7)], ['Fim do mês', fimDoMes()], ['Sem limite', '']]} value={f.validUntil} onChange={set('validUntil')} />
          </Grupo>
          <Grupo titulo="No site">
            <FotoZona label="Imagem" value={f.imageUrl} onChange={set('imageUrl')} texto="Opcional. Aparece ao lado do vale na página inicial." />
            <Toggle on={f.active} onClick={() => set('active')(!f.active)} label="Ativa" hint="Visível no site" />
          </Grupo>
        </Drawer>
      )}
      {aPartilhar && !casa.loading && <Partilhar {...partilhaPromocao(aPartilhar, servicos.data, casa.data)} onClose={() => setAPartilhar(null)} />}
      {toast}{dialogo}
    </DashShell>
  );
}
