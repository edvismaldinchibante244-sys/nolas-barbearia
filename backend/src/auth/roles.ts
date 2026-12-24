import { applyDecorators, CanActivate, ExecutionContext, ForbiddenException, Injectable, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from './jwt-auth.guard';

export type AuthUser = { userId: string; role: string };

export function assertOwner(req: any) {
  if (req?.user?.role !== 'OWNER') throw new ForbiddenException('Apenas o proprietário pode fazer esta operação');
}

@Injectable()
export class OwnerGuard implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    assertOwner(ctx.switchToHttp().getRequest());
    return true;
  }
}

/** Exige sessão iniciada e conta de proprietário. Usa-se numa rota ou no controlador inteiro. */
export const OwnerOnly = () => applyDecorators(UseGuards(JwtAuthGuard, OwnerGuard));

/** Rota pública que reconhece quem tem sessão: sem token (ou com um inválido) req.user fica a null. */
@Injectable()
export class OptionalJwtGuard extends JwtAuthGuard {
  handleRequest(_err: any, user: any) { return user || null; }
}

/** O proprietário acede a qualquer barbeiro; o barbeiro só à sua própria ficha. */
export async function assertBarberAccess(prisma: PrismaService, user: AuthUser, barberId: string) {
  if (user.role === 'OWNER') return;
  if (user.role === 'BARBER') {
    const mine = await prisma.barber.findUnique({ where: { userId: user.userId }, select: { id: true } });
    if (mine?.id === barberId) return;
  }
  throw new ForbiddenException('Não tem acesso aos dados deste barbeiro');
}
