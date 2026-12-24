import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { OptionalJwtGuard } from '../auth/roles';

/** Público: só devolve horas livres, nunca quem marcou. */
@Controller('availability')
export class AvailabilityController {
  constructor(private bookings: BookingsService) {}
  /** bookingId: ao reagendar, a própria marcação não conta como ocupada. */
  @UseGuards(OptionalJwtGuard) @Get()
  get(@Req() req: any, @Query() q: any) {
    return this.bookings.availability({
      barberId: String(q.barberId || ''), serviceId: String(q.serviceId || ''), date: String(q.date || ''),
      bookingId: q.bookingId ? String(q.bookingId) : undefined, userId: req.user?.userId,
    });
  }
}
