import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const comServicos = { services: { select: { id: true, name: true } } };
const texto = (v: any, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : undefined);

@Injectable()
export class PromotionsService {
  constructor(private prisma: PrismaService) {}

  /** Só passam os campos conhecidos; o que não vier fica como estava. */
  private campos(b: any) {
    const pct = b?.discountPct === undefined ? undefined : Number(b.discountPct);
    if (pct !== undefined && (!Number.isInteger(pct) || pct < 0 || pct > 100)) throw new BadRequestException('O desconto vai de 0 a 100%');
    const ate = b?.validUntil === undefined ? undefined : b.validUntil ? new Date(b.validUntil) : null;
    if (ate && Number.isNaN(ate.getTime())) throw new BadRequestException('Data inválida');
    return {
      title: texto(b?.title, 180), discountPct: pct, validUntil: ate,
      description: b?.description === null ? null : texto(b?.description, 180), imageUrl: b?.imageUrl === undefined ? undefined : texto(b.imageUrl, 190) || null,
      active: typeof b?.active === 'boolean' ? b.active : undefined, vipOnly: typeof b?.vipOnly === 'boolean' ? b.vipOnly : undefined,
    };
  }
  private servicos(b: any) { return Array.isArray(b?.serviceIds) ? [...new Set<string>(b.serviceIds.map(String))].map((id) => ({ id })) : undefined; }

  findAll() { return this.prisma.promotion.findMany({ orderBy: { createdAt: 'desc' }, include: comServicos }); }
  create(b: any) {
    const { title, ...resto } = this.campos(b); const services = this.servicos(b);
    if (!title) throw new BadRequestException('Indique o título da promoção');
    return this.prisma.promotion.create({ data: { ...resto, title, ...(services ? { services: { connect: services } } : {}) }, include: comServicos });
  }
  update(id: string, b: any) {
    const data = this.campos(b); const services = this.servicos(b);
    if (data.title === '') throw new BadRequestException('Indique o título da promoção');
    return this.prisma.promotion.update({ where: { id }, data: { ...data, ...(services ? { services: { set: services } } : {}) }, include: comServicos });
  }
  remove(id: string) { return this.prisma.promotion.delete({ where: { id } }); }
}
