import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { Limite } from '../seguranca/limites';
import { CUSTO, exigirSenhaBoa, marcaDaSenha, senhaInicial } from '../seguranca/senhas';
import { PrismaService } from '../prisma/prisma.service';
import { UploadsService } from '../uploads/uploads.service';
import { contaApagada, DOMINIO_APAGADO, NOME_APAGADO } from './conta-apagada';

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
  constructor(private prisma: PrismaService, private uploads: UploadsService, private jwt: JwtService) {}
  private tentativas = new Limite(8, 15);
  findAll() { return this.prisma.user.findMany({ where: { NOT: { email: { endsWith: DOMINIO_APAGADO } } }, select: safe, orderBy: { createdAt: 'desc' } }); }
  me(id: string) { return this.prisma.user.findUnique({ where: { id }, select: safe }); }
  /** baseUrl: o endereço por onde o pedido chegou, para a foto de perfil só poder ser uma enviada para aqui. */
  async update(id: string, b: any, baseUrl = '') {
    const nome = str(b?.name, 100), tel = str(b?.phone, 30)?.replace(/[\s()-]/g, '');
    if (nome === '') throw new BadRequestException('Indique o nome');
    if (tel !== undefined && !/^\+?\d{2,20}$/.test(tel)) throw new BadRequestException('Telefone inválido');
    const nasceu = b?.birthDate === undefined ? undefined : b.birthDate ? new Date(String(b.birthDate)) : null;
    if (nasceu && (Number.isNaN(nasceu.getTime()) || nasceu > new Date() || nasceu.getFullYear() < 1900)) throw new BadRequestException('Data de nascimento inválida');
    let foto: string | null | undefined;
    if (b?.avatarUrl === null || b?.avatarUrl === '') foto = null;
    else if (typeof b?.avatarUrl === 'string') {
      // a foto aparece no site a toda a gente: um endereço de fora podia servir para espiar quem o visita
      const antes = await this.prisma.user.findUnique({ where: { id }, select: { avatarUrl: true } });
      const nossa = [baseUrl, (process.env.PUBLIC_API_URL || '').replace(/\/$/, '')].some((x) => x && b.avatarUrl.startsWith(`${x}/uploads/file/`)) && this.uploads.chave(b.avatarUrl);
      if (b.avatarUrl !== antes?.avatarUrl && !nossa) throw new BadRequestException('Envie a foto a partir do seu aparelho');
      foto = b.avatarUrl;
    }
    try {
      return await this.prisma.user.update({
        where: { id },
        data: { name: nome, phone: tel, birthDate: nasceu, avatarUrl: foto, gender: b?.gender === null ? null : str(b?.gender, 30), notificationsOn: typeof b?.notificationsOn === 'boolean' ? b.notificationsOn : undefined },
        select: safe,
      });
    } catch (e: any) { if (e?.code === 'P2002') throw new ConflictException('Esse telefone já está noutra conta'); throw e; }
  }

  /** Muda a própria senha. Pede sempre a atual, para uma sessão esquecida aberta não chegar. */
  async changePassword(id: string, current: unknown, next: unknown) {
    if (typeof current !== 'string' || typeof next !== 'string') throw new BadRequestException('Indique a senha atual e a nova');
    this.tentativas.verificar(id);
    const user = await this.prisma.user.findUnique({ where: { id }, select: { password: true, role: true, name: true, email: true, phone: true } });
    if (!user || !(await bcrypt.compare(current, user.password))) { this.tentativas.somar(id); throw new BadRequestException('A senha atual não está certa'); }
    if (current === next) throw new BadRequestException('A nova senha tem de ser diferente da atual');
    await exigirSenhaBoa(next, [user.name, user.email, user.phone]);
    const password = await bcrypt.hash(next, CUSTO);
    await this.prisma.user.update({ where: { id }, data: { password, resetCodeHash: null, resetExpires: null } });
    // as outras sessões desta conta terminam; esta continua com uma nova
    return { message: 'Senha alterada', accessToken: this.jwt.sign({ sub: id, role: user.role, pv: marcaDaSenha(password) }) };
  }

  /**
   * O cliente apaga a própria conta. Sai tudo o que o identifica; a linha fica, sem nome,
   * para os pagamentos e as comissões já feitos continuarem certos nas contas da casa.
   */
  async deleteAccount(id: string, password: unknown) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: { password: true, role: true, avatarUrl: true } });
    if (!user) throw new NotFoundException('Conta não encontrada');
    if (user.role !== 'CLIENT') throw new BadRequestException('As contas da equipa são geridas pelo proprietário');
    this.tentativas.verificar(id);
    if (typeof password !== 'string' || !(await bcrypt.compare(password, user.password))) { this.tentativas.somar(id); throw new BadRequestException('A senha não está certa'); }
    const semDono = await bcrypt.hash(randomBytes(32).toString('hex'), CUSTO);
    await this.prisma.$transaction(async (tx) => {
      if (await tx.booking.count({ where: { clientId: id, status: 'IN_PROGRESS' } })) throw new BadRequestException('Tem um atendimento a decorrer. Apague a conta depois de ele terminar.');
      await tx.booking.updateMany({ where: { clientId: id, status: { in: ['PENDING', 'CONFIRMED'] } }, data: { status: 'CANCELLED' } });
      await tx.booking.updateMany({ where: { clientId: id }, data: { notes: null } });
      const avaliados = [...new Set((await tx.review.findMany({ where: { clientId: id }, select: { barberId: true } })).map((r) => r.barberId))];
      await tx.review.deleteMany({ where: { clientId: id } });
      for (const barberId of avaliados) if (barberId) {
        const a = await tx.review.aggregate({ where: { barberId }, _avg: { rating: true }, _count: true });
        await tx.barber.update({ where: { id: barberId }, data: { rating: a._avg.rating || 5, reviewsCount: a._count } });
      }
      await tx.user.update({
        where: { id },
        data: { name: NOME_APAGADO, email: `${id}${DOMINIO_APAGADO}`, phone: `apagado-${id}`, password: semDono, avatarUrl: null, birthDate: null, gender: null, isVip: false, notificationsOn: false, loyaltyPoints: 0, resetCodeHash: null, resetExpires: null },
      });
    });
    const foto = this.uploads.chave(user.avatarUrl);
    if (foto && !(await this.fotoEmUso(foto))) await this.uploads.apagar(foto);
    return { message: 'Conta apagada' };
  }

  /** O endereço da foto vem do cliente: nunca apagar um ficheiro que o site ou outra pessoa também use. */
  private async fotoEmUso(key: string) {
    const url = { endsWith: encodeURIComponent(key).replace(/[%_\\]/g, '\\$&') };
    const n = await Promise.all([
      this.prisma.user.count({ where: { avatarUrl: url } }), this.prisma.service.count({ where: { imageUrl: url } }), this.prisma.product.count({ where: { imageUrl: url } }),
      this.prisma.promotion.count({ where: { imageUrl: url } }), this.prisma.galleryPhoto.count({ where: { url } }),
    ]);
    return n.some(Boolean);
  }

  async createClient(b: any) {
    const name = str(b.name), email = str(b.email)?.toLowerCase(), phone = str(b.phone, 30);
    if (!name || !email || !phone) throw new BadRequestException('Nome, email e telefone são obrigatórios');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new BadRequestException('Email inválido');
    const exists = await this.prisma.user.findFirst({ where: { OR: [{ email }, { phone }] } });
    if (exists) throw new ConflictException('Email ou telefone já registado');
    const inicial = senhaInicial();
    const novo = await this.prisma.user.create({
      data: {
        name, email, phone, role: 'CLIENT',
        password: await bcrypt.hash(inicial, CUSTO),
        isVip: b.isVip === true,
        gender: str(b.gender, 30) || null,
        birthDate: b.birthDate ? new Date(b.birthDate) : null,
      },
      select: safe,
    });
    return { ...novo, senhaInicial: inicial }; // só se mostra esta vez: na base de dados fica cifrada
  }

  async updateClient(id: string, b: any) {
    const target = await this.prisma.user.findUnique({ where: { id } });
    if (!target || target.role !== 'CLIENT' || contaApagada(target.email)) throw new NotFoundException('Cliente não encontrado');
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

  async removeClient(ownerId: string, id: string) {
    if (ownerId === id) throw new BadRequestException('Não pode apagar a sua própria conta aqui');
    const target = await this.prisma.user.findUnique({ where: { id }, select: { role: true } });
    if (!target || target.role !== 'CLIENT') throw new NotFoundException('Cliente não encontrado');
    await this.prisma.$transaction(async (tx) => {
      if (await tx.booking.count({ where: { clientId: id, status: 'IN_PROGRESS' } })) throw new BadRequestException('Este cliente tem um atendimento a decorrer. Apague depois de ele terminar.');
      const marc = await tx.booking.findMany({ where: { clientId: id }, select: { id: true } });
      const ids = marc.map((m) => m.id);
      if (ids.length) { await tx.commission.deleteMany({ where: { bookingId: { in: ids } } }); await tx.payment.deleteMany({ where: { bookingId: { in: ids } } }); }
      const avaliados = [...new Set((await tx.review.findMany({ where: { clientId: id }, select: { barberId: true } })).map((r) => r.barberId))];
      await tx.review.deleteMany({ where: { clientId: id } });
      await tx.booking.deleteMany({ where: { clientId: id } });
      for (const barberId of avaliados) if (barberId) {
        const a = await tx.review.aggregate({ where: { barberId }, _avg: { rating: true }, _count: true });
        await tx.barber.update({ where: { id: barberId }, data: { rating: a._avg.rating || 5, reviewsCount: a._count } });
      }
      await tx.user.delete({ where: { id } });
    });
    return { message: 'Cliente apagado' };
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
