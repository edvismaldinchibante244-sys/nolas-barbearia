import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}
  findAll() { return this.prisma.payment.findMany({ include: { client: { select: { name: true } }, service: { select: { name: true } } }, orderBy: { createdAt: 'desc' } }); }
  create(data: any) {
    return this.prisma.payment.create({ data: { amountMt: Number(data.amountMt) || 0, method: data.method || 'CASH', clientId: data.clientId || null, serviceId: data.serviceId || null, bookingId: data.bookingId || null } });
  }
}
