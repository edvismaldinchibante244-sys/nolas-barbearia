import { HttpException } from '@nestjs/common';

/** Conta tentativas em memória. Serve para um servidor; com vários, passaria para uma base partilhada. */
export class Limite {
  private m = new Map<string, { n: number; ate: number }>();
  constructor(private max: number, private minutos: number, private recado = 'Demasiadas tentativas.') {}
  private ver(k: string) { const r = this.m.get(k); if (r && r.ate <= Date.now()) { this.m.delete(k); return undefined; } return r; }
  /** Lança 429 se já passou do limite. */
  verificar(k: string) {
    const r = this.ver(k); if (!r || r.n < this.max) return;
    const min = Math.max(1, Math.ceil((r.ate - Date.now()) / 60000));
    throw new HttpException({ statusCode: 429, message: `${this.recado} Espere ${min} ${min === 1 ? 'minuto' : 'minutos'} e tente de novo.` }, 429);
  }
  somar(k: string) {
    const r = this.ver(k); if (r) { r.n++; return r.n; }
    if (this.m.size > 20000) for (const [x, v] of this.m) if (v.ate <= Date.now() || this.m.size > 20000) this.m.delete(x);
    this.m.set(k, { n: 1, ate: Date.now() + this.minutos * 60000 }); return 1;
  }
  /** Verifica e conta de uma vez, para ações que contam sempre. */
  usar(k: string) { this.verificar(k); this.somar(k); }
  limpar(k: string) { this.m.delete(k); }
}
