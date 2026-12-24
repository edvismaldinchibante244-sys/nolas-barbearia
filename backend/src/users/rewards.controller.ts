import { Controller, Get } from '@nestjs/common';
import { REWARDS } from './users.service';

/** Público: a página inicial mostra a tabela de prémios antes de a pessoa criar conta. */
@Controller('rewards')
export class RewardsController {
  @Get() all() { return REWARDS; }
}
