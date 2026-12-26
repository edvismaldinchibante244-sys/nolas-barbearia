import { imagem } from './cartaz';
import { codigoQR } from './qr';

/* Folhas com código QR para imprimir. As medidas são em milímetros, como no papel. */
export type Lugar = 'parede' | 'balcao' | 'espelho' | 'montra';
export const LUGARES: Record<Lugar, { nome: string; frase: string; tamanho: string; como: string; papel: [number, number]; papelNome: string }> = {
  parede: { nome: 'Parede', frase: 'Aponte a câmara e marque a\u00a0sua\u00a0hora', tamanho: 'Folha A4', como: 'Cole à altura dos olhos, perto da porta ou da sala de espera.', papel: [210, 297], papelNome: 'A4' },
  balcao: { nome: 'Balcão', frase: 'Marque a próxima antes de sair', tamanho: 'Folha A4 dobrada ao meio', como: 'Dobre pela linha do meio. Fica de pé e lê-se dos dois lados.', papel: [210, 297], papelNome: 'A4' },
  espelho: { nome: 'Espelho', frase: 'Gostou do corte? Marque já o próximo', tamanho: '2 quadrados de 12 cm numa folha A4', como: 'Corte pelas marcas e cole ao canto de cada espelho. Em papel autocolante fica melhor.', papel: [210, 297], papelNome: 'A4' },
  montra: { nome: 'Montra', frase: 'Marque a\u00a0sua\u00a0hora daqui\u00a0mesmo', tamanho: 'Folha A3', como: 'É para se ler da rua. Se a sua impressora não faz A3, leve o PDF a uma gráfica.', papel: [297, 420], papelNome: 'A3' },
};
type Dados = { ligacao: string; tel: string; morada?: string; claro: boolean };
const OURO = '#D3AC5B', TINTA = '#080809';

/** Desenha a folha inteira. `ppmm` são os pontos por milímetro: 12 para imprimir, menos para mostrar no ecrã. */
export async function desenharImpresso(lugar: Lugar, d: Dados, ppmm: number): Promise<HTMLCanvasElement> {
  const css = getComputedStyle(document.body); const serif = css.getPropertyValue('--font-display').trim() || 'Georgia, serif', sans = css.getPropertyValue('--font-sans').trim() || 'sans-serif';
  const [logo] = await Promise.all([imagem('/images/logo.webp'), ...[`500 90px ${serif}`, `600 90px ${serif}`, `500 40px ${sans}`, `800 40px ${sans}`].map((f) => document.fonts.load(f, 'Aãç0?').catch(() => []))]) as [HTMLImageElement | null];
  const [LP, AP] = LUGARES[lugar].papel; const tela = document.createElement('canvas'); tela.width = Math.round(LP * ppmm); tela.height = Math.round(AP * ppmm); const x = tela.getContext('2d')!; x.scale(ppmm, ppmm);
  const quadros = codigoQR(d.ligacao); const FUNDO = d.claro ? '#FBF8F1' : '#0A0A0B', TEXTO = d.claro ? TINTA : '#F3EFE7', REALCE = d.claro ? '#7A5A1C' : '#EBD5A0', FIO = d.claro ? '#B98F3E' : OURO;
  // as letras medem-se em pontos grandes e reduzem-se: abaixo de 1 px o navegador arredonda
  const E = 10; const escreve = (t: string, px: number, py: number, tam: number, peso: number, fam: string, cor: string, esp = 0, max = 999) => { x.save(); x.translate(px, py); x.scale(1 / E, 1 / E); x.fillStyle = cor; (x as any).letterSpacing = `${esp * E}px`; let f = tam * E; do { x.font = `${peso} ${f}px ${fam}`; f *= 0.96; } while (x.measureText(t).width > max * E && f > 12); x.fillText(t, 0, 0); x.restore(); };
  const partir = (t: string, tam: number, larg: number) => { x.save(); x.font = `500 ${tam * E}px ${serif}`; (x as any).letterSpacing = '0px'; const l: string[] = []; for (const p of t.split(' ')) { const n = l.length ? `${l.at(-1)} ${p}` : p; if (l.length && x.measureText(n).width <= larg * E) l[l.length - 1] = n; else l.push(p); } const ok = l.every((q) => x.measureText(q).width <= larg * E); x.restore(); return { l, ok }; };
  /** Texto encostado à direita, em até `max` linhas, centrado à volta de `meio`. */
  const morada = (t: string, px: number, meio: number, larg: number, maior: number, peso: number, max: number) => {
    let tam = maior, l: string[]; const partida = () => { x.save(); x.font = `${peso} ${tam * E}px ${sans}`; (x as any).letterSpacing = '0px'; const r: string[] = []; for (const p of t.split(' ')) { const n = r.length ? `${r.at(-1)} ${p}` : p; if (r.length && x.measureText(n).width <= larg * E) r[r.length - 1] = n; else r.push(p); } const ok = r.length <= max && r.every((q) => x.measureText(q).width <= larg * E); x.restore(); l = r; return ok; };
    while (!partida() && tam > 2) tam *= 0.97;
    x.textAlign = 'right'; const h = tam * 1.2; l!.forEach((q, i) => escreve(q, px, meio + tam * 0.36 + (i - (l.length - 1) / 2) * h, tam, peso, sans, TINTA)); x.textAlign = 'left';
  };
  const titulo = (t: string, px: number, topo: number, larg: number, alt: number, maior: number) => { let tam = maior, r = partir(t, tam, larg); while ((!r.ok || r.l.length * tam * 1.06 > alt) && tam > 4) { tam *= 0.97; r = partir(t, tam, larg); } r.l.forEach((q, i) => escreve(q, px, topo + tam * 0.8 + i * tam * 1.06, tam, 500, serif, TEXTO)); return topo + r.l.length * tam * 1.06; };
  const linhas = (cx: number, cy: number, rx: number, ry: number, n: number, op: number) => { x.save(); x.strokeStyle = FIO; x.globalAlpha = op; x.lineWidth = 0.22; for (let i = 0; i < n; i++) { x.beginPath(); x.ellipse(cx, cy, rx, ry, (i * Math.PI) / n, 0, Math.PI * 2); x.stroke(); } x.restore(); };
  const marca = (px: number, py: number, h: number) => { let w = 0; if (logo) { w = (logo.width / logo.height) * h; x.drawImage(logo, px, py, w, h); w += h * 0.14; } escreve('BSN NOLAS', px + w, py + h * 0.5, h * 0.36, 600, serif, TEXTO, h * 0.03); escreve('BARBEARIA & SALÃO', px + w, py + h * 0.75, h * 0.155, 600, sans, REALCE, h * 0.022); };
  /** Sempre escuro sobre branco e com margem à volta: é o que as câmaras leem melhor. */
  const codigo = (px: number, py: number, lado: number) => {
    x.fillStyle = OURO; x.beginPath(); x.roundRect(px - 0.9, py - 0.9, lado + 1.8, lado + 1.8, lado * 0.05 + 0.9); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(px, py, lado, lado, lado * 0.05); x.fill();
    const n = quadros.length, m = Math.floor((lado * ppmm) / (n + 8)); const sobra = (lado * ppmm - m * n) / 2; x.save(); const ox = Math.round(sobra), oy = ox; x.translate(px, py); x.scale(1 / ppmm, 1 / ppmm); x.fillStyle = '#000';
    quadros.forEach((l, i) => l.forEach((e, j) => { if (e) x.fillRect(ox + j * m, oy + i * m, m, m); })); x.restore();
  };
  const fundo = (w: number, h: number) => { x.fillStyle = FUNDO; x.fillRect(0, 0, w, h); };

  if (lugar === 'parede' || lugar === 'montra') {
    const k = LP / 210; x.scale(k, k); fundo(210, 297); linhas(176, 58, 78, 33, 70, d.claro ? 0.34 : 0.3);
    marca(15, 15, 27); titulo(LUGARES[lugar].frase, 15, 54, 180, 74, 25);
    codigo(16, 133, 112);
    [['1', 'Abra a câmara do telemóvel'], ['2', 'Aponte para o código'], ['3', 'Toque na ligação e marque']].forEach(([n, t], i) => { const y = 141 + i * 37; escreve(n, 140, y + 6, 15, 500, serif, REALCE); let ly = y + 14; const ps = t.split(' '); let l = ''; const pinta = () => { escreve(l, 140, ly, 5.6, 600, sans, TEXTO); ly += 7; }; for (const p of ps) { const q = l ? `${l} ${p}` : p; if (q.length > 17) { pinta(); l = p; } else l = q; } pinta(); });
    x.fillStyle = OURO; x.fillRect(0, 257, 210, 40); escreve('Ou escreva para o WhatsApp', 15, d.morada ? 266.5 : 270, 5, 600, sans, TINTA); escreve(d.tel, 15, 283, 12, 800, sans, TINTA, -0.2, d.morada ? 92 : 180);
    if (d.morada) { x.textAlign = 'right'; escreve('Onde estamos', 195, 266.5, 5, 600, sans, TINTA); x.textAlign = 'left'; morada(d.morada, 195, 280, 78, 7, 800, 3); }
  } else if (lugar === 'balcao') {
    const lado = () => { fundo(210, 148.5); linhas(150, 74, 92, 40, 70, d.claro ? 0.3 : 0.26); marca(14, 14, 22); titulo(LUGARES.balcao.frase, 14, 48, 88, 62, 19); codigo(110, 25, 86); escreve('Aponte a câmara do telemóvel', 14, 119, 5, 600, sans, REALCE); x.fillStyle = OURO; x.fillRect(0, 126, 210, 22.5); escreve('WhatsApp', 14, 139.5, 5.4, 600, sans, TINTA); escreve(d.tel, 44, 140, 9, 800, sans, TINTA, -0.1, d.morada ? 72 : 150); if (d.morada) morada(d.morada, 196, 137.25, 76, 4.9, 700, 3); };
    x.save(); x.translate(0, 148.5); lado(); x.restore(); x.save(); x.translate(210, 148.5); x.rotate(Math.PI); lado(); x.restore();
    x.strokeStyle = d.claro ? '#999' : '#8a8172'; x.lineWidth = 0.25; x.setLineDash([2, 2]); x.beginPath(); x.moveTo(0, 148.5); x.lineTo(210, 148.5); x.stroke(); x.setLineDash([]);
  } else {
    x.fillStyle = '#fff'; x.fillRect(0, 0, 210, 297);
    for (const oy of [19, 158]) {
      const ox = 45; x.strokeStyle = '#555'; x.lineWidth = 0.2; for (const [a, s] of [[ox, -1], [ox + 120, 1]]) for (const [b, r] of [[oy, -1], [oy + 120, 1]]) { x.beginPath(); x.moveTo(a + s * 2, b); x.lineTo(a + s * 8, b); x.moveTo(a, b + r * 2); x.lineTo(a, b + r * 8); x.stroke(); }
      x.save(); x.beginPath(); x.rect(ox, oy, 120, 120); x.clip(); x.translate(ox, oy); fundo(120, 120); linhas(100, 30, 48, 20, 56, d.claro ? 0.34 : 0.3);
      titulo(LUGARES.espelho.frase, 8, 9, 104, 34, 14.5); codigo(8.9, 47, 64); if (logo) { const h = 24; x.drawImage(logo, 80, 47, (logo.width / logo.height) * h, h); }
      escreve('Aponte', 80, 85, 5, 600, sans, TEXTO); escreve('a câmara do', 80, 91.5, 5, 600, sans, TEXTO); escreve('telemóvel', 80, 98, 5, 600, sans, TEXTO); escreve(d.tel, 80, 109, 4.6, 800, sans, REALCE, 0, 33); x.restore();
    }
  }
  return tela;
}

/** PDF de uma página com a folha no tamanho certo do papel. */
export async function pdfDe(tela: HTMLCanvasElement, [w, h]: [number, number]): Promise<Blob> {
  const jpg = await new Promise<Blob>((ok, mau) => tela.toBlob((b) => (b ? ok(b) : mau(new Error('sem imagem'))), 'image/jpeg', 0.94));
  const pt = (mm: number) => ((mm * 72) / 25.4).toFixed(2), W = pt(w), H = pt(h), cont = `q ${W} 0 0 ${H} 0 0 cm /I Do Q`;
  const partes: BlobPart[] = []; let pos = 0; const pos0: number[] = []; const por = (t: string | Blob) => { partes.push(t); pos += typeof t === 'string' ? t.length : t.size; }; const obj = (t: string) => { pos0.push(pos); por(`${pos0.length} 0 obj\n${t}`); };
  por('%PDF-1.4\n'); obj('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n'); obj('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n'); obj(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /I 5 0 R >> >> /Contents 4 0 R >>\nendobj\n`);
  obj(`<< /Length ${cont.length} >>\nstream\n${cont}\nendstream\nendobj\n`); obj(`<< /Type /XObject /Subtype /Image /Width ${tela.width} /Height ${tela.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.size} >>\nstream\n`); por(jpg); por('\nendstream\nendobj\n');
  const x = pos; por(`xref\n0 6\n0000000000 65535 f \n${pos0.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`);
  return new Blob(partes, { type: 'application/pdf' });
}

/** Abre a impressão só com a folha, sem o resto da página. */
export async function imprimir(tela: HTMLCanvasElement, papel: string) {
  const b = await new Promise<Blob>((ok, mau) => tela.toBlob((q) => (q ? ok(q) : mau(new Error('sem imagem'))), 'image/jpeg', 0.94)); const url = URL.createObjectURL(b);
  const img = new Image(); img.id = 'folha-imprimir'; img.alt = ''; img.src = url; await img.decode();
  const st = document.createElement('style'); st.textContent = `#folha-imprimir{display:none}@media print{@page{size:${papel} portrait;margin:0}html,body{background:#fff!important;margin:0!important;padding:0!important;min-height:0!important;height:auto!important}body::before,body::after{display:none!important}body>*{display:none!important}body>#folha-imprimir{display:block!important;width:100vw;height:auto;max-height:100vh;print-color-adjust:exact;-webkit-print-color-adjust:exact}}`;
  document.head.append(st); document.body.append(img); const limpar = () => { st.remove(); img.remove(); URL.revokeObjectURL(url); }; window.addEventListener('afterprint', limpar, { once: true }); window.print();
}
