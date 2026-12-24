/** Os grupos da tabela de preços da casa, pela ordem em que lá estão. O site usa a mesma lista em web/lib/grupos.ts. */
export const DOMICILIO = 'Cortes ao domicílio';
export const GRUPOS = ['Adultos', 'Crianças', DOMICILIO, 'Casamento', 'Outros serviços'];
const lugar = (g: string) => { const i = GRUPOS.indexOf(g); return i < 0 ? GRUPOS.length : i; };
/** Por grupo e, dentro dele, do mais barato ao mais caro. */
export const porTabela = <T extends { category: string; priceMt: number; name: string }>(l: T[]) =>
  [...l].sort((a, b) => lugar(a.category) - lugar(b.category) || a.priceMt - b.priceMt || a.name.localeCompare(b.name, 'pt'));
