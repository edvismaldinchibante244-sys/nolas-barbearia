import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomInt } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  private sign(user: { id: string; role: string }) {
    return this.jwt.sign({ sub: user.id, role: user.role });
  }

  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findFirst({
      where: { OR: [{ email: dto.email }, { phone: dto.phone }] },
    });
    if (exists) throw new ConflictException('Email ou telefone já registado');
    const password = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { ...dto, password },
    });
    const { password: _, ...safe } = user;
    return { accessToken: this.sign(user), user: safe };
  }

  /** Gera um código de 6 dígitos válido por 15 minutos. A resposta é sempre genérica. */
  async requestReset(identifier: string) {
    const generic = { message: 'Se a conta existir, enviámos um código de recuperação.' };
    const id = identifier.trim();
    if (!id || id.length > 120) return generic;
    const user = await this.prisma.user.findFirst({ where: { OR: [{ email: id }, { phone: id }] } });
    if (!user) return generic;
    const code = String(randomInt(100000, 1000000));
    await this.prisma.user.update({
      where: { id: user.id },
      data: { resetCodeHash: await bcrypt.hash(code, 10), resetExpires: new Date(Date.now() + 15 * 60 * 1000) },
    });
    // TODO: enviar por email/SMS (ex.: Resend). Em desenvolvimento o código aparece na consola da API.
    if (process.env.NODE_ENV !== 'production') console.log(`[reset] código para ${id}: ${code}`);
    return generic;
  }

  async resetPassword(identifier: string, code: string, password: string) {
    if (password.length < 6) throw new BadRequestException('A senha deve ter pelo menos 6 caracteres');
    const id = identifier.trim();
    const user = id ? await this.prisma.user.findFirst({ where: { OR: [{ email: id }, { phone: id }] } }) : null;
    const valid = !!user?.resetCodeHash && !!user.resetExpires && user.resetExpires > new Date()
      && /^\d{6}$/.test(code) && (await bcrypt.compare(code, user.resetCodeHash));
    if (!user || !valid) throw new BadRequestException('Código inválido ou expirado');
    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: await bcrypt.hash(password, 10), resetCodeHash: null, resetExpires: null },
    });
    return { message: 'Senha alterada com sucesso' };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ email: dto.identifier }, { phone: dto.identifier }] },
    });
    if (!user || !(await bcrypt.compare(dto.password, user.password)))
      throw new UnauthorizedException('Credenciais inválidas');
    const { password: _, ...safe } = user;
    return { accessToken: this.sign(user), user: safe };
  }
}
