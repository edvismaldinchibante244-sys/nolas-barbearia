'use client';
import { useState } from 'react';
import { api } from '../../../lib/api';
import { useData } from '../../../lib/use-data';
import { useQueryOnce } from '../../../lib/use-query';
import { erroApi, inteiro, mt } from '../../../lib/format';
import { BotaoFoto } from '../../../components/botao-foto';
import { Guilhoche } from '../../../components/guilhoche';
import { NaPrateleira, Tabua } from '../../../components/prateleira';
import { DashShell, STOCK_BAIXO } from '../../../components/dash-shell';
import { Contador, Escolhas, Field, FotoZona, Grupo, SearchField, Toggle, ValorField } from '../../../components/form';
import { Badge, Busy, DataState, Drawer, Empty, Page, useConfirm, useToast } from '../../../components/ui';
import { Box, Coins, Minus, Pencil, Plus, Tag, Trash, Wallet } from '../../../components/icons';

const vazio = { name: '', category: 'Higiene', quantity: '', costMt: '', priceMt: '', imageUrl: '', trackStock: true };

export default function Stock() {
  const q = useData<any[]>('/products');
  const [aberto, setAberto] = useState<null | 'novo' | string>(null);
  const [f, setF] = useState(vazio);
  const [termo, setTermo] = useState('');
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const [toast, notify] = useToast(); const [dialogo, ask] = useConfirm();
  const [filtro, setFiltro] = useState('todos');
  const set = (k: string) => (v: any) => setF((s) => ({ ...s, [k]: v }));
  const novo = () => { setF(vazio); setMsg(''); setAberto('novo'); };
  useQueryOnce('novo', novo);
  const editar = (p: any) => { setF({ name: p.name, category: p.category, quantity: String(p.quantity), costMt: String(p.costMt), priceMt: String(p.priceMt), imageUrl: p.imageUrl || '', trackStock: p.trackStock }); setMsg(''); setAberto(p.id); };

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim()) return setMsg('Indique o nome do produto.');
    setBusy(true); setMsg('');
    const corpo = { ...f, quantity: inteiro(f.quantity), costMt: inteiro(f.costMt), priceMt: inteiro(f.priceMt), imageUrl: f.imageUrl || null };
    try {
      if (aberto === 'novo') await api.post('/products', corpo); else await api.patch(`/products/${aberto}`, corpo);
      notify(aberto === 'novo' ? 'Produto adicionado.' : 'Produto atualizado.'); setAberto(null); q.reload();
    } catch (e) { setMsg(erroApi(e, 'Não foi possível guardar o produto.')); }
    finally { setBusy(false); }
  }
  async function ajustar(p: any, d: number) {
    const quantity = Math.max(0, p.quantity + d);
    q.setData((l) => l && l.map((x) => (x.id === p.id ? { ...x, quantity } : x)));
    try { await api.patch(`/products/${p.id}`, { quantity }); } catch (e) { notify(erroApi(e, 'A quantidade não foi guardada.'), 'bad'); q.reload(); }
  }
  async function mudarFoto(p: any, imageUrl: string) {
    try { await api.patch(`/products/${p.id}`, { imageUrl }); notify(`Foto de «${p.name}» guardada.`); q.reload(); } catch (e) { notify(erroApi(e, 'A foto não ficou guardada.'), 'bad'); }
  }
  async function remover(p: any) {
    if (!(await ask({ title: 'Remover produto', text: `«${p.name}» será apagado do stock de forma definitiva.`, confirm: 'Remover', danger: true }))) return;
    try { await api.delete(`/products/${p.id}`); q.reload(); notify('Produto removido.'); } catch (e) { notify(erroApi(e, 'Não foi possível remover o produto.'), 'bad'); }
  }
  const items = q.data || [];
  const baixo = (p: any) => p.trackStock && p.quantity <= STOCK_BAIXO;
  const categorias = [...new Set(items.map((p) => p.category as string))].sort((a, b) => a.localeCompare(b));
  const filtros: [string, string, number][] = [['todos', 'Todos', items.length], ['repor', 'A repor', items.filter(baixo).length], ...categorias.map((c) => [`c:${c}`, c, items.filter((p) => p.category === c).length] as [string, string, number])];
  const ativo = filtros.some(([k]) => k === filtro) ? filtro : 'todos';
  const t = termo.trim().toLowerCase();
  const lista = items.filter((p) => (ativo === 'todos' || (ativo === 'repor' ? baixo(p) : p.category === ativo.slice(2))) && `${p.name} ${p.category}`.toLowerCase().includes(t));
  const compra = items.reduce((s, p) => s + p.quantity * p.costMt, 0), venda = items.reduce((s, p) => s + p.quantity * p.priceMt, 0), ganho = venda - compra;
  const unidades = items.reduce((s, p) => s + p.quantity, 0), repor = items.filter(baixo).length;
  const margem = inteiro(f.priceMt) - inteiro(f.costMt);

  return (
    <DashShell>
      <Page largo>
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
          <div><h1 className="display text-[clamp(3rem,6.4vw,5.8rem)] font-medium leading-[.95]">Stock</h1><p className="mt-4 text-cream/70">O que está na prateleira da casa.</p></div>
          {!!items.length && <dl className="flex gap-9 sm:gap-12">{([[items.length, items.length === 1 ? 'produto' : 'produtos'], [unidades, 'unidades'], [repor, 'a repor']] as [number, string][]).map(([v, k]) => <div key={k} className="flex flex-col-reverse justify-end"><dt className="mt-1.5 text-[13px] text-muted">{k}</dt><dd className={`fig text-[2.1rem] font-semibold leading-none tracking-tight ${k === 'a repor' && v ? 'text-bad' : ''}`}>{v}</dd></div>)}</dl>}
        </header>

        {!!items.length && (
          <section aria-label="Valor do stock" className="group relative isolate mt-10 grid items-end gap-x-14 gap-y-8 overflow-hidden rounded-[28px] bg-gold p-7 text-ink sm:p-9 lg:grid-cols-[auto_minmax(0,1fr)]">
            <Guilhoche className="-z-10 !text-ink" cx={700} cy={20} rx={170} ry={70} n={46} viewBox="0 0 800 200" opacity={0.36} />
            <div><p className="text-[15px] font-semibold">{ganho >= 0 ? 'Se vender tudo, ganha' : 'Se vender tudo, perde'}</p><p className="fig mt-3 whitespace-nowrap text-[clamp(2.7rem,5.6vw,4.6rem)] font-bold leading-[.9] tracking-tighter">{Math.abs(ganho).toLocaleString('pt-PT')} <span className="text-[.42em] tracking-tight">MT</span></p></div>
            <div className="lg:max-w-[620px]">
              <div aria-hidden className="flex h-4 overflow-hidden rounded-full border-2 border-ink"><span className="bg-ink transition-[width] duration-1000 ease-expo" style={{ width: `${venda ? Math.min(100, (compra / venda) * 100) : 0}%` }} /></div>
              <dl className="mt-4 flex justify-between gap-6 text-[15px]"><div><dt>Pagou por ele</dt><dd className="fig mt-0.5 text-xl font-bold">{mt(compra)}</dd></div><div className="text-right"><dt>Vende por</dt><dd className="fig mt-0.5 text-xl font-bold">{mt(venda)}</dd></div></dl>
            </div>
          </section>
        )}

        <div className="mt-9 flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label="Mostrar" className="no-scrollbar -mx-4 flex max-w-[100vw] gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">{filtros.map(([k, nome, n]) => { const on = ativo === k; return (
            <button key={k} type="button" aria-pressed={on} onClick={() => setFiltro(k)} className={`flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-full border px-5 text-sm font-medium transition-colors duration-300 ${on ? 'border-gold bg-gold text-ink' : 'border-line text-cream/80 hover:border-gold/60 hover:text-goldHi'}`}>{nome}<span className={`fig ${on ? 'font-bold' : k === 'repor' && n ? 'text-bad' : 'text-gold'}`}>{q.data ? n : '—'}</span></button>); })}</div>
          <SearchField label="Procurar produto" value={termo} onChange={setTermo} />
        </div>

        <div className="mt-6">
          <DataState q={q} what="os produtos" empty={<Empty icon={Box} title="Ainda não há produtos" action={<button onClick={novo} className="btn-gold btn-sm">Adicionar o primeiro</button>}>Junte o que usa e o que vende na barbearia.</Empty>}>
            <ul className="grid gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
              {lista.map((p, i) => { const mau = baixo(p), lucro = p.priceMt - p.costMt; return (
                <li key={p.id} className="enter group flex flex-col" style={{ animationDelay: `${Math.min(i, 9) * 70}ms` }}>
                  <NaPrateleira nome={p.name} categoria={p.category} foto={p.imageUrl} apagado={!p.quantity} />
                  <div className="flex flex-1 flex-col px-5 pt-7 sm:px-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0"><p className="text-[13px] text-goldHi">{p.category}</p><h2 className="display mt-1 text-balance text-[1.75rem] font-medium leading-[1.08]">{p.name}</h2></div>
                      {mau && <span className="mt-1 shrink-0"><Badge tone="bad">{p.quantity ? 'Repor' : 'Esgotado'}</Badge></span>}
                    </div>
                    <p className="num mt-3 text-sm text-cream/75">{p.priceMt ? <><strong className="text-base font-semibold text-cream">{mt(p.priceMt)}</strong><span className="ml-3">{lucro >= 0 ? 'ganha' : 'perde'} {mt(Math.abs(lucro))} em cada</span></> : 'Sem preço de venda'}</p>
                    <div className="mt-auto pt-6">
                      <div className="flex items-center gap-4">
                        <button type="button" onClick={() => ajustar(p, -1)} disabled={!p.quantity} aria-label={`Tirar uma unidade de ${p.name}`} className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-gold/45 text-goldHi transition-colors duration-300 hover:border-gold hover:bg-gold hover:text-ink disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-goldHi"><Minus size={15} /></button>
                        <p aria-live="polite" className="min-w-0 flex-1 text-center"><span className={`fig block text-[3.3rem] font-bold leading-none tracking-tighter ${mau ? 'text-bad' : 'text-goldHi'}`}>{p.quantity}</span><span className="mt-1 block text-[13px] text-muted">{p.quantity === 1 ? 'unidade' : 'unidades'}</span></p>
                        <button type="button" onClick={() => ajustar(p, 1)} aria-label={`Juntar uma unidade a ${p.name}`} className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-gold/45 text-goldHi transition-colors duration-300 hover:border-gold hover:bg-gold hover:text-ink"><Plus size={15} /></button>
                      </div>
                      <div aria-hidden className="mt-5 flex h-4 items-end gap-[3px]">{Array.from({ length: 30 }, (_, k) => <span key={k} className={`flex-1 rounded-full transition-all duration-500 ${k < p.quantity ? `h-4 ${mau ? 'bg-bad' : 'bg-gold'}` : 'h-1.5 bg-line'}`} />)}</div>
                      <div className="mt-6 flex items-center justify-between gap-2 border-t border-line pt-5">
                        <BotaoFoto nome={p.name} tem={!!p.imageUrl} onFoto={(url) => mudarFoto(p, url)} onErro={(m) => notify(m, 'bad')} />
                        <span className="flex gap-2"><button type="button" onClick={() => editar(p)} aria-label={`Editar ${p.name}`} title="Editar" className="icon-btn !h-11 !w-11"><Pencil size={13} /></button><button type="button" onClick={() => remover(p)} aria-label={`Remover ${p.name}`} title="Remover" className="icon-btn !h-11 !w-11 hover:!border-bad/60 hover:!text-bad"><Trash size={13} /></button></span>
                      </div>
                    </div>
                  </div>
                </li>); })}
              {!t && ativo !== 'repor' && (
                <li><button type="button" onClick={novo} className="group block w-full text-left">
                  <span className="flex h-[250px] items-end justify-center"><span className="grid h-[196px] w-[150px] place-items-center rounded-t-[22px] border-2 border-b-0 border-dashed border-gold/55 transition-colors duration-500 group-hover:border-gold group-hover:bg-gold/[.07]"><span className="grid h-16 w-16 place-items-center rounded-full bg-gold text-ink transition-transform duration-700 ease-expo group-hover:rotate-90"><Plus size={20} /></span></span></span>
                  <Tabua />
                  <span className="block px-5 pt-7 sm:px-6"><span className="display block text-[2.2rem] font-medium leading-none text-goldHi">Novo produto</span><span className="mt-3 block text-sm leading-relaxed text-cream/70">Há lugar na prateleira para mais um.</span></span>
                </button></li>)}
            </ul>
            {!lista.length && (t || ativo === 'repor') && <p className="grid min-h-[200px] place-items-center rounded-[24px] border border-dashed border-line px-6 text-center text-sm text-muted">{t ? `Nenhum produto corresponde a «${termo.trim()}».` : 'Não falta nada. Todos os produtos têm quantidade suficiente.'}</p>}
          </DataState>
        </div>
      </Page>
      {aberto && (
        <Drawer title={aberto === 'novo' ? 'Novo produto' : 'Editar produto'} onClose={() => setAberto(null)} onSubmit={guardar} erro={msg}
          lado={<div className="w-full max-w-[420px]"><NaPrateleira nome={f.name} categoria={f.category} foto={f.imageUrl} />
            <div className="pt-9 text-center"><p className="text-sm text-goldHi">{f.category}</p><p className="display mt-2 break-words text-[clamp(2rem,3.4vw,3.2rem)] font-medium leading-none">{f.name.trim() || 'Nome do produto'}</p>
              <p className="fig mt-5 text-[1.9rem] font-semibold tracking-tight">{mt(inteiro(f.priceMt))}</p>{!!f.priceMt && !!f.costMt && <p className={`num mt-2 ${margem < 0 ? 'text-bad' : 'text-cream/75'}`}>{margem < 0 ? `Perde ${mt(-margem)} em cada unidade` : `Ganha ${mt(margem)} em cada unidade`}</p>}</div></div>}
          footer={<><button type="button" onClick={() => setAberto(null)} className="btn-ghost">Cancelar</button><button disabled={busy} className="btn-gold"><Busy on={busy}>{aberto === 'novo' ? 'Adicionar produto' : 'Guardar alterações'}</Busy></button></>}>
          <Grupo titulo="O produto">
            <FotoZona value={f.imageUrl} onChange={set('imageUrl')} texto="Uma foto do produto, de frente e com boa luz." />
            <Field nobre label="Nome" value={f.name} onChange={set('name')} placeholder="Champô profissional" />
            <Escolhas label="Categoria" value={f.category} onChange={set('category')} options={[...new Set(['Higiene', 'Barba', 'Cabelo', 'Equipamento', 'Outros', ...(f.category ? [f.category] : [])])]} />
          </Grupo>
          <Grupo titulo="Preços" texto="Quanto pagou e por quanto vende cada unidade.">
            <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              <ValorField label="Compra (MT)" value={f.costMt} onChange={set('costMt')} />
              <ValorField label="Venda (MT)" value={f.priceMt} onChange={set('priceMt')} />
            </div>
          </Grupo>
          <Grupo titulo="Quantidade">
            <Contador label="Quantidade" value={f.quantity} onChange={set('quantity')} unidade="unidades" />
            <Toggle on={f.trackStock} onClick={() => set('trackStock')(!f.trackStock)} label="Avisar quando acabar" hint={`Aviso no sino com ${STOCK_BAIXO} unidades ou menos`} />
          </Grupo>
        </Drawer>
      )}
      {toast}{dialogo}
    </DashShell>
  );
}
