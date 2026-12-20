import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private bookings: BookingsService) {}

  // O cliente vem do token (seguro): o corpo só traz barberId, serviceId, date, time
  @Post()
  create(@Req() req: any, @Body() b: any) {
    return this.bookings.create({
      clientId: req.user.userId,
      barberId: b.barberId,
      serviceId: b.serviceId,
      date: new Date(b.date),
      time: b.time,
      notes: b.notes || null,
    });
  }

  @Get('me') // marcações do cliente autenticado
  mine(@Req() req: any) { return this.bookings.forClient(req.user.userId); }

  @Get('client/:id') forClient(@Param('id') id: string) { return this.bookings.forClient(id); }
  @Get('barber/:id') forBarber(@Param('id') id: string) { return this.bookings.forBarber(id); }
  @Patch(':id/cancel') cancel(@Req() req: any, @Param('id') id: string) { return this.bookings.cancelOwn(req.user.userId, id); }
  @Patch(':id/reschedule') reschedule(@Req() req: any, @Param('id') id: string, @Body() b: any) {
    return this.bookings.rescheduleOwn(req.user.userId, id, String(b?.date || ''), String(b?.time || ''));
  }
  @Patch(':id/status') status(@Param('id') id: string, @Query('value') value: string) { return this.bookings.updateStatus(id, value as any); }
}
