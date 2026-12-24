'use client';
import { useState } from 'react';
import { api } from '../../../lib/api';
import { useData } from '../../../lib/use-data';
import { useQueryOnce } from '../../../lib/use-query';
import { mesmoDia } from '../../../lib/agenda';
import { dataCurta, dataLonga, erroApi, hojeISO, inteiro, maiuscula, mt } from '../../../lib/format';
import { LinhaTalao, Talao } from '../../../components/talao';
import { Guilhoche } from '../../../components/guilhoche';
import { DashShell } from '../../../components/dash-shell';
import { Escolhas, Field, Grupo, OptionCards, SelectField, ValorField } from '../../../components/form';
import { Avatar, Badge, Busy, Drawer, Empty, LoadError, Page, Rows, useConfirm, useToast } from '../../../components/ui';
import { Arrow, ArrowLeft, Calendar, Card, Cash, Coins, Mobile, Note, Receipt, Scissors, Tag, Trash, User as UserIc, Wallet, type IconType } from '../../../components/icons';

const METODOS = [
  { value: 'CASH', label: 'Numerário', icon: Cash }, { value: 'MPESA', label: 'M-Pesa', icon: Mobile },
  { value: 'EMOLA', label: 'e-Mola', icon: Mobile }, { value: 'CARD', label: 'Cartão', icon: Card },
];
const rotulo = Object.fromEntries(METODOS.map((m) => [m.value, m.label]));
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const soma = (l: any[]) => l.reduce((s, x) => s + x.amountMt, 0);
const LINHAS = 40;
type Mov = { id: string; tipo: 'pag' | 'desp' | 'com'; quando: string; Ic: IconType; t: string; d: string; v: number; x: any };
const PAGAMENTO = { clientId: '', serviceId: '', amountMt: '', method: 'CASH' };
const despesa = () => ({ description: '', category: 'Produtos', amountMt: '', date: hojeISO() });

export default function Financeiro() {
  const payments = useData<any[]>('/payments');
  const expenses = useData<any[]>('/expenses');
  const commissions = useData<any[]>('/commissions');
  const clients = useData<any[]>('/users', (d) => d.filter((u: any) => u.role === 'CLIENT'));
  const services = useData<any[]>('/services');
  const [tab, setTab] = useState<'tudo' | 'pag' | 'desp' | 'com'>('tudo');
  /** meses para trás; null é desde o início */
  const [atras, setAtras] = useState<number | null>(0); const [ate, setAte] = useState(LINHAS);
  const [gaveta, setGaveta] = useState<null | 'pagamento' | 'despesa'>(null);
  const [pay, setPay] = useState(PAGAMENTO); const [exp, setExp] = useState(despesa);
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const [toast, notify] = useToast(); const [dialogo, ask] = useConfirm();

  const abrir = (g: 'pagamento' | 'despesa') => { setMsg(''); setPay(PAGAMENTO); setExp(despesa()); setGaveta(g); };
  useQueryOnce('novo', (v) => abrir(v === 'despesa' ? 'despesa' : 'pagamento'));

  async function guardar(e: React.FormEvent) {
    e.preventDefault(); setMsg('');
    const pag = gaveta === 'pagamento'; const valor = inteiro(pag ? pay.amountMt : exp.amountMt);
    if (!pag && !exp.description.trim()) return setMsg('Descreva a despesa.');
    if (!valor) return setMsg('Indique o valor em meticais.');
    if (!pag && !exp.date) return setMsg('Indique a data da despesa.');
    setBusy(true);
    try {
      if (pag) await api.post('/payments', { ...pay, amountMt: valor, clientId: pay.clientId || null, serviceId: pay.serviceId || null });
      else await api.post('/expenses', { ...exp, amountMt: valor, date: new Date(exp.date).toISOString() });
      setGaveta(null); setTab(pag ? 'pag' : 'desp');
      if (atras !== null) { const h = new Date(), q = pag ? h : new Date(`${exp.date}T12:00`); setAtras(Math.max(0, (h.getFullYear() - q.getFullYear()) * 12 + h.getMonth() - q.getMonth())); }
      notify(pag ? `Pagamento de ${mt(valor)} registado.` : `Despesa de ${mt(valor)} registada.`);
      (pag ? payments : expenses).reload();
    } catch (e) { setMsg(erroApi(e, 'Não foi possível registar.')); }
    finally { setBusy(false); }
  }
  async function pagar(c: any) {
    try { await api.patch(`/commissions/${c.id}/pay`); commissions.reload(); notify(`Comissão de ${c.barber?.user?.name} marcada como paga.`); }
    catch (e) { notify(erroApi(e, 'Não foi possível atualizar a comissão.'), 'bad'); }
  }
  async function pagarTudo(nome: string, l: any[]) {
    if (!(await ask({ title: `Pagar a ${nome}`, text: `${l.length} ${l.length === 1 ? 'comissão fica marcada como paga' : 'comissões ficam marcadas como pagas'}, no total de ${mt(soma(l))}. Isto só regista: entregue o dinheiro ao barbeiro.`, confirm: 'Marcar como pago' }))) return;
    const falhas = (await Promise.allSettled(l.map((c) => api.patch(`/commissions/${c.id}/pay`)))).filter((x) => x.status === 'rejected').length;
    commissions.reload(); notify(falhas ? `${falhas} de ${l.length} comissões não foram atualizadas. Tente de novo.` : `${mt(soma(l))} pagos a ${nome}.`, falhas ? 'bad' : undefined);
  }
  async function remover(x: any) {
    if (!(await ask({ title: 'Remover despesa', text: `«${x.description}», de ${mt(x.amountMt)}, será apagada de forma definitiva.`, confirm: 'Remover', danger: true }))) return;
    try { await api.delete(`/expenses/${x.id}`); expenses.reload(); notify('Despesa removida.'); } catch (e) { notify(erroApi(e, 'Não foi possível remover a despesa.'), 'bad'); }
  }

  const hoje = new Date(); const ref = new Date(hoje.getFullYear(), hoje.getMonth() - (atras || 0), 1);
  const dentro = (q: string) => { if (atras === null) return true; const d = new Date(q); return d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear(); };
  const periodo = atras === null ? 'Desde o início' : `${maiuscula(MES[ref.getMonth()])} de ${ref.getFullYear()}`;
  const pags = (payments.data || []).filter((p) => dentro(p.createdAt)), desps = (expenses.data || []).filter((x) => dentro(x.date)), coms = (commissions.data || []).filter((c) => dentro(c.createdAt));
  const lucro = soma(pags) - soma(desps) - soma(coms);
  const pronto = !!payments.data && !!expenses.data && !!commissions.data; const falhou = !pronto && (payments.error || expenses.error || commissions.error);
  const porMetodo = METODOS.map((m) => ({ t: m.label, v: soma(pags.filter((p) => p.method === m.value)) })).filter((x) => x.v);
  const porCategoria = [...new Set(desps.map((x) => x.category as string))].map((t) => ({ t, v: soma(desps.filter((x) => x.category === t)) })).sort((a, b) => b.v - a.v);
  // as comissões por pagar contam todas, seja qual for o mês
  const devidas = Object.values((commissions.data || []).filter((c) => !c.paid).reduce((m: Record<string, any[]>, c) => { (m[c.barberId] ||= []).push(c); return m; }, {}));

  const movs: Mov[] = [
    ...pags.map((p): Mov => ({ id: `p${p.id}`, tipo: 'pag', quando: p.createdAt, Ic: METODOS.find((m) => m.value === p.method)?.icon || Cash, t: p.service?.name || 'Pagamento avulso', d: `${p.client?.name || 'Sem cliente'}, ${rotulo[p.method] || p.method}`, v: p.amountMt, x: p })),
    ...desps.map((x): Mov => ({ id: `d${x.id}`, tipo: 'desp', quando: x.date, Ic: Receipt, t: x.description, d: x.category, v: -x.amountMt, x })),
    ...coms.map((c): Mov => ({ id: `c${c.id}`, tipo: 'com', quando: c.createdAt, Ic: Coins, t: `Comissão de ${c.barber?.user?.name || 'barbeiro'}`, d: c.paid ? 'Já paga ao barbeiro' : 'Por pagar ao barbeiro', v: -c.amountMt, x: c })),
  ].sort((a, b) => new Date(b.quando).getTime() - new Date(a.quando).getTime());
  const vistos = movs.filter((m) => tab === 'tudo' || m.tipo === tab);
  const dias: { d: string; l: Mov[] }[] = [];
  for (const m of vistos.slice(0, ate)) { const u = dias.at(-1); if (u && mesmoDia(u.d, m.quando)) u.l.push(m); else dias.push({ d: m.quando, l: [m] }); }
  const ontem = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 1);
  const nomeDia = (d: string) => (mesmoDia(d, hoje) ? 'Hoje' : mesmoDia(d, ontem) ? 'Ontem' : atras === null ? dataCurta(d) : maiuscula(dataLonga(d)));
  const mudar = (n: number | null) => { setAtras(n); setAte(LINHAS); };
  const abas: [typeof tab, string, number][] = [['tudo', 'Tudo', movs.length], ['pag', 'Pagamentos', pags.length], ['desp', 'Despesas', desps.length], ['com', 'Comissões', coms.length]];
  const vazio = { tudo: ['Sem movimentos', 'Cada atendimento concluído cria o pagamento sozinho.'], pag: ['Sem pagamentos', 'Um atendimento concluído cria o pagamento sozinho.'], desp: ['Sem despesas', 'Registe a renda, os produtos e as contas da casa.'], com: ['Sem comissões', 'São calculadas quando o barbeiro conclui um atendimento.'] }[tab];

  return (
    <DashShell>
      <Page largo>
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
          <div><h1 className="display text-[clamp(3rem,6.4vw,5.8rem)] font-medium leading-[.95]">Financeiro</h1><p className="mt-4 text-cream/70">O que entrou, o que saiu e o que ficou.</p></div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 rounded-full border border-gold/40 p-1">
              <button type="button" aria-label="Mês anterior" onClick={() => mudar((atras ?? -1) + 1)} className="grid h-11 w-11 place-items-center rounded-full text-goldHi transition-colors hover:bg-gold hover:text-ink"><ArrowLeft size={12} /></button>
              <p aria-live="polite" className="min-w-[166px] px-2 text-center text-[15px] font-semibold">{periodo}</p>
              <button type="button" aria-label="Mês seguinte" disabled={!atras} onClick={() => mudar((atras || 1) - 1)} className="grid h-11 w-11 place-items-center rounded-full text-goldHi transition-colors hover:bg-gold hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-goldHi"><Arrow size={12} /></button>
            </div>
            <button type="button" aria-pressed={atras === null} onClick={() => mudar(atras === null ? 0 : null)} className="btn-ghost !min-h-[54px] !rounded-full">{atras === null ? 'Voltar a este mês' : 'Desde o início'}</button>
          </div>
        </header>

        <div className="mt-11 grid items-start gap-x-12 gap-y-12 xl:grid-cols-[400px_minmax(0,1fr)]">
          <section aria-label="Resumo da conta" className="mx-auto w-full max-w-[440px] xl:sticky xl:top-24">
            <Talao titulo={atras === null ? 'Conta desde o início' : `Conta de ${MES[ref.getMonth()]} de ${ref.getFullYear()}`}>
              {!pronto ? <p className="py-16 text-center text-sm">{falhou ? 'Não foi possível ler a conta.' : 'A fazer as contas'}</p> : <>
                <dl>
                  <LinhaTalao t="Receita" v={mt(soma(pags))} forte />{porMetodo.map((x) => <LinhaTalao key={x.t} t={x.t} v={mt(x.v)} sub />)}
                  <div className="h-3" /><LinhaTalao t="Despesas" v={`${desps.length ? '− ' : ''}${mt(soma(desps))}`} forte />{porCategoria.map((x) => <LinhaTalao key={x.t} t={x.t} v={mt(x.v)} sub />)}
                  <div className="h-3" /><LinhaTalao t="Comissões" v={`${coms.length ? '− ' : ''}${mt(soma(coms))}`} forte />{coms.some((c) => !c.paid) && <LinhaTalao t="ainda por pagar" v={mt(soma(coms.filter((c) => !c.paid)))} sub />}
                </dl>
                <div className="mt-6 border-t-4 border-double border-ink pt-5"><p className="text-[15px] font-semibold">{lucro < 0 ? 'Prejuízo' : 'Lucro'}</p><p className={`fig mt-2 whitespace-nowrap text-[clamp(2.7rem,12vw,3.9rem)] font-bold leading-[.95] tracking-tighter ${lucro < 0 ? 'text-[#A3271F]' : ''}`}>{Math.abs(lucro).toLocaleString('pt-PT')} <span className="text-[.42em] tracking-tight">MT</span></p></div>
                <p className="mt-6 border-t-2 border-dashed border-ink/35 pt-4 text-center text-[13px]">{movs.length} {movs.length === 1 ? 'movimento' : 'movimentos'}</p>
              </>}
            </Talao>
          </section>

          <div className="min-w-0">
            <div className="grid gap-4 sm:grid-cols-[1.35fr_1fr]">
              <button type="button" onClick={() => abrir('pagamento')} className="group relative isolate flex min-h-[176px] flex-col justify-between overflow-hidden rounded-[28px] bg-gold p-7 text-left text-ink transition-colors duration-500 hover:bg-goldHi"><Guilhoche className="-z-10 !text-ink" cx={330} cy={30} rx={140} ry={58} n={44} viewBox="0 0 400 180" opacity={0.38} /><Wallet size={26} /><span><span className="display block text-[1.9rem] font-medium leading-tight sm:text-[2.2rem]">Registar pagamento</span><span className="mt-1.5 block text-[15px]">Entrou dinheiro na caixa.</span></span></button>
              <button type="button" onClick={() => abrir('despesa')} className="group flex min-h-[150px] flex-col justify-between rounded-[28px] border border-gold/40 p-7 text-left transition-colors duration-500 hover:border-gold hover:bg-gold/[.07]"><Receipt size={24} className="text-gold" /><span><span className="display block text-[1.9rem] font-medium leading-tight sm:text-[2.2rem]">Registar despesa</span><span className="mt-1.5 block text-[15px] text-cream/70">Saiu dinheiro da caixa.</span></span></button>
            </div>

            {!!devidas.length && (
              <section aria-labelledby="devidas" className="mt-11">
                <h2 id="devidas" className="display text-[1.7rem] font-medium">A pagar à equipa</h2>
                <ul className="mt-4 border-t border-gold/40">{devidas.map((l) => { const nome = l[0].barber?.user?.name || 'Barbeiro'; return (
                  <li key={l[0].barberId} className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line py-4"><Avatar name={nome} src={l[0].barber?.user?.avatarUrl} size={46} /><div className="min-w-0 flex-1"><p className="truncate font-semibold">{nome}</p><p className="num mt-0.5 text-[13px] text-muted">{l.length} {l.length === 1 ? 'atendimento' : 'atendimentos'}</p></div><p className="fig whitespace-nowrap text-2xl font-semibold tracking-tight text-goldHi">{mt(soma(l))}</p><button type="button" onClick={() => pagarTudo(nome, l)} aria-label={`Pagar a ${nome}`} className="btn-ghost">Já paguei</button></li>); })}</ul>
              </section>
            )}

            <section aria-labelledby="movs" className="mt-11">
              <h2 id="movs" className="display text-[1.7rem] font-medium">Movimentos</h2>
              <div role="group" aria-label="Mostrar" className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">{abas.map(([k, nome, n]) => { const on = tab === k; return (
                <button key={k} type="button" aria-pressed={on} onClick={() => { setTab(k); setAte(LINHAS); }} className={`flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-full border px-5 text-sm font-medium transition-colors duration-300 ${on ? 'border-gold bg-gold text-ink' : 'border-line text-cream/80 hover:border-gold/60 hover:text-goldHi'}`}>{nome}<span className={`fig ${on ? 'font-bold' : 'text-gold'}`}>{pronto ? n : '—'}</span></button>); })}</div>
              {falhou ? <LoadError what="os movimentos" onRetry={() => { payments.reload(); expenses.reload(); commissions.reload(); }} /> : !pronto ? <Rows n={4} /> : !vistos.length ? <div className="mt-5 rounded-[24px] border border-dashed border-line"><Empty icon={Wallet} title={`${vazio[0]}${atras === null ? '' : ` em ${MES[ref.getMonth()]}`}`}>{vazio[1]}</Empty></div> : (
                <div key={`${tab}${atras}`} className="enter-fade">{dias.map(({ d, l }) => (
                  <section key={d + l[0].id} className="mt-8"><h3 className="flex items-baseline justify-between gap-4 border-b border-gold/40 pb-3"><span className="font-semibold text-goldHi">{nomeDia(d)}</span></h3>
                    <ul>{l.map((m) => (
                      <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line py-4 sm:flex-nowrap">
                        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${m.v >= 0 ? 'bg-gold text-ink' : 'border border-gold/40 text-gold'}`}><m.Ic size={16} /></span>
                        <div className="min-w-0 flex-1"><p className="truncate font-medium">{m.t}</p><p className="mt-0.5 truncate text-[13px] text-muted">{m.d}</p></div>
                        <p className={`fig whitespace-nowrap text-right text-xl font-semibold tracking-tight ${m.v >= 0 ? 'text-goldHi' : 'text-cream/85'}`}>{m.v >= 0 ? '+' : '−'} {mt(Math.abs(m.v))}</p>
                        {m.tipo === 'com' && tab === 'com' && (m.x.paid ? <Badge tone="ok">Paga</Badge> : <button type="button" onClick={() => pagar(m.x)} className="btn-ghost btn-sm max-sm:w-full">Marcar como paga</button>)}
                        {m.tipo === 'desp' && <button type="button" onClick={() => remover(m.x)} aria-label={`Remover despesa ${m.t}`} title="Remover" className="icon-btn hover:!border-bad/60 hover:!text-bad"><Trash size={12} /></button>}
                      </li>))}</ul>
                  </section>))}
                  {vistos.length > ate && <div className="mt-9 text-center"><button type="button" onClick={() => setAte((n) => n + LINHAS)} className="btn-ghost">Mostrar mais {Math.min(LINHAS, vistos.length - ate)}</button></div>}
                </div>
              )}
            </section>
          </div>
        </div>
      </Page>
      {gaveta && (
        <Drawer title={gaveta === 'pagamento' ? 'Registar pagamento' : 'Registar despesa'} onClose={() => setGaveta(null)} onSubmit={guardar} erro={msg}
          lado={<Talao titulo={gaveta === 'pagamento' ? 'Pagamento' : 'Despesa'} className="w-full max-w-[400px]">
            <p className="fig break-words text-center text-[clamp(2.6rem,4.4vw,3.8rem)] font-bold leading-none tracking-tighter">{gaveta === 'pagamento' ? '+' : '−'} {inteiro(gaveta === 'pagamento' ? pay.amountMt : exp.amountMt).toLocaleString('pt-PT')} <span className="text-[.42em] tracking-tight">MT</span></p>
            <dl className="mt-7">{gaveta === 'pagamento' ? <><LinhaTalao t="Serviço" v={services.data?.find((x) => x.id === pay.serviceId)?.name || 'Avulso'} /><LinhaTalao t="Cliente" v={(clients.data?.find((x) => x.id === pay.clientId)?.name || 'Sem cliente').split(' ').slice(0, 2).join(' ')} /><LinhaTalao t="Forma" v={rotulo[pay.method]} /><LinhaTalao t="Data" v={dataCurta(new Date())} /></>
              : <><LinhaTalao t={exp.description.trim() || 'Descrição'} v={exp.category || 'Outros'} /><LinhaTalao t="Data" v={exp.date ? dataCurta(exp.date) : 'Por indicar'} /></>}</dl>
          </Talao>}
          footer={<><button type="button" onClick={() => setGaveta(null)} className="btn-ghost">Cancelar</button><button disabled={busy} className="btn-gold"><Busy on={busy} text="A registar">{gaveta === 'pagamento' ? 'Registar pagamento' : 'Registar despesa'}</Busy></button></>}>
          {gaveta === 'pagamento' ? <>
            <Grupo titulo="O que foi pago" texto="Escolher o serviço preenche o valor.">
              <SelectField icon={Scissors} label="Serviço" value={pay.serviceId} placeholder="Pagamento avulso" options={(services.data || []).map((x) => ({ value: x.id, label: `${x.name}, ${mt(x.priceMt)}` }))}
                onChange={(v) => { const x = services.data?.find((y) => y.id === v); setPay({ ...pay, serviceId: v, amountMt: x ? String(x.priceMt) : pay.amountMt }); }} />
              <ValorField label="Valor (MT)" value={pay.amountMt} onChange={(v) => setPay({ ...pay, amountMt: v })} />
            </Grupo>
            <Grupo titulo="Como pagou"><OptionCards label="Forma de pagamento" cols={2} options={METODOS} value={pay.method} onChange={(v) => setPay({ ...pay, method: v })} /></Grupo>
            <Grupo titulo="Quem pagou"><SelectField icon={UserIc} label="Cliente" value={pay.clientId} onChange={(v) => setPay({ ...pay, clientId: v })} placeholder="Sem cliente" options={(clients.data || []).map((c) => ({ value: c.id, label: c.name }))} /></Grupo>
          </> : <>
            <Grupo titulo="A despesa">
              <Field nobre label="Descrição" value={exp.description} onChange={(v) => setExp({ ...exp, description: v })} placeholder="Compra de champô e cera" />
              <ValorField label="Valor (MT)" value={exp.amountMt} onChange={(v) => setExp({ ...exp, amountMt: v })} />
            </Grupo>
            <Grupo titulo="Onde e quando" texto="A categoria separa as despesas no talão do mês.">
              <Escolhas label="Categoria" value={exp.category} onChange={(v) => setExp({ ...exp, category: v })} options={['Produtos', 'Renda', 'Salários', 'Equipamento', 'Água e Luz', 'Marketing', 'Outros']} />
              <Field icon={Calendar} label="Data" type="date" value={exp.date} onChange={(v) => setExp({ ...exp, date: v })} />
            </Grupo>
          </>}
        </Drawer>
      )}
      {toast}{dialogo}
    </DashShell>
  );
}
