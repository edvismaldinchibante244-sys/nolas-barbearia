'use client';
import { estadoHorario, type Horario } from '../lib/format';
import { duracao, maisDias, mesmoDia, minutos, tempo } from '../lib/agenda';
import { Guilhoche } from './guilhoche';
import { Photo } from './photo';
import { Star } from './icons';

/** O que se passa agora na cadeira de cada barbeiro, tirado das marcações. */
function estado(lista: any[], aberto: boolean, fechou: boolean, agora: number): { b?: any; vivo?: boolean; breve?: boolean; livre?: boolean; t: string; d: string; f?: number } {
  const hoje = new Date();
  const doDia = (d: Date) => lista.filter((b) => b.status !== 'CANCELLED' && mesmoDia(b.date, d)).sort((a, b) => a.time.localeCompare(b.time));
  const l = doDia(hoje); const nome = (b: any) => b.client?.name?.split(' ')[0] || 'Cliente';
  const atual = l.find((b) => b.status === 'IN_PROGRESS');
  if (atual) {
    const passou = agora - minutos(atual.time), total = duracao(atual);
    return { b: atual, vivo: true, t: nome(atual), d: passou >= 0 && passou < total ? `${atual.service?.name}, faltam ${tempo(total - passou)}` : `${atual.service?.name}, desde as ${atual.time}`, f: Math.max(0.04, Math.min(1, passou / total)) };
  }
  const prox = l.find((b) => b.status !== 'DONE');
  if (prox) {
    // quem tem uma marcação dentro de uma hora já não aparece só como «Livre»
    const falta = minutos(prox.time) - agora, fim = prox.status === 'PENDING' ? '. Por confirmar' : '';
    if (falta > 60) return { b: prox, livre: aberto, t: `Livre até às ${prox.time}`, d: `Depois vem ${nome(prox)}${fim}` };
    return { b: prox, breve: true, t: `${nome(prox)} às ${prox.time}`, d: `${falta > 0 ? `Daqui a ${tempo(falta)}` : falta === 0 ? 'É agora' : `À espera há ${tempo(-falta)}`}${fim}` };
  }
  if (aberto) return { livre: true, t: 'Livre', d: l.length ? 'Já atendeu todos por hoje' : 'Sem marcações hoje' };
  const alvo = fechou ? doDia(maisDias(hoje, 1)) : [];
  return { b: alvo[0], t: 'Em descanso', d: alvo[0] ? `Amanhã às ${alvo[0].time}, ${nome(alvo[0])}` : fechou ? 'Amanhã ainda sem marcações' : 'Sem marcações hoje' };
}

/** As cadeiras da casa: um espelho por barbeiro, com quem está a ser atendido. */
export function Cadeiras({ barbeiros, todas, horario, agora, onAbrir }: { barbeiros: any[]; todas: Record<string, any[]>; horario: Horario | null; agora: number; onAbrir: (b: any) => void }) {
  const casa = horario && Object.keys(horario).length ? estadoHorario(horario) : null; const aberto = casa ? casa.aberto : true;
  const fechou = !!casa && !casa.aberto && !casa.texto.startsWith('Abre hoje');
  return (
    <ul className="no-scrollbar flex snap-x gap-4 overflow-x-auto max-sm:-mx-4 max-sm:scroll-pl-4 max-sm:px-4 sm:gap-5">
      {barbeiros.map((b, i) => {
        const e = estado(todas[b.id] || [], aberto, fechou, agora); const nome = b.user?.name || 'Barbeiro';
        const corpo = (<>
          <span className={`arco cartao relative isolate block aspect-[4/5] overflow-hidden border-2 transition-colors duration-500 ${e.vivo || e.breve ? 'border-gold' : 'border-gold/30 group-hover:border-gold/70'}`}>
            <Photo src={b.user?.avatarUrl} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-expo group-hover:scale-105" fallback={<Guilhoche cx={100} cy={112} rx={84} ry={[34, 48, 26, 60][i % 4]} n={34} viewBox="0 0 200 250" opacity={0.55} texto={nome.split(' ').slice(0, 2).map((p: string) => p[0]).join('')} />} />
            <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
            {!!b.reviewsCount && <span className="num absolute inset-x-0 bottom-4 flex items-center justify-center gap-1.5 text-sm font-semibold"><Star size={11} className="text-gold" />{(b.rating || 0).toFixed(1)}</span>}
            {e.f !== undefined && <span className="absolute inset-x-0 bottom-0 h-1.5 bg-gold/20"><span className="block h-full bg-gold transition-[width] duration-1000" style={{ width: `${e.f * 100}%` }} /></span>}
          </span>
          <span className="mt-4 block truncate text-sm text-cream/70">{nome}</span>
          <span className={`display mt-1 flex items-center gap-2.5 text-[1.45rem] font-medium leading-tight ${e.vivo || e.breve ? 'text-goldHi' : ''}`}>{(e.vivo || e.breve || e.livre) && <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${e.vivo ? 'animate-pulse bg-gold' : e.breve ? 'bg-gold' : 'bg-ok'}`} />}<span className="line-clamp-2">{e.t}</span></span>
          <span className="mt-1 block text-[13px] leading-snug text-muted">{e.d}</span>
        </>);
        const cl = 'group block w-full text-left';
        return <li key={b.id} className="enter w-[46%] shrink-0 snap-start sm:w-auto sm:min-w-[136px] sm:max-w-[300px] sm:flex-1" style={{ animationDelay: `${i * 90}ms` }}>{e.b ? <button type="button" className={cl} aria-label={`${nome}: ${e.t}. ${e.d}. Ver marcação`} onClick={() => onAbrir({ ...e.b, quem: nome })}>{corpo}</button> : <div className={cl}>{corpo}</div>}</li>;
      })}
    </ul>
  );
}
