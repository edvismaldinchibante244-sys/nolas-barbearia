'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useData } from '../lib/use-data';
import { dataCurta, maiuscula, mt } from '../lib/format';
import { linkWa } from '../lib/mensagens';
import { avisoPago, carteira, frase, mesExtenso, type Conta } from '../lib/mensalidade';
import { Alert, Arrow, Calendar, CheckCircle, Whatsapp } from './icons';

/** No Painel, só quando falta pouco para vencer ou já passou. */
export function AvisoMensalidade() {
  const { data: c } = useData<Conta>('/mensalidade');
  if (!c?.ativa || c.estado === 'emdia') return null;
  const mau = c.estado === 'atraso';
  return (
    <Link href="/dashboard/configuracoes#mensalidade" className={`group mt-8 flex items-center gap-5 rounded-2xl border px-5 py-4 transition-colors sm:px-7 ${mau ? 'border-bad/60 hover:border-bad' : 'border-gold/45 hover:border-gold'}`}>
      {mau ? <Alert size={20} className="shrink-0 text-bad" /> : <Calendar size={20} className="shrink-0 text-gold" />}
      <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold">Mensalidade do sistema: {mt(c.aPagarMt)}</span><span className={`mt-0.5 block text-sm ${mau ? 'text-bad' : 'text-cream/75'}`}>{frase(c)}. Veja para onde pagar.</span></span>
      <Arrow size={14} className="shrink-0 text-gold transition-transform duration-300 group-hover:translate-x-1" />
    </Link>
  );
}

/** Em Configurações: quanto, até quando, para que número, e o que já foi pago. */
export function Mensalidade() {
  const { data: c } = useData<Conta>('/mensalidade'); const casa = useData<any>('/settings');
  const [copiado, setCopiado] = useState('');
  if (!c?.ativa) return null;
  const mau = c.estado === 'atraso';
  const copiar = async (n: string) => { try { await navigator.clipboard.writeText(n.replace(/\s/g, '')); setCopiado(n); setTimeout(() => setCopiado(''), 2500); } catch { /* o número está à vista */ } };
  return (
    <section id="mensalidade" aria-labelledby="s-mens" className="scroll-mt-24 border-t border-gold/35 pb-16 pt-9">
      <h2 id="s-mens" className="display text-[1.9rem] font-medium leading-tight sm:text-[2.5rem]">Mensalidade do sistema</h2>
      <p className="mt-2.5 max-w-xl leading-relaxed text-cream/70">Vence no dia {c.dia} de cada mês. Quando o pagamento for confirmado, aparece aqui em baixo.</p>
      <div className="mt-9 flex flex-wrap gap-x-16 gap-y-8 rounded-3xl border border-gold/35 p-7 sm:p-9">
        <div>
          <p className="text-sm text-muted">{c.atrasados > 1 ? `Desde ${mesExtenso(c.mes)}` : maiuscula(mesExtenso(c.mes))}</p>
          <p className="fig mt-2 text-[2.9rem] font-bold leading-none tracking-tighter text-goldHi">{mt(c.aPagarMt)}</p>
          <p className={`mt-4 flex items-center gap-2.5 font-semibold ${mau ? 'text-bad' : 'text-cream'}`}>{mau ? <Alert size={15} /> : <Calendar size={15} className="text-gold" />}{frase(c)}</p>
        </div>
        <div>
          <p className="text-sm text-muted">{c.numero2 ? 'Pagar para um destes números' : 'Pagar para'}</p>
          <ul className="mt-2 space-y-3">{[c.numero, c.numero2].filter((n): n is string => !!n).map((n) => (
            <li key={n}>{carteira(n) && <span className="block text-sm font-semibold text-gold">{carteira(n)}</span>}
              <span className="flex flex-wrap items-center gap-x-5"><span className="fig select-all whitespace-nowrap text-[1.5rem] font-semibold leading-tight tracking-tight">{n}</span><button type="button" onClick={() => copiar(n)} aria-label={`Copiar ${n}`} className="link min-h-[44px]"><span aria-live="polite">{copiado === n ? 'Copiado' : 'Copiar'}</span></button></span></li>))}</ul>
          {c.titular && <p className="mt-1.5 text-cream/75">Em nome de {c.titular}</p>}
        </div>
        <div className="w-full"><a href={linkWa(avisoPago(casa.data?.name || '', c), c.numero)} target="_blank" rel="noopener noreferrer" className="btn-gold max-sm:w-full"><Whatsapp size={16} /> Avisar que já paguei</a></div>
      </div>
      {!!c.pagas.length && <><h3 className="mt-10 text-sm text-muted">Já pagos</h3><ul className="mt-2">{c.pagas.map((p) => (
        <li key={p.mes} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line py-4"><CheckCircle size={16} className="shrink-0 text-ok" /><span className="flex-1 font-semibold">{maiuscula(mesExtenso(p.mes))}</span><span className="num">{mt(p.valorMt)}</span><span className="w-full pl-8 text-sm text-muted sm:w-52 sm:pl-0 sm:text-right">{p.meio}, {dataCurta(p.pagoEm)}</span></li>))}</ul></>}
    </section>
  );
}
