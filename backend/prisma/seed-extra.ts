import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const products = [
    { name: 'Pomada Modeladora', category: 'Higiene', quantity: 24, costMt: 350, priceMt: 600 },
    { name: 'Óleo para Barba', category: 'Barba', quantity: 15, costMt: 400, priceMt: 750 },
    { name: 'Shampoo Profissional', category: 'Higiene', quantity: 10, costMt: 500, priceMt: 900 },
  ];
  for (const p of products) {
    const ex = await prisma.product.findFirst({ where: { name: p.name } });
    if (!ex) await prisma.product.create({ data: p });
  }

  const promos = [
    { title: 'Corte + Barba com 20% OFF', description: 'Aproveite a promoção da semana', discountPct: 20 },
    { title: 'Desconto VIP até 30%', description: 'Exclusivo para clientes VIP', discountPct: 30 },
  ];
  for (const p of promos) {
    const ex = await prisma.promotion.findFirst({ where: { title: p.title } });
    if (!ex) await prisma.promotion.create({ data: p });
  }
  console.log('Seed-extra concluído ✔ (produtos + promoções)');
}
main().finally(() => prisma.$disconnect());
