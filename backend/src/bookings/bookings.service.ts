import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  create(data: any) { return this.prisma.booking.create({ data }); }

  forClient(clientId: string) {
    return this.prisma.booking.findMany({ where: { clientId }, include: { service: true, barber: { include: { user: { select: { name: true } } } } }, orderBy: { date: 'desc' } });
  }
  forBarber(barberId: string) {
    return this.prisma.booking.findMany({ where: { barberId }, include: { service: true, client: { select: { name: true, avatarUrl: true } } }, orderBy: [{ date: 'asc' }, { time: 'asc' }] });
  }

  async updateStatus(id: string, status: BookingStatus) {
    const booking = await this.prisma.booking.update({ where: { id }, data: { status }, include: { service: true, barber: true } });

    // Ao concluir: cria pagamento + comissão (se ainda não existir)
    if (status === 'DONE') {
      const price = booking.service.priceMt;
      const pct = booking.barber.commissionPct;
      const existing = await this.prisma.commission.findUnique({ where: { bookingId: id } });
      if (!existing) {
        await this.prisma.commission.create({ data: { bookingId: id, barberId: booking.barberId, amountMt: Math.round((price * pct) / 100) } });
        await this.prisma.payment.create({ data: { bookingId: id, clientId: booking.clientId, serviceId: booking.serviceId, amountMt: price, method: 'CASH' } });
      }
    }
    return booking;
  }
}
