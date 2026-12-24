import type { NextFunction, Request, Response } from 'express';

/** Instruções ao navegador para não adivinhar tipos de ficheiro, não meter a API noutras páginas e não executar nada vindo daqui. */
export function cabecalhos(_req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin'); // as fotos são mostradas no site, que está noutro endereço
  if (!/^\/api\/uploads\/file\//.test(_req.path)) res.setHeader('Cache-Control', 'no-store');
  if (process.env.NODE_ENV === 'production') res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
}
