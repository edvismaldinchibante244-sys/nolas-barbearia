import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Limite } from '../seguranca/limites';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}
  private limite = new Limite(5, 60, 'Já enviou várias avaliações.');

  /** Público: do cliente só saem o primeiro nome e a foto, como diz a Política de Privacidade. Um comentário escondido não sai; a nota conta na mesma. */
  async findPublic() {
    const all = await this.prisma.review.findMany({ include: { client: { select: { name: true, avatarUrl: true } } }, orderBy: { createdAt: 'desc' } });
    return all.map((r) => ({ id: r.id, barberId: r.barberId, rating: r.rating, comment: r.hidden ? null : r.comment, createdAt: r.createdAt, client: { name: r.client.name.trim().split(/\s+/)[0], avatarUrl: r.client.avatarUrl } }));
  }
  private comBarbeiro = { barber: { select: { id: true, user: { select: { name: true } } } } };
  findMine(clientId: string) { return this.prisma.review.findMany({ where: { clientId }, include: this.comBarbeiro, orderBy: { createdAt: 'desc' } }); }
  findAll() { return this.prisma.review.findMany({ include: { ...this.comBarbeiro, client: { select: { name: true, avatarUrl: true } } }, orderBy: { createdAt: 'desc' } }); }

  async create(clientId: string, data: any) {
    this.limite.verificar(clientId);
    const rating = Number(data?.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new BadRequestException('Escolha uma nota de 1 a 5');
    if (!data?.barberId) throw new BadRequestException('Diga quem o atendeu');
    this.limite.somar(clientId);
    const barberId = String(data.barberId);
    // uma avaliação por cada atendimento concluído: ninguém avalia sem lá ter estado
    const [atendido, avaliado] = await Promise.all([
      this.prisma.booking.count({ where: { clientId, barberId, status: 'DONE' } }),
      this.prisma.review.count({ where: { clientId, barberId } }),
    ]);
    if (!atendido) throw new ForbiddenException('Só pode avaliar quem já o atendeu');
    if (avaliado >= atendido) throw new BadRequestException('Já avaliou este atendimento');
    const review = await this.prisma.review.create({ data: { clientId, barberId, rating, comment: typeof data.comment === 'string' ? data.comment.trim().slice(0, 400) || null : null } });
    await this.media(barberId);
    return review;
  }

  /** O proprietário tira o comentário do site, mas não apaga a avaliação nem mexe na nota. */
  async hide(id: string, hidden: boolean) {
    const { count } = await this.prisma.review.updateMany({ where: { id }, data: { hidden } });
    if (!count) throw new NotFoundException('Avaliação não encontrada');
    return { id, hidden };
  }

  /** Cada pessoa só apaga as suas. */
  async remove(clientId: string, id: string) {
    const r = await this.prisma.review.findFirst({ where: { id, clientId }, select: { barberId: true } });
    if (!r) throw new NotFoundException('Avaliação não encontrada');
    await this.prisma.review.delete({ where: { id } });
    if (r.barberId) await this.media(r.barberId);
    return { message: 'Avaliação apagada' };
  }

  private async media(barberId: string) {
    const a = await this.prisma.review.aggregate({ where: { barberId }, _avg: { rating: true }, _count: true });
    await this.prisma.barber.update({ where: { id: barberId }, data: { rating: a._avg.rating || 5, reviewsCount: a._count } });
  }
}
