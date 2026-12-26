/* Cartaz da casa em PNG, desenhado no navegador: não precisa de programas nem de servidor. */
export type Cartaz = {
  /** número enorme, por exemplo «20%» */ numero?: string; legenda?: string; titulo: string; texto?: string;
  foto?: string | null; iniciais?: string; antes?: string; agora?: string; rodape: [string, string]; canto?: string;
  /** etiqueta por cima do título, por exemplo «Só para clientes VIP» */ selo?: string;
  /** tabela: grupos de linhas com o nome de um lado e o valor do outro */ grupos?: { titulo?: string; linhas: [string, string][] }[];
};
const L = 1080, M = 84;
const OURO = '#D3AC5B', CLARO = '#EBD5A0', TINTA = '#080809', CREME = '#F3EFE7';

export async function imagem(url: string): Promise<HTMLImageElement | null> {
  try {
    // pedida como ficheiro, para o navegador deixar guardar o cartaz depois de a desenhar
    const r = await fetch(url); if (!r.ok) return null; const u = URL.createObjectURL(await r.blob());
    try { return await new Promise((ok, mau) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mau; i.src = u; }); } finally { setTimeout(() => URL.revokeObjectURL(u), 10_000); }
  } catch { return null; }
}

export async function desenharCartaz(c: Cartaz, estado: boolean): Promise<Blob> {
  const A = estado ? 1920 : 1350; const tela = document.createElement('canvas'); tela.width = L; tela.height = A; const x = tela.getContext('2d')!;
  const css = getComputedStyle(document.body); const serif = css.getPropertyValue('--font-display').trim() || 'Georgia, serif', sans = css.getPropertyValue('--font-sans').trim() || 'sans-serif';
  const [logo, foto] = await Promise.all([imagem('/images/logo.webp'), c.foto ? imagem(c.foto) : null,
    ...[`500 90px ${serif}`, `500 40px ${sans}`, `700 40px ${sans}`, `800 300px ${sans}`].map((f) => document.fonts.load(f, 'Aãç0%').catch(() => []))] as const) as [HTMLImageElement | null, HTMLImageElement | null];
  const letra = (f: string, cor: string, espaco = 0) => { x.font = f; x.fillStyle = cor; (x as any).letterSpacing = `${espaco}px`; };
  const partir = (t: string, larg: number) => { const l: string[] = []; for (const p of t.split(/\s+/)) { const n = l.length ? `${l.at(-1)} ${p}` : p; if (l.length && x.measureText(n).width <= larg) l[l.length - 1] = n; else l.push(p); } return l; };
  const linhasDe = (cx: number, cy: number, rx: number, ry: number, n: number, op: number, cor = OURO) => { x.save(); x.strokeStyle = cor; x.globalAlpha = op; x.lineWidth = 1.3; for (let i = 0; i < n; i++) { x.beginPath(); x.ellipse(cx, cy, rx, ry, (i * Math.PI) / n, 0, Math.PI * 2); x.stroke(); } x.restore(); };

  // fundo
  x.fillStyle = '#0A0A0B'; x.fillRect(0, 0, L, A);
  const luz = x.createRadialGradient(L * 0.68, A * 0.34, 40, L * 0.68, A * 0.34, L * 0.85); luz.addColorStop(0, 'rgba(211,172,91,.26)'); luz.addColorStop(1, 'rgba(211,172,91,0)'); x.fillStyle = luz; x.fillRect(0, 0, L, A);

  // cabeça: brasão e nome. Nos stories, as aplicações tapam o cimo (o nome da conta) e o fundo (a caixa de resposta): aí não vai nada que se leia
  const cy = estado ? (c.grupos ? 225 : 250) : 74; if (logo) { const h = 150, w = (logo.width / logo.height) * h; x.drawImage(logo, M - 8, cy, w, h); }
  const tx = M + (logo ? 168 : 0); x.textBaseline = 'alphabetic'; letra(`600 50px ${serif}`, CREME, 5); x.fillText('BSN NOLAS', tx, cy + 78); letra(`600 23px ${sans}`, OURO, 4); x.fillText('BARBEARIA & SALÃO', tx, cy + 116);

  // rodapé de ouro; nos stories é uma faixa acima da zona tapada
  const fr = estado ? 196 : 188, ry = estado ? 1392 : A - fr; if (estado) linhasDe(L / 2, 1760, 620, 210, 60, 0.2); x.fillStyle = OURO; x.fillRect(0, ry, L, fr); if (!c.canto) { x.save(); x.beginPath(); x.rect(0, ry, L, fr); x.clip(); linhasDe(L - 130, ry + 40, 260, 104, 46, 0.24, TINTA); x.restore(); }

  // o telefone e a morada nunca se tocam: o que for comprido parte-se em linhas dentro do espaço que sobra
  const rm = ry + (estado ? 96 : 92), LV = L - 2 * M, VAO = 52; const [r0, r1] = c.rodape, [ca, cb = ''] = (c.canto || '').split('\n');
  const mede = (t: string, f: string, e = 0) => { letra(f, TINTA, e); return x.measureText(t).width; };
  const emLinhas = (t: string, larg: number, peso: number, maior: number, max: number) => { let f = maior, l: string[]; do { letra(`${peso} ${f}px ${sans}`, TINTA); l = partir(t, larg); f--; } while ((l.length > max || l.some((q) => x.measureText(q).width > larg)) && f > 18); return { l, f: f + 1 }; };
  const dir = c.canto ? Math.max(mede(ca, `600 30px ${sans}`), mede(cb, `800 40px ${sans}`, -0.5)) : 0; const esq = Math.max(mede(r0, `600 30px ${sans}`), mede(r1, `800 52px ${sans}`, -1));
  const cabe = !c.canto ? mede(r0, `600 30px ${sans}`) <= LV : esq + dir + VAO <= LV;
  const longo = cabe ? null : !c.canto || mede(cb, `800 40px ${sans}`, -0.5) <= LV * 0.45 ? 'esq' : 'dir'; const largEsq = longo === 'esq' ? LV - (c.canto ? dir + VAO : 0) : longo === 'dir' ? Math.min(esq, LV * 0.5) : LV;
  let fs = 54; do { fs -= 2; letra(`800 ${fs}px ${sans}`, TINTA, -1); } while (x.measureText(r1).width > (cabe && c.canto ? LV - dir - VAO : largEsq) && fs > 26); const largTel = x.measureText(r1).width;
  if (longo === 'esq') {
    const { l, f } = emLinhas(r0, largEsq, 600, 30, 2); const alt = l.length * f * 1.22 + fs * 1.05; let ly = ry + (fr - alt) / 2 + f * 0.82;
    letra(`600 ${f}px ${sans}`, TINTA); for (const t of l) { x.fillText(t, M, ly); ly += f * 1.22; } letra(`800 ${fs}px ${sans}`, TINTA, -1); const bt = ly - f * 0.82 + fs * 0.92; x.fillText(r1, M, bt);
    if (c.canto) { x.textAlign = 'right'; letra(`600 30px ${sans}`, TINTA); x.fillText(ca, L - M, bt - 60); letra(`800 40px ${sans}`, TINTA, -0.5); x.fillText(cb, L - M, bt); x.textAlign = 'left'; }
  } else if (longo === 'dir') {
    const larg = LV - Math.max(largTel, mede(r0, `600 28px ${sans}`)) - VAO; const { l, f } = emLinhas(cb, larg, 800, 32, 3); const alt = 40 + l.length * f * 1.2; const b0 = ry + (fr - alt) / 2 + 23;
    letra(`600 28px ${sans}`, TINTA); x.fillText(r0, M, b0); letra(`800 ${fs}px ${sans}`, TINTA, -1); x.fillText(r1, M, b0 + 62);
    x.textAlign = 'right'; letra(`600 28px ${sans}`, TINTA); x.fillText(ca, L - M, b0); letra(`800 ${f}px ${sans}`, TINTA); l.forEach((t, i) => x.fillText(t, L - M, b0 + 14 + f + i * f * 1.2)); x.textAlign = 'left';
  } else {
    letra(`600 30px ${sans}`, TINTA); x.fillText(r0, M, rm - 14); letra(`800 ${fs}px ${sans}`, TINTA, -1); x.fillText(r1, M, rm + 46);
    if (c.canto) { x.textAlign = 'right'; letra(`600 30px ${sans}`, TINTA); x.fillText(ca, L - M, rm - 14); letra(`800 40px ${sans}`, TINTA, -0.5); x.fillText(cb, L - M, rm + 42); x.textAlign = 'left'; }
  }

  // tabela: preços ou horário, como a da parede da casa
  if (c.grupos) {
    linhasDe(L - 120, cy + 70, 330, 138, 50, 0.22);
    let ty = cy + (estado ? 275 : 262); letra(`500 ${estado ? 104 : 84}px ${serif}`, CREME, -1); x.fillText(c.titulo, M, ty); ty += estado ? 30 : 34;
    const nl = c.grupos.reduce((s, g) => s + g.linhas.length, 0), nt = c.grupos.filter((g) => g.titulo).length; const livre = ry - (estado ? 36 : 40) - ty;
    const passo = Math.min(nt ? 104 : 136, livre / (nl + nt * 1.35)); const f = Math.min(50, passo * 0.68); let gy = ty + Math.max(0, (livre - passo * (nl + nt * 1.35)) / 2);
    for (const g of c.grupos) {
      if (g.titulo) { gy += passo * 1.35; letra(`500 ${f * 1.18}px ${serif}`, CLARO); x.fillText(g.titulo, M, gy - passo * 0.32); const w = x.measureText(g.titulo).width; x.fillStyle = OURO; x.fillRect(M + w + 26, gy - passo * 0.32 - f * 0.34, L - 2 * M - w - 26, 2); }
      for (const [a, b] of g.linhas) {
        gy += passo; letra(`700 ${f}px ${sans}`, CLARO, -0.5); x.textAlign = 'right'; x.fillText(b, L - M, gy - passo * 0.3); const wb = x.measureText(b).width; x.textAlign = 'left';
        let fa = f; do { letra(`500 ${fa}px ${sans}`, CREME); fa -= 1; } while (x.measureText(a).width > L - 2 * M - wb - 60 && fa > 18); x.fillText(a, M, gy - passo * 0.3); const wa = x.measureText(a).width;
        x.save(); x.strokeStyle = 'rgba(211,172,91,.55)'; x.lineWidth = 2.5; x.lineCap = 'round'; x.setLineDash([0.1, 9]); x.beginPath(); x.moveTo(M + wa + 18, gy - passo * 0.3 - 4); x.lineTo(L - M - wb - 18, gy - passo * 0.3 - 4); x.stroke(); x.restore();
      }
    }
    return new Promise((ok, mau) => tela.toBlob((b) => (b ? ok(b) : mau(new Error('sem imagem'))), 'image/png'));
  }

  // texto, de baixo para cima
  let y = ry - (estado ? 76 : 66);
  if (c.agora) { letra(`800 78px ${sans}`, CLARO, -2); x.fillText(c.agora, M, y); const w = x.measureText(c.agora).width; if (c.antes) { letra(`500 42px ${sans}`, 'rgba(243,239,231,.68)'); x.fillText(c.antes, M + w + 34, y - 2); const wa = x.measureText(c.antes).width; x.fillStyle = 'rgba(243,239,231,.8)'; x.fillRect(M + w + 30, y - 17, wa + 8, 3); } y -= 108; }
  if (c.texto) { letra(`500 36px ${sans}`, 'rgba(243,239,231,.82)'); let l = partir(c.texto, L - 2 * M); const cabem = c.numero || c.foto || c.iniciais ? 2 : 5; if (l.length > cabem) l = [...l.slice(0, cabem - 1), `${l[cabem - 1].replace(/\s+\S*$/, '')}…`]; for (const t of [...l].reverse()) { x.fillText(t, M, y); y -= 50; } y -= 22; }
  let tam = estado ? 112 : 98; let tl: string[]; do { letra(`500 ${tam}px ${serif}`, CREME, -1); tl = partir(c.titulo, L - 2 * M); tam -= 4; } while ((tl.length > (estado ? 4 : 3) || tl.some((t) => x.measureText(t).width > L - 2 * M) || (tl.length > 1 && x.measureText(tl.at(-1)!).width < 260 && tam > 74)) && tam > 44); tam += 4;
  for (const t of [...tl].reverse()) { x.fillText(t, M, y); y -= tam * 1.06; }
  if (c.selo) { y -= 26; letra(`700 30px ${sans}`, TINTA); const w = x.measureText(c.selo).width + 52; x.fillStyle = OURO; x.beginPath(); x.roundRect(M, y - 34, w, 60, 30); x.fill(); x.fillStyle = TINTA; x.fillText(c.selo, M + 26, y + 7); y -= 62; }
  const fundo = y + tam * 0.08 - (estado ? 44 : 34), topo = cy + 206; const alt = fundo - topo;

  // ao centro: o número e a foto em arco
  const temArco = !!foto || !!c.iniciais;
  if (temArco) {
    const h = alt, w = Math.min(h * 0.8, c.numero ? 420 : 640), ax = c.numero ? L - M - w : (L - w) / 2, r = w / 2;
    const arco = (d: number) => { x.beginPath(); x.moveTo(ax - d, topo + h - 26); x.lineTo(ax - d, topo + r); x.arc(ax + r, topo + r, r + d, Math.PI, 0); x.lineTo(ax + w + d, topo + h - 26); x.quadraticCurveTo(ax + w + d, topo + h + d, ax + w - 26, topo + h + d); x.lineTo(ax + 26, topo + h + d); x.quadraticCurveTo(ax - d, topo + h + d, ax - d, topo + h - 26); x.closePath(); };
    if (!c.numero) linhasDe(L / 2, topo + h * 0.5, 500, 210, 60, 0.2);
    x.fillStyle = OURO; arco(5); x.fill(); x.save(); arco(0); x.clip(); x.fillStyle = '#141416'; x.fillRect(ax, topo, w, h);
    if (foto && /\.png$/i.test(c.foto || '')) { const e = Math.min((w * 0.86) / foto.width, (h * 0.8) / foto.height), fw = foto.width * e, fh = foto.height * e; x.drawImage(foto, ax + (w - fw) / 2, topo + (h - fh) * 0.62, fw, fh); }
    else if (foto) { const e = Math.max(w / foto.width, h / foto.height), fw = foto.width * e, fh = foto.height * e; x.drawImage(foto, ax + (w - fw) / 2, topo + (h - fh) * 0.22, fw, fh); }
    else { linhasDe(ax + r, topo + h * 0.5, w * 0.44, w * 0.22, 40, 0.55); x.textAlign = 'center'; letra(`500 ${w * 0.24}px ${serif}`, CLARO); x.fillText(c.iniciais!, ax + r, topo + h * 0.5 + w * 0.085); x.textAlign = 'left'; }
    x.restore();
  }
  if (!temArco && !c.numero) linhasDe(L / 2, topo + alt / 2, Math.min(480, alt * 0.62), Math.min(200, alt * 0.26), 60, 0.42);
  if (c.numero) {
    const larg = temArco ? L - 2 * M - Math.min(alt * 0.8, 420) - 44 : L - 2 * M; if (!temArco) linhasDe(L - 250, topo + alt * 0.42, 420, 176, 60, 0.3);
    let t = Math.min(520, alt * 0.86); do { letra(`800 ${t}px ${sans}`, CLARO, -t * 0.06); t -= 8; } while (x.measureText(c.numero).width > larg && t > 90); t += 8;
    const by = topo + alt / 2 + t * 0.3; x.fillText(c.numero, M - t * 0.03, by); if (c.legenda) { letra(`600 46px ${sans}`, CREME); x.fillText(c.legenda, M, by + 74); }
  }
  return new Promise((ok, mau) => tela.toBlob((b) => (b ? ok(b) : mau(new Error('sem imagem'))), 'image/png'));
}
