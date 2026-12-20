// Diagnóstico seguro: NÃO imprime a sua senha, só o que o Prisma lê do .env
try { require('dotenv').config(); } catch (e) {}
const url = process.env.DATABASE_URL || '';
console.log('\n=== Diagnóstico DATABASE_URL ===');
if (!url) { console.log('✗ DATABASE_URL vazio ou .env não encontrado nesta pasta.'); process.exit(1); }
try {
  const m = url.match(/^mysql:\/\/([^:]*):(.*)@([^:\/]+):?(\d+)?\/(.+)$/);
  if (!m) { console.log('✗ Formato inválido. Esperado mysql://user:pass@host:porta/bd'); console.log('   Lido:', url.replace(/:[^:@]*@/, ':****@')); process.exit(1); }
  const [, user, pass, host, port, db] = m;
  console.log('Utilizador :', user);
  console.log('Host       :', host);
  console.log('Porta      :', port || '3306 (padrão)');
  console.log('Base dados :', db);
  console.log('Senha      : comprimento =', pass.length, pass.length === 0 ? '(VAZIA)' : '');
  if (pass === 'SUA_SENHA_AQUI') console.log('⚠  A senha ainda é o texto de exemplo! Tem de a substituir.');
  const especiais = [...pass].filter(c => '@#/:?& '.includes(c));
  if (especiais.length) console.log('⚠  A senha tem caracteres que PRECISAM de ser codificados no URL:', [...new Set(especiais)].join(' '), ' →  @=%40  #=%23  /=%2F  :=%3A  ?=%3F  &=%26  espaço=%20');
  else console.log('✓ Sem caracteres problemáticos na senha.');
} catch (e) { console.log('Erro a analisar:', e.message); }
