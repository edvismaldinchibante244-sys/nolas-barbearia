import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import type { Request } from 'express';
import { map } from 'rxjs';

const FOTO = /^https?:\/\/[^/]+\/api(\/uploads\/file\/[^/?#]+)$/;
const trocar = (v: any, base: string): any => {
  if (typeof v === 'string') { const m = v.length < 400 && v.match(FOTO); return m ? base + m[1] : v; }
  if (Array.isArray(v)) return v.map((x) => trocar(x, base));
  // só objetos simples: datas e afins passam como estão
  if (v && typeof v === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(v))) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, trocar(x, base)]));
  return v;
};

/**
 * As fotos ficam guardadas com o endereço que o servidor tinha no dia do envio (localhost, por exemplo).
 * À saída trocam-no pelo de hoje, para continuarem a abrir quando o servidor muda de sítio.
 */
@Injectable()
export class EnderecosDasFotos implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const req = ctx.switchToHttp().getRequest<Request>();
    const base = (process.env.PUBLIC_API_URL || `${req.protocol}://${req.get('host')}/api`).replace(/\/$/, '');
    return next.handle().pipe(map((v) => trocar(v, base)));
  }
}
