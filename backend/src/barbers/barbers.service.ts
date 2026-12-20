import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BarbersService {
  constructor(private prisma: PrismaService) {}
  findAll() {
    return this.prisma.barber.findMany({ include: { user: { select: { name: true, phone: true, email: true, avatarUrl: true } } } });
  }
  async create(data: any) {
    const password = await bcrypt.hash(data.password || '123456', 10);
    const user = await this.prisma.user.create({
      data: { name: data.name, email: data.email, phone: data.phone, password, role: 'BARBER', avatarUrl: data.avatarUrl || null },
    });
    return this.prisma.barber.create({
      data: { userId: user.id, title: data.title || 'Barbeiro Profissional', specialty: data.specialty || null, commissionPct: Number(data.commissionPct) || 30, active: data.active ?? true },
    });
  }
  update(id: string, data: any) {
    const { commissionPct, title, specialty, active, rating } = data;
    return this.prisma.barber.update({ where: { id }, data: { commissionPct: commissionPct !== undefined ? Number(commissionPct) : undefined, title, specialty, active } });
  }
}
