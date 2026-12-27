import { isIP } from 'net';
import type { NextFunction, Request, Response } from 'express';
import { Limite } from './limites';

/** Uma ligação IPv6 tem milhões de endereços: conta-se o bloco (/64), que é o que pertence a uma só casa. */
function rede(ip: string) {
  const v4 = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i); if (v4) return v4[1];
  if (isIP(ip) !== 6) return ip;
  const [a, b = ''] = ip.toLowerCase().split('::'); const e = a ? a.split(':') : [], d = b ? b.split(':') : [];
  const t = ip.includes('::') ? [...e, ...Array(Math.max(0, 8 - e.length - d.length)).fill('0'), ...d] : e;
  return `${t.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}

/**
 * De que rede vem o pedido. No Render todos chegam pelo Cloudflare, que escreve ele próprio o CF-Connecting-IP
 * e não deixa o visitante inventá-lo. Noutro alojamento esse campo não é de confiança: usa-se TRUST_PROXY (main.ts).
 */
export function redeDe(req: Request) {
  const cf = process.env.RENDER ? req.headers['cf-connecting-ip'] : undefined;
  return rede(typeof cf === 'string' && isIP(cf) ? cf : req.ip || '');
}

// folgado: na barbearia e na rede móvel, muitos clientes partilham o mesmo endereço
const geral = new Limite(600, 1, 'Demasiados pedidos seguidos.');

/** Põe em req.ip a rede verdadeira, que é o que os outros limites leem, e trava quem pede sem parar. */
export function limiteGeral(req: Request, res: Response, next: NextFunction) {
  const quem = redeDe(req); Object.defineProperty(req, 'ip', { value: quem, configurable: true });
  if (req.method === 'OPTIONS' || req.path.startsWith('/api/uploads/file/')) return next();
  try { geral.usar(quem); } catch (e: any) { res.setHeader('Retry-After', '60'); return res.status(429).json(e.getResponse()); }
  // cada um vê só o seu: serve para confirmar que o servidor distingue os visitantes
  if (req.method === 'GET' && req.path === '/api/rede') return res.json({ rede: quem });
  next();
}
