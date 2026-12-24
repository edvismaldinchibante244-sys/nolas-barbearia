import { hojeISO } from './format';

/** O preço que o cliente vai pagar, para o mostrar antes de marcar. Quem decide é a API (backend/src/promotions/desconto.ts). */
export type Preco = { preco: number; cheio: number; pct: number; promo: any | null };
export function precoDe(servico: { id: string; priceMt: number } | null | undefined, promos: any[] | null | undefined, { vip = false, dia = hojeISO() }: { vip?: boolean; dia?: string } = {}): Preco {
  const cheio = servico?.priceMt || 0;
  const promo = !servico ? null : (promos || [])
    .filter((p) => p.active && p.discountPct > 0 && (!p.vipOnly || vip) && (!p.validUntil || p.validUntil.slice(0, 10) >= dia) && p.services?.some((s: any) => s.id === servico.id))
    .sort((a, b) => b.discountPct - a.discountPct)[0] || null;
  const pct = promo?.discountPct || 0;
  return { cheio, pct, promo, preco: Math.round((cheio * (100 - pct)) / 100) };
}
