/** A chave que assina as sessões. Sem uma chave a sério o servidor não arranca: com uma de exemplo, qualquer pessoa fabricava uma sessão de proprietário. */
export function chaveDaSessao() {
  const s = (process.env.JWT_SECRET || '').trim();
  if (s.length < 32) throw new Error('JWT_SECRET em falta ou curta demais em backend/.env. Crie uma com: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"');
  return s;
}
