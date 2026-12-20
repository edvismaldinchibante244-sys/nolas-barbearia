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
    const { commissionPct, title, specialty, active, name, phone, avatarUrl } = data;
    const user: Record<string, any> = {};
    if (typeof name === 'string' && name.trim()) user.name = name.trim();
    if (typeof phone === 'string' && phone.trim()) user.phone = phone.trim();
    if (typeof avatarUrl === 'string') user.avatarUrl = avatarUrl || null;
    return this.prisma.barber.update({
      where: { id },
      data: {
        commissionPct: commissionPct !== undefined ? Number(commissionPct) : undefined,
        title, specialty,
        active: typeof active === 'boolean' ? active : undefined,
        ...(Object.keys(user).length ? { user: { update: user } } : {}),
      },
    });
  }
}
