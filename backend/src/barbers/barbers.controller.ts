import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { BarbersService } from './barbers.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('barbers')
export class BarbersController {
  constructor(private barbers: BarbersService) {}
  @Get() findAll() { return this.barbers.findAll(); } // público (ecrã de marcação)
  @UseGuards(JwtAuthGuard) @Post() create(@Body() b: any) { return this.barbers.create(b); }
  @UseGuards(JwtAuthGuard) @Patch(':id') update(@Param('id') id: string, @Body() b: any) { return this.barbers.update(id, b); }
}
