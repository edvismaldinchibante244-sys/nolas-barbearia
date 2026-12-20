import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const pwd = await bcrypt.hash('123456', 10);

  // Proprietário
  await prisma.user.upsert({
    where: { email: 'admin@royalcut.mz' },
    update: {},
    create: { name: 'Administrador', email: 'admin@royalcut.mz', phone: '+258840000000', password: pwd, role: Role.OWNER },
  });

  // Cliente VIP (João Silva)
  await prisma.user.upsert({
    where: { email: 'joao@royalcut.mz' },
    update: {},
    create: { name: 'João Silva', email: 'joao@royalcut.mz', phone: '+258841111111', password: pwd, role: Role.CLIENT, isVip: true },
  });

  // Barbeiros
  const barbers = [
    { name: 'João Silva', email: 'barbeiro.joao@royalcut.mz', phone: '+258842222221', title: 'Especialista em Cortes' },
    { name: 'Miguel Santos', email: 'miguel@royalcut.mz', phone: '+258842222222', title: 'Barbeiro Profissional' },
    { name: 'Daniel Costa', email: 'daniel@royalcut.mz', phone: '+258842222223', title: 'Estilo & Confiança' },
  ];
  for (const b of barbers) {
    const u = await prisma.user.upsert({
      where: { email: b.email },
      update: {},
      create: { name: b.name, email: b.email, phone: b.phone, password: pwd, role: Role.BARBER },
    });
    await prisma.barber.upsert({
      where: { userId: u.id },
      update: {},
      create: { userId: u.id, title: b.title, rating: 4.9 },
    });
  }

  // Serviços (preços em MT, como nos mockups)
  const services = [
    { name: 'Corte Clássico', description: 'Corte moderno e elegante', priceMt: 1000, durationMin: 30 },
    { name: 'Barba Premium', description: 'Barba completa e estilizada', priceMt: 800, durationMin: 30 },
    { name: 'Corte + Barba', description: 'Pacote completo', priceMt: 1400, durationMin: 60 },
    { name: 'Tratamento Capilar', description: 'Cuidado e fortalecimento', priceMt: 800, durationMin: 45 },
  ];
  for (const s of services) {
    const existing = await prisma.service.findFirst({ where: { name: s.name } });
    if (!existing) await prisma.service.create({ data: s });
  }

  console.log('Seed concluído ✔  (login de teste: admin@royalcut.mz / 123456)');
}

main().finally(() => prisma.$disconnect());
