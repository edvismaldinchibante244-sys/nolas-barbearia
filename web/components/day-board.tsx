'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../lib/api';
import { DIAS, dataLonga, erroApi, ESTADO, maiuscula, mt } from '../lib/format';
import { duracao, maisDias, mesmoDia, minutos, PASSO, precoDaMarcacao, relogio, tempo, useAgora } from '../lib/agenda';
import { Avatar, BookingStatus, Busy, Empty, LoadError, Modal, Rows, useToast } from './ui';
import { ArrowLeft, Arrow, Note, UserTie } from './icons';

const PX_MIN = 1.55; // largura mínima de um minuto; o dia estica até encher o quadro
const LINHA = 88;    // altura de cada barbeiro
const ORDEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
const COR: Record<string, string> = {
  PENDING: 'border-dashed border-gold/45 bg-[#1A1712] text-cream',
  CONFIRMED: 'border-gold/35 bg-[#2A2316] text-cream',
  IN_PROGRESS: 'border-gold bg-gold text-ink',
  DONE: 'border-line bg-cardHi text-muted',
};

/** Marcações que se cruzam ficam em alturas diferentes, em vez de uma tapar a outra. */
function empilhar(l: any[]) {
  const fins: number[] = [];
  const r = l.map((b) => { const i = minutos(b.time); let n = fins.findIndex((f) => f <= i); if (n < 0) n = fins.length; fins[n] = i + duracao(b); return { b, n }; });
  return { r, niveis: Math.max(fins.length, 1) };
}

/** Marcações de toda a equipa e horário da casa. Volta a ler de minuto a minuto. */
export function useAgendaEquipa(barbeiros: any[] | null) {
  const [todas, setTodas] = useState<Record<string, any[]> | null>(null); const [falhou, setFalhou] = useState(false);
  const [cfg, setCfg] = useState<any>(null);
  const ler = useCallback(async () => {
    if (!barbeiros) return;
    try {
      const l = await Promise.all(barbeiros.map((b) => api.get(`/bookings/barber/${b.id}`).then((r) => [b.id, r.data] as const)));
      setTodas(Object.fromEntries(l)); setFalhou(false);
    } catch { setFalhou(true); }
  }, [barbeiros]);
  useEffect(() => { api.get('/settings').then((r) => setCfg(r.data || {})).catch(() => setCfg({ falhou: true })); }, []);
  useEffect(() => { ler(); const t = setInterval(() => { if (!document.hidden) ler(); }, 60_000); return () => clearInterval(t); }, [ler]);
  return { todas, falhou, cfg, horario: cfg ? cfg.openingHours || {} : null, ler };
}

/** O dia da barbearia: um barbeiro por linha, as marcações no tempo e a hora atual. */
export function DayBoard({ barbers, reloadBarbers, agenda, dia, setDia, aberta, setAberta, onChanged }: {
  barbers: { data: any[] | null; error: boolean; loading: boolean }; reloadBarbers: () => void; agenda: ReturnType<typeof useAgendaEquipa>;
  dia: Date | null; setDia: (d: Date) => void; aberta: any | null; setAberta: (b: any | null) => void; onChanged?: () => void;
}) {
  const { todas, falhou, horario, ler } = agenda;
  const [aMudar, setAMudar] = useState(false); const [toast, notify] = useToast();
  const agora = useAgora(); const trilho = useRef<HTMLDivElement>(null); const [larg, setLarg] = useState(0);
  const equipa = useMemo(() => (barbers.data || []).filter((b) => b.active !== false), [barbers.data]);

  const eHoje = !!dia && mesmoDia(dia, new Date());
  const doDia = useCallback((id: string) => (dia && todas?.[id] ? todas[id].filter((b) => b.status !== 'CANCELLED' && mesmoDia(b.date, dia)).sort((a, b) => a.time.localeCompare(b.time)) : []), [dia, todas]);
  // quem já não está ativo só aparece se tiver marcações nesse dia
  const linhas = useMemo(() => (barbers.data || []).filter((b) => equipa.includes(b) || doDia(b.id).length).map((b) => ({ barbeiro: b, lista: doDia(b.id) })), [barbers.data, equipa, doDia]);
  const lista = useMemo(() => linhas.flatMap((l) => l.lista.map((b) => ({ ...b, quem: l.barbeiro.user?.name }))).sort((a, b) => a.time.localeCompare(b.time)), [linhas]);

  const h = dia && horario?.[ORDEM[dia.getDay()]];
  const abre = h?.open ? minutos(h.from) : 480, fecha = h?.open ? minutos(h.to) : 1140;
  const ini = Math.floor(Math.min(abre, ...lista.map((b) => minutos(b.time))) / 60) * 60;
  const fim = Math.ceil(Math.max(fecha, ...lista.map((b) => minutos(b.time) + duracao(b))) / 60) * 60;
  const horas = Array.from({ length: (fim - ini) / 60 + 1 }, (_, i) => ini + i * 60);
  const PX = Math.max(PX_MIN, larg / (fim - ini));
  const linhaAgora = eHoje && agora !== null && agora >= ini && agora <= fim ? (agora - ini) * PX : null;

  const pronto = !!todas && !!horario && !!dia;
  useEffect(() => {
    const el = trilho.current; if (!el) return;
    const o = new ResizeObserver(() => setLarg(el.clientWidth)); o.observe(el); return () => o.disconnect();
  }, [pronto, dia, linhas.length]);
  const semana = dia ? Array.from({ length: 7 }, (_, i) => maisDias(dia, i - ((dia.getDay() + 6) % 7))) : [];
  const quantas = (d: Date) => Object.values(todas || {}).flat().filter((b) => b.status !== 'CANCELLED' && mesmoDia(b.date, d)).length;
  useEffect(() => {
    if (!pronto || !trilho.current) return;
    const alvo = eHoje && agora !== null ? agora : lista[0] ? minutos(lista[0].time) : ini;
    trilho.current.scrollLeft = Math.max(0, (alvo - ini) * PX - trilho.current.clientWidth * 0.38);
    // só ao abrir e ao mudar de dia: não puxar o quadro enquanto alguém o lê
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pronto, dia]);

  async function avancar() {
    const p = PASSO[aberta.status]; if (!p) return;
    setAMudar(true);
    try { await api.patch(`/bookings/${aberta.id}/status?value=${p.next}`); setAberta(null); notify(p.next === 'DONE' ? 'Atendimento concluído. Pagamento, comissão e pontos registados.' : 'Marcação atualizada.'); await ler(); onChanged?.(); }
    catch (e) { notify(erroApi(e, 'Não foi possível atualizar a marcação.'), 'bad'); }
    finally { setAMudar(false); }
  }

  const valor = lista.reduce((s, b) => s + precoDaMarcacao(b), 0);
  const porAtender = lista.filter((b) => b.status !== 'DONE').length;
  const ocupados = lista.reduce((s, b) => s + duracao(b), 0);
  const ocupacao = h?.open && equipa.length ? Math.min(100, Math.round((ocupados / ((fecha - abre) * equipa.length)) * 100)) : null;
  const resumo = [[String(lista.length), lista.length === 1 ? 'marcação' : 'marcações'], [String(porAtender), 'por atender'], [mt(valor), 'em serviços'], ...(ocupacao !== null ? [[`${ocupacao}%`, 'da agenda ocupada']] : [])];
  const nomeDia = h && !h.open ? `${DIAS.find(([k]) => k === ORDEM[dia!.getDay()])?.[1]}, encerrado` : null;

  return (
    <section aria-label="Agenda do dia" className="surface overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 px-5 pb-6 pt-6 sm:px-7 sm:pt-7">
        <div>
          <h2 className="display text-[1.9rem] font-medium leading-tight sm:text-[2.5rem]">{!dia ? ' ' : eHoje ? 'O dia de hoje' : maiuscula(dataLonga(dia))}</h2>{dia && !eHoje && <button type="button" onClick={() => setDia(new Date())} className="link mt-2 min-h-[32px]"><ArrowLeft size={11} /> Voltar a hoje</button>}
          <dl className="mt-3 flex flex-wrap gap-x-7 gap-y-2">{pronto && (lista.length ? resumo.map(([v, t]) => <div key={t} className="flex items-baseline gap-2"><dd className="fig text-lg font-semibold text-goldHi">{v}</dd><dt className="text-[13px] text-muted">{t}</dt></div>) : <div className="text-sm text-muted">{nomeDia || 'Dia livre. As marcações feitas no site aparecem aqui sozinhas.'}</div>)}</dl>
        </div>
        <div className="flex w-full items-center gap-2 max-sm:flex-wrap max-sm:justify-between lg:w-auto">
          <button type="button" aria-label="Semana anterior" onClick={() => dia && setDia(maisDias(dia, -7))} className="icon-btn"><ArrowLeft size={12} /></button>
          <div className="grid grid-cols-7 gap-1.5 max-sm:order-first max-sm:w-full sm:flex-1">{semana.map((d) => { const on = mesmoDia(d, dia!), n = quantas(d), h0 = mesmoDia(d, new Date()); return (
            <button key={d.toDateString()} type="button" aria-pressed={on} aria-label={`${maiuscula(dataLonga(d))}, ${n} ${n === 1 ? 'marcação' : 'marcações'}`} onClick={() => setDia(d)}
              className={`flex min-h-[72px] flex-col items-center justify-center rounded-2xl border transition-colors duration-300 lg:w-[62px] ${on ? 'border-gold bg-gold text-ink' : `hover:border-gold/60 ${h0 ? 'border-gold/45 text-goldHi' : 'border-line text-cream/80'}`}`}>
              <span className={`text-[11px] ${on ? 'font-semibold' : 'text-muted'}`}>{h0 ? 'Hoje' : DIAS.find(([k]) => k === ORDEM[d.getDay()])![1].slice(0, 3)}</span><span className="fig mt-0.5 text-xl font-semibold leading-none">{d.getDate()}</span>
              <span className="mt-1.5 flex h-1.5 items-center gap-[3px]" aria-hidden>{Array.from({ length: Math.min(n, 4) }, (_, i) => <span key={i} className={`h-1.5 w-1.5 rounded-full ${on ? 'bg-ink' : 'bg-gold'}`} />)}</span>
            </button>); })}</div>
          <button type="button" aria-label="Semana seguinte" onClick={() => dia && setDia(maisDias(dia, 7))} className="icon-btn"><Arrow size={12} /></button>
        </div>
      </div>

      {(barbers.error && !barbers.data) || (falhou && !todas) ? <LoadError what="a agenda" onRetry={() => { reloadBarbers(); ler(); }} />
        : !pronto ? <Rows n={3} />
        : !linhas.length ? <Empty icon={UserTie} title="Ainda não há barbeiros ativos">Adicione a equipa para ver aqui o dia de cada um.</Empty>
        : <>
          {/* computador: linha do tempo */}
          <div key={dia!.toDateString()} className="enter-fade hidden border-t border-line md:flex">
            <div className="w-[190px] shrink-0 border-r border-line pt-9">{linhas.map(({ barbeiro, lista: l }) => (
              <div key={barbeiro.id} className="flex items-center gap-3 border-t border-line pl-5 pr-3" style={{ height: LINHA * empilhar(l).niveis }}><Avatar name={barbeiro.user?.name} src={barbeiro.user?.avatarUrl} size={44} /><div className="min-w-0"><p className="truncate text-sm font-medium">{barbeiro.user?.name?.split(' ').slice(0, 2).join(' ')}</p><p className="num mt-0.5 text-xs text-muted">{l.length || 'Sem'} {l.length === 1 ? 'marcação' : 'marcações'}</p></div></div>
            ))}</div>
            <div ref={trilho} tabIndex={0} role="region" aria-label="Linha do tempo" className="relative flex-1 overflow-x-auto">
              <div className="relative" style={{ width: (fim - ini) * PX }}>
                <div className="num relative h-9 text-[11px] text-muted" aria-hidden>{horas.map((m) => <span key={m} className={`absolute top-2.5 ${m === fim ? '-translate-x-full pr-2' : 'pl-2'}`} style={{ left: (m - ini) * PX }}>{relogio(m)}</span>)}</div>
                {horas.map((m) => <span key={m} aria-hidden className="absolute bottom-0 top-0 w-px bg-line/80" style={{ left: (m - ini) * PX }} />)}
                {linhas.map(({ barbeiro, lista: l }) => { const { r, niveis } = empilhar(l); return (
                  <ul key={barbeiro.id} aria-label={barbeiro.user?.name} className="relative border-t border-line" style={{ height: LINHA * niveis }}>{r.map(({ b, n }, i) => { const w = duracao(b) * PX - 5; return (
                    <li key={b.id} className="absolute z-10" style={{ left: (minutos(b.time) - ini) * PX + 3, top: n * LINHA + 10, width: w, height: LINHA - 21, animation: `enter .6s var(--expo) ${i * 45}ms both` }}>
                      <button type="button" onClick={() => setAberta({ ...b, quem: barbeiro.user?.name })} title={`${b.time}, ${b.client?.name}, ${b.service?.name}`} aria-label={`${b.time}, ${b.client?.name}, ${b.service?.name}, ${ESTADO[b.status]?.t}`}
                        className={`flex h-full w-full flex-col justify-center overflow-hidden rounded-xl border text-left ${w < 64 ? 'px-1' : 'px-2.5'} transition-[filter,transform] duration-300 ease-expo hover:-translate-y-0.5 hover:brightness-125 ${COR[b.status] || COR.PENDING}`}>
                        <span className={`w-full font-semibold leading-tight ${w < 64 ? 'overflow-hidden whitespace-nowrap text-[11px] tracking-tight' : 'truncate text-[13px]'}`}>{w < 110 ? b.client?.name?.split(' ')[0] : b.client?.name}</span><span className="num mt-0.5 w-full overflow-hidden whitespace-nowrap text-[11px] opacity-75">{b.time}{w > 110 ? `, ${b.service?.name}` : ''}</span>
                      </button>
                    </li>); })}</ul>); })}
                {linhaAgora !== null && <span aria-hidden className="absolute bottom-0 left-0 top-9 bg-ink/45" style={{ width: linhaAgora }} />}
                {linhaAgora !== null && <span aria-hidden className="z-[5] pointer-events-none absolute bottom-0 top-0 w-px bg-goldHi" style={{ left: linhaAgora }}><span className="num absolute -left-[21px] top-1.5 rounded-md bg-goldHi px-1.5 py-0.5 text-[11px] font-bold text-ink">{relogio(agora!)}</span></span>}
              </div>
            </div>
          </div>
          {/* telemóvel: por ordem de chegada */}
          <div className="border-t border-line md:hidden">{!lista.length ? <p className="px-5 py-10 text-center text-sm text-muted">{nomeDia || 'Sem marcações neste dia.'}</p> : <ol className="divide-y divide-line">{lista.map((b) => (
            <li key={b.id}><button type="button" onClick={() => setAberta(b)} className={`flex w-full items-center gap-4 px-5 py-4 text-left ${b.status === 'IN_PROGRESS' ? 'bg-gold/[.07]' : ''}`}><span className={`num w-12 text-base font-semibold ${b.status === 'DONE' ? 'text-muted' : 'text-goldHi'}`}>{b.time}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{b.client?.name}</span><span className="mt-0.5 block truncate text-xs text-muted">{b.quem?.split(' ')[0]}, {b.service?.name}</span></span><BookingStatus status={b.status} /></button></li>
          ))}</ol>}</div>
        </>}

      {aberta && (
        <Modal title={aberta.client?.name || 'Marcação'} description={`${maiuscula(dataLonga(aberta.date))}, às ${aberta.time}`} onClose={() => setAberta(null)}>
          <dl className="border-t border-line text-sm">{[['Serviço', aberta.service?.name], ['Barbeiro', aberta.quem], ['Duração', tempo(duracao(aberta))], ['Preço', mt(precoDaMarcacao(aberta))], ...(aberta.discountPct ? [['Promoção', `${aberta.promotionTitle}, ${aberta.discountPct}%`]] : [])].map(([k, v]) => <div key={k} className="flex justify-between gap-6 border-b border-line py-3.5"><dt className="text-muted">{k}</dt><dd className="num text-right font-medium">{v}</dd></div>)}</dl>
          {aberta.notes && <p className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-cream/80"><Note size={12} className="mt-1 text-gold" />{aberta.notes}</p>}
          <div className="mt-6 flex items-center justify-between gap-4"><BookingStatus status={aberta.status} />{PASSO[aberta.status] && <button type="button" onClick={avancar} disabled={aMudar} className="btn-gold"><Busy on={aMudar} text="Um momento">{PASSO[aberta.status].label}</Busy></button>}</div>
        </Modal>
      )}
      {toast}
    </section>
  );
}
