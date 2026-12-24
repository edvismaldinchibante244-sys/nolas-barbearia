/** Os grupos da tabela de preços da casa, pela ordem em que lá estão. Tem de ser igual a backend/src/services/grupos.ts. */
export const DOMICILIO = 'Cortes ao domicílio';
export const GRUPOS = ['Adultos', 'Crianças', DOMICILIO, 'Casamento', 'Outros serviços'];
export const grupoDe = (s: any): string => s?.category || GRUPOS[0];
export const aoDomicilio = (s: any) => grupoDe(s) === DOMICILIO;
/** Dentro do grupo não se repete o que o título já diz: «Corte ao domicílio, Baixa» fica «Baixa». */
export const nomeNoGrupo = (nome: string) => nome.replace(/^Corte ao domicílio, /, '').replace(/, criança$/, '');
export function agrupar<T>(l: T[]): [string, T[]][] {
  const m = new Map<string, T[]>(); for (const s of l) m.set(grupoDe(s), [...(m.get(grupoDe(s)) || []), s]);
  return [...m].sort(([a], [b]) => (GRUPOS.indexOf(a) + 1 || 99) - (GRUPOS.indexOf(b) + 1 || 99));
}
