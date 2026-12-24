import { DIAS, estadoHorario, type Horario } from '../lib/format';
import { Phone, Pin, Whatsapp } from './icons';
import { Brasao } from './logo';

/** A placa da porta: o nome, o horário e os contactos, como os clientes os vão ler. */
export function Placa({ nome, horario, telefone, whatsapp, morada, hoje, publica = false }: { /** no site: só o logótipo e o horário, sem recados para o dono */ publica?: boolean; nome: string; horario?: Horario | null; telefone?: string; whatsapp?: string; morada?: string; hoje?: string }) {
  const estado = estadoHorario(horario);
  const linhas = [{ Ic: Phone, v: telefone }, { Ic: Whatsapp, v: whatsapp }, { Ic: Pin, v: morada }].filter((x) => x.v);
  return (
    <div className="relative pt-[92px]">
      {/* prego e correntes */}
      <svg aria-hidden viewBox="0 0 400 96" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[96px] w-full text-goldLo"><path d="M200 12 L62 96 M200 12 L338 96" fill="none" stroke="currentColor" strokeWidth="5" strokeDasharray="9 5" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg>
      <span aria-hidden className="absolute left-1/2 top-1 h-5 w-5 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#EBD5A0,#8C6D33)] shadow-[0_4px_8px_rgba(0,0,0,.8)]" />
      <div className="relative rounded-[26px] bg-[linear-gradient(145deg,#EBD5A0,#D3AC5B_30%,#C39A48_70%,#D3AC5B)] p-3 text-ink shadow-[0_44px_60px_-20px_rgba(0,0,0,.95)]">
        <div className="rounded-[17px] border-2 border-ink/75 px-6 pb-8 pt-7 sm:px-8">
          {publica ? <Brasao className="mx-auto h-auto w-[210px] drop-shadow-[0_10px_14px_rgba(0,0,0,.35)] sm:w-[240px]" alt={nome} /> : <div className="text-center"><Brasao size={120} className="mx-auto" /><p className="display mt-3 text-balance break-words text-[1.9rem] font-semibold leading-[1.05]">{nome.trim() || 'Nome da barbearia'}</p></div>}
          {estado && !publica && <p className={`mx-auto mt-6 flex w-fit items-center gap-3 rounded-full px-5 py-2.5 text-sm font-semibold ${estado.aberto ? 'bg-ink text-goldHi' : 'border-2 border-ink'}`}>{estado.aberto && <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-ok" />}{estado.texto}</p>}
          <dl className="mt-6 border-t-2 border-ink/75">{DIAS.map(([k, d]) => { const h = horario?.[k]; return <div key={k} className={`flex items-baseline justify-between gap-4 border-b border-ink/25 px-2 py-2 text-[15px] ${k === hoje ? 'bg-ink font-semibold text-goldHi' : ''}`}><dt>{d}</dt><dd className="num font-semibold">{h?.open ? `${h.from} às ${h.to}` : <span className="font-normal">Encerrado</span>}</dd></div>; })}</dl>
          {!publica && (linhas.length ? <ul className="mt-6 space-y-2.5">{linhas.map(({ Ic, v }, i) => <li key={i} className="flex items-start gap-3 text-[15px] font-medium"><Ic size={14} className="mt-1 shrink-0" /><span className="min-w-0 break-words">{v}</span></li>)}</ul> : <p className="mt-6 text-center text-sm">Sem contactos. Os clientes não sabem como o encontrar.</p>)}
        </div>
      </div>
    </div>
  );
}
