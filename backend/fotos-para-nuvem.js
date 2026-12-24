// Leva para o R2 as fotos que só existem na pasta backend/fotos. Pode correr-se mais do que uma vez.
// Os ficheiros da pasta ficam onde estão. Uso, na pasta backend: node fotos-para-nuvem.js
const { PrismaClient } = require('@prisma/client'); const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { readFileSync, writeFileSync, existsSync } = require('fs'); const { join, basename } = require('path'); const { randomBytes } = require('crypto');
const { limparJpeg, tipoReal } = require('./dist/seguranca/imagem');
const CAMPOS = [['service', 'imageUrl'], ['user', 'avatarUrl'], ['product', 'imageUrl'], ['promotion', 'imageUrl'], ['galleryPhoto', 'url']];
(async () => {
  const p = new PrismaClient(); const guardado = [];
  try {
    await p.$connect(); // carrega também o backend/.env
    const e = (k) => (process.env[k] || '').trim(); const Bucket = e('R2_BUCKET');
    if (!e('R2_ACCOUNT_ID') || !e('R2_ACCESS_KEY_ID') || !e('R2_SECRET_ACCESS_KEY') || !Bucket) throw new Error('Faltam as chaves R2 em backend/.env');
    const s3 = new S3Client({ region: 'auto', endpoint: `https://${e('R2_ACCOUNT_ID')}.r2.cloudflarestorage.com`, credentials: { accessKeyId: e('R2_ACCESS_KEY_ID'), secretAccessKey: e('R2_SECRET_ACCESS_KEY') } });
    const feitas = new Map(); let mudadas = 0, faltam = 0;
    for (const [tabela, campo] of CAMPOS) for (const r of await p[tabela].findMany({ where: { [campo]: { contains: '/uploads/file/local%2F' } }, select: { id: true, [campo]: true } })) {
      const nome = basename(decodeURIComponent(r[campo].split('/uploads/file/')[1]).replace(/^local\//, '')); const ficheiro = join(__dirname, 'fotos', nome);
      if (!existsSync(ficheiro)) { faltam++; console.log(`Não encontrei o ficheiro de uma foto (${tabela})`); continue; }
      if (!feitas.has(nome)) {
        const cru = readFileSync(ficheiro); const tipo = tipoReal(cru); if (!tipo) { faltam++; console.log(`Uma foto não é uma imagem válida (${tabela})`); continue; }
        const Key = `royalcut/${Date.now()}-${randomBytes(12).toString('hex')}${tipo.ext}`; const Body = tipo.mime === 'image/jpeg' ? limparJpeg(cru) : cru; // sem o local GPS
        await s3.send(new PutObjectCommand({ Bucket, Key, Body, ContentType: tipo.mime }));
        // só muda a base de dados depois de confirmar que a foto lá chegou inteira
        const volta = Buffer.from(await (await s3.send(new GetObjectCommand({ Bucket, Key }))).Body.transformToByteArray());
        if (!volta.equals(Body)) throw new Error('Uma foto não chegou inteira à nuvem');
        feitas.set(nome, Key);
      }
      guardado.push({ tabela, campo, id: r.id, antes: r[campo] });
      writeFileSync(join(__dirname, '..', 'backup-enderecos-fotos.json'), JSON.stringify(guardado, null, 2));
      await p[tabela].update({ where: { id: r.id }, data: { [campo]: r[campo].replace(/\/uploads\/file\/.*/, `/uploads/file/${encodeURIComponent(feitas.get(nome))}`) } }); mudadas++;
    }
    console.log(`Ficheiros enviados: ${feitas.size}. Fotos atualizadas: ${mudadas}. Sem ficheiro: ${faltam}.`);
  } finally { await p.$disconnect(); }
})().catch((e) => { console.error('Parou:', e.name, e.message); process.exit(1); });
