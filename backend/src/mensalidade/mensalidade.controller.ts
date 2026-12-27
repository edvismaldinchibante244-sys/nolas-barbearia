import { Body, Controller, Delete, Get, Header, Headers, HttpCode, Ip, Param, Post, Put } from '@nestjs/common';
import { MensalidadeService } from './mensalidade.service';
import { PrestadorService } from './prestador.service';
import { OwnerOnly } from '../auth/roles';

@Controller('mensalidade')
export class MensalidadeController {
  constructor(private svc: MensalidadeService, private porta: PrestadorService) {}
  @OwnerOnly() @Get() ver() { return this.svc.ver(); }

  // daqui para baixo, só o prestador do sistema: tudo passa pela porta
  @Header('Cache-Control', 'no-store') @HttpCode(200) @Post('gestao/entrar') entrar(@Body() b: any, @Ip() ip: string) { return this.porta.entrar(b, ip); }
  @HttpCode(200) @Post('gestao/sair') sair(@Headers('x-sessao') s: string) { this.porta.exigir(s); return this.porta.sair(); }
  @Header('Cache-Control', 'no-store') @Get('gestao') gestao(@Headers('x-sessao') s: string) { this.porta.exigir(s); return this.tudo(); }
  @Put('gestao') async definir(@Headers('x-sessao') s: string, @Ip() ip: string, @Body() b: any) { this.porta.exigir(s); await this.svc.definir(b); await this.porta.registar(ip, true, b?.ativa === false ? 'Deixou de mostrar ao dono' : `Guardou: ${Number(b.valorMt)} MT, dia ${Number(b.dia)}`); return this.tudo(); }
  @Post('gestao/pago') async pagar(@Headers('x-sessao') s: string, @Ip() ip: string, @Body() b: any) { this.porta.exigir(s); await this.svc.pagar(b); await this.porta.registar(ip, true, `Marcou ${b.mes} como pago`); return this.tudo(); }
  @Delete('gestao/pago/:mes') async desfazer(@Headers('x-sessao') s: string, @Ip() ip: string, @Param('mes') mes: string) { this.porta.exigir(s); await this.svc.desfazer(mes); await this.porta.registar(ip, true, `Desfez ${mes}`); return this.tudo(); }
  private async tudo() { return { ...(await this.svc.gestao()), registos: await this.porta.registos() }; }
}
