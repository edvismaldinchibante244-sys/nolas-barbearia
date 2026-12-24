'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useData } from '../../../lib/use-data';
import { mesmoDia } from '../../../lib/agenda';
import { dataLonga, maiuscula, mt } from '../../../lib/format';
import { BarberShell, useBarber } from '../../../components/barber-shell';
import { Guilhoche } from '../../../components/guilhoche';
import { LinhaTalao, Talao } from '../../../components/talao';
import { Badge, DataState, Empty, Page } from '../../../components/ui';
import { Arrow, ArrowLeft, Coins } from '../../../components/icons';

const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const PASSOS = [
  ['Conclui o atendimento', 'Na agenda, carregue em Concluir quando o cliente se levantar da cadeira.'],
  ['A comissão fica registada', 'O valor é calculado e fica nesta página, como Por receber.'],
  ['O proprietário paga', 'Quando lhe entregar o dinheiro, marca a comissão como Paga.'],
];
const soma = (l: any[]) => l.reduce((s, c) => s + c.amountMt, 0);

export default function Comissoes() {
  const barber = useBarber(); const q = useData<any[]>(barber ? `/commissions/barber/${barber.id}` : null);
  const servicos = useData<any[]>(barber && q.data && !q.data.length ? '/services' : null);
  const [atras, setAtras] = useState(0);
  const items = [...(q.data || [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const h = new Date(), ref = new Date(h.getFullYear(), h.getMonth() - atras, 1); const mes = `${MES[ref.getMonth()]} de ${ref.getFullYear()}`;
  const doMes = items.filter((c) => { const d = new Date(c.createdAt); return d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear(); });
  const devido = items.filter((c) => !c.paid); const servico = (c: any) => c.booking?.service?.name || 'Atendimento';
  const porServico = [...new Set(doMes.map(servico))].map((t) => ({ t, l: doMes.filter((c) => servico(c) === t) })).sort((a, b) => soma(b.l) - soma(a.l));
  const dias: any[][] = []; for (const c of doMes) { const u = dias.at(-1); if (u && mesmoDia(u[0].createdAt, c.createdAt)) u.push(c); else dias.push([c]); }
  const tabela = [...(servicos.data || [])].sort((a, b) => b.priceMt - a.priceMt); const ganho = (s: any) => Math.round((s.priceMt * (barber?.commissionPct || 0)) / 100);
  const vazio = !barber ? <div className="mt-11 rounded-[28px] border border-dashed border-gold/35"><Empty icon={Coins} title="Não encontrámos a sua ficha de barbeiro">Atualize a página. Se continuar assim, fale com o proprietário.</Empty></div> : (
    <div className="mt-10 grid items-start gap-x-12 gap-y-12 xl:grid-cols-[minmax(0,1fr)_420px]">
      <div className="min-w-0">
        <section aria-label="A sua parte" className="group relative isolate overflow-hidden rounded-[32px] bg-gold p-7 text-ink sm:p-10 lg:p-12">
          <Guilhoche className="-z-10 !text-ink" cx={650} cy={130} rx={230} ry={94} n={52} viewBox="0 0 800 420" opacity={0.3} />
          <h2 className="text-[17px] font-semibold">A sua parte de cada serviço</h2>
          <p className="fig mt-5 text-[clamp(7rem,17vw,13.5rem)] font-bold leading-[.8] tracking-tighter">{barber.commissionPct}<span className="text-[.5em]">%</span></p>
          <p className="mt-9 max-w-md text-[17px] leading-relaxed">Ainda não tem atendimentos concluídos. O primeiro aparece aqui no momento em que carregar em Concluir.</p>
          <Link href="/barbeiro" className="mt-8 inline-flex min-h-[56px] items-center gap-3 rounded-2xl bg-ink px-7 font-semibold text-goldHi transition-colors hover:bg-cardHi focus-visible:outline-ink max-sm:w-full max-sm:justify-center">Ver a agenda<Arrow size={13} /></Link>
        </section>
        <section aria-labelledby="como" className="mt-14"><h2 id="como" className="display text-[1.9rem] font-medium">Como o dinheiro chega até si</h2>
          <ol className="mt-6 grid border-t border-gold/40 md:grid-cols-3">{PASSOS.map(([t, d], i) => <li key={t} className="border-line py-7 max-md:border-b md:px-7 md:first:pl-0 md:[&+li]:border-l"><span aria-hidden className="fig text-[2.4rem] font-semibold leading-none tracking-tighter text-gold">{i + 1}</span><h3 className="mt-4 text-lg font-semibold">{t}</h3><p className="mt-1.5 leading-relaxed text-cream/70">{d}</p></li>)}</ol></section>
      </div>
      {!!tabela.length && <aside aria-label="Quanto ganha em cada serviço" className="mx-auto w-full max-w-[440px]"><Talao titulo="Quanto ganha em cada serviço">
        <dl>{tabela.map((s) => <div key={s.id} className="border-b border-ink/20 py-3 last:border-0"><LinhaTalao t={s.name} v={mt(ganho(s))} forte /><p className="num text-[13px] text-ink/75">O cliente paga {mt(s.priceMt)}</p></div>)}</dl>
        <p className="mt-5 border-t-2 border-dashed border-ink/35 pt-5 text-center text-[13px] leading-relaxed">Se o cliente tiver desconto, a conta faz-se sobre o preço que ele pagar.</p></Talao></aside>}
    </div>);
  return (
    <BarberShell>
      <Page largo>
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
          <div><h1 className="display text-[clamp(3rem,6.4vw,5.8rem)] font-medium leading-[.95]">Comissões</h1><p className="mt-4 text-cream/70">{barber ? `Recebe ${barber.commissionPct}% de cada serviço concluído.` : 'O que ganhou em cada atendimento.'}</p></div>
          {!!items.length && <div className="flex items-center gap-1 rounded-full border border-gold/40 p-1"><button type="button" aria-label="Mês anterior" onClick={() => setAtras(atras + 1)} className="grid h-11 w-11 place-items-center rounded-full text-goldHi transition-colors hover:bg-gold hover:text-ink"><ArrowLeft size={12} /></button><p aria-live="polite" className="min-w-[170px] px-2 text-center text-[15px] font-semibold">{maiuscula(mes)}</p><button type="button" aria-label="Mês seguinte" disabled={!atras} onClick={() => setAtras(atras - 1)} className="grid h-11 w-11 place-items-center rounded-full text-goldHi transition-colors hover:bg-gold hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-goldHi"><Arrow size={12} /></button></div>}
        </header>
        {barber === null ? vazio : <DataState q={q} what="as comissões" rows={5} empty={vazio}>
          <div className="mt-11 grid items-start gap-x-12 gap-y-12 xl:grid-cols-[minmax(0,1fr)_400px]">
            <div className="min-w-0">
              <section aria-label="Por receber" className="group relative isolate overflow-hidden rounded-[32px] bg-gold p-7 text-ink sm:p-10">
                <Guilhoche className="-z-10 !text-ink" cx={690} cy={60} rx={190} ry={78} n={48} viewBox="0 0 800 280" opacity={0.34} />
                <h2 className="text-[15px] font-semibold">Por receber</h2><p className="fig mt-4 whitespace-nowrap text-[clamp(3.6rem,9vw,7rem)] font-bold leading-[.86] tracking-tighter">{soma(devido).toLocaleString('pt-PT')} <span className="text-[.38em] tracking-tight">MT</span></p>
                <p className="mt-6 max-w-md text-[15px] leading-relaxed">{devido.length ? `De ${devido.length} ${devido.length === 1 ? 'atendimento' : 'atendimentos'}, de todos os meses. O proprietário marca como pago quando lhe entregar o dinheiro.` : 'Está tudo pago.'}</p>
              </section>
              <section aria-labelledby="movs" className="mt-12"><h2 id="movs" className="display text-[1.9rem] font-medium">Atendimentos de {MES[ref.getMonth()]}</h2>
                {!dias.length ? <p className="mt-6 grid min-h-[150px] place-items-center rounded-[24px] border border-dashed border-line px-6 text-center text-cream/70">Sem atendimentos concluídos neste mês.</p>
                  : <div key={atras} className="enter-fade">{dias.map((l) => <section key={l[0].id} className="mt-7"><h3 className="flex items-baseline justify-between gap-4 border-b border-gold/40 pb-3"><span className="font-semibold text-goldHi">{mesmoDia(l[0].createdAt, h) ? 'Hoje' : maiuscula(dataLonga(l[0].createdAt))}</span><span className="num text-sm text-cream/75">{mt(soma(l))}</span></h3>
                    <ul>{l.map((c) => <li key={c.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line py-4"><div className="min-w-0 flex-1 basis-[170px]"><p className="truncate text-[17px] font-medium">{servico(c)}</p><p className="mt-0.5 truncate text-[13px] text-muted">{c.booking?.client?.name || 'Cliente'}</p></div><Badge tone={c.paid ? 'ok' : 'warn'}>{c.paid ? 'Paga' : 'Por receber'}</Badge><p className="fig min-w-[92px] whitespace-nowrap text-right text-xl font-semibold tracking-tight text-goldHi">{mt(c.amountMt)}</p></li>)}</ul></section>)}</div>}
              </section>
            </div>
            <aside aria-label="Resumo do mês" className="mx-auto w-full max-w-[420px] xl:sticky xl:top-24">
              <Talao titulo={`O seu mês de ${mes}`}><dl>{porServico.map((s) => <LinhaTalao key={s.t} t={`${s.l.length} × ${s.t}`} v={mt(soma(s.l))} />)}{!porServico.length && <LinhaTalao t="Atendimentos" v="0" />}
                <div className="h-3" /><LinhaTalao t="Já recebido" v={mt(soma(doMes.filter((c) => c.paid)))} sub /><LinhaTalao t="Por receber" v={mt(soma(doMes.filter((c) => !c.paid)))} sub /></dl>
                <div className="mt-6 border-t-4 border-double border-ink pt-5"><p className="text-[15px] font-semibold">Ganhou</p><p className="fig mt-2 whitespace-nowrap text-[clamp(2.7rem,12vw,3.9rem)] font-bold leading-[.95] tracking-tighter">{soma(doMes).toLocaleString('pt-PT')} <span className="text-[.42em] tracking-tight">MT</span></p></div>
                <p className="mt-6 border-t-2 border-dashed border-ink/35 pt-4 text-center text-[13px]">Desde o início: {mt(soma(items))}</p></Talao>
            </aside>
          </div>
        </DataState>}
      </Page>
    </BarberShell>
  );
}
