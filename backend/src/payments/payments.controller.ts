import { Body, Controller, Get, Post } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { OwnerOnly } from '../auth/roles';
@OwnerOnly()
@Controller('payments')
export class PaymentsController {
  constructor(private svc: PaymentsService) {}
  @Get() findAll() { return this.svc.findAll(); }
  @Post() create(@Body() b: any) { return this.svc.create(b); }
}
