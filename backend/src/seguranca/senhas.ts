import { BadRequestException } from '@nestjs/common';
import { createHash, randomInt } from 'crypto';

export const MINIMO = 8;
/** Custo do bcrypt: cada tentativa de adivinhar fica lenta. As senhas antigas sobem para este valor quando a pessoa entra. */
export const CUSTO = 12;
const COMUNS = new Set(['123456', '1234567', '12345678', '123456789', '1234567890', '87654321', '654321', '111111', '11111111', '000000', '00000000', '123123', '12341234', '112233', 'password', 'password1', 'passw0rd', 'senha123', 'senha1234', 'qwerty', 'qwerty123', 'qwertyui', 'abc12345', 'abcd1234', 'iloveyou', 'mocambique', 'moçambique', 'maputo123', 'beira123', 'barbearia', 'barbeiro', 'bsnnolas', 'nolas123', 'royalcut', 'admin123', 'administrador']);
export const senhaFraca = (s: string) => s.length < MINIMO || COMUNS.has(s.toLowerCase());

/** Quantas vezes a senha aparece em fugas de dados conhecidas. Só saem 5 letras do resumo SHA-1, nunca a senha. Sem internet, devolve 0. */
async function vezesRoubada(senha: string) {
  const h = createHash('sha1').update(senha).digest('hex').toUpperCase();
  try {
    const r = await fetch(`https://api.pwnedpasswords.com/range/${h.slice(0, 5)}`, { headers: { 'Add-Padding': 'true' }, signal: AbortSignal.timeout(2500) });
    if (!r.ok) return 0;
    const l = (await r.text()).split(/\r?\n/).find((x) => x.startsWith(h.slice(5)));
    return l ? Number(l.split(':')[1]) || 0 : 0;
  } catch { return 0; }
}

/** Recusa senhas curtas, óbvias, iguais aos dados da pessoa ou já conhecidas dos atacantes. */
export async function exigirSenhaBoa(senha: unknown, dados: (string | null | undefined)[] = []) {
  if (typeof senha !== 'string') throw new BadRequestException('Indique a senha');
  if (senha.length < MINIMO) throw new BadRequestException(`A senha deve ter pelo menos ${MINIMO} caracteres`);
  // o bcrypt ignora o que passa dos 72 bytes
  if (Buffer.byteLength(senha) > 72) throw new BadRequestException('A senha é demasiado comprida');
  const s = senha.toLowerCase();
  if (COMUNS.has(s) || /^(.)\1+$/.test(s)) throw new BadRequestException('Escolha uma senha mais difícil de adivinhar');
  const pedacos = dados.flatMap((d) => { const x = (d || '').toLowerCase().trim(); return [x, ...x.split(/[\s@.]+/)]; }).filter((p) => p.length >= 4);
  if (pedacos.some((p) => s === p || (s.includes(p) && s.length - p.length < 4))) throw new BadRequestException('Não use o seu nome, email ou telefone como senha');
  if (await vezesRoubada(senha)) throw new BadRequestException('Esta senha já apareceu em roubos de dados noutros sites. Escolha outra.');
}

/** Senha inicial de uma conta criada pela casa: ao acaso e fácil de ditar, sem letras que se confundem. */
export function senhaInicial() {
  const L = 'abcdefghjkmnpqrstuvwxyz', N = '23456789'; const g = (a: string, n: number) => Array.from({ length: n }, () => a[randomInt(a.length)]).join('');
  return `${g(L, 4)}-${g(L, 4)}-${g(N, 3)}`;
}
/** Marca da senha dentro da sessão: quando a senha muda, as sessões antigas deixam de servir. */
export const marcaDaSenha = (hash: string) => createHash('sha256').update(hash).digest('hex').slice(0, 16);
