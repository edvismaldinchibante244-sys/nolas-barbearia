// Diagnóstico seguro do envio de código por email (Royal Cut)
// Uso:  node diagnostico-email.js  email-ou-telefone-de-uma-conta
// Nunca imprime a sua senha nem a chave completa do Brevo.
try { require('dotenv').config(); } catch (e) {
  const fs = require('fs');
  try { for (const l of fs.readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (m) { let v = m[2].trim(); if (/^".*"$|^'.*'$/.test(v)) v = v.slice(1, -1); process.env[m[1]] = v; }
  } } catch (_) {}
}
const { PrismaClient } = require('@prisma/client');

function sender() {
  const v = (process.env.BREVO_FROM || '').trim();
  const m = v.match(/^(.*?)\s*<([^<>\s]+@[^<>\s]+)>$/);
  const email = m ? m[2] : v;
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return null;
  return { name: (m && m[1].replace(/^"|"$/g, '').trim()) || 'Royal Cut Barbershop', email };
}

(async () => {
  const id = (process.argv[2] || '').trim();
  const key = (process.env.BREVO_API_KEY || '').trim();
  const s = sender();
  console.log('\n=== Configuração do email ===');
  console.log('EMAIL_PROVIDER :', process.env.EMAIL_PROVIDER || '(vazio)');
  console.log('BREVO_API_KEY  :', key ? `definida (${key.length} caracteres, começa por "${key.slice(0, 8)}")` : '✗ VAZIA');
  console.log('BREVO_FROM     :', s ? `${s.name} <${s.email}>` : '✗ INVÁLIDO ou vazio');

  if (!id) { console.log('\nAgora corra outra vez com um email:  node diagnostico-email.js  seu@email.com\n'); return; }

  const prisma = new PrismaClient();
  console.log('\n=== Conta: ' + id + ' ===');
  let user;
  try { user = await prisma.user.findFirst({ where: { OR: [{ email: id }, { phone: id }] }, select: { name: true, email: true, role: true } }); }
  catch (e) { console.log('✗ Erro a ler a base de dados:', e.message); await prisma.$disconnect(); return; }

  if (!user) {
    console.log('✗ NÃO existe nenhuma conta com este email/telefone.');
    console.log('  → É esta a razão de não receber o código. Ele só vai para contas já registadas.');
    console.log('  → Crie a conta primeiro, ou use um email que já esteja no sistema.');
    await prisma.$disconnect(); return;
  }
  console.log(`✓ Conta encontrada: ${user.name} (${user.role}). Email no sistema: ${user.email || '(sem email)'}`);
  if (!user.email) { console.log('  → Esta conta não tem email guardado, por isso o código não pode ser enviado.'); await prisma.$disconnect(); return; }

  if (!key || !s) { console.log('\n→ O Brevo ainda não está configurado (veja acima). Corrija o .env e reinicie a API.'); await prisma.$disconnect(); return; }

  console.log('\n=== Envio real de teste pelo Brevo ===');
  try {
    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ sender: s, to: [{ email: user.email, name: user.name }], subject: 'Teste Royal Cut', htmlContent: '<p>Teste de envio do Royal Cut. Se recebeu isto, está tudo a funcionar.</p>' }),
    });
    const txt = await r.text();
    if (r.ok) console.log(`✓ O Brevo ACEITOU o email (${r.status}). Veja a caixa de entrada E a pasta de spam de ${user.email}.`);
    else console.log(`✗ O Brevo RECUSOU (${r.status}): ${txt.slice(0, 400)}`);
  } catch (e) { console.log('✗ Não foi possível contactar o Brevo:', e.message); }
  await prisma.$disconnect();
})();
