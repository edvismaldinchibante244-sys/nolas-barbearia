import { Body, Controller, Get, Patch } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { OwnerOnly } from '../auth/roles';

@Controller('settings')
export class SettingsController {
  constructor(private svc: SettingsService) {}
  @Get() get() { return this.svc.get(); }
  @OwnerOnly() @Patch() update(@Body() b: any) { return this.svc.update(b); }
}
