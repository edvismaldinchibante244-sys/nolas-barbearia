import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { assertBarberAccess, type AuthUser } from '../auth/roles';

@Injectable()
export class CommissionsService {
  constructor(private prisma: PrismaService) {}
  async forBarber(user: AuthUser, barberId: string) {
    await assertBarberAccess(this.prisma, user, barberId);
    return this.prisma.commission.findMany({ where: { barberId }, include: { booking: { include: { service: true, client: { select: { name: true } } } } }, orderBy: { createdAt: 'desc' } });
  }
  all() { return this.prisma.commission.findMany({ include: { barber: { include: { user: { select: { name: true } } } } }, orderBy: { createdAt: 'desc' } }); }
  markPaid(id: string) { return this.prisma.commission.update({ where: { id }, data: { paid: true } }); }
}
