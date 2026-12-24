/** Regras de horário da agenda, sem base de dados. As horas são sempre as de Moçambique. */
export type Horario = Record<string, { open: boolean; from: string; to: string } | undefined>;
export type Ocupado = { time: string; durationMin: number };

const TZ = 'Africa/Maputo';
const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
const min = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const hhmm = (n: number) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

/** Dia (AAAA-MM-DD) em Moçambique. A web envia a meia-noite UTC e a app a meia-noite local: ambas dão o mesmo dia. */
export function diaMaputo(v: string | Date): string | null {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
export const horaMaputo = (d: Date) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);

/** Intervalo de instantes que correspondem a esse dia em Moçambique (UTC+2, sem hora de verão). */
export function limitesDoDia(dia: string) {
  const gte = new Date(`${dia}T00:00:00+02:00`);
  return { gte, lt: new Date(gte.getTime() + 24 * 60 * 60 * 1000) };
}

export function horasLivres(o: { dia: string; agora: Date; horario: Horario; intervalo: number; duracao: number; ocupados: Ocupado[] }) {
  const hoje = diaMaputo(o.agora)!;
  const h = o.horario[DIAS[new Date(`${o.dia}T00:00:00Z`).getUTCDay()]];
  if (!h?.open) return { closed: true, times: [] as string[] };
  if (o.dia < hoje) return { closed: false, times: [] as string[] };
  const passo = o.intervalo >= 5 ? o.intervalo : 30;
  const duracao = o.duracao > 0 ? o.duracao : 30;
  const minimo = o.dia === hoje ? min(horaMaputo(o.agora)) : -1;
  const times: string[] = [];
  for (let t = min(h.from); t + duracao <= min(h.to); t += passo) {
    if (t <= minimo) continue;
    if (o.ocupados.some((x) => t < min(x.time) + (x.durationMin || 30) && min(x.time) < t + duracao)) continue;
    times.push(hhmm(t));
  }
  return { closed: false, times };
}
