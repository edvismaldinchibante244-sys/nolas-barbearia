import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { BarbersService } from './barbers.service';
import { OptionalJwtGuard, OwnerOnly } from '../auth/roles';

@Controller('barbers')
export class BarbersController {
  constructor(private barbers: BarbersService) {}
  // público (ecrã de marcação): contactos e comissão só vão para o dono e para o próprio barbeiro
  @UseGuards(OptionalJwtGuard) @Get() findAll(@Req() req: any) { return this.barbers.findAll(req.user); }
  @OwnerOnly() @Post() create(@Body() b: any) { return this.barbers.create(b); }
  @OwnerOnly() @Patch(':id') update(@Param('id') id: string, @Body() b: any) { return this.barbers.update(id, b); }
  @OwnerOnly() @Delete(':id') remove(@Param('id') id: string) { return this.barbers.remove(id); }
}
