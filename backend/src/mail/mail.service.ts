import { Injectable, Logger } from '@nestjs/common';
import { folha, paragrafo } from './modelo';


/** Emails automáticos pelo Brevo. Precisa de BREVO_API_KEY e BREVO_FROM (um remetente verificado no Brevo). */
@Injectable()
export class MailService {
  private log = new Logger('Email');

  /** BREVO_FROM: «Nome <email@dominio>» ou só o email. */
  private get sender() {
    const v = (process.env.BREVO_FROM || '').trim();
    const m = v.match(/^(.*?)\s*<([^<>\s]+@[^<>\s]+)>$/);
    const email = m ? m[2] : v;
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return null;
    return { name: m?.[1].replace(/^"|"$/g, '').trim() || 'BSN Nolas Barbearia & Salão', email };
  }

  get ready() {
    return (process.env.EMAIL_PROVIDER || 'brevo').trim().toLowerCase() === 'brevo' && !!process.env.BREVO_API_KEY?.trim() && !!this.sender;
  }

  /** Nunca lança: devolve false e deixa a razão na consola da API. */
  async send(to: { email: string; name: string }, subject: string, htmlContent: string): Promise<boolean> {
    if (!this.ready) { this.log.error('Email não enviado: confirme EMAIL_PROVIDER, BREVO_API_KEY e BREVO_FROM em backend/.env'); return false; }
    try {
      const r = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': process.env.BREVO_API_KEY!.trim(), 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          sender: this.sender,
          to: [to], subject, htmlContent,
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (r.ok) return true;
      this.log.error(`O Brevo recusou o email (${r.status}): ${(await r.text()).slice(0, 300)}`);
    } catch (e: any) { this.log.error(`Não foi possível contactar o Brevo: ${e?.message}`); }
    return false;
  }

  /** O nome da casa, como aparece no remetente. */
  get casa() { return this.sender?.name || 'BSN Nolas'; }

  sendResetCode(user: { email: string; name: string }, code: string) {
    return this.send({ email: user.email, name: user.name }, 'O seu código de recuperação', folha({
      casa: this.casa, nome: user.name,
      corpo: `${paragrafo('Use este código para escolher uma nova senha. É válido durante 15 minutos.')}
<p style="margin:0 0 24px;padding:18px;text-align:center;background:#080809;border:1px solid #8C6D33;border-radius:12px;font-size:32px;font-weight:bold;letter-spacing:8px;color:#EBD5A0">${code}</p>`,
      rodape: 'Se não pediu este código, ignore este email: a sua senha continua igual. Nunca partilhe o código com ninguém.',
    }));
  }
}
