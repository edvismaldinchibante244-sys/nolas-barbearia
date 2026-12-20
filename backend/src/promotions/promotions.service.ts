import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PromotionsService {
  constructor(private prisma: PrismaService) {}
  findAll() { return this.prisma.promotion.findMany({ orderBy: { createdAt: 'desc' } }); }
  create(data: any) { return this.prisma.promotion.create({ data }); }
  update(id: string, data: any) { return this.prisma.promotion.update({ where: { id }, data }); }
  remove(id: string) { return this.prisma.promotion.delete({ where: { id } }); }
}
