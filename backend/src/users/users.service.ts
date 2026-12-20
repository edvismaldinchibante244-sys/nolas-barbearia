import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const safe = { id: true, name: true, email: true, phone: true, role: true, isVip: true, avatarUrl: true, birthDate: true, gender: true, notificationsOn: true, loyaltyPoints: true, createdAt: true };

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}
  findAll() { return this.prisma.user.findMany({ select: safe, orderBy: { createdAt: 'desc' } }); }
  me(id: string) { return this.prisma.user.findUnique({ where: { id }, select: safe }); }
  update(id: string, data: any) {
    const { name, phone, birthDate, gender, notificationsOn, avatarUrl } = data;
    return this.prisma.user.update({
      where: { id },
      data: { name, phone, gender, notificationsOn, avatarUrl, birthDate: birthDate ? new Date(birthDate) : undefined },
      select: safe,
    });
  }
}
