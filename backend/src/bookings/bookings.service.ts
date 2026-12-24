import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus, Prisma } from '@prisma/client';
import { assertBarberAccess, type AuthUser } from '../auth/roles';
import { SettingsService } from '../settings/settings.service';
import { comDesconto, melhorPromocao, valeNoDia } from '../promotions/desconto';
import { DOMICILIO } from '../services/grupos';
import { AvisosService } from './avisos.service';
import { diaMaputo, horasLivres, limitesDoDia } from './agenda';

const MAX_ABERTAS = 6;
type Vaga = { barberId: string; serviceId: string; date: string; time: string; bookingId?: string };

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService, private settings: SettingsService, private avisos: AvisosService) {}

  async create(data: Vaga & { clientId: string; notes: string | null }) {
    const { clientId, barberId, serviceId, time } = data; const notes = data.notes?.trim().slice(0, 180) || null;
    // sem morada, o barbeiro não sabe onde ir
    if ((notes?.length || 0) < 6 && (await this.prisma.service.findUnique({ where: { id: String(serviceId) }, select: { category: true } }))?.category === DOMICILIO)
      throw new BadRequestException('Escreva nas observações a morada onde o barbeiro deve ir.');
    const nova = await this.naVagaLivre(data, async (tx, date) => {
      // uma conta não pode encher a agenda da casa
      const abertas = await tx.booking.count({ where: { clientId, status: { in: ['PENDING', 'CONFIRMED'] }, date: { gte: new Date(new Date().toISOString().slice(0, 10)) } } });
      if (abertas >= MAX_ABERTAS) throw new BadRequestException(`Já tem ${MAX_ABERTAS} marcações por acontecer. Para juntar mais, fale com a barbearia.`);
      return tx.booking.create({ data: { clientId, barberId, serviceId, date, time, notes, ...(await this.preco(tx, clientId, serviceId, date)) } }); });
    this.avisos.avisar('recebida', nova.id);
    return nova;
  }

  /** O preço fica combinado na hora de marcar: mudar o serviço ou a promoção depois não mexe nas marcações feitas. */
  private async preco(tx: Prisma.TransactionClient, clientId: string, serviceId: string, date: Date) {
    const dia = date.toISOString().slice(0, 10);
    const [service, cliente, promos] = await Promise.all([
      tx.service.findUniqueOrThrow({ where: { id: serviceId }, select: { priceMt: true } }),
      tx.user.findUnique({ where: { id: clientId }, select: { isVip: true } }),
      tx.promotion.findMany({ where: { active: true, services: { some: { id: serviceId } } }, include: { services: { select: { id: true } } } }),
    ]);
    const promo = melhorPromocao(promos, { serviceId, vip: !!cliente?.isVip, dia });
    return { priceMt: comDesconto(service.priceMt, promo?.discountPct ?? 0), discountPct: promo?.discountPct ?? 0, promotionId: promo?.id ?? null, promotionTitle: promo?.title ?? null };
  }

  async availability(q: { barberId: string; serviceId: string; date: string; bookingId?: string; userId?: string }) {
    const own = q.bookingId && q.userId
      ? await this.prisma.booking.findFirst({ where: { id: q.bookingId, clientId: q.userId }, select: { id: true } }) : null;
    const { closed, times } = await this.livres(this.prisma, await this.settings.get(), { ...q, bookingId: own?.id });
    return { closed, times };
  }

  /** Horas livres de um barbeiro num dia, para a duração do serviço pedido. */
  private async livres(db: Prisma.TransactionClient, cfg: Awaited<ReturnType<SettingsService['get']>>, q: { barberId: string; serviceId: string; date: string; bookingId?: string }) {
    const dia = diaMaputo(q.date);
    if (!dia) throw new BadRequestException('Data inválida');
    const [barber, service] = await Promise.all([
      db.barber.findUnique({ where: { id: q.barberId }, select: { active: true } }),
      db.service.findUnique({ where: { id: q.serviceId }, select: { active: true, durationMin: true } }),
    ]);
    // ao reagendar, o serviço pode já ter saído da lista: a marcação existente continua válida
    if (!barber?.active) throw new BadRequestException('Este barbeiro não está disponível');
    if (!service || (!service.active && !q.bookingId)) throw new BadRequestException('Este serviço não está disponível');
    const ocupados = await db.booking.findMany({
      where: { barberId: q.barberId, date: limitesDoDia(dia), status: { in: ['PENDING', 'CONFIRMED', 'IN_PROGRESS'] }, ...(q.bookingId ? { id: { not: q.bookingId } } : {}) },
      select: { time: true, service: { select: { durationMin: true } } },
    });
    return {
      dia,
      ...horasLivres({
        dia, agora: new Date(), horario: cfg.openingHours, intervalo: cfg.slotIntervalMin, duracao: service.durationMin,
        ocupados: ocupados.map((o) => ({ time: o.time, durationMin: o.service.durationMin })),
      }),
    };
  }

  /** Confirma que a hora está livre e grava, com a agenda do barbeiro trancada para ninguém ficar com a mesma vaga. */
  private async naVagaLivre<T>(v: Vaga, gravar: (tx: Prisma.TransactionClient, date: Date) => Promise<T>) {
    const cfg = await this.settings.get();
    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM Barber WHERE id = ${v.barberId} FOR UPDATE`;
      const { dia, closed, times } = await this.livres(tx, cfg, v);
      if (closed) throw new BadRequestException('A barbearia está fechada neste dia');
      if (!times.includes(v.time)) throw new BadRequestException('Este horário já não está livre. Escolha outro.');
      return gravar(tx, new Date(`${dia}T00:00:00.000Z`));
    });
  }

  forClient(clientId: string) {
    return this.prisma.booking.findMany({ where: { clientId }, include: { service: true, barber: { include: { user: { select: { name: true } } } } }, orderBy: { date: 'desc' } });
  }
  async forBarber(user: AuthUser, barberId: string) {
    await assertBarberAccess(this.prisma, user, barberId);
    return this.prisma.booking.findMany({ where: { barberId }, include: { service: true, client: { select: { name: true, avatarUrl: true } } }, orderBy: [{ date: 'asc' }, { time: 'asc' }] });
  }

  private async ownOpenBooking(clientId: string, id: string) {
    const b = await this.prisma.booking.findUnique({ where: { id } });
    if (!b || b.clientId !== clientId) throw new NotFoundException('Marcação não encontrada');
    if (b.status !== 'PENDING' && b.status !== 'CONFIRMED') throw new BadRequestException('Esta marcação já não pode ser alterada');
    return b;
  }

  async cancelOwn(clientId: string, id: string) {
    await this.ownOpenBooking(clientId, id);
    const b = await this.prisma.booking.update({ where: { id }, data: { status: 'CANCELLED' } });
    this.avisos.avisar('cancelada', id);
    return b;
  }

  async rescheduleOwn(clientId: string, id: string, date: string, time: string) {
    const b = await this.ownOpenBooking(clientId, id);
    const mudada = await this.naVagaLivre({ barberId: b.barberId, serviceId: b.serviceId, date, time, bookingId: id }, async (tx, dia) => {
      // o desconto acompanha a marcação, a não ser que o novo dia já passe do fim da promoção
      const promo = b.promotionId ? await tx.promotion.findUnique({ where: { id: b.promotionId }, select: { validUntil: true } }) : null;
      const perdeu = !!promo && !valeNoDia(promo.validUntil, dia.toISOString().slice(0, 10));
      return tx.booking.update({ where: { id }, data: { date: dia, time, status: 'PENDING', reminderAt: null, ...(perdeu ? await this.preco(tx, clientId, b.serviceId, dia) : {}) } });
    });
    this.avisos.avisar('mudada', id);
    return mudada;
  }

  async updateStatus(user: AuthUser, id: string, value: string) {
    if (!(value in BookingStatus)) throw new BadRequestException('Estado inválido');
    const status = value as BookingStatus;
    const current = await this.prisma.booking.findUnique({ where: { id }, select: { barberId: true, status: true } });
    if (!current) throw new NotFoundException('Marcação não encontrada');
    await assertBarberAccess(this.prisma, user, current.barberId);
    // o cliente pode ter cancelado enquanto o barbeiro tinha a lista antiga aberta
    if (current.status === 'CANCELLED' && status !== 'CANCELLED') throw new BadRequestException('Esta marcação foi cancelada');
    if (status === 'DONE') return this.concluir(id);
    const b = await this.prisma.booking.update({ where: { id }, data: { status }, include: { service: true, barber: true } });
    if (status !== current.status && status === 'CONFIRMED') this.avisos.avisar('confirmada', id);
    if (status !== current.status && status === 'CANCELLED') this.avisos.avisar('cancelada-casa', id);
    return b;
  }

  /** Conclui e, só da primeira vez, regista comissão, pagamento e pontos. Ou fica tudo gravado, ou nada. */
  private async concluir(id: string) {
    const { pointsPerBooking } = await this.settings.get();
    return this.prisma.$transaction(async (tx) => {
      // a linha fica trancada até ao fim: dois cliques seguidos não creditam duas vezes
      const booking = await tx.booking.update({ where: { id }, data: { status: 'DONE' }, include: { service: true, barber: true } });
      if (await tx.commission.findUnique({ where: { bookingId: id } })) return booking;
      const price = booking.priceMt ?? booking.service.priceMt;
      await tx.commission.create({ data: { bookingId: id, barberId: booking.barberId, amountMt: Math.round((price * booking.barber.commissionPct) / 100) } });
      if (!(await tx.payment.findUnique({ where: { bookingId: id } })))
        await tx.payment.create({ data: { bookingId: id, clientId: booking.clientId, serviceId: booking.serviceId, amountMt: price, method: 'CASH' } });
      if (pointsPerBooking > 0) await tx.user.update({ where: { id: booking.clientId }, data: { loyaltyPoints: { increment: pointsPerBooking } } });
      return booking;
    });
  }
}
