import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GRUPOS, porTabela } from './grupos';

const inteiro = (v: unknown, min: number, max: number, o: string) => {
  const n = Number(v); if (!Number.isInteger(n) || n < min || n > max) throw new BadRequestException(`${o} inválido`); return n;
};

@Injectable()
export class ServicesService {
  constructor(private prisma: PrismaService) {}
  async findActive() { return porTabela(await this.prisma.service.findMany({ where: { active: true } })); }
  async findAll() { return porTabela(await this.prisma.service.findMany()); }
  create(b: any) {
    const d = this.campos(b);
    if (!d.name || d.priceMt === undefined) throw new BadRequestException('Indique o nome e o preço');
    return this.prisma.service.create({ data: { ...d, name: d.name, priceMt: d.priceMt, description: d.description ?? '' } });
  }
  update(id: string, b: any) { return this.prisma.service.update({ where: { id }, data: this.campos(b) }); }
  remove(id: string) { return this.prisma.service.delete({ where: { id } }); }

  private campos(b: any) {
    const texto = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : undefined);
    if (b?.name !== undefined && !texto(b.name, 100)) throw new BadRequestException('Indique o nome do serviço');
    if (b?.category !== undefined && !GRUPOS.includes(b.category)) throw new BadRequestException('Escolha um grupo da lista');
    return {
      name: texto(b?.name, 100), description: texto(b?.description, 190), category: b?.category as string | undefined,
      priceMt: b?.priceMt === undefined ? undefined : inteiro(b.priceMt, 1, 1_000_000, 'Preço'),
      durationMin: b?.durationMin === undefined ? undefined : inteiro(b.durationMin, 5, 720, 'Tempo'),
      imageUrl: b?.imageUrl === null ? null : texto(b?.imageUrl, 190),
      active: typeof b?.active === 'boolean' ? b.active : undefined,
    };
  }
}
