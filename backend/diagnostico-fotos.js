// Testa o armazenamento de fotos (Cloudflare R2).  Uso:  node diagnostico-fotos.js
// Guarda, lê e apaga um ficheiro de teste. Nunca mostra as chaves.
try { require('dotenv').config(); } catch (_) {}
const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { R2_ACCOUNT_ID: conta, R2_ACCESS_KEY_ID: id, R2_SECRET_ACCESS_KEY: segredo, R2_BUCKET: Bucket } = process.env;
const AJUDA = {
  InvalidAccessKeyId: 'A R2_ACCESS_KEY_ID já não existe. Crie um token novo no Cloudflare e troque as duas chaves no .env.',
  SignatureDoesNotMatch: 'A R2_SECRET_ACCESS_KEY não corresponde à R2_ACCESS_KEY_ID. Copie as duas do mesmo token.',
  Unauthorized: 'As chaves já não são válidas. Crie um token novo no Cloudflare e troque as duas no .env.',
  AccessDenied: 'O token não tem permissão neste bucket. Precisa de «Object Read & Write».',
  NoSuchBucket: 'Não existe um bucket com esse nome. Confirme R2_BUCKET no painel do Cloudflare.',
};
(async () => {
  console.log('\n=== Fotos (Cloudflare R2) ===');
  const falta = Object.entries({ R2_ACCOUNT_ID: conta, R2_ACCESS_KEY_ID: id, R2_SECRET_ACCESS_KEY: segredo, R2_BUCKET: Bucket }).filter(([, v]) => !v).map(([k]) => k);
  if (falta.length) return console.log('✗ Falta preencher no .env:', falta.join(', '));
  console.log('Bucket:', Bucket);
  const s3 = new S3Client({ region: 'auto', endpoint: `https://${conta}.r2.cloudflarestorage.com`, credentials: { accessKeyId: id, secretAccessKey: segredo } });
  const Key = `royalcut/diagnostico-${Date.now()}.txt`; let passo = 'guardar';
  try {
    await s3.send(new PutObjectCommand({ Bucket, Key, Body: 'teste', ContentType: 'text/plain' })); console.log('✓ Guardar');
    passo = 'ler'; await s3.send(new GetObjectCommand({ Bucket, Key })); console.log('✓ Ler');
    passo = 'apagar o ficheiro de teste'; await s3.send(new DeleteObjectCommand({ Bucket, Key })); console.log('✓ Apagar o ficheiro de teste');
    console.log('\nEstá tudo certo. Se a foto ainda falhar, reinicie a API.\n');
  } catch (e) { console.log(`✗ Falhou ao ${passo}: ${e.name}${e.$metadata?.httpStatusCode ? ` (${e.$metadata.httpStatusCode})` : ''}\n  ${AJUDA[e.name] || AJUDA[e.Code] || e.message}\n`); }
})();
