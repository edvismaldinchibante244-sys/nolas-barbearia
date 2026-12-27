import { Body, Controller, Delete, Get, Headers, Ip, Param, Post, Put } from '@nestjs/common';
import { MensalidadeService } from './mensalidade.service';
import { OwnerOnly } from '../auth/roles';

@Controller('mensalidade')
export class MensalidadeController {
  constructor(private svc: MensalidadeService) {}
  @OwnerOnly() @Get() ver() { return this.svc.ver(); }

  // daqui para baixo, só o prestador do sistema
  @Get('gestao') gestao(@Headers('x-codigo') c: string, @Ip() ip: string) { this.svc.exigirCodigo(c, ip); return this.svc.gestao(); }
  @Put('gestao') definir(@Headers('x-codigo') c: string, @Ip() ip: string, @Body() b: any) { this.svc.exigirCodigo(c, ip); return this.svc.definir(b); }
  @Post('gestao/pago') pagar(@Headers('x-codigo') c: string, @Ip() ip: string, @Body() b: any) { this.svc.exigirCodigo(c, ip); return this.svc.pagar(b); }
  @Delete('gestao/pago/:mes') desfazer(@Headers('x-codigo') c: string, @Ip() ip: string, @Param('mes') mes: string) { this.svc.exigirCodigo(c, ip); return this.svc.desfazer(mes); }
}
