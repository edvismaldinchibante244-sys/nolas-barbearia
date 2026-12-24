import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const DAYS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'] as const;
const DEFAULT_HOURS = Object.fromEntries(
  DAYS.map((d) => [d, { open: d !== 'dom', from: '08:00', to: d === 'sab' ? '16:00' : '19:00' }]),
);
const TEXT_FIELDS = ['name', 'phone', 'whatsapp', 'email', 'address', 'city', 'instagram', 'facebook', 'tiktok'] as const;
const NOMES: Record<string, string> = { name: 'nome', phone: 'telefone', whatsapp: 'WhatsApp', email: 'email', address: 'endereço', city: 'cidade', instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', slotIntervalMin: 'intervalo entre horários', pointsPerBooking: 'pontos por atendimento', seg: 'segunda', ter: 'terça', qua: 'quarta', qui: 'quinta', sex: 'sexta', sab: 'sábado', dom: 'domingo' };
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async get() {
    const s = await this.prisma.shopSettings.upsert({
      where: { id: 'main' }, update: {}, create: { id: 'main', openingHours: JSON.stringify(DEFAULT_HOURS) },
    });
    return { ...s, openingHours: JSON.parse(s.openingHours || '{}') };
  }

  async update(b: any) {
    const data: Record<string, any> = {};
    for (const k of TEXT_FIELDS) {
      if (b[k] === undefined) continue;
      // um campo vazio está guardado como null e volta assim quando a página o reenvia
      if (b[k] === null) { data[k] = null; continue; }
      if (typeof b[k] !== 'string' || b[k].length > 160) throw new BadRequestException(`Reveja o campo: ${NOMES[k]}`);
      data[k] = b[k].trim() || null;
    }
    if (data.name === null) throw new BadRequestException('O nome da barbearia é obrigatório');
    for (const k of ['slotIntervalMin', 'pointsPerBooking'] as const) {
      if (b[k] === undefined) continue;
      const n = Number(b[k]);
      if (!Number.isInteger(n) || n < 0 || n > 240) throw new BadRequestException(`Valor inválido: ${NOMES[k]}`);
      data[k] = n;
    }
    if (b.openingHours !== undefined) {
      const hours: Record<string, any> = {};
      for (const d of DAYS) {
        const h = b.openingHours?.[d];
        if (!h || !HHMM.test(h.from) || !HHMM.test(h.to)) throw new BadRequestException(`Horário inválido: ${NOMES[d]}`);
        if (h.open && h.from >= h.to) throw new BadRequestException(`A hora de fecho deve ser depois da abertura (${NOMES[d]})`);
        hours[d] = { open: !!h.open, from: h.from, to: h.to };
      }
      data.openingHours = JSON.stringify(hours);
    }
    await this.get();
    await this.prisma.shopSettings.update({ where: { id: 'main' }, data });
    return this.get();
  }
}
