import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OwnerOnly } from '../auth/roles';

@UseGuards(JwtAuthGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private bookings: BookingsService) {}

  // O cliente vem do token (seguro): o corpo só traz barberId, serviceId, date, time
  @Post()
  create(@Req() req: any, @Body() b: any) {
    return this.bookings.create({
      clientId: req.user.userId,
      barberId: String(b?.barberId || ''),
      serviceId: String(b?.serviceId || ''),
      date: String(b?.date || ''),
      time: String(b?.time || ''),
      notes: b?.notes ? String(b.notes) : null,
    });
  }

  @Get('me') // marcações do cliente autenticado
  mine(@Req() req: any) { return this.bookings.forClient(req.user.userId); }

  @OwnerOnly() @Get('client/:id') forClient(@Param('id') id: string) { return this.bookings.forClient(id); }
  @Get('barber/:id') forBarber(@Req() req: any, @Param('id') id: string) { return this.bookings.forBarber(req.user, id); }
  @Patch(':id/cancel') cancel(@Req() req: any, @Param('id') id: string) { return this.bookings.cancelOwn(req.user.userId, id); }
  @Patch(':id/reschedule') reschedule(@Req() req: any, @Param('id') id: string, @Body() b: any) {
    return this.bookings.rescheduleOwn(req.user.userId, id, String(b?.date || ''), String(b?.time || ''));
  }
  @Patch(':id/status') status(@Req() req: any, @Param('id') id: string, @Query('value') value: string) { return this.bookings.updateStatus(req.user, id, value); }
}
