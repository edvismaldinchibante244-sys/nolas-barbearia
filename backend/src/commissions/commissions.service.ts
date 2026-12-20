import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CommissionsService {
  constructor(private prisma: PrismaService) {}
  forBarber(barberId: string) { return this.prisma.commission.findMany({ where: { barberId }, include: { booking: { include: { service: true, client: { select: { name: true } } } } }, orderBy: { createdAt: 'desc' } }); }
  all() { return this.prisma.commission.findMany({ include: { barber: { include: { user: { select: { name: true } } } } }, orderBy: { createdAt: 'desc' } }); }
  markPaid(id: string) { return this.prisma.commission.update({ where: { id }, data: { paid: true } }); }
}
