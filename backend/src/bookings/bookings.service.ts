import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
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

  private async ownOpenBooking(clientId: string, id: string) {
    const b = await this.prisma.booking.findUnique({ where: { id } });
    if (!b || b.clientId !== clientId) throw new NotFoundException('Marcação não encontrada');
    if (b.status !== 'PENDING' && b.status !== 'CONFIRMED') throw new BadRequestException('Esta marcação já não pode ser alterada');
    return b;
  }

  async cancelOwn(clientId: string, id: string) {
    await this.ownOpenBooking(clientId, id);
    return this.prisma.booking.update({ where: { id }, data: { status: 'CANCELLED' } });
  }

  async rescheduleOwn(clientId: string, id: string, date: string, time: string) {
    const b = await this.ownOpenBooking(clientId, id);
    const d = new Date(date);
    if (Number.isNaN(d.getTime()) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new BadRequestException('Data ou hora inválida');
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (d < today) throw new BadRequestException('Escolha uma data futura');
    const clash = await this.prisma.booking.findFirst({
      where: { id: { not: id }, barberId: b.barberId, date: d, time, status: { in: ['PENDING', 'CONFIRMED', 'IN_PROGRESS'] } },
    });
    if (clash) throw new BadRequestException('Este horário já está ocupado');
    return this.prisma.booking.update({ where: { id }, data: { date: d, time, status: 'PENDING' } });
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
