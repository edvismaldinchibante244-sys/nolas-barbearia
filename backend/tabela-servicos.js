// Põe no sistema a tabela de preços da casa. Pode correr-se mais do que uma vez: não repete nem apaga nada.
// Uso, na pasta backend: node tabela-servicos.js
const { PrismaClient } = require('@prisma/client'); const { writeFileSync } = require('fs'); const { join } = require('path');
const A = 'Adultos', C = 'Crianças', D = 'Cortes ao domicílio', K = 'Casamento', O = 'Outros serviços';
// nome, grupo, preço, minutos (estimados: a tabela da parede não os diz), descrição, fim do nome da foto que já lá está
const TABELA = [
  ['Cabelo e barba', A, 200, 45, 'Corte de cabelo e barba feita.', 'Corte_e_Barba1.jpg'],
  ['Corte e lavagem', A, 250, 45, 'Corte de cabelo com lavagem.', 'Corte_e_Lavgem.jpg'],
  ['Corte e pigmentação', A, 250, 60, 'Corte de cabelo com pigmentação.', 'Corte_e_Pegmentacao.jpg'],
  ['Corte, pigmentação e barba', A, 300, 75, 'Corte, pigmentação e barba na mesma visita.'],
  ['Corte simples, criança', C, 100, 30, 'Corte de cabelo para crianças.'],
  ['Corte e lavagem, criança', C, 150, 45, 'Corte e lavagem para crianças.'],
  ['Corte e pigmentação, criança', C, 200, 45, 'Corte e pigmentação para crianças.'],
  ['Corte ao domicílio, Estoril', D, 500, 90, 'O barbeiro vai ter consigo ao Estoril.'],
  ['Corte ao domicílio, Ponta-Gêa', D, 750, 90, 'O barbeiro vai ter consigo à Ponta-Gêa.'],
  ['Corte ao domicílio, Baixa', D, 950, 90, 'O barbeiro vai ter consigo à Baixa.'],
  ['Corte ao domicílio, Manga', D, 1200, 120, 'O barbeiro vai ter consigo à Manga.'],
  ['Pacote completo (noivo e damo)', K, 5000, 180, 'O noivo e o damo prontos para o casamento.'],
  ['Limpeza facial normal', O, 300, 30, 'Limpeza de rosto.'],
  ['Limpeza a vapor', O, 500, 45, 'Limpeza de rosto com vapor.'],
];
const EXEMPLOS = ['Corte Clássico', 'Barba Premium', 'Corte + Barba', 'Tratamento Capilar'];
(async () => {
  const p = new PrismaClient();
  try {
    const antes = await p.service.findMany();
    writeFileSync(join(__dirname, '..', `backup-servicos-${Date.now()}.json`), JSON.stringify(antes, null, 2));
    let novos = 0;
    const escondidos = await p.$transaction(async (tx) => {
      for (const [name, category, priceMt, durationMin, description, foto] of TABELA) {
        if (antes.some((s) => s.name === name)) continue;
        await tx.service.create({ data: { name, category, priceMt, durationMin, description, imageUrl: (foto && antes.find((s) => s.imageUrl?.endsWith(foto))?.imageUrl) || null } }); novos++;
      }
      // os de exemplo saem do site mas ficam guardados, por causa das marcações já feitas com eles
      return novos ? (await tx.service.updateMany({ where: { name: { in: EXEMPLOS }, active: true }, data: { active: false } })).count : 0;
    });
    console.log(`Serviços novos: ${novos}. De exemplo escondidos: ${escondidos}.`);
  } finally { await p.$disconnect(); }
})().catch((e) => { console.error('Nada foi alterado:', e.message); process.exit(1); });
