import { Injectable, Logger, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomInt } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Limite } from '../seguranca/limites';
import { CUSTO, exigirSenhaBoa, marcaDaSenha, senhaFraca } from '../seguranca/senhas';

const VALIDADE = 15 * 60 * 1000; // o código dura 15 minutos
const ESPERA = 60 * 1000; // no máximo um email por minuto e por conta
const TENTATIVAS = 5; // códigos errados antes de ser preciso pedir outro

@Injectable()
export class AuthService {
  private falhas = new Map<string, number>();
  private log = new Logger('Segurança');
  // por conta e endereço; e por endereço com folga, porque nas redes móveis muita gente partilha o mesmo
  private porConta = new Limite(8, 15); private porEndereco = new Limite(100, 15);
  private registos = new Limite(60, 60, 'Foram criadas muitas contas a partir desta rede.');
  private pedidos = new Limite(5, 60, 'Já pediu vários códigos.'); private pedidosRede = new Limite(40, 60); private codigos = new Limite(30, 60);
  // comparar sempre com alguma coisa: se a conta não existe, a resposta demora o mesmo
  private nada = bcrypt.hashSync('conta que não existe', CUSTO);

  constructor(private prisma: PrismaService, private jwt: JwtService, private mail: MailService) {}

  private sign(user: { id: string; role: string; password: string }) {
    return this.jwt.sign({ sub: user.id, role: user.role, pv: marcaDaSenha(user.password) });
  }

  async register(dto: RegisterDto, ip = '') {
    this.registos.usar(ip);
    await exigirSenhaBoa(dto.password, [dto.name, dto.email, dto.phone]);
    const exists = await this.prisma.user.findFirst({
      where: { OR: [{ email: dto.email }, { phone: dto.phone }] },
    });
    if (exists) throw new ConflictException('Email ou telefone já registado');
    const password = await bcrypt.hash(dto.password, CUSTO);
    const user = await this.prisma.user.create({
      data: { name: dto.name, email: dto.email, phone: dto.phone, password },
    });
    const { password: _, resetCodeHash: _h, resetExpires: _e, ...safe } = user;
    return { accessToken: this.sign(user), user: safe };
  }

  /** Gera um código de 6 dígitos válido por 15 minutos. A resposta é sempre genérica. */
  async requestReset(identifier: string, ip = '') {
    const generic = { message: 'Se a conta existir, enviámos um código para o email dela. Veja também a pasta de spam.' };
    const id = identifier.trim();
    if (!id || id.length > 120) return generic;
    this.pedidosRede.usar(ip); this.pedidos.usar(id.toLowerCase());
    const user = await this.prisma.user.findFirst({ where: { OR: [{ email: id }, { phone: id }] } });
    if (!user) return generic;
    if (user.resetExpires && user.resetExpires.getTime() - Date.now() > VALIDADE - ESPERA) return generic; // acabou de receber um
    const code = String(randomInt(100000, 1000000));
    await this.prisma.user.update({
      where: { id: user.id },
      data: { resetCodeHash: await bcrypt.hash(code, 10), resetExpires: new Date(Date.now() + VALIDADE) },
    });
    this.falhas.delete(user.id);
    // sem esperar pelo envio: a demora não pode revelar se a conta existe
    if (this.mail.ready || process.env.NODE_ENV === 'production') void this.mail.sendResetCode(user, code);
    else console.log(`[reset] Brevo por configurar. Código para ${id}: ${code}`);
    return generic;
  }

  async resetPassword(identifier: string, code: string, password: string, ip = '') {
    this.codigos.usar(ip);
    await exigirSenhaBoa(password, [identifier]);
    const id = identifier.trim();
    const user = id ? await this.prisma.user.findFirst({ where: { OR: [{ email: id }, { phone: id }] } }) : null;
    const valid = !!user?.resetCodeHash && !!user.resetExpires && user.resetExpires > new Date()
      && /^\d{6}$/.test(code) && (await bcrypt.compare(code, user.resetCodeHash));
    if (!user || !valid) {
      if (user?.resetCodeHash) {
        const n = (this.falhas.get(user.id) || 0) + 1;
        this.falhas.set(user.id, n);
        // 6 dígitos só são seguros com poucas tentativas: à quinta, o código deixa de servir
        if (n >= TENTATIVAS) {
          this.falhas.delete(user.id);
          await this.prisma.user.update({ where: { id: user.id }, data: { resetCodeHash: null } });
        }
      }
      throw new BadRequestException('Código inválido ou expirado. Se errou várias vezes, peça um novo.');
    }
    this.falhas.delete(user.id);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: await bcrypt.hash(password, CUSTO), resetCodeHash: null, resetExpires: null },
    });
    return { message: 'Senha alterada com sucesso' };
  }

  async login(dto: LoginDto, ip = '') {
    const id = dto.identifier.trim(); const conta = `${id.toLowerCase()}|${ip}`;
    this.porConta.verificar(conta); this.porEndereco.verificar(ip);
    const user = await this.prisma.user.findFirst({ where: { OR: [{ email: id }, { phone: id }] } });
    const certa = await bcrypt.compare(dto.password, user?.password || this.nada);
    if (!user || !certa) {
      this.porEndereco.somar(ip);
      if (this.porConta.somar(conta) === 8) this.log.warn(`Oito senhas erradas seguidas para uma conta, a partir de ${ip}. Bloqueado durante 15 minutos.`);
      throw new UnauthorizedException('Credenciais inválidas');
    }
    this.porConta.limpar(conta);
    let atual = user;
    // senhas antigas passam a estar guardadas com a proteção de hoje, sem a pessoa dar por isso
    if (bcrypt.getRounds(user.password) < CUSTO) atual = await this.prisma.user.update({ where: { id: user.id }, data: { password: await bcrypt.hash(dto.password, CUSTO) } });
    const { password: _, resetCodeHash: _h, resetExpires: _e, ...safe } = atual;
    return { accessToken: this.sign(atual), user: safe, trocarSenha: senhaFraca(dto.password) };
  }
}
