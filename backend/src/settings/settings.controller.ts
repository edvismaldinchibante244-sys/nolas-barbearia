import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { assertOwner } from '../auth/roles';

@Controller('settings')
export class SettingsController {
  constructor(private svc: SettingsService) {}
  @Get() get() { return this.svc.get(); }
  @UseGuards(JwtAuthGuard) @Patch() update(@Req() req: any, @Body() b: any) { assertOwner(req); return this.svc.update(b); }
}
