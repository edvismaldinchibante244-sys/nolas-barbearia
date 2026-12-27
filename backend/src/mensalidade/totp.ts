import { createCipheriv, createDecipheriv, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'crypto';

/* Códigos de 6 números que mudam a cada 30 segundos (RFC 6238), os do Google Authenticator. */
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const novaChave = () => Array.from(randomBytes(32), (b) => LETRAS[b & 31]).join('');
function bytes(chave: string) { let v = 0, n = 0; const r: number[] = []; for (const c of chave) { v = (v << 5) | LETRAS.indexOf(c); n += 5; if (n >= 8) { n -= 8; r.push((v >>> n) & 255); v &= (1 << n) - 1; } } return Buffer.from(r); }
export function numeroDe(chave: string, passo: number) {
  const m = Buffer.alloc(8); m.writeBigUInt64BE(BigInt(passo)); const h = createHmac('sha1', bytes(chave)).update(m).digest(); const o = h[19] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}
/** O passo a que o número pertence, ou null. Aceita 30 segundos para cada lado, por causa dos relógios. */
export function passoDe(chave: string, numero: string, agora = Date.now()) {
  if (!/^\d{6}$/.test(numero)) return null; const p = Math.floor(agora / 30_000);
  return [p, p - 1, p + 1].find((x) => timingSafeEqual(Buffer.from(numeroDe(chave, x)), Buffer.from(numero))) ?? null;
}
/** Cifra a chave com o código do prestador: quem veja a base de dados não a consegue usar. */
export function cifrar(texto: string, codigo: string) {
  const sal = randomBytes(16), iv = randomBytes(12), c = createCipheriv('aes-256-gcm', scryptSync(codigo, sal, 32), iv);
  const d = Buffer.concat([c.update(texto, 'utf8'), c.final()]); return Buffer.concat([sal, iv, c.getAuthTag(), d]).toString('base64');
}
/** null se o código do servidor mudou entretanto: é assim que se recomeça quando se perde o telemóvel. */
export function decifrar(t: string, codigo: string) {
  try { const b = Buffer.from(t, 'base64'), d = createDecipheriv('aes-256-gcm', scryptSync(codigo, b.subarray(0, 16), 32), b.subarray(16, 28)); d.setAuthTag(b.subarray(28, 44)); return Buffer.concat([d.update(b.subarray(44)), d.final()]).toString('utf8'); }
  catch { return null; }
}
