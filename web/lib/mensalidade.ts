import { mt } from './format';

export type Paga = { mes: string; valorMt: number; meio: string; pagoEm: string };
export type Agora = { mes: string; vence: string; faltam: number; estado: 'emdia' | 'avencer' | 'atraso'; atrasados: number; aPagarMt: number };
export type Conta = { ativa: false } | ({ ativa: true; valorMt: number; dia: number; numero: string; numero2: string | null; titular: string | null; pagas: Paga[] } & Agora);

/** A carteira a que o número pertence, pelo prefixo da rede; '' se não se souber. */
export const carteira = (n: string) => ({ 84: 'M-Pesa', 85: 'M-Pesa', 86: 'e-Mola', 87: 'e-Mola' } as Record<string, string>)[n.replace(/\D/g, '').replace(/^258(?=\d{9}$)/, '').slice(0, 2)] || '';

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
/** «2027-02» → «fevereiro de 2027». Sem passar por Date, para o fuso não trocar o mês. */
export const mesExtenso = (m: string) => `${MESES[Number(m.slice(5, 7)) - 1]} de ${m.slice(0, 4)}`;
export const diaExtenso = (d: string) => `${Number(d.slice(8, 10))} de ${MESES[Number(d.slice(5, 7)) - 1]}`;
export const frase = (a: Agora) => {
  const n = Math.abs(a.faltam);
  if (a.estado === 'atraso') return a.atrasados > 1 ? `${a.atrasados} meses em atraso` : `Em atraso há ${n} ${n === 1 ? 'dia' : 'dias'}`;
  return a.faltam === 0 ? 'Vence hoje' : a.faltam === 1 ? 'Vence amanhã' : `Vence a ${diaExtenso(a.vence)}`;
};
export const avisoPago = (casa: string, a: Agora) => `Olá. Já paguei a mensalidade do sistema${casa ? ` (${casa})` : ''}: ${a.atrasados > 1 ? `${a.atrasados} meses` : mesExtenso(a.mes)}, ${mt(a.aPagarMt).replace('\u00a0', ' ')}. Envio a seguir o comprovativo.`;
