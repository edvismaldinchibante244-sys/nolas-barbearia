import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DOMINIO_APAGADO } from '../users/conta-apagada';

const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

@Injectable()
export class StatsService {
  constructor(private prisma: PrismaService) {}

  async dashboard() {
    const [clients, barbers, services, bookings, rev, exp, com, stock] = await Promise.all([
      this.prisma.user.count({ where: { role: 'CLIENT', NOT: { email: { endsWith: DOMINIO_APAGADO } } } }),
      this.prisma.barber.count(),
      this.prisma.service.count(),
      this.prisma.booking.count(),
      this.prisma.payment.aggregate({ _sum: { amountMt: true } }),
      this.prisma.expense.aggregate({ _sum: { amountMt: true } }),
      this.prisma.commission.aggregate({ _sum: { amountMt: true } }),
      this.prisma.product.aggregate({ _sum: { quantity: true } }),
    ]);
    const revenueMt = rev._sum.amountMt || 0;
    const expensesMt = exp._sum.amountMt || 0;
    const commissionsMt = com._sum.amountMt || 0;
    return {
      clients, barbers, services, bookings,
      revenueMt, expensesMt, commissionsMt,
      profitMt: revenueMt - expensesMt - commissionsMt,
      productsInStock: stock._sum.quantity || 0,
    };
  }

  /** Receita real dos últimos 12 meses (a partir dos pagamentos) */
  async revenueByMonth() {
    const inicio = new Date();
    inicio.setMonth(inicio.getMonth() - 11, 1);
    inicio.setHours(0, 0, 0, 0);

    const pagamentos = await this.prisma.payment.findMany({
      where: { createdAt: { gte: inicio } },
      select: { amountMt: true, createdAt: true },
    });

    // 12 baldes: do mês mais antigo ao atual
    const baldes = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(inicio);
      d.setMonth(inicio.getMonth() + i);
      return { chave: `${d.getFullYear()}-${d.getMonth()}`, label: MESES[d.getMonth()], total: 0 };
    });
    const idx = new Map(baldes.map((b, i) => [b.chave, i]));

    for (const p of pagamentos) {
      const k = `${p.createdAt.getFullYear()}-${p.createdAt.getMonth()}`;
      const i = idx.get(k);
      if (i !== undefined) baldes[i].total += p.amountMt;
    }

    return {
      labels: baldes.map((b) => b.label),
      values: baldes.map((b) => b.total),
      hasData: baldes.some((b) => b.total > 0),
    };
  }

  /** Serviços mais procurados (contagem real de marcações) */
  async topServices() {
    const grupos = await this.prisma.booking.groupBy({
      by: ['serviceId'],
      _count: { serviceId: true },
      orderBy: { _count: { serviceId: 'desc' } },
      take: 5,
    });
    if (!grupos.length) return { items: [], hasData: false };

    const servicos = await this.prisma.service.findMany({
      where: { id: { in: grupos.map((g) => g.serviceId) } },
      select: { id: true, name: true },
    });
    const nome = new Map(servicos.map((s) => [s.id, s.name]));
    const total = grupos.reduce((s, g) => s + g._count.serviceId, 0) || 1;

    return {
      items: grupos.map((g) => ({
        name: nome.get(g.serviceId) || 'Serviço',
        count: g._count.serviceId,
        pct: Math.round((g._count.serviceId / total) * 100),
      })),
      hasData: true,
    };
  }
}
