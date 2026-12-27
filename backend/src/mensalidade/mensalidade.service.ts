import { BadRequestException, ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { createHash, timingSafeEqual } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { Limite } from '../seguranca/limites';
import { hojeMaputo, situacao } from './contas';

export const MEIOS = ['M-Pesa', 'e-Mola', 'Banco', 'Dinheiro'];
const MES = /^20\d\d-(0[1-9]|1[0-2])$/;
const resumo = (s: string) => createHash('sha256').update(s).digest();

@Injectable()
export class MensalidadeService {
  constructor(private prisma: PrismaService) {}
  private tentativas = new Limite(8, 15); private todas = new Limite(60, 15);

  /**
   * O dono da barbearia não pode marcar como pago: isto pede o código do prestador, que só existe nas
   * definições do servidor (MENSALIDADE_CODIGO). Responde 403 e não 401, para o site não fechar a sessão de ninguém.
   */
  exigirCodigo(dado: unknown, ip: string) {
    const certo = (process.env.MENSALIDADE_CODIGO || '').trim();
    if (certo.length < 10) throw new ForbiddenException('A gestão da mensalidade ainda não está ligada: falta definir MENSALIDADE_CODIGO no servidor, com pelo menos 10 caracteres.');
    this.tentativas.verificar(ip); this.todas.verificar('todos');
    // o site manda-o codificado, para aceitar acentos num cabeçalho
    let v = ''; try { v = decodeURIComponent(String(dado ?? '')).trim(); } catch { /* fica vazio e é recusado */ }
    if ( !timingSafeEqual(resumo(v), resumo(certo))) { this.tentativas.somar(ip); this.todas.somar('todos'); throw new ForbiddenException('O código não está certo'); }
  }

  /** O que o dono vê. Sem mensalidade definida, não aparece nada. */
  async ver() {
    const a = await this.prisma.assinatura.findUnique({ where: { id: 'main' } });
    if (!a?.ativa) return { ativa: false };
    const pagas = await this.prisma.mensalidadePaga.findMany({ orderBy: { mes: 'desc' } });
    return { ativa: true, valorMt: a.valorMt, dia: a.dia, numero: a.numero, titular: a.titular, ...situacao(a, pagas.map((p) => p.mes), hojeMaputo()), pagas: pagas.slice(0, 12) };
  }
  async gestao() {
    const [regra, pagas] = await Promise.all([this.prisma.assinatura.findUnique({ where: { id: 'main' } }), this.prisma.mensalidadePaga.findMany({ orderBy: { mes: 'desc' } })]);
    return { regra, pagas, meios: MEIOS, agora: regra ? situacao(regra, pagas.map((p) => p.mes), hojeMaputo()) : null };
  }
  async definir(b: any) {
    const valorMt = Number(b?.valorMt), dia = Number(b?.dia), numero = typeof b?.numero === 'string' ? b.numero.trim() : '', titular = typeof b?.titular === 'string' ? b.titular.trim().slice(0, 100) || null : null;
    if (!Number.isInteger(valorMt) || valorMt < 1 || valorMt > 1_000_000) throw new BadRequestException('Escreva o valor da mensalidade');
    if (!Number.isInteger(dia) || dia < 1 || dia > 28) throw new BadRequestException('O dia de pagamento vai de 1 a 28');
    if (!MES.test(b?.inicio)) throw new BadRequestException('Escolha o primeiro mês a pagar');
    if (!/^[+\d][\d\s]{7,38}$/.test(numero)) throw new BadRequestException('Escreva o número para onde se paga');
    const data = { valorMt, dia, inicio: b.inicio as string, numero, titular, ativa: b?.ativa !== false };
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
