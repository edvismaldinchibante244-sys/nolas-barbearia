/** O tipo verdadeiro, lido nos primeiros bytes. O nome e o tipo que o pedido traz podem ser falsos. */
export function tipoReal(b: Buffer): { mime: string; ext: string } | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: 'image/jpeg', ext: '.jpg' };
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { mime: 'image/png', ext: '.png' };
  const a = b.toString('latin1', 0, 12);
  if (a.startsWith('GIF87a') || a.startsWith('GIF89a')) return { mime: 'image/gif', ext: '.gif' };
  if (a.startsWith('RIFF') && a.endsWith('WEBP')) return { mime: 'image/webp', ext: '.webp' };
  if (a.slice(4, 8) === 'ftyp' && /^avi[fs]$/.test(a.slice(8, 12))) return { mime: 'image/avif', ext: '.avif' };
  return null;
}

/** Orientação guardada no EXIF (1 a 8), para a foto não ficar deitada depois de limpa. */
function orientacao(e: Buffer) {
  try {
    const t = e.subarray(6); const le = t.toString('latin1', 0, 2) === 'II'; const u16 = (o: number) => (le ? t.readUInt16LE(o) : t.readUInt16BE(o)); const u32 = (o: number) => (le ? t.readUInt32LE(o) : t.readUInt32BE(o));
    const ifd = u32(4); const n = u16(ifd);
    for (let i = 0; i < n; i++) { const o = ifd + 2 + i * 12; if (u16(o) === 0x0112) { const v = u16(o + 8); return v >= 1 && v <= 8 ? v : 1; } }
  } catch { /* EXIF estragado: fica a orientação normal */ }
  return 1;
}

/** Tira de um JPEG o que o telemóvel lá escreveu: local GPS, data, modelo. A imagem não muda e a orientação mantém-se. */
export function limparJpeg(b: Buffer): Buffer {
  const partes: Buffer[] = [b.subarray(0, 2)]; let i = 2, ori = 1;
  while (i + 4 <= b.length && b[i] === 0xff) {
    const m = b[i + 1]; if (m === 0xff) { i++; continue; }
    if (m === 0xda) break; // daqui para a frente é a imagem
    const fim = i + 2 + b.readUInt16BE(i + 2); if (fim > b.length || fim <= i + 3) return b;
    const seg = b.subarray(i, fim);
    if (m === 0xe1) { if (seg.toString('latin1', 4, 8) === 'Exif') ori = orientacao(seg.subarray(4)); }
    else if (m !== 0xed && m !== 0xfe) partes.push(seg); // fora também legendas (IPTC) e comentários
    i = fim;
  }
  if (b[i] !== 0xff || b[i + 1] !== 0xda) return b;
  if (ori !== 1) {
    const e = Buffer.from([0xff, 0xe1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0, 0x4d, 0x4d, 0, 0x2a, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, ori, 0, 0, 0, 0, 0, 0]);
    partes.splice(1, 0, e);
  }
  return Buffer.concat([...partes, b.subarray(i)]);
}
