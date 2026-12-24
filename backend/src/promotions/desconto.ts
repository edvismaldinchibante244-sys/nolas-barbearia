/** Regras do desconto. A web repete-as em web/lib/promocoes.ts só para mostrar o preço; quem decide é este ficheiro. */
type Promo = { id: string; title: string; discountPct: number; active: boolean; vipOnly: boolean; validUntil: Date | null; services: { id: string }[] };

export const comDesconto = (preco: number, pct: number) => Math.round((preco * (100 - pct)) / 100);

/** A promoção vale no dia do atendimento, incluindo o último dia. */
export const valeNoDia = (validUntil: Date | null, dia: string) => !validUntil || validUntil.toISOString().slice(0, 10) >= dia;

/** A maior das promoções que servem a este serviço, cliente e dia. Os descontos não se somam. */
export function melhorPromocao<T extends Promo>(promos: T[], q: { serviceId: string; vip: boolean; dia: string }): T | null {
  return promos
    .filter((p) => p.active && p.discountPct > 0 && (!p.vipOnly || q.vip) && valeNoDia(p.validUntil, q.dia) && p.services.some((s) => s.id === q.serviceId))
    .sort((a, b) => b.discountPct - a.discountPct)[0] ?? null;
}
