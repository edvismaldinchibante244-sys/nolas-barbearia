import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { MailService } from '../mail/mail.service';
import { esc, folha, paragrafo } from '../mail/modelo';
import { PrismaService } from '../prisma/prisma.service';
import { DOMICILIO } from '../services/grupos';
import { SettingsService } from '../settings/settings.service';
import { DOMINIO_APAGADO } from '../users/conta-apagada';
import { diaMaputo, horaMaputo, limitesDoDia } from './agenda';

export type Aviso = 'recebida' | 'confirmada' | 'mudada' | 'cancelada' | 'cancelada-casa' | 'lembrete';
const DIA = 864e5;
/** Os lembretes saem na véspera, entre estas horas de Moçambique. */
const DAS = '17:00', ATE = '21:00';
const TEXTOS: Record<Aviso, { assunto: string; titulo: string; texto: string; marcar?: boolean }> = {
  recebida: { assunto: 'Recebemos a sua marcação', titulo: 'Pedido recebido', texto: 'A barbearia vai confirmar a hora. Avisamo-lo logo que estiver confirmada.' },
  confirmada: { assunto: 'A sua marcação está confirmada', titulo: 'Está confirmado', texto: 'A sua hora está guardada. Esperamos por si.' },
  mudada: { assunto: 'A sua marcação mudou de hora', titulo: 'Nova hora pedida', texto: 'A barbearia vai confirmar a nova hora. Avisamo-lo logo que estiver confirmada.' },
  cancelada: { assunto: 'A sua marcação foi cancelada', titulo: 'Marcação cancelada', texto: 'Cancelámos a marcação, como pediu. Pode marcar outra quando quiser.', marcar: true },
  'cancelada-casa': { assunto: 'A sua marcação foi cancelada', titulo: 'Tivemos de cancelar', texto: 'A barbearia não o vai poder atender a esta hora. Pedimos desculpa. Escolha outra hora ou fale connosco.', marcar: true },
  lembrete: { assunto: 'Amanhã é dia de barbearia', titulo: 'É já amanhã', texto: 'Lembramos a sua marcação de amanhã. Se não puder vir, cancele ou mude a hora, para outra pessoa a poder usar.' },
};

@Injectable()
export class AvisosService implements OnModuleInit, OnModuleDestroy {
  private log = new Logger('Avisos');
  private relogio?: NodeJS.Timeout; private ocupado = false;
  private falhas = new Map<string, number>();
  private enviados = new Map<string, { n: number; ate: number }>();
  constructor(private prisma: PrismaService, private mail: MailService, private settings: SettingsService) {}

  onModuleInit() { this.relogio = setInterval(() => void this.lembretes(), 5 * 60_000); this.relogio.unref(); setTimeout(() => void this.lembretes(), 20_000).unref(); }
  onModuleDestroy() { clearInterval(this.relogio); }

  /** O email de uma conta pode ser de outra pessoa: ninguém recebe mais de 12 avisos num dia. */
  private excedeu(email: string) {
    const agora = Date.now(); if (this.enviados.size > 5000) for (const [k, v] of this.enviados) if (v.ate <= agora) this.enviados.delete(k);
    const r = this.enviados.get(email); if (!r || r.ate <= agora) { this.enviados.set(email, { n: 1, ate: agora + DIA }); return false; }
    return ++r.n > 12;
  }

  /** O endereço do site, para os botões. Em casa (localhost) não serve a mais ninguém, por isso não vai. */
  private get site() {
    const v = (process.env.SITE_URL || process.env.CORS_ORIGINS || '').split(',')[0].trim().replace(/\/$/, '');
    return /^https?:\/\//.test(v) && !/\/\/(localhost|127\.|192\.168\.|10\.)/.test(v) ? v : null;
  }

  /** Avisa sem fazer esperar nem falhar quem marcou: se o email não sair, a razão fica na consola. */
  avisar(tipo: Aviso, bookingId: string) { void this.enviar(tipo, bookingId).catch((e) => this.log.error(`Aviso «${tipo}» não enviado: ${e?.message}`)); }

  /** true se foi enviado ou se não é para enviar; false se deve ser tentado de novo. */
  async enviar(tipo: Aviso, id: string): Promise<boolean> {
    const b = await this.prisma.booking.findUnique({
      where: { id },
      include: { client: { select: { name: true, email: true, notificationsOn: true } }, service: { select: { name: true, durationMin: true, priceMt: true, category: true } }, barber: { select: { user: { select: { name: true } } } } },
    });
    if (!b || !b.client.notificationsOn || b.client.email.endsWith(DOMINIO_APAGADO)) return true;
    const dia = diaMaputo(b.date)!;
    if (`${dia} ${b.time}` < `${diaMaputo(new Date())} ${horaMaputo(new Date())}`) return true; // já passou: não há o que avisar
    if (this.excedeu(b.client.email.toLowerCase())) { this.log.warn('Avisos a mais para o mesmo email num dia. Este não foi enviado.'); return true; }
    const cfg = await this.settings.get(); const t = TEXTOS[tipo]; const casa = this.mail.casa;
    const quando = new Intl.DateTimeFormat('pt-PT', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${dia}T00:00:00Z`));
    const fora = b.service.category === DOMICILIO; const cancelada = tipo.startsWith('cancelada');
    const linha = (k: string, v: string) => `<tr><td style="padding:9px 0;font-size:14px;color:#98948C">${k}</td><td align="right" style="padding:9px 0;font-size:14px;color:#F3EFE7">${esc(v)}</td></tr>`;
    const onde = [cfg.address, cfg.city].filter(Boolean).join(', ');
    const bilhete = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;background:#080809;border:1px solid #8C6D33;border-radius:12px"><tr><td style="padding:22px 22px 14px">
<p style="margin:0 0 4px;font-size:14px;color:#C9C4BA">${esc(quando[0].toUpperCase() + quando.slice(1))}</p>
<p style="margin:0 0 14px;font-size:42px;line-height:1;font-weight:bold;color:#EBD5A0${cancelada ? ';text-decoration:line-through' : ''}">${esc(b.time)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #242428">${linha('Serviço', b.service.name)}${linha('Barbeiro', b.barber.user.name)}${linha('Preço', `${b.priceMt ?? b.service.priceMt} MT`)}${cancelada ? '' : fora ? linha('Onde', 'Na morada que indicou') : onde ? linha('Onde', onde) : ''}</table></td></tr></table>`;
    const botao = this.site ? `<p style="margin:0 0 26px"><a href="${esc(this.site + (t.marcar ? '/cliente/marcar' : '/cliente/historico'))}" style="display:inline-block;padding:15px 26px;background:#D3AC5B;border-radius:12px;font-size:15px;font-weight:bold;color:#080809;text-decoration:none">${t.marcar ? 'Marcar outra hora' : 'Ver a marcação'}</a></p>` : '';
    const contacto = cfg.phone || cfg.whatsapp;
    const rodape = `${contacto ? `Dúvidas? Ligue para ${contacto}. ` : ''}Recebe este email porque tem uma marcação na ${casa}. Pode desligar os avisos no seu Perfil.`;
    return this.mail.send({ email: b.client.email, name: b.client.name }, t.assunto, folha({ casa, nome: b.client.name, titulo: t.titulo, corpo: paragrafo(t.texto) + bilhete + botao, rodape }));
  }

  /** Na véspera, um lembrete a cada marcação confirmada. Uma marcação só é lembrada uma vez, mesmo com dois servidores. */
  async lembretes(agora = new Date()) {
    const h = horaMaputo(agora); if (this.ocupado || h < DAS || h >= ATE || !this.mail.ready) return 0;
    this.ocupado = true; let n = 0;
    try {
      const amanha = limitesDoDia(diaMaputo(new Date(agora.getTime() + DIA))!);
      const l = await this.prisma.booking.findMany({ where: { status: 'CONFIRMED', reminderAt: null, date: amanha }, select: { id: true }, take: 200 });
      for (const { id } of l) {
        if ((this.falhas.get(id) || 0) >= 3) continue;
        const { count } = await this.prisma.booking.updateMany({ where: { id, reminderAt: null, status: 'CONFIRMED' }, data: { reminderAt: agora } });
        if (!count) continue;
        if (await this.enviar('lembrete', id).catch(() => false)) n++;
        else { this.falhas.set(id, (this.falhas.get(id) || 0) + 1); await this.prisma.booking.updateMany({ where: { id }, data: { reminderAt: null } }); }
      }
      if (this.falhas.size > 2000) this.falhas.clear();
    } catch (e: any) { this.log.error(`Lembretes: ${e?.message}`); } finally { this.ocupado = false; }
    return n;
  }
}
