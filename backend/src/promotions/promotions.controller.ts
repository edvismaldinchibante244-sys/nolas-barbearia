import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { PromotionsService } from './promotions.service';
import { OwnerOnly } from '../auth/roles';

@Controller('promotions')
export class PromotionsController {
  constructor(private svc: PromotionsService) {}
  @Get() findAll() { return this.svc.findAll(); }
  @OwnerOnly() @Post() create(@Body() b: any) { return this.svc.create(b); }
  @OwnerOnly() @Patch(':id') update(@Param('id') id: string, @Body() b: any) { return this.svc.update(id, b); }
  @OwnerOnly() @Delete(':id') remove(@Param('id') id: string) { return this.svc.remove(id); }
}
