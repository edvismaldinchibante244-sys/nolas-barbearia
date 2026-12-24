import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ExpensesService } from './expenses.service';
import { OwnerOnly } from '../auth/roles';

@OwnerOnly()
@Controller('expenses')
export class ExpensesController {
  constructor(private svc: ExpensesService) {}
  @Get() findAll() { return this.svc.findAll(); }
  @Post() create(@Body() b: any) { return this.svc.create(b); }
  @Patch(':id') update(@Param('id') id: string, @Body() b: any) { return this.svc.update(id, b); }
  @Delete(':id') remove(@Param('id') id: string) { return this.svc.remove(id); }
}
