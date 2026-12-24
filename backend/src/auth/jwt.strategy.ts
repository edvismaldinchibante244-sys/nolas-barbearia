import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';
import { chaveDaSessao } from '../seguranca/sessao';
import { marcaDaSenha } from '../seguranca/senhas';
import { contaApagada } from '../users/conta-apagada';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: chaveDaSessao(),
      algorithms: ['HS256'],
    });
  }
  async validate(payload: { sub: string; pv?: string }) {
    // conta apagada, ou senha mudada depois de esta sessão começar: a sessão deixa de servir
    const u = await this.prisma.user.findUnique({ where: { id: String(payload.sub) }, select: { email: true, role: true, password: true } });
    if (!u || contaApagada(u.email) || payload.pv !== marcaDaSenha(u.password)) throw new UnauthorizedException('A sessão terminou');
    return { userId: payload.sub, role: u.role }; // o que a pessoa pode fazer vem da base de dados, não do que a sessão diz
  }
}
