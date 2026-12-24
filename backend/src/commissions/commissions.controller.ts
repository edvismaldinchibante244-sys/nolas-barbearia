import { Controller, Get, Param, Patch, Req, UseGuards } from '@nestjs/common';
import { CommissionsService } from './commissions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OwnerOnly } from '../auth/roles';
@UseGuards(JwtAuthGuard)
@Controller('commissions')
export class CommissionsController {
  constructor(private svc: CommissionsService) {}
  @OwnerOnly() @Get() all() { return this.svc.all(); }
  @Get('barber/:id') forBarber(@Req() req: any, @Param('id') id: string) { return this.svc.forBarber(req.user, id); }
  @OwnerOnly() @Patch(':id/pay') pay(@Param('id') id: string) { return this.svc.markPaid(id); }
}
