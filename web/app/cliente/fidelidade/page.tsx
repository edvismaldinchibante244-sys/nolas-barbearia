'use client';
import { useState } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { useData } from '../../../lib/use-data';
import { erroApi } from '../../../lib/format';
import { ClientShell } from '../../../components/client-shell';
import { Brasao } from '../../../components/logo';
import { Guilhoche } from '../../../components/guilhoche';
import { Mostrador } from '../../../components/mostrador';
import { DataState, Empty, LoadError, Meter, Modal, Notice, useConfirm } from '../../../components/ui';
import { Arrow, CalendarPlus, Coins, Crown, Gift, Lock, Percent, Razor, Scissors, type IconType } from '../../../components/icons';

const ICONE: Record<string, IconType> = { 'desconto-10': Percent, 'barba-gratis': Razor, 'corte-gratis': Scissors, 'combo-vip': Crown };

export default function Fidelidade() {
  const me = useData<any>('/users/me'); const rewards = useData<any[]>('/users/rewards'); const cfg = useData<any>('/settings');
  const [erro, setErro] = useState(''); const [busy, setBusy] = useState(''); const [vale, setVale] = useState<{ r: any; em: Date } | null>(null);
  const [dialogo, ask] = useConfirm();
  const points = me.data?.loyaltyPoints ?? 0; const lista = rewards.data || [];
  const next = lista.find((r) => r.cost > points); const jaTem = lista.filter((r) => r.cost <= points).length;
  const porCorte: number = cfg.data?.pointsPerBooking || 0;
  const cortes = (cost: number) => (porCorte ? Math.ceil((cost - points) / porCorte) : 0);
  const falta = (cost: number) => { const n = cortes(cost); return n ? `Faltam ${n} ${n === 1 ? 'atendimento' : 'atendimentos'}` : `Faltam ${cost - points} pontos`; };
  const pronto = !!me.data && !!rewards.data;

  async function redeem(r: any) {
    if (!(await ask({ title: r.title, text: `Vai trocar ${r.cost} pontos por esta recompensa. Fica com ${points - r.cost}. Faça a troca quando estiver na barbearia.`, confirm: 'Trocar pontos' }))) return;
    setBusy(r.id); setErro('');
    try {
      const { data } = await api.post('/users/me/redeem', { rewardId: r.id });
      me.setData((u: any) => ({ ...u, loyaltyPoints: data.loyaltyPoints })); setVale({ r, em: new Date() });
    } catch (e) { setErro(erroApi(e, 'Não foi possível trocar os pontos.')); }
    finally { setBusy(''); }
  }

  return (
    <ClientShell>
      <section className="cartao relative isolate overflow-hidden border-b border-gold/25">
        <div className="mx-auto grid max-w-[1360px] grid-cols-[minmax(0,1fr)] items-center gap-x-12 gap-y-6 px-4 py-12 sm:px-8 lg:min-h-[680px] lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)] lg:px-12 lg:py-10">
          <div className="enter">
            <h1 className="display max-w-[12ch] text-balance text-[clamp(3rem,6vw,5.6rem)] font-medium leading-[.96]">{!pronto ? 'Cada corte conta' : !next ? 'Já ganhou tudo' : jaTem ? 'Tem prémios à espera' : 'Cada corte conta'}</h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-cream/85">{!pronto ? ' ' : next ? <>{falta(next.cost)} para <span className="font-semibold text-goldHi">{next.title.toLowerCase()}</span>.{porCorte > 0 && ` Ganha ${porCorte} pontos por cada um.`}</> : 'Tem pontos para qualquer recompensa. Escolha a sua.'}</p>
            <div className="mt-9 flex flex-wrap gap-3">{jaTem > 0 && <a href="#premios" className="btn-gold !min-h-[56px] !px-8 text-[15px]"><Gift size={14} /> Escolher prémio</a>}<Link href="/cliente/marcar" className={`${jaTem ? 'btn-ghost bg-ink/40' : 'btn-gold'} !min-h-[56px] !px-8 text-[15px]`}><CalendarPlus size={14} /> {jaTem ? 'Marcar atendimento' : 'Marcar e ganhar pontos'}</Link></div>
          </div>
          <div className="enter max-lg:-mx-2" style={{ animationDelay: '.12s' }}>{me.error && !me.data ? <LoadError onRetry={me.reload} what="os seus pontos" /> : <Mostrador pontos={points} recompensas={lista} loading={!pronto} />}</div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pb-10 sm:px-8 lg:px-12">
        {erro && <div className="pt-8"><Notice tone="bad">{erro}</Notice></div>}
        <section id="premios" aria-labelledby="t-premios" className="scroll-mt-24 py-16 lg:py-24">
          <h2 id="t-premios" className="display text-[2.4rem] font-medium leading-none sm:text-[3.4rem]">O que pode ganhar</h2>
          <DataState q={rewards} what="as recompensas" empty={<Empty icon={Gift} title="Sem recompensas de momento" />}>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:gap-5 xl:grid-cols-4">{lista.map((r, i) => { const can = points >= r.cost, prox = r.id === next?.id, Ic = ICONE[r.id] || Gift; return (
              <li key={r.id} className={`enter group relative isolate flex min-h-[400px] flex-col overflow-hidden rounded-[26px] border p-7 transition-transform duration-500 ease-expo hover:-translate-y-1.5 ${can ? 'border-gold bg-gold text-ink' : prox ? 'cartao border-gold/60' : 'border-line bg-card'}`} style={{ animationDelay: `${i * 80}ms` }}>
                <Guilhoche className={`-z-10 ${can ? '!text-ink' : ''}`} cx={150} cy={128} rx={132} ry={[40, 56, 74, 94][i % 4]} n={[26, 34, 42, 52][i % 4]} viewBox="0 0 300 400" opacity={can ? 0.3 : prox ? 0.42 : 0.2} />
                <div className="flex items-baseline gap-2"><span className="fig text-[2.2rem] font-semibold leading-none tracking-tight">{r.cost}</span><span className={`text-sm ${can ? '' : 'text-muted'}`}>pontos</span></div>
                <span className={`mx-auto mt-6 grid h-[76px] w-[76px] place-items-center rounded-full ${can ? 'bg-ink text-gold' : prox ? 'bg-ink text-goldHi' : 'bg-ink text-gold/70'}`}><Ic size={30} /></span>
                <div className="mt-auto pt-8"><h3 className="display text-[1.9rem] font-medium leading-[1.05]">{r.title}</h3><p className={`mt-2 text-sm ${can ? 'text-ink/80' : 'text-muted'}`}>{r.description}</p>
                  <div className="mt-6 flex min-h-[48px] items-center">{can ? <button type="button" onClick={() => redeem(r)} disabled={!!busy} className="btn w-full bg-ink text-goldHi hover:bg-black">{busy === r.id ? 'Um momento' : 'Trocar'}</button>
                    : <div className="w-full"><Meter value={Math.round((points / r.cost) * 100)} label={`Progresso para ${r.title}`} /><p className={`mt-3 flex items-center gap-2 text-sm ${prox ? 'text-goldHi' : 'text-muted'}`}><Lock size={11} />{falta(r.cost)}</p></div>}</div></div>
              </li>); })}</ul>
          </DataState>
        </section>

        <section aria-labelledby="como" className="grid gap-x-16 gap-y-10 border-t border-line py-16 lg:grid-cols-[340px_1fr]">
          <h2 id="como" className="display text-[2.4rem] font-medium leading-[1.02]">Como funciona</h2>
          <ol className="grid gap-9 sm:grid-cols-3">{([[Scissors, 'Vem cortar', 'Marque no site ou na app e apareça.'], [Coins, porCorte ? `Ganha ${porCorte} pontos` : 'Ganha pontos', 'Entram sozinhos quando o barbeiro conclui o atendimento.'], [Gift, 'Troca na barbearia', 'Escolha o prémio aqui e mostre o vale ao balcão.']] as [IconType, string, string][]).map(([Ic, t, d]) => <li key={t}><Ic size={24} className="text-gold" /><h3 className="mt-5 text-lg font-semibold">{t}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{d}</p></li>)}</ol>
        </section>
      </div>
      {vale && (
        <Modal title="O seu vale" onClose={() => setVale(null)}>
          <div className="cartao relative isolate overflow-hidden rounded-2xl border border-gold/50 px-6 py-9 text-center"><Guilhoche className="-z-10" cx={200} cy={126} rx={170} ry={70} n={44} opacity={0.3} />
            <Brasao size={110} className="mx-auto" /><p className="display mt-5 text-[2.3rem] font-medium leading-none">{vale.r.title}</p><p className="mt-3 text-sm text-cream/80">{vale.r.description}</p>
            <p className="mt-7 border-t-2 border-dotted border-gold/40 pt-5 font-medium">{me.data?.name}</p><p className="num mt-1 text-sm text-cream/75">{vale.em.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })}, às {vale.em.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}</p></div>
          <p className="mt-5 text-sm leading-relaxed text-cream/80">Mostre esta confirmação na barbearia. Faça já uma captura do ecrã: este vale só aparece agora.</p>
          <button type="button" onClick={() => setVale(null)} className="btn-gold mt-6 w-full">Já guardei <Arrow size={12} /></button>
        </Modal>
      )}
      {dialogo}
    </ClientShell>
  );
}
