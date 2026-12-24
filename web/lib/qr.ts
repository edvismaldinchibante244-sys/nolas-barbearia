/* Código QR feito aqui, sem bibliotecas nem serviços de fora: o número da casa não passa por ninguém.
 * Norma ISO/IEC 18004, texto em bytes, correção M (lê-se com até 15% tapado), versões 1 a 10. */
const EC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLOCOS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5], TOTAL = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
const ALINHA = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const EXP: number[] = [], LOG: number[] = []; for (let i = 0, v = 1; i < 255; i++) { EXP[i] = v; LOG[v] = i; v <<= 1; if (v & 256) v ^= 0x11d; }
const vezes = (a: number, b: number) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);

function correcao(dados: number[], n: number) {
  let g = [1]; for (let i = 0; i < n; i++) { const m = new Array(g.length + 1).fill(0); g.forEach((c, j) => { m[j] ^= c; m[j + 1] ^= vezes(c, EXP[i]); }); g = m; }
  const r = [...dados, ...new Array(n).fill(0)]; for (let i = 0; i < dados.length; i++) { const f = r[i]; if (f) g.forEach((c, j) => { r[i + j] ^= vezes(c, f); }); }
  return r.slice(dados.length);
}
const MASCARAS: ((l: number, c: number) => boolean)[] = [(l, c) => (l + c) % 2 === 0, (l) => l % 2 === 0, (_, c) => c % 3 === 0, (l, c) => (l + c) % 3 === 0, (l, c) => (Math.floor(l / 2) + Math.floor(c / 3)) % 2 === 0,
  (l, c) => ((l * c) % 2) + ((l * c) % 3) === 0, (l, c) => (((l * c) % 2) + ((l * c) % 3)) % 2 === 0, (l, c) => (((l + c) % 2) + ((l * c) % 3)) % 2 === 0];

/** Quadrícula do código: true é escuro. */
export function codigoQR(texto: string): boolean[][] {
  const b = Array.from(new TextEncoder().encode(texto)); let v = 0;
  const cabe = (i: number) => TOTAL[i] - EC[i] * BLOCOS[i];
  while (v < 10 && b.length + (v < 9 ? 2 : 3) > cabe(v)) v++; if (v === 10) throw new Error('texto comprido demais para o código');
  const nd = cabe(v), bits: number[] = []; const por = (x: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((x >> i) & 1); };
  por(4, 4); por(b.length, v < 9 ? 8 : 16); b.forEach((x) => por(x, 8)); por(0, Math.min(4, nd * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const cw: number[] = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let i = 0; cw.length < nd; i++) cw.push(i % 2 ? 0x11 : 0xec);
  // blocos entrelaçados
  const nb = BLOCOS[v], curto = Math.floor(nd / nb), longos = nd % nb; const ds: number[][] = []; let p = 0;
  for (let i = 0; i < nb; i++) { const n = curto + (i >= nb - longos ? 1 : 0); ds.push(cw.slice(p, p + n)); p += n; }
  const es = ds.map((d) => correcao(d, EC[v])), fluxo: number[] = [];
  for (let i = 0; i <= curto; i++) ds.forEach((d) => { if (i < d.length) fluxo.push(d[i]); }); for (let i = 0; i < EC[v]; i++) es.forEach((e) => fluxo.push(e[i]));

  const n = 21 + v * 4; const q: (boolean | null)[][] = Array.from({ length: n }, () => new Array(n).fill(null)); const fixo = Array.from({ length: n }, () => new Array(n).fill(false));
  const pon = (l: number, c: number, e: boolean) => { if (l >= 0 && c >= 0 && l < n && c < n) { q[l][c] = e; fixo[l][c] = true; } };
  for (let i = 0; i < n; i++) { pon(6, i, i % 2 === 0); pon(i, 6, i % 2 === 0); }
  for (const [L, C] of [[3, 3], [3, n - 4], [n - 4, 3]]) for (let l = -4; l <= 4; l++) for (let c = -4; c <= 4; c++) { const d = Math.max(Math.abs(l), Math.abs(c)); pon(L + l, C + c, d !== 2 && d !== 4); }
  const al = ALINHA[v], u = al.length - 1; al.forEach((L, i) => al.forEach((C, j) => { if ((i === 0 && j === 0) || (i === 0 && j === u) || (i === u && j === 0)) return; for (let l = -2; l <= 2; l++) for (let c = -2; c <= 2; c++) pon(L + l, C + c, Math.max(Math.abs(l), Math.abs(c)) !== 1); }));
  const formato = (m: number) => {
    let r = m; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >> 9) * 0x537); const f = ((m << 10) | r) ^ 0x5412, bit = (i: number) => ((f >> i) & 1) === 1; // nível M = 00
    for (let i = 0; i <= 5; i++) pon(i, 8, bit(i)); pon(7, 8, bit(6)); pon(8, 8, bit(7)); pon(8, 7, bit(8)); for (let i = 9; i < 15; i++) pon(8, 14 - i, bit(i));
    for (let i = 0; i < 8; i++) pon(8, n - 1 - i, bit(i)); for (let i = 8; i < 15; i++) pon(n - 15 + i, 8, bit(i)); pon(n - 8, 8, true);
  };
  formato(0);
  if (v >= 6) { const V = v + 1; let r = V; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >> 11) * 0x1f25); const f = (V << 12) | r; for (let i = 0; i < 18; i++) { const e = ((f >> i) & 1) === 1, a = n - 11 + (i % 3), o = Math.floor(i / 3); pon(o, a, e); pon(a, o, e); } }
  let k = 0; for (let d = n - 1; d >= 1; d -= 2) { if (d === 6) d = 5; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const c = d - j, l = ((d + 1) & 2) === 0 ? n - 1 - i : i; if (!fixo[l][c]) { q[l][c] = k < fluxo.length * 8 && ((fluxo[k >> 3] >> (7 - (k & 7))) & 1) === 1; k++; } } }

  const troca = (m: number) => { for (let l = 0; l < n; l++) for (let c = 0; c < n; c++) if (!fixo[l][c] && MASCARAS[m](l, c)) q[l][c] = !q[l][c]; };
  const pena = () => {
    let s = 0, esc = 0; const linhas = [...q, ...q.map((_, c) => q.map((l) => l[c]))];
    for (const l of linhas) { let seg = 1; for (let i = 1; i <= n; i++) { if (i < n && l[i] === l[i - 1]) seg++; else { if (seg >= 5) s += seg - 2; seg = 1; } } const t = l.map((x) => (x ? '1' : '0')).join(''); for (const pd of ['10111010000', '00001011101']) for (let i = t.indexOf(pd); i >= 0; i = t.indexOf(pd, i + 1)) s += 40; }
    for (let l = 0; l < n; l++) for (let c = 0; c < n; c++) { if (q[l][c]) esc++; if (l && c && q[l][c] === q[l - 1][c] && q[l][c] === q[l][c - 1] && q[l][c] === q[l - 1][c - 1]) s += 3; }
    return s + Math.floor(Math.abs((esc * 20) / (n * n) - 10)) * 10;
  };
  let melhor = 0, menor = Infinity; for (let m = 0; m < 8; m++) { troca(m); formato(m); const s = pena(); if (s < menor) { menor = s; melhor = m; } troca(m); }
  troca(melhor); formato(melhor); return q as boolean[][];
}
