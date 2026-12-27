import { ForbiddenException, Injectable } from '@nestjs/common';
import { createHash, randomBytes, timingSafeEqual } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { Limite } from '../seguranca/limites';
import { cifrar, decifrar, novaChave, passoDe } from './totp';

const resumo = (s: string) => createHash('sha256').update(s).digest();
const PARADO = 10 * 60_000, MAXIMO = 60 * 60_000;
const FIM = 'A sessão terminou. Entre outra vez.';

/**
 * A entrada do prestador: o código que está no servidor (MENSALIDADE_CODIGO) e o número que muda no telemóvel dele.
 * Nem a conta do dono da barbearia serve aqui. Responde 403 e não 401, para o site não fechar a sessão de ninguém.
 */
@Injectable()
export class PrestadorService {
  constructor(private prisma: PrismaService) {}
  private codigos = new Limite(5, 15); private todos = new Limite(60, 15); private numeros = new Limite(8, 15);
  /** Uma só sessão, em memória: entrar noutro lado fecha a anterior, e reiniciar o servidor fecha todas. */
  private sessao: { chave: Buffer; desde: number; visto: number } | null = null;

  async registar(rede: string, certo: boolean, oque: string) {
    await this.prisma.prestadorRegisto.create({ data: { rede: String(rede || '?').slice(0, 64), certo, oque: oque.slice(0, 120) } });
    await this.prisma.prestadorRegisto.deleteMany({ where: { quando: { lt: new Date(Date.now() - 90 * 86_400_000) } } });
  }
  registos() { return this.prisma.prestadorRegisto.findMany({ orderBy: { quando: 'desc' }, take: 15 }); }

  async entrar(b: any, rede: string) {
    const certo = (process.env.MENSALIDADE_CODIGO || '').trim(); const dado = typeof b?.codigo === 'string' ? b.codigo.slice(0, 200).trim() : '';
    this.codigos.verificar(rede); this.todos.verificar('todos');
    if (certo.length < 10 || !timingSafeEqual(resumo(dado), resumo(certo))) {
      this.codigos.somar(rede); this.todos.somar('todos'); await this.registar(rede, false, 'Código errado'); throw new ForbiddenException('Os dados não estão certos');
    }
    const g = await this.prisma.prestadorChave.findUnique({ where: { id: 'main' } }); const chave = g && decifrar(g.cifra, certo);
    const numero = typeof b?.numero === 'string' ? b.numero.trim() : '';
    if (!g || !chave || (!g.confirmada && !numero)) { // a primeira vez, ou o código do servidor mudou
      const nova = novaChave(), data = { cifra: cifrar(nova, certo), confirmada: false, ultimoPasso: 0 };
      await this.prisma.prestadorChave.upsert({ where: { id: 'main' }, update: data, create: { id: 'main', ...data } }); this.sessao = null;
      return { ligar: { chave: nova, uri: `otpauth://totp/BSN%20Nolas:prestador?secret=${nova}&issuer=BSN%20Nolas` } };
    }
    if (!numero) return { pedirNumero: true };
    this.numeros.verificar('todos'); const passo = passoDe(chave, numero);
    // a condição no próprio update garante que o mesmo número não abre duas vezes
    const ok = passo !== null && (await this.prisma.prestadorChave.updateMany({ where: { id: 'main', cifra: g.cifra, ultimoPasso: { lt: passo } }, data: { ultimoPasso: passo, confirmada: true } })).count === 1;
    if (!ok) { this.numeros.somar('todos'); await this.registar(rede, false, 'Código certo, número errado'); throw new ForbiddenException('O número não está certo ou já foi usado. Espere pelo seguinte.'); }
    const s = randomBytes(32).toString('base64url'), agora = Date.now(); this.sessao = { chave: resumo(s), desde: agora, visto: agora };
    await this.registar(rede, true, g.confirmada ? 'Entrou' : 'Ligou o telemóvel e entrou');
    return { sessao: s };
  }
  exigir(s: unknown) {
    const x = this.sessao, agora = Date.now();
    if (x && (agora - x.visto > PARADO || agora - x.desde > MAXIMO)) this.sessao = null;
    if (!this.sessao || typeof s !== 'string' || s.length > 100 || !timingSafeEqual(resumo(s), this.sessao.chave)) throw new ForbiddenException(FIM);
    this.sessao.visto = agora;
  }
  sair() { this.sessao = null; return { ok: true }; }
}
