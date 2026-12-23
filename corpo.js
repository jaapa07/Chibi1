// Transforma um traço em corpo: máscara -> volume inflado, medidas para a física e assinatura da silhueta.
import { THREE, lim } from './base.js';

const N = 72, C = 0.08, TRACO = 0.34, MASSA = 1.7;
export const PE = 0.16, MAX = 5;
const tela = document.createElement('canvas');
tela.width = tela.height = N;
const ctx = tela.getContext('2d', { willReadFrequently: true });

function caixa(pts) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0 };
}

// Reduz o traço a no máximo n pontos (para guardar).
export function enxugar(pts, n = 60) {
  if (pts.length <= n) return pts.map(p => [+p[0].toFixed(2), +p[1].toFixed(2)]);
  return Array.from({ length: n }, (_, i) => pts[Math.round(i * (pts.length - 1) / (n - 1))].map(v => +v.toFixed(2)));
}

export function analisar(pts, soMedir = false, nivel = 0) {
  let b = caixa(pts);
  const maior = Math.max(b.w, b.h), util = MAX - TRACO - PE;
  if (maior > util) { const k = util / maior; pts = pts.map(p => [p[0] * k, p[1] * k]); b = caixa(pts); }
  const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
  // 1. máscara
  ctx.clearRect(0, 0, N, N);
  ctx.lineWidth = TRACO / C; ctx.lineJoin = ctx.lineCap = 'round'; ctx.fillStyle = ctx.strokeStyle = '#000';
  ctx.beginPath();
  pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](N / 2 + (p[0] - cx) / C, N / 2 - (p[1] - cy) / C));
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](N / 2 + (p[0] - cx) / C, N / 2 - (p[1] - cy) / C));
  ctx.stroke();
  const px = ctx.getImageData(0, 0, N, N).data;
  let f = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) f[j * N + i] = px[((N - 1 - j) * N + i) * 4 + 3] / 255;
  for (let k = 0; k < 2; k++) {
    const g = new Float32Array(N * N);
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
      const o = j * N + i;
      g[o] = (f[o] * 4 + (f[o - 1] + f[o + 1] + f[o - N] + f[o + N]) * 2 + f[o - N - 1] + f[o - N + 1] + f[o + N - 1] + f[o + N + 1]) / 16;
    }
    f = g;
  }
  const den = new Uint8Array(N * N); let area = 0, sx = 0, sy = 0;
  for (let o = 0; o < N * N; o++) if (f[o] > 0.5) { den[o] = 1; area++; sx += o % N; sy += (o / N) | 0; }
  sx /= area; sy /= area; area *= C * C;
  // desenho miúdo demais: a massa não some, então cresce até um tamanho mínimo
  if (area < 0.5 && nivel < 4) { const k = Math.min(3, Math.sqrt(0.6 / Math.max(area, 0.08))); return analisar(pts.map(p => [p[0] * k, p[1] * k]), soMedir, nivel + 1); }

  // 2. medidas
  let i0 = N, i1 = 0, j0 = N, j1 = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (den[j * N + i]) { i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); }
  const w = (i1 - i0 + 1) * C, h = (j1 - j0 + 1) * C + PE;
  const ox = -(i0 + i1) / 2 * C, oy = PE - (j0 - 0.5) * C;
  const linhas = [];
  for (let j = j0; j <= j1; j += 3) {
    let a = N, z = -1; const ate = Math.min(j + 2, j1);
    for (let k = j; k <= ate; k++) for (let i = i0; i <= i1; i++) if (den[k * N + i]) { a = Math.min(a, i); z = Math.max(z, i); }
    if (z < 0) continue;
    linhas.push({ y0: j === j0 ? 0 : (j - 0.5) * C + oy, y1: (ate + 0.5) * C + oy, x0: (a - 0.5) * C + ox, x1: (z + 0.5) * C + ox });
  }
  // assinatura: alcance da silhueta em 72 direções a partir do centro
  let sig = new Float32Array(72);
  for (let o = 0; o < N * N; o++) if (den[o]) {
    const dx = o % N - sx, dy = ((o / N) | 0) - sy, r = Math.hypot(dx, dy);
    const a = Math.floor((Math.atan2(dy, dx) / (Math.PI * 2) + 1) * 72) % 72;
    if (r > sig[a]) sig[a] = r;
  }
  sig = sig.map((v, i) => (sig[(i + 71) % 72] + 2 * v + sig[(i + 1) % 72]) / 4);
  const med = sig.reduce((a, v) => a + v, 0) / 72;
  sig = sig.map(v => v / med - 1);
  const desvio = Math.sqrt(sig.reduce((a, v) => a + v * v, 0) / 72), prop = w / (h - PE);
  const norma = new Uint8Array(32 * 32), dim = Math.max(i1 - i0 + 1, j1 - j0 + 1) / 30;
  for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) {
    const a = Math.round((i0 + i1) / 2 + (i - 15.5) * dim), c = Math.round((j0 + j1) / 2 + (j - 15.5) * dim);
    norma[j * 32 + i] = a >= 0 && c >= 0 && a < N && c < N ? den[c * N + a] : 0;
  }
  const corpo = {
    pts: enxugar(pts), w, h, area, linhas, sig, desvio, norma,
    redondo: desvio < 0.092 && prop > 0.8 && prop < 1.25,
    largo: w >= 2.6, alto: h >= 2.8, compacto: w <= 1.4 && h <= 1.55
  };
  if (soMedir) return corpo;

  // 3. volume: membrana de sabão (Poisson) e altura = raiz, com volume constante
  const u = new Float32Array(N * N);
  for (let k = 0; k < 130; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const o = j * N + i;
    if (den[o]) u[o] += 1.85 * ((u[o - 1] + u[o + 1] + u[o - N] + u[o + N] + C * C) / 4 - u[o]);
  }
  let soma = 0, um = 0, melhor = -1, rosto = 0;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const o = j * N + i; if (!den[o]) continue;
    soma += Math.sqrt(Math.max(0, u[o])); um = Math.max(um, u[o]);
    const nota = u[o] * (0.6 + 0.7 * (j - j0) / (j1 - j0 + 1)) * (1 - 0.25 * Math.abs(i - (i0 + i1) / 2) / (i1 - i0 + 1));
    if (nota > melhor) { melhor = nota; rosto = o; }
  }
  const hm = Math.sqrt(um), esc = lim(MASSA / (2 * soma * C * C), 0.17 / hm, 0.9 / hm);
  const id = new Int32Array(N * N).fill(-1), P = [], frente = [], borda = [];
  for (let j = j0 - 1; j <= j1; j++) for (let i = i0 - 1; i <= i1; i++) {
    const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = c.map(q => f[q[1] * N + q[0]]), n = v.filter(q => q > 0.5).length;
    if (!n) continue;
    let x = 0, y = 0, z = 0;
    if (n === 4) { x = i + 0.5; y = j + 0.5; for (const q of c) z += Math.sqrt(Math.max(0, u[q[1] * N + q[0]])) / 4; }
    else {
      let k = 0;
      for (let e = 0; e < 4; e++) {
        const a = v[e], b2 = v[(e + 1) % 4];
        if (a > 0.5 === b2 > 0.5) continue;
        const t = (0.5 - a) / (b2 - a), A = c[e], B = c[(e + 1) % 4];
        x += A[0] + (B[0] - A[0]) * t; y += A[1] + (B[1] - A[1]) * t; k++;
      }
      x /= k; y /= k;
    }
    id[j * N + i] = frente.length; frente.push(P.length / 3); borda.push(n < 4);
    P.push(x * C + ox, y * C + oy, z * esc);
  }
  const tras = frente.map((v, k) => { if (borda[k]) return v; P.push(P[v * 3], P[v * 3 + 1], -P[v * 3 + 2]); return P.length / 3 - 1; });
  const I = [];
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (den[j * N + i]) {
    const q = [id[(j - 1) * N + i - 1], id[(j - 1) * N + i], id[j * N + i], id[j * N + i - 1]];
    const a = q.map(k => frente[k]), b2 = q.map(k => tras[k]);
    I.push(a[0], a[1], a[2], a[0], a[2], a[3], b2[0], b2[2], b2[1], b2[0], b2[3], b2[2]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I); g.computeVertexNormals();
  // ponto mais alto, para o brotinho
  let topo = j1, ti = 0, tn = 0; for (let i = i0; i <= i1; i++) if (den[topo * N + i]) { ti += i; tn++; }
  corpo.geo = g;
  corpo.rosto = { x: (rosto % N) * C + ox, y: ((rosto / N) | 0) * C + oy, z: Math.sqrt(u[rosto]) * esc, r: 1.8 * Math.sqrt(um) };
  corpo.topo = { x: ti / tn * C + ox, y: (topo + 0.5) * C + oy };
  corpo.esp = hm * esc;
  return corpo;
}

// Quanto a silhueta a parece com a b (0 a 1). Aceita espelhada e uma leve inclinação.
export function semelhanca(a, b, giro = 4) {
  let r = 0, na = Math.hypot(...a.sig), nb = Math.hypot(...b.sig);
  if (a.desvio < 0.06) return { nota: 0, sig: 0, iou: 0 };
  for (const esp of [0, 1]) for (let d = -giro; d <= giro; d++) {
    let s = 0;
    for (let i = 0; i < 72; i++) s += a.sig[((esp ? 35 - i : i) + d + 144) % 72] * b.sig[i];
    r = Math.max(r, s / na / nb);
  }
  let iou = 0;
  for (const esp of [0, 1]) {
    let e = 0, o = 0;
    for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) {
      const p = a.norma[j * 32 + (esp ? 31 - i : i)], q = b.norma[j * 32 + i];
      e += p & q; o += p | q;
    }
    iou = Math.max(iou, e / o);
  }
  return { nota: lim(r * 0.7 + iou * 0.4, 0, 1), sig: r, iou };
}
