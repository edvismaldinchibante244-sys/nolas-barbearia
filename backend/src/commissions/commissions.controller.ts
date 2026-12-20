import { Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { CommissionsService } from './commissions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
@Controller('commissions')
export class CommissionsController {
  constructor(private svc: CommissionsService) {}
  @Get() all() { return this.svc.all(); }
  @Get('barber/:id') forBarber(@Param('id') id: string) { return this.svc.forBarber(id); }
  @Patch(':id/pay') pay(@Param('id') id: string) { return this.svc.markPaid(id); }
}
