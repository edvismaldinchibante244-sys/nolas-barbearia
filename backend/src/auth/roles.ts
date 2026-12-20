import { ForbiddenException } from '@nestjs/common';

export function assertOwner(req: any) {
  if (req?.user?.role !== 'OWNER') throw new ForbiddenException('Apenas o proprietário pode fazer esta operação');
}
