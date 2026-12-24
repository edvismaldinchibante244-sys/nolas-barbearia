import { Controller, Get } from '@nestjs/common';
import { StatsService } from './stats.service';
import { OwnerOnly } from '../auth/roles';

@OwnerOnly()
@Controller('stats')
export class StatsController {
  constructor(private svc: StatsService) {}
  @Get('dashboard') dashboard() { return this.svc.dashboard(); }
  @Get('revenue') revenue() { return this.svc.revenueByMonth(); }
  @Get('top-services') top() { return this.svc.topServices(); }
}
