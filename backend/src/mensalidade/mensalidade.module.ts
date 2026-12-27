import { Module } from '@nestjs/common';
import { MensalidadeController } from './mensalidade.controller';
import { MensalidadeService } from './mensalidade.service';
import { PrestadorService } from './prestador.service';
@Module({ controllers: [MensalidadeController], providers: [MensalidadeService, PrestadorService] })
export class MensalidadeModule {}
