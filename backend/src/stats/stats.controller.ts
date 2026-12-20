import { Controller, Get, UseGuards } from '@nestjs/common';
import { StatsService } from './stats.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('stats')
export class StatsController {
  constructor(private svc: StatsService) {}
  @Get('dashboard') dashboard() { return this.svc.dashboard(); }
  @Get('revenue') revenue() { return this.svc.revenueByMonth(); }
  @Get('top-services') top() { return this.svc.topServices(); }
}
