import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { CUSTO, senhaInicial } from '../seguranca/senhas';
import type { AuthUser } from '../auth/roles';

@Injectable()
export class BarbersService {
  constructor(private prisma: PrismaService) {}
  async findAll(viewer?: AuthUser | null) {
    const all = await this.prisma.barber.findMany({ include: { user: { select: { name: true, phone: true, email: true, avatarUrl: true } } } });
    return all.map((b) => {
      if (viewer?.role === 'OWNER' || viewer?.userId === b.userId) return b;
      const { commissionPct: _c, user, ...pub } = b;
      return { ...pub, user: { name: user.name, avatarUrl: user.avatarUrl } };
    });
  }
  async create(data: any) {
    const inicial = senhaInicial(); const password = await bcrypt.hash(inicial, CUSTO);
    const user = await this.prisma.user.create({
      data: { name: data.name, email: data.email, phone: data.phone, password, role: 'BARBER', avatarUrl: data.avatarUrl || null },
    });
    const novo = await this.prisma.barber.create({
      data: { userId: user.id, title: data.title || 'Barbeiro Profissional', specialty: data.specialty || null, commissionPct: Number(data.commissionPct) || 30, active: data.active ?? true },
    });
    return { ...novo, senhaInicial: inicial };
  }
  async update(id: string, data: any) {
    const { commissionPct, title, specialty, active, name, phone, email, avatarUrl } = data;
    const user: Record<string, any> = {};
    if (typeof name === 'string' && name.trim()) user.name = name.trim();
    if (typeof phone === 'string' && phone.trim()) user.phone = phone.trim();
    if (typeof email === 'string' && email.trim()) {
      const e = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new BadRequestException('Email inválido');
      user.email = e;
    }
    if (typeof avatarUrl === 'string') user.avatarUrl = avatarUrl || null;
    try {
      return await this.prisma.barber.update({
        where: { id },
        data: {
          commissionPct: commissionPct !== undefined ? Number(commissionPct) : undefined,
          title, specialty,
          active: typeof active === 'boolean' ? active : undefined,
          ...(Object.keys(user).length ? { user: { update: user } } : {}),
        },
      });
    } catch (e: any) { if (e?.code === 'P2002') throw new ConflictException('Esse telefone ou email já está noutra conta'); throw e; }
  }

  async remove(id: string) {
    const b = await this.prisma.barber.findUnique({ where: { id }, select: { id: true, userId: true } });
    if (!b) throw new NotFoundException('Barbeiro não encontrado');
    await this.prisma.$transaction(async (tx) => {
      const marc = await tx.booking.findMany({ where: { barberId: id }, select: { id: true } });
      const ids = marc.map((m) => m.id);
      await tx.commission.deleteMany({ where: { OR: [{ barberId: id }, ...(ids.length ? [{ bookingId: { in: ids } }] : [])] } });
      if (ids.length) await tx.payment.deleteMany({ where: { bookingId: { in: ids } } });
      await tx.review.deleteMany({ where: { barberId: id } });
      await tx.booking.deleteMany({ where: { barberId: id } });
      await tx.barber.delete({ where: { id } });
      await tx.user.delete({ where: { id: b.userId } });
    });
    return { message: 'Barbeiro apagado' };
  }
}
