'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useData } from '../../../lib/use-data';
import { minutos, precoDaMarcacao } from '../../../lib/agenda';
import { DIAS, maiuscula, mt } from '../../../lib/format';
import { DashShell } from '../../../components/dash-shell';
import { useAgendaEquipa } from '../../../components/day-board';
import { Barras, Colunas, COR, Legenda, Linha, type Serie } from '../../../components/charts';
import { Avatar, Empty, LoadError, More, Page } from '../../../components/ui';
import { Arrow, Close, Download, Scissors, UserTie, Wallet } from '../../../components/icons';

const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const ORDEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
const METODOS: [string, string][] = [['CASH', 'Numerário'], ['MPESA', 'M-Pesa'], ['EMOLA', 'e-Mola'], ['CARD', 'Cartão']];
const soma = (l: any[]) => l.reduce((s, x) => s + x.amountMt, 0);
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '—');
type Periodo = 'mes' | '6m' | '12m';
const PERIODOS: [Periodo, string, string][] = [['mes', 'Este mês', 'o mês inteiro'], ['6m', '6 meses', 'os seis meses'], ['12m', '12 meses', 'os doze meses']];
const SERIES: Serie[] = [{ k: 'receita', nome: 'Receita', cor: COR.entrou, grupo: 0 }, { k: 'comissoes', nome: 'Comissões', cor: COR.comissoes, grupo: 1 }, { k: 'despesas', nome: 'Despesas', cor: COR.despesas, grupo: 1 }];
const dentro = (q: string, de: Date, ate: Date) => { const d = new Date(q); return d >= de && d < ate; };

/** Cartão das análises: título, uma frase que diz o que se vê e, à direita, o que se pode fazer. */
function Quadro({ id, titulo, texto, acao, children, className = '' }: { id: string; titulo: string; texto?: React.ReactNode; acao?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return <section aria-labelledby={id} className={`min-w-0 rounded-[24px] border border-line bg-[#101012] p-5 sm:p-8 ${className}`}><div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4"><div className="min-w-0"><h2 id={id} className="display text-[1.6rem] font-medium leading-tight sm:text-[1.9rem]">{titulo}</h2>{texto && <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-cream/70">{texto}</p>}</div>{acao}</div><div className="mt-8">{children}</div></section>;
}
const Aba = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => <button type="button" aria-pressed={on} onClick={onClick} className={`min-h-[44px] rounded-full px-5 text-sm font-semibold transition-colors duration-300 ${on ? 'bg-gold text-ink' : 'text-cream/75 hover:text-goldHi'}`}>{children}</button>;

/** Diferença para o período anterior. Só há cor quando subir é claramente bom ou mau. */
function Variacao({ agora, antes, face, bom }: { agora: number; antes: number; face: string; bom?: 'sobe' | 'desce' }) {
  if (!antes) return <p className="text-[13px] leading-snug text-muted">Ainda sem período anterior para comparar</p>;
  if (antes < 0 || agora < 0) return <p className="num text-[13px] leading-snug text-muted">{antes < 0 ? 'Prejuízo' : 'Lucro'} de {mt(Math.abs(antes))} {face.replace(/^face (ao|a) /, (_, x) => (x === 'ao' ? 'no ' : 'em ')).replace(/^face aos /, 'nos ')}</p>;
  const d = Math.round(((agora - antes) / Math.abs(antes)) * 100); const cor = !d || !bom ? 'text-cream/80' : (d > 0) === (bom === 'sobe') ? 'text-ok' : 'text-bad';
  return <p className="num flex flex-wrap items-center gap-x-2 text-[13px] leading-snug text-muted"><span className={`inline-flex items-center gap-1.5 font-semibold ${cor}`}>{!!d && <Arrow size={10} className={d > 0 ? '-rotate-45' : 'rotate-45'} />}{d > 0 ? '+' : d < 0 ? '−' : ''}{Math.abs(d)}%</span>{face}</p>;
}

export default function Relatorios() {
  const payments = useData<any[]>('/payments'); const expenses = useData<any[]>('/expenses'); const commissions = useData<any[]>('/commissions');
  const barbers = useData<any[]>('/barbers'); const agenda = useAgendaEquipa(barbers.data);
  const [escolhido, setEscolhido] = useState<Periodo | null>(null); const [sel, setSel] = useState<number | null>(null); const [tabela, setTabela] = useState(false);

  /** Contas de um intervalo: de (inclusive) até (exclusive). */
  const contasDe = useMemo(() => (de: Date, ate: Date) => {
    const pag = (payments.data || []).filter((p) => dentro(p.createdAt, de, ate)); const receita = soma(pag), despesas = soma((expenses.data || []).filter((x) => dentro(x.date, de, ate))), comissoes = soma((commissions.data || []).filter((c) => dentro(c.createdAt, de, ate)));
    return { receita, despesas, comissoes, lucro: receita - despesas - comissoes, pag };
  }, [payments.data, expenses.data, commissions.data]);
  const marcasDe = useMemo(() => (de: Date, ate: Date) => {
    const todas = Object.values(agenda.todas || {}).flat().filter((b) => dentro(b.date, de, ate)); const validas = todas.filter((b) => b.status !== 'CANCELLED'), feitas = todas.filter((b) => b.status === 'DONE');
    const servicos = [...validas.reduce((m: Map<string, any>, b) => { const x = m.get(b.serviceId) || { id: b.serviceId, nome: b.service?.name || 'Serviço', n: 0, valor: 0 }; x.n++; if (b.status === 'DONE') x.valor += precoDaMarcacao(b); return m.set(b.serviceId, x); }, new Map()).values()].sort((a: any, b: any) => b.n - a.n || b.valor - a.valor) as any[];
    const equipa = (barbers.data || []).map((b) => { const l = feitas.filter((x) => x.barberId === b.id); return { b, n: l.length, valor: l.reduce((s, x) => s + precoDaMarcacao(x), 0), comissao: soma((commissions.data || []).filter((c) => c.barberId === b.id && dentro(c.createdAt, de, ate))) }; })
      .filter((x) => x.b.active !== false || x.n).sort((a, b) => b.valor - a.valor || b.n - a.n);
    const batidas = validas.map((b) => Math.floor(minutos(b.time) / 60)); const i0 = Math.min(8, ...batidas), i1 = Math.max(18, ...batidas); const horas = Array.from({ length: i1 - i0 + 1 }, (_, i) => i0 + i);
    const grelha = DIAS.map(([k, nome]) => ({ k, nome, l: horas.map((x) => validas.filter((b) => ORDEM[new Date(b.date).getDay()] === k && Math.floor(minutos(b.time) / 60) === x).length) }));
    const cheio = Math.max(0, ...grelha.flatMap((g) => g.l)); const pico = cheio ? grelha.map((g) => ({ nome: g.nome, i: g.l.indexOf(cheio) })).find((x) => x.i >= 0)! : null;
    const visitas = Object.values(feitas.reduce((m: Record<string, number>, b) => { m[b.clientId] = (m[b.clientId] || 0) + 1; return m; }, {}));
    return { servicos, equipa, horas, grelha, cheio, pico, visitas, todas: todas.length, canceladas: todas.length - validas.length, feitas: feitas.length };
  }, [agenda.todas, barbers.data, commissions.data]);

  const h = new Date(); const ano = h.getFullYear(), mes = h.getMonth(); const dia1 = (n: number) => new Date(ano, mes + n, 1);
  const doze = useMemo(() => Array.from({ length: 12 }, (_, i) => { const de = new Date(ano, mes - 11 + i, 1); return { de, ate: new Date(ano, mes - 10 + i, 1), curto: maiuscula(MES[de.getMonth()].slice(0, 3)), nome: `${maiuscula(MES[de.getMonth()])} de ${de.getFullYear()}`, ...contasDe(de, new Date(ano, mes - 10 + i, 1)) }; }), [contasDe, ano, mes]);
  // uma casa que abriu este mês ainda não tem o que comparar: começa pelos dias
  const comDados = doze.filter((m) => m.receita || m.despesas || m.comissoes).length; const periodo: Periodo = escolhido ?? (comDados > 1 ? '12m' : 'mes');
  const nMeses = periodo === '6m' ? 6 : 12; const mensal = periodo !== 'mes';
  const linhas = useMemo(() => mensal ? doze.slice(-nMeses).map((m) => ({ ...m, marca: true })) : Array.from({ length: new Date(ano, mes + 1, 0).getDate() }, (_, i) => { const de = new Date(ano, mes, i + 1), ate = new Date(ano, mes, i + 2); return { de, ate, curto: String(i + 1), nome: `${i + 1} de ${MES[mes]}`, marca: i === 0 || (i + 1) % 5 === 0, ...contasDe(de, ate) }; }), [mensal, nMeses, doze, contasDe, ano, mes]);

  const alvo = sel !== null ? linhas[sel] : null;
  const de = alvo ? alvo.de : mensal ? dia1(1 - nMeses) : dia1(0), ate = alvo ? alvo.ate : dia1(1);
  const v = useMemo(() => contasDe(de, ate), [contasDe, +de, +ate]); // eslint-disable-line react-hooks/exhaustive-deps
  const r = useMemo(() => marcasDe(de, ate), [marcasDe, +de, +ate]); // eslint-disable-line react-hooks/exhaustive-deps
  // o mês em curso compara-se com os mesmos dias do anterior, para não parecer pior só por não ter acabado
  const antesDe = !mensal && !alvo ? { de: dia1(-1), ate: new Date(Math.min(+new Date(ano, mes - 1, h.getDate() + 1), +dia1(0))), face: `face aos mesmos dias de ${MES[(mes + 11) % 12]}` }
    : alvo && mensal ? { de: new Date(alvo.de.getFullYear(), alvo.de.getMonth() - 1, 1), ate: alvo.de, face: `face a ${MES[(alvo.de.getMonth() + 11) % 12]}` }
    : alvo ? { de: new Date(+alvo.de - 7 * 864e5), ate: new Date(+alvo.ate - 7 * 864e5), face: 'face ao mesmo dia da semana anterior' }
    : { de: dia1(1 - 2 * nMeses), ate: dia1(1 - nMeses), face: `face aos ${nMeses} meses anteriores` };
  const a = contasDe(antesDe.de, antesDe.ate);

  const contas = !!payments.data && !!expenses.data && !!commissions.data; const contasFalhou = !contas && (payments.error || expenses.error || commissions.error);
  const marcas = !!agenda.todas; const marcasFalhou = !marcas && (agenda.falhou || (barbers.error && !barbers.data));
  const recarregar = () => { payments.reload(); expenses.reload(); commissions.reload(); }; const relerMarcas = () => { barbers.reload(); agenda.ler(); };
  const vazio = !linhas.some((m) => m.receita || m.despesas || m.comissoes); const titulo = alvo ? alvo.nome : mensal ? `${linhas[0].nome} a ${linhas.at(-1)!.nome.toLowerCase()}` : `${maiuscula(MES[mes])} de ${ano}`;
  const metodos = METODOS.map(([k, nome]) => ({ id: k, nome, n: soma(v.pag.filter((p) => p.method === k)) })).filter((x) => x.n).sort((x, y) => y.n - x.n);
  const cartoes: [string, 'receita' | 'despesas' | 'comissoes' | 'lucro', 'sobe' | 'desce' | undefined][] = [['Receita', 'receita', 'sobe'], ['Despesas', 'despesas', 'desce'], ['Comissões', 'comissoes', undefined], ['Lucro', 'lucro', 'sobe']];
  const factos: [string, string, string][] = [
    ['Atendimentos', marcas ? String(r.feitas) : '—', 'concluídos'],
    ['Valor médio', contas && v.pag.length ? mt(v.receita / v.pag.length) : '—', 'por pagamento'],
    ['Clientes que voltaram', marcas ? pct(r.visitas.filter((n) => n > 1).length, r.visitas.length) : '—', 'vieram mais de uma vez'],
    ['Cancelamentos', marcas ? pct(r.canceladas, r.todas) : '—', 'das marcações'],
  ];

  function exportCsv() {
    const celula = (t: string) => { const s = /^[=+@\t]|^-\D/.test(t) ? `'${t}` : t; return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const tudo = { nome: 'Últimos doze meses', ...contasDe(dia1(-11), dia1(1)) }, m12 = marcasDe(dia1(-11), dia1(1));
    const folha = [['Mês', 'Receita (MT)', 'Despesas (MT)', 'Comissões (MT)', 'Lucro (MT)'], ...[...doze, tudo].map((m) => [m.nome, m.receita, m.despesas, m.comissoes, m.lucro].map(String)), [],
      ['Serviço', 'Marcações', 'Valor concluído (MT)'], ...m12.servicos.map((s) => [s.nome, String(s.n), String(s.valor)]), [],
      ['Barbeiro', 'Atendimentos', 'Valor (MT)', 'Comissões (MT)', 'Avaliação'], ...m12.equipa.map((x) => [x.b.user?.name || '', String(x.n), String(x.valor), String(x.comissao), x.b.reviewsCount ? x.b.rating.toFixed(1).replace('.', ',') : ''])];
    // o BOM no início faz o Excel abrir os acentos corretamente
    const blob = new Blob(['\ufeff' + folha.map((l) => l.map(celula).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = 'relatorio-bsn-nolas.csv'; l.click();
    setTimeout(() => URL.revokeObjectURL(l.href), 1000);
  }

  return (
    <DashShell>
      <Page largo>
        <header><h1 className="display text-[clamp(3rem,6.4vw,5.8rem)] font-medium leading-[.95]">Relatórios</h1><p className="mt-4 text-cream/70">As contas da casa, a partir dos pagamentos, das despesas e das marcações.</p></header>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3"><div role="group" aria-label="Período" className="flex rounded-full border border-line p-1">{PERIODOS.map(([k, t]) => <Aba key={k} on={periodo === k} onClick={() => { setEscolhido(k); setSel(null); }}>{t}</Aba>)}</div>
            <p aria-live="polite" className="num text-[15px] text-cream/80">{titulo}</p>
            {alvo && <button type="button" onClick={() => setSel(null)} className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-gold/50 px-5 text-sm font-semibold text-goldHi transition-colors hover:bg-gold hover:text-ink"><Close size={11} /> Ver {PERIODOS.find(([k]) => k === periodo)![2]}</button>}</div>
          <button type="button" onClick={exportCsv} disabled={!contas || !marcas} className="btn-ghost !min-h-[50px] !rounded-full"><Download size={13} /> Exportar para Excel</button>
        </div>

        {contasFalhou ? <div className="surface mt-7"><LoadError onRetry={recarregar} what="as contas" /></div> : !contas ? <div className="skeleton mt-7 h-[640px] rounded-[24px]" /> : <>
          <dl className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">{cartoes.map(([t, k, bom]) => (
            <div key={k} className={`flex min-w-0 flex-col rounded-[24px] border p-5 sm:p-7 ${k === 'lucro' ? 'border-gold/60 bg-gold/[.08]' : 'border-line bg-[#101012]'}`}>
              <dt className="flex items-center gap-2.5 text-[15px] text-cream/80">{k !== 'lucro' && <span aria-hidden className="h-3 w-3 rounded-[3px]" style={{ background: SERIES.find((s) => s.k === k)!.cor }} />}{k === 'lucro' && v.lucro < 0 ? 'Prejuízo' : t}</dt>
              <dd className="mt-4 flex flex-1 flex-col"><span className={`fig whitespace-nowrap text-[clamp(1.5rem,2.7vw,2.7rem)] font-bold leading-none tracking-tight ${k === 'lucro' ? (v.lucro < 0 ? 'text-bad' : 'text-goldHi') : ''}`}>{Math.abs(v[k]).toLocaleString('pt-PT')}<span className="ml-1.5 text-[.5em] font-semibold tracking-normal text-cream/70">MT</span></span>
                <span className="mt-4 block"><Variacao agora={v[k]} antes={a[k]} face={antesDe.face} bom={bom} /></span>
                {comDados > 1 && <span className="mt-auto block pt-6 max-sm:hidden"><Linha valores={doze.map((m) => m[k])} /></span>}</dd>
            </div>))}</dl>

          <Quadro id="es" className="mt-3 sm:mt-5" titulo="Entradas e saídas" texto={vazio ? undefined : mensal ? 'Cada mês tem duas colunas: o que entrou e o que saiu. Toque num mês para ver só esse.' : 'Cada dia tem duas colunas: o que entrou e o que saiu. Toque num dia para ver só esse.'}
            acao={!vazio && <div role="group" aria-label="Ver como" className="flex rounded-full border border-line p-1"><Aba on={!tabela} onClick={() => setTabela(false)}>Gráfico</Aba><Aba on={tabela} onClick={() => setTabela(true)}>Tabela</Aba></div>}>
            {vazio ? <Empty icon={Wallet} title="Sem movimentos neste período" action={<Link href="/dashboard/financeiro?novo=pagamento" className="btn-gold btn-sm">Registar pagamento</Link>}>Cada pagamento e cada despesa aparecem aqui.</Empty>
              : tabela ? <div className="max-h-[440px] overflow-auto"><table className="num w-full min-w-[560px] text-right text-[15px]"><thead className="sticky top-0 bg-[#101012] text-[13px] text-muted"><tr>{[mensal ? 'Mês' : 'Dia', 'Receita', 'Comissões', 'Despesas', 'Lucro'].map((t, i) => <th key={t} scope="col" className={`border-b border-line py-3 font-medium ${i ? 'pl-4' : 'text-left'}`}>{t}</th>)}</tr></thead>
                <tbody>{linhas.filter((m) => mensal || m.receita || m.despesas || m.comissoes).map((m) => <tr key={m.nome} className="border-b border-line/70"><th scope="row" className="whitespace-nowrap py-3.5 text-left font-medium">{m.nome}</th>{[m.receita, m.comissoes, m.despesas, m.lucro].map((n, i) => <td key={i} className={`whitespace-nowrap py-3.5 pl-4 ${n ? (i === 3 ? (n < 0 ? 'font-semibold text-bad' : 'font-semibold') : '') : 'text-cream/40'}`}>{mt(n)}</td>)}</tr>)}</tbody></table></div>
              : <><Legenda series={SERIES} /><div className="mt-9"><Colunas series={SERIES} total={{ k: 'lucro', nome: 'Lucro' }} sel={sel} onSel={setSel} height={340}
                  pontos={linhas.map((m) => ({ curto: m.curto, nome: m.nome, marca: m.marca, v: { receita: m.receita, despesas: m.despesas, comissoes: m.comissoes, lucro: m.lucro }, aria: `${m.nome}: receita ${mt(m.receita)}, lucro ${mt(m.lucro)}` }))} /></div></>}
          </Quadro>
        </>}

        <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-[24px] border border-line bg-line sm:mt-5 lg:grid-cols-4">{factos.map(([t, n, d]) => <div key={t} className="bg-[#101012] p-5 sm:p-7"><dt className="text-[15px] text-cream/80">{t}</dt><dd><span className="fig mt-3 block whitespace-nowrap text-[1.7rem] font-semibold leading-none tracking-tight sm:text-[2.1rem]">{n}</span><span className="mt-2.5 block text-[13px] text-muted">{d}</span></dd></div>)}</dl>

        {marcasFalhou ? <div className="surface mt-5"><LoadError onRetry={relerMarcas} what="as marcações" /></div> : !marcas ? <div className="skeleton mt-5 h-[420px] rounded-[24px]" /> : <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3 sm:mt-5 sm:gap-5 xl:grid-cols-12">
          <Quadro id="cheia" className="xl:col-span-8" titulo="Quando a casa enche" texto={r.cheio === 1 ? 'Ainda há poucas marcações para encontrar um pico. Cada quadrado aceso é uma marcação.' : r.pico ? <>O pico é <strong className="font-semibold text-goldHi">{r.pico.nome.toLowerCase()} às {r.horas[r.pico.i]} horas</strong>, com {r.cheio} marcações. As horas vazias são boas para uma promoção.</> : 'Ainda não há marcações neste período.'}>
            <div role="img" aria-label={r.pico ? `Marcações por dia e hora. ${r.grelha.map((g) => `${g.nome}: ${g.l.reduce((x, y) => x + y, 0)}`).join(', ')}.` : 'Sem marcações por dia e hora.'} className="grid gap-[3px]" style={{ gridTemplateColumns: `minmax(34px,48px) repeat(${r.horas.length}, minmax(0,1fr))` }}>
              {r.grelha.map((g) => [<span key={g.k} className="self-center text-[13px] text-cream/75">{g.nome.slice(0, 3)}</span>, ...g.l.map((n, i) => { const t = n ? 0.22 + 0.78 * (n / Math.max(3, r.cheio)) : 0; return (
                <span key={g.k + i} title={`${g.nome}, ${r.horas[i]} h: ${n} ${n === 1 ? 'marcação' : 'marcações'}`} className={`num grid h-9 place-items-center rounded-[5px] text-[13px] font-semibold transition-[box-shadow] hover:shadow-[0_0_0_2px_#EBD5A0] sm:h-10 ${t > 0.62 ? 'text-ink' : 'text-cream'}`} style={{ background: n ? `color-mix(in srgb, #D3AC5B ${Math.round(t * 100)}%, #1A1A1D)` : '#1A1A1D' }}>{n || ''}</span>); })])}
              <span />{r.horas.map((x) => <span key={x} className="num pt-2 text-center text-[11px] text-muted sm:text-[13px]">{x}<span className="max-sm:hidden">h</span></span>)}
            </div>
            {r.cheio > 1 && <p aria-hidden className="mt-6 flex items-center gap-3 text-[13px] text-muted">Menos marcações<span className="flex gap-[3px]">{[0, 25, 50, 75, 100].map((x) => <span key={x} className="h-3 w-7 rounded-[3px]" style={{ background: `color-mix(in srgb, #D3AC5B ${x}%, #1A1A1D)` }} />)}</span>Mais</p>}
          </Quadro>
          <Quadro id="formas" className="xl:col-span-4" titulo="Como pagam" texto={metodos.length ? 'O que entrou, por forma de pagamento.' : undefined}>
            {metodos.length ? <Barras itens={metodos.map((x) => ({ ...x, nota: pct(x.n, v.receita) }))} valor={mt} /> : <Empty icon={Wallet} title="Sem pagamentos">Neste período ainda não entrou nada.</Empty>}
          </Quadro>
          <Quadro id="servs" className="xl:col-span-6" titulo="O que mais pedem" texto={r.servicos.length ? 'Marcações por serviço, sem as canceladas.' : undefined} acao={<More href="/dashboard/servicos">Gerir serviços</More>}>
            {r.servicos.length ? <Barras itens={r.servicos.slice(0, 6).map((s) => ({ id: s.id, nome: s.nome, n: s.n, nota: s.valor ? `${mt(s.valor)} concluídos` : undefined }))} /> : <Empty icon={Scissors} title="Sem marcações">A lista ordena-se sozinha com as marcações.</Empty>}
          </Quadro>
          <Quadro id="eq" className="xl:col-span-6" titulo="Quem mais fatura" texto={r.equipa.length ? 'Valor dos atendimentos concluídos por cada barbeiro.' : undefined} acao={<More href="/dashboard/barbeiros">Gerir equipa</More>}>
            {r.equipa.length ? <Barras valor={mt} itens={r.equipa.map(({ b, n, valor, comissao }) => ({ id: b.id, nome: b.user?.name || 'Barbeiro', n: valor, nota: n ? `${n} ${n === 1 ? 'atendimento' : 'atendimentos'}, ${mt(comissao)} de comissão` : 'sem atendimentos', antes: <Avatar name={b.user?.name} src={b.user?.avatarUrl} size={48} /> }))} /> : <Empty icon={UserTie} title="Sem barbeiros" />}
          </Quadro>
        </div>}
      </Page>
    </DashShell>
  );
}
