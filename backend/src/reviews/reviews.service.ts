import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}
  findAll() { return this.prisma.review.findMany({ include: { client: { select: { name: true } } }, orderBy: { createdAt: 'desc' } }); }

  async create(clientId: string, data: any) {
    const review = await this.prisma.review.create({ data: { clientId, barberId: data.barberId || null, rating: Number(data.rating) || 5, comment: data.comment || null } });
    if (data.barberId) {
      const agg = await this.prisma.review.aggregate({ where: { barberId: data.barberId }, _avg: { rating: true }, _count: true });
      await this.prisma.barber.update({ where: { id: data.barberId }, data: { rating: agg._avg.rating || 5, reviewsCount: agg._count } });
    }
    return review;
  }
}
