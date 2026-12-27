export type Regra = { valorMt: number; dia: number; inicio: string; ativa: boolean };
/** Avisa-se com esta antecedência. */
export const AVISO = 7;

export const mesSeguinte = (m: string) => { const [a, b] = m.split('-').map(Number); return b === 12 ? `${a + 1}-01` : `${a}-${String(b + 1).padStart(2, '0')}`; };
/** O dia de hoje na Beira, seja qual for o fuso do servidor. */
export const hojeMaputo = (agora = Date.now()) => new Date(agora + 2 * 3600_000).toISOString().slice(0, 10);
const dias = (a: string, b: string) => Math.round((Date.parse(a) - Date.parse(b)) / 86_400_000);

/** O primeiro mês por pagar, quando vence e quanto está em atraso. */
export function situacao(r: Regra, pagos: string[], hoje: string) {
  const ja = new Set(pagos); let mes = r.inicio; while (ja.has(mes)) mes = mesSeguinte(mes);
  const venceEm = (m: string) => `${m}-${String(r.dia).padStart(2, '0')}`;
  const vence = venceEm(mes), faltam = dias(vence, hoje);
  let atrasados = 0; for (let m = mes; venceEm(m) < hoje; m = mesSeguinte(m)) if (!ja.has(m)) atrasados++;
  return { mes, vence, faltam, estado: faltam < 0 ? 'atraso' : faltam <= AVISO ? 'avencer' : 'emdia', atrasados, aPagarMt: Math.max(1, atrasados) * r.valorMt };
}
