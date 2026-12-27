import { Module } from '@nestjs/common';
import { MensalidadeController } from './mensalidade.controller';
import { MensalidadeService } from './mensalidade.service';
@Module({ controllers: [MensalidadeController], providers: [MensalidadeService] })
export class MensalidadeModule {}
