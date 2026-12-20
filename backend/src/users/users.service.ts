import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';

const safe = { id: true, name: true, email: true, phone: true, role: true, isVip: true, avatarUrl: true, birthDate: true, gender: true, notificationsOn: true, loyaltyPoints: true, createdAt: true };

export const REWARDS = [
  { id: 'desconto-10', title: '10% de desconto', description: 'No próximo atendimento', cost: 100 },
  { id: 'barba-gratis', title: 'Barba grátis', description: 'Barba premium por conta da casa', cost: 250 },
  { id: 'corte-gratis', title: 'Corte grátis', description: 'Qualquer corte do menu', cost: 400 },
  { id: 'combo-vip', title: 'Combo VIP', description: 'Corte + barba + tratamento capilar', cost: 700 },
];

const str = (v: any, max = 120) => (typeof v === 'string' ? v.trim().slice(0, max) : undefined);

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

  async createClient(b: any) {
    const name = str(b.name), email = str(b.email)?.toLowerCase(), phone = str(b.phone, 30);
    if (!name || !email || !phone) throw new BadRequestException('Nome, email e telefone são obrigatórios');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new BadRequestException('Email inválido');
    const exists = await this.prisma.user.findFirst({ where: { OR: [{ email }, { phone }] } });
    if (exists) throw new ConflictException('Email ou telefone já registado');
    return this.prisma.user.create({
      data: {
        name, email, phone, role: 'CLIENT',
        password: await bcrypt.hash(str(b.password, 72) || '123456', 10),
        isVip: b.isVip === true,
        gender: str(b.gender, 30) || null,
        birthDate: b.birthDate ? new Date(b.birthDate) : null,
      },
      select: safe,
    });
  }

  async updateClient(id: string, b: any) {
    const target = await this.prisma.user.findUnique({ where: { id } });
    if (!target || target.role !== 'CLIENT') throw new NotFoundException('Cliente não encontrado');
    const points = b.loyaltyPoints !== undefined ? Number(b.loyaltyPoints) : undefined;
    if (points !== undefined && (!Number.isInteger(points) || points < 0 || points > 1_000_000))
      throw new BadRequestException('Pontos inválidos');
    return this.prisma.user.update({
      where: { id },
      data: {
        name: str(b.name), email: str(b.email)?.toLowerCase(), phone: str(b.phone, 30),
        gender: b.gender === undefined ? undefined : str(b.gender, 30) || null,
        birthDate: b.birthDate === undefined ? undefined : b.birthDate ? new Date(b.birthDate) : null,
        isVip: typeof b.isVip === 'boolean' ? b.isVip : undefined,
        loyaltyPoints: points,
      },
      select: safe,
    });
  }

  rewards() { return REWARDS; }

  async redeem(userId: string, rewardId: string) {
    const reward = REWARDS.find((r) => r.id === rewardId);
    if (!reward) throw new BadRequestException('Recompensa inválida');
    const res = await this.prisma.user.updateMany({
      where: { id: userId, loyaltyPoints: { gte: reward.cost } },
      data: { loyaltyPoints: { decrement: reward.cost } },
    });
    if (res.count === 0) throw new BadRequestException('Pontos insuficientes');
    const user = await this.me(userId);
    return { reward, loyaltyPoints: user?.loyaltyPoints ?? 0 };
  }
}
