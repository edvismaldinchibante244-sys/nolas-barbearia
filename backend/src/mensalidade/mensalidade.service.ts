import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { hojeMaputo, situacao } from './contas';

export const MEIOS = ['M-Pesa', 'e-Mola', 'Banco', 'Dinheiro'];
const TEL = /^\+?(?:\s*\d){9,15}\s*$/; const fim = (n: string) => n.replace(/\D/g, '').slice(-9);
const MES = /^20\d\d-(0[1-9]|1[0-2])$/;

@Injectable()
export class MensalidadeService {
  constructor(private prisma: PrismaService) {}

  /** O que o dono vê. Sem mensalidade definida, não aparece nada. */
  async ver() {
    const a = await this.prisma.assinatura.findUnique({ where: { id: 'main' } });
    if (!a?.ativa) return { ativa: false };
    const pagas = await this.prisma.mensalidadePaga.findMany({ orderBy: { mes: 'desc' } });
    return { ativa: true, valorMt: a.valorMt, dia: a.dia, numero: a.numero, numero2: a.numero2, titular: a.titular, ...situacao(a, pagas.map((p) => p.mes), hojeMaputo()), pagas: pagas.slice(0, 12) };
  }
  async gestao() {
    const [regra, pagas] = await Promise.all([this.prisma.assinatura.findUnique({ where: { id: 'main' } }), this.prisma.mensalidadePaga.findMany({ orderBy: { mes: 'desc' } })]);
    return { regra, pagas, meios: MEIOS, agora: regra ? situacao(regra, pagas.map((p) => p.mes), hojeMaputo()) : null };
  }
  async definir(b: any) {
    const valorMt = Number(b?.valorMt), dia = Number(b?.dia), numero = typeof b?.numero === 'string' ? b.numero.trim() : '', numero2 = typeof b?.numero2 === 'string' ? b.numero2.trim() || null : null, titular = typeof b?.titular === 'string' ? b.titular.trim().slice(0, 100) || null : null;
    if (!Number.isInteger(valorMt) || valorMt < 1 || valorMt > 1_000_000) throw new BadRequestException('Escreva o valor da mensalidade');
    if (!Number.isInteger(dia) || dia < 1 || dia > 28) throw new BadRequestException('O dia de pagamento vai de 1 a 28');
    if (!MES.test(b?.inicio)) throw new BadRequestException('Escolha o primeiro mês a pagar');
    if (!TEL.test(numero)) throw new BadRequestException('Escreva o número para onde se paga');
    if (numero2 && !TEL.test(numero2)) throw new BadRequestException('Reveja o segundo número');
    if (numero2 && fim(numero2) === fim(numero)) throw new BadRequestException('Os dois números são iguais');
    const data = { valorMt, dia, inicio: b.inicio as string, numero, numero2, titular, ativa: b?.ativa !== false };
    await this.prisma.assinatura.upsert({ where: { id: 'main' }, update: data, create: { id: 'main', ...data } });
    return this.gestao();
  }
  async pagar(b: any) {
    const a = await this.prisma.assinatura.findUnique({ where: { id: 'main' } });
    if (!a) throw new BadRequestException('Defina primeiro a mensalidade');
    if (!MEIOS.includes(b?.meio)) throw new BadRequestException('Escolha como foi pago');
    const pagas = await this.prisma.mensalidadePaga.findMany({ select: { mes: true } }); const s = situacao(a, pagas.map((p) => p.mes), hojeMaputo());
    // só o mês que se está a ver no ecrã: dois toques seguidos não pagam dois meses
    if (b?.mes !== s.mes) throw new ConflictException('Esse mês já foi marcado. Atualize a página.');
    try { await this.prisma.mensalidadePaga.create({ data: { mes: s.mes, valorMt: a.valorMt, meio: b.meio } }); }
    catch (e: any) { if (e?.code === 'P2002') throw new ConflictException('Esse mês já foi marcado. Atualize a página.'); throw e; }
    return this.gestao();
  }
  async desfazer(mes: string) {
    if (!MES.test(mes)) throw new BadRequestException('Mês inválido');
    await this.prisma.mensalidadePaga.deleteMany({ where: { mes } });
    return this.gestao();
  }
}
