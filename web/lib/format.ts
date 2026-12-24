/* Formatos e estados partilhados por todas as áreas. */
export const mt = (n: number | null | undefined = 0) => `${Math.round(Number(n) || 0).toLocaleString('pt-PT')}\u00a0MT`;

export const dataCurta = (d: string | Date) => new Date(d).toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' });
export const dataLonga = (d: string | Date) => new Date(d).toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' });
export const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const hojeISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
export const iniciais = (nome = '') => nome.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
export const erroApi = (e: any, alternativa: string) => {
  const m = e?.response?.data?.message;
  return Array.isArray(m) ? m.join('. ') : m || alternativa;
};

export type Tom = 'ok' | 'warn' | 'bad' | 'gold' | 'neutral';
export const ESTADO: Record<string, { t: string; tom: Tom }> = {
  PENDING: { t: 'Pendente', tom: 'warn' },
  CONFIRMED: { t: 'Confirmada', tom: 'ok' },
  IN_PROGRESS: { t: 'Em atendimento', tom: 'gold' },
  DONE: { t: 'Concluída', tom: 'neutral' },
  CANCELLED: { t: 'Cancelada', tom: 'bad' },
};

/* ---------- horário da barbearia (Configurações) ---------- */
export const DIAS: [string, string][] = [['seg', 'Segunda'], ['ter', 'Terça'], ['qua', 'Quarta'], ['qui', 'Quinta'], ['sex', 'Sexta'], ['sab', 'Sábado'], ['dom', 'Domingo']];
export type Horario = Record<string, { open: boolean; from: string; to: string }>;

/** Dia e hora atuais em Moçambique, seja qual for o fuso do servidor ou do visitante. */
export function agoraMaputo() {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Maputo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const g = (t: string) => p.find((x) => x.type === t)?.value || '';
  const dia = ({ Mon: 'seg', Tue: 'ter', Wed: 'qua', Thu: 'qui', Fri: 'sex', Sat: 'sab', Sun: 'dom' } as Record<string, string>)[g('weekday')];
  return { dia, hora: `${g('hour')}:${g('minute')}` };
}
export function estadoHorario(h?: Horario | null) {
  if (!h) return null;
  const { dia, hora } = agoraMaputo();
  const hoje = h[dia];
  if (hoje?.open && hora >= hoje.from && hora < hoje.to) return { aberto: true, texto: `Aberto até às ${hoje.to}` };
  if (hoje?.open && hora < hoje.from) return { aberto: false, texto: `Abre hoje às ${hoje.from}` };
  const ordem = DIAS.map(([k]) => k); const i = ordem.indexOf(dia);
  for (let n = 1; n <= 7; n++) {
    const k = ordem[(i + n) % 7];
    if (h[k]?.open) return { aberto: false, texto: `Abre ${n === 1 ? 'amanhã' : DIAS.find(([x]) => x === k)![1].toLowerCase()} às ${h[k].from}` };
  }
  return { aberto: false, texto: 'Encerrado' };
}

/** «1.000», «1 000» ou «1000,00» → 1000. Number('1.000') dava 1. */
export const inteiro = (s: string | number) => Number(String(s).replace(/,.*$/, '').replace(/\D/g, '')) || 0;
