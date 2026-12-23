// Modelo 2 — Guerra de Rabisco: o desenho vira tropa, e o inimigo aprende com o seu caderno.
import { THREE, G, Malha, toon, traco, bloco, sorteio, lim, neblina } from './base.js';
import { analisar, enxugar } from './corpo.js';
import { Molengo } from './molengo.js';
import { criarPalco, $, calmo, FESTA, retrato, mix } from './palco.js';
import { HEROIS, criarHeroi } from './herois.js';
import { FORMAS } from './nivel.js';
import * as som from './som.js';

const T = criarPalco({ fov: 34, sombra: 17, ceu: [0x2f9f9a, 0xa8ecd2], perto: 45, longe: 130 }), { cena, cam, sol } = T, V = (x, y, z) => new THREE.Vector3(x, y, z);
som.tema(0.86, 2);
const ESC = 0.62, BASE = 9.6;

// ---------- classes: cada uma vence a seguinte na roda
const elip = (a, b) => Array.from({ length: 31 }, (_, i) => [a * Math.cos(i / 30 * 6.2832), b * Math.sin(i / 30 * 6.2832)]);
export const CL = {
  bola: { nome: 'Bola', vence: 'enxame', dica: 'atropela', molde: elip(0.85, 0.85) },
  enxame: { nome: 'Enxame', vence: 'lanca', dica: 'vem em três', molde: elip(0.3, 0.36) },
  lanca: { nome: 'Lança', vence: 'muralha', dica: 'alcança longe', molde: elip(0.42, 1.8) },
  muralha: { nome: 'Muralha', vence: 'espinho', dica: 'aguenta tudo', molde: elip(1.7, 0.7) },
  espinho: { nome: 'Espinho', vence: 'bola', dica: 'devolve o dano', molde: FORMAS.estrela }
};
const DESC = { bola: 'redonda', enxame: 'pequena', lanca: 'alta', muralha: 'larga', espinho: 'com pontas' };
export function classe(c) {
  let p = 0; const s = c.sig; for (let i = 0; i < 72; i++) { let topo = s[i] > 0.1; for (let k = 1; k <= 4 && topo; k++) if (s[(i + k) % 72] > s[i] || s[(i + 72 - k) % 72] >= s[i]) topo = false; if (topo) p++; }
  const r = c.w / (c.h - 0.16);
  if (c.area < 1.25 && Math.max(c.w, c.h) < 1.6) return 'enxame';
  if (c.area / (c.w * c.h) < 0.8 && ((p >= 3 && c.desvio > 0.13) || (p >= 4 && c.desvio > 0.085))) return 'espinho';
  if (c.desvio < 0.105) return 'bola';
  return r >= 1 ? 'muralha' : 'lanca';
}
export const custo = c => Math.round(lim(12 + c.area * 5, 15, 70));

// ---------- cenário: um caderno aberto na carteira, com papel próprio para cada matéria
const papeis = [];
{
  const m = new Malha(false), r = sorteio(21);
  m.add(bloco(-40, 40, -3, -1.2, -26, 16, 0.4), 0xf0a45e);
  m.add(bloco(-14.2, 14.2, -1.2, -0.35, -7.4, 7.2, 0.25), 0xe8486a);
  for (let z = -6.4; z < 6.6; z += 0.8) m.add(G.anel, 0xb9c3d4, 0, 0, z, 0.34, 0.42, 0.34);
  const folha = (cor, f) => { const p = new Malha(false).add(bloco(-13.7, -0.15, -0.6, 0, -7, 6.8, 0.2), cor).add(bloco(0.15, 13.7, -0.6, 0, -7, 6.8, 0.2), cor), base = p.mesh(), t = new Malha(false); f(t); base.add(t.mesh(null, true)); base.visible = false; cena.add(base); papeis.push(base); };
  const risca = (t, x0, x1, z0, z1, c, h = 0.014) => t.add(bloco(x0, x1, -0.01, h, z0, z1, 0.005), c), lados = f => { for (const q of [-1, 1]) f(q); };
  folha(0xfffaf0, t => { for (let z = -5.6; z < 6.6; z += 0.95) lados(q => risca(t, q < 0 ? -13.4 : 0.5, q < 0 ? -0.5 : 13.4, z, z + 0.055, 0xa9cdf2)); lados(q => risca(t, q * 11 - 0.04, q * 11 + 0.04, -6.8, 6.6, 0xff9aa8, 0.018)); for (const [x, z, c] of [[-6, -5.8, 0x4fb4ff], [5, -5.7, 0xff5d86], [9, 5.6, 0x8fe07a], [-4, 5.7, 0xffcf2e]]) t.add(G.anel, c, x, 0.02, z, 0.5, 0.4, 0.12, Math.PI / 2).add(G.anel, c, x + 0.9, 0.02, z + 0.1, 0.3, 0.3, 0.1, Math.PI / 2); });
  folha(0xf6fbff, t => { for (let z = -6.6; z < 6.6; z += 0.8) lados(q => risca(t, q < 0 ? -13.4 : 0.5, q < 0 ? -0.5 : 13.4, z, z + 0.04, 0xb7d9f0)); for (let x = 0.9; x < 13.4; x += 0.8) lados(q => risca(t, q * x - 0.02, q * x + 0.02, -6.8, 6.6, 0xb7d9f0, 0.016)); const mais = (x, z, c) => { risca(t, x - 0.45, x + 0.45, z - 0.09, z + 0.09, c, 0.03); risca(t, x - 0.09, x + 0.09, z - 0.45, z + 0.45, c, 0.03); }; mais(-7, -5.6, 0xff5d86); mais(4, 5.6, 0x4fb4ff); risca(t, 7, 8, -5.7, -5.52, 0xffa23c, 0.03); risca(t, -4, -3, 5.4, 5.55, 0x8f6cf0, 0.03); risca(t, -4, -3, 5.75, 5.9, 0x8f6cf0, 0.03); });
  folha(0xbfe6f7, t => { const rr = sorteio(5); for (let k = 0; k < 26; k++) { const q = k % 2 ? 1 : -1; t.add(G.bola, [0xa8dd8a, 0xf5dd8c, 0x8fd07c][k % 3], q * (3.4 + rr() * 9.4), 0.0, -5.6 + rr() * 11, 1 + rr() * 1.3, 0.035, 0.7 + rr() * 0.9); } t.add(bloco(-1.5, 1.5, -0.2, 0.04, -7, 6.8, 0.02), 0x4fb0ee); for (let z = -6; z < 6.5; z += 1.3) t.add(G.caps, 0xffffff, (z % 2) * 0.4, 0.05, z, 0.05, 0.4, 0.05, 0, 0, Math.PI / 2); for (let k = 0; k < 9; k++) risca(t, 3 + k * 0.9, 3.5 + k * 0.9, 4.8 - k * 0.3, 4.95 - k * 0.3, 0xe8486a, 0.06); });
  folha(0xfff6e2, t => { for (const z0 of [-5.4, -0.9, 3.6]) for (let k = 0; k < 5; k++) lados(q => risca(t, q < 0 ? -13.4 : 0.5, q < 0 ? -0.5 : 13.4, z0 + k * 0.42, z0 + k * 0.42 + 0.05, 0x6b5870)); const nota = (x, z, c) => { t.add(G.bola, c, x, 0.03, z, 0.36, 0.05, 0.26, 0, 0.4); risca(t, x + 0.26, x + 0.34, z - 1.2, z, c, 0.05); risca(t, x + 0.26, x + 0.75, z - 1.2, z - 1.02, c, 0.05); }; [[-9, -4], [-6, -4.6], [4, -4.2], [8, -5], [-4, 4.6], [5.5, 5], [10, 4.4]].forEach(([x, z], k) => nota(x, z, FESTA[k % 5])); });
  folha(0x3a3350, t => { const rr = sorteio(8); for (let k = 0; k < 34; k++) { const c = FESTA[k % 5], q = k % 2 ? 1 : -1, x = q * (1.2 + rr() * 11.6), z = -6 + rr() * 12; t.add(G.bola, c, x, 0, z, 0.3 + rr() * 0.9, 0.035, 0.25 + rr() * 0.7); t.add(G.bola, c, x + rr() - 0.5, 0, z + 0.9, 0.15, 0.03, 0.15); } });
  // lápis fincados ao fundo
  for (let k = 0; k < 13; k++) { const x = -18 + k * 3 + r(), h = 3.5 + r() * 3.5, c = [0xff5d86, 0xffcf2e, 0x4fb4ff, 0x8fe07a, 0xb98bff, 0xff9d2e][k % 6], z = -10.5 - r() * 3, t = (r() - 0.5) * 0.2; m.add(new THREE.CylinderGeometry(0.62, 0.62, 1, 6), c, x, h / 2 - 1, z, 1, h, 1, 0, 0, t).add(new THREE.ConeGeometry(0.62, 1.2, 6), 0xffdcae, x - Math.sin(t) * (h / 2 + 0.6), h - 0.4, z, 1, 1, 1, 0, 0, t).add(G.cone, c, x - Math.sin(t) * (h / 2 + 1), h - 0.02, z, 0.24, 0.46, 0.24, 0, 0, t); }
  // borracha, apontador, régua, bolinhas de papel
  m.add(bloco(-19, -15.5, -1.2, 0.4, 3, 5.4, 0.35), 0xff8fb0).add(bloco(-17.6, -15.4, -1.3, 0.5, 2.9, 5.5, 0.2), 0x4fb4ff); m.add(bloco(-13, 13, -1.2, -0.95, 8.6, 10.4, 0.1), 0xffe28a);
  for (let k = 0; k < 9; k++) m.add(new THREE.IcosahedronGeometry(1, 0), 0xffffff, (r() < 0.5 ? -1 : 1) * (15.5 + r() * 5), -0.6, -8 + r() * 12, 0.5 + r() * 0.5);
  // estojo do jogador
  m.add(bloco(-13.6, -10.6, 0, 2.2, -4.6, 4.4, 0.6), 0xff9d2e).add(bloco(-13.75, -10.45, 1.7, 2.3, -4.75, 4.55, 0.3), 0xfff4e0); for (const z of [-3, 0, 3]) m.add(G.bola, 0xffcf2e, -10.5, 1, z - 0.1, 0.12, 0.42, 0.42).add(G.bola, 0xf2513f, -10.42, 1, z - 0.1, 0.1, 0.22, 0.22);
  cena.add(m.mesh()); const reg = new Malha(false); for (let z = -24; z < 16; z += 3.4) reg.add(bloco(-40, 40, -1.22, -1.17, z, z + 0.12, 0.02), 0xd98945); for (let k = 0; k <= 50; k++) reg.add(bloco(-12.6 + k * 0.5, -12.55 + k * 0.5, -0.96, -0.93, 8.65, k % 5 ? 9.05 : 9.5, 0.01), 0x7a4a2a); cena.add(reg.mesh(null));
}
// ---------- Borrão
const bor = new THREE.Group(); cena.add(bor); bor.position.set(BASE + 2, 0, 0); let corB;
const matB = toon({ color: 0x3f46c4 });
{ const mk = (x, y, z, a, b, c) => { const o = new THREE.Mesh(G.bola, matB); o.position.set(x, y, z); o.scale.set(a, b, c); o.castShadow = true; o.add(new THREE.Mesh(G.bola, traco)); bor.add(o); return o; };
  corB = [mk(0, 1.8, 0, 2.2, 2.3, 2.4), mk(0.2, 0.25, 0, 2.9, 0.5, 3.6), mk(-0.5, 0.5, 2.4, 0.9, 0.8, 0.9), mk(0.5, 0.5, -2.5, 1.1, 0.9, 1), mk(0.4, 3.9, 0.5, 0.7, 0.9, 0.7), mk(0.9, 3.4, -0.8, 0.6, 0.8, 0.6)];
  const f = new Malha(false); for (const s of [-1, 1]) f.add(G.bola, 0xffffff, s * 0.8, 0.5, 0, 0.62, 0.72, 0.3).add(G.bola, 0x2a1830, s * 0.68, 0.42, 0.24, 0.27, 0.36, 0.14).add(G.bolinha, 0xffffff, s * 0.68 - 0.08, 0.56, 0.36, 0.1).add(G.caps, 0x1f1c5c, s * 0.8, 1.22, 0.15, 0.13, 0.55, 0.13, 0, 0, Math.PI / 2 + s * 0.4); f.add(G.bola, 0x2a1830, 0, -0.55, 0.05, 0.75, 0.34, 0.22); for (const x of [-0.4, 0, 0.4]) f.add(G.cone, 0xffffff, x, -0.4, 0.22, 0.14, 0.28, 0.08, Math.PI);
  const o = f.mesh(null, false); o.position.set(-1.35, 2, 1.75); o.rotation.y = -0.62; bor.add(o); }

// ---------- estado
const HAB = [
  { t: 'Corte: fere os três da frente', cd: 14 }, { t: 'Fumaça: congela o inimigo', cd: 18 }, { t: 'Escudo para todos', cd: 18 },
  { t: 'Conserta estojo e tropa', cd: 20 }, { t: 'Enche a tinta', cd: 20 }, { t: 'Chuva de flechas', cd: 16 }
];
const MUNDOS = [
  { nome: 'Português', c: 0x4a56e0, ceu: [0x2f9f9a, 0xa8ecd2], d: 'Desenhe um bicho em qualquer lugar da tela.', ch: 'Chefe: abaixo da metade da vida, ele fica furioso.' },
  { nome: 'Matemática', c: 0x7a48d6, ceu: [0x3f6fd8, 0xbfe6ff], d: 'Divisão: bicho do Borrão que morre vira dois pequenos.', ch: 'Chefe da divisão. Bolas varrem os pequenos.' },
  { nome: 'Geografia', c: 0x2f8f8a, ceu: [0x3c8ed0, 0xffe9b0], d: 'O rio no meio atrasa todos, menos muralha, que boia.', ch: 'Chefe do rio. Segure a margem.' },
  { nome: 'Música', c: 0xc23f8e, ceu: [0xe0567f, 0xffd9a0], d: 'Na batida, todo golpe dói em dobro.', ch: 'Chefe do compasso. Guarde os heróis para a batida.' },
  { nome: 'Arte', c: 0x8a74e0, ceu: [0x2a1f5c, 0xc05fb0], d: 'Ele cospe tinta em quem está na frente e responde ao seu último desenho.', ch: 'Última prova. Use tudo.' }
];
let dif = 1; const DIF = [{ n: 'Leve', f: 0.72 }, { n: 'Normal', f: 1 }, { n: 'Caótico', f: 1.32 }];
const pagina = k => { const w = MUNDOS[(k >> 1) % 5], chefe = k % 2 === 1, f = DIF[dif].f; return { ...w, w: (k >> 1) % 5, k, chefe, hp: Math.round((620 + k * 330 + k * k * 34) * (chefe ? 1.35 : 1) * (0.75 + 0.25 * f)), inter: Math.max(2.1, 5.8 - k * 0.32) / (0.7 + 0.3 * f), n: Math.min(11, 5 + (k >> 1)), forca: (0.9 + k * 0.2 + k * k * 0.012) * f }; };
let PG = pagina(0), infinito = false, duplo = false, tinta2 = 0, tapa = 3, tapa2 = 2, batida = 4, cartas = {}, somaCd = 1;
const CARTAS = {
  regen: { n: 'Tinteiro fundo', d: 'Tinta enche 20% mais rápido' }, eco: { n: 'Ponta fina', d: 'Desenhos custam 12% menos' }, estojo: { n: 'Zíper novo', d: 'Estojo com mais 30 de vida, e cheio' }, golpe: { n: 'Sinal do recreio', d: 'Golpes dos heróis voltam 20% antes' },
  bola: { n: 'Bola de gude', d: 'Impacto da bola 60% maior' }, enxame: { n: 'Mais um!', d: 'Enxame vem com um bicho a mais' }, lanca: { n: 'Lápis comprido', d: 'Lança alcança mais longe' }, muralha: { n: 'Capa dura', d: 'Muralha com 35% mais vida' }, espinho: { n: 'Tachinha', d: 'Espinho devolve 30% mais dano' },
  cura: { n: 'Fita adesiva', d: 'Sua tropa se cura aos poucos' }, boom: { n: 'Tinta fresca', d: 'Bicho seu que morre explode' }, pressa: { n: 'Tênis novo', d: 'Sua tropa anda 15% mais rápido' }
};
const ct = k => cartas[k] || 0;
let album = (() => { try { const a = JSON.parse(localStorage.getItem('rabisco-album')); return Array.isArray(a) ? a : []; } catch { return []; } })(), marca = (() => { try { return JSON.parse(localStorage.getItem('rabisco-marca')) || {}; } catch { return {}; } })();
const guardar = () => { try { album = album.slice(-60); localStorage.setItem('rabisco-album', JSON.stringify(album)); localStorage.setItem('rabisco-marca', JSON.stringify(marca)); } catch { /* sem armazenamento */ } };
const SIL = { bola: ['Bolo', 'Rolu', 'Gudi', 'Pomo'], enxame: ['Pipi', 'Mico', 'Tico', 'Zum'], lanca: ['Espi', 'Girá', 'Vara', 'Longo'], muralha: ['Pança', 'Muro', 'Largo', 'Tábu'], espinho: ['Ouri', 'Estre', 'Cacto', 'Farpa'] }, FIMN = ['lino', 'bico', 'dongo', 'fofo', 'zeca', 'nildo', 'rabis', 'melo', 'tuca', 'xim'];
const batizar = cl => SIL[cl][Math.random() * 4 | 0] + FIMN[Math.random() * 10 | 0];
let modo = 'titulo', pag = 0, vida = 100, hpB = 1, tinta = 60, tropa = [], caderno = [], cds = [0, 0, 0, 0, 0, 0], abertos = 1, relS = 0, gelo = 0, jato = 6, tm = 0, tAv = 0, tremor = 0, batB = 0, desenhos = 0, copias = 0, semente = 7, tDica = 0, nasc = 0;
const rnd = () => (semente = semente * 16807 % 2147483647) / 2147483647;
const herois = HEROIS.map((_, i) => { const h = criarHeroi(i); h.g.scale.setScalar(1.15); h.g.position.set(-12.1, 2.3, -3.6 + i * 1.45); h.g.rotation.y = 0.75; h.pulo = 0; cena.add(h.g); return h; });
const aviso = t => { $('aviso').textContent = t; $('aviso').classList.add('on'); tAv = 2.4; };
const tela = m => { modo = m; document.body.dataset.modo = m; riscos.clear(); };

const gBar = new THREE.PlaneGeometry(1, 1), mBar = [new THREE.MeshBasicMaterial({ color: 0x3a1f3d }), new THREE.MeshBasicMaterial({ color: 0x6fe06a }), new THREE.MeshBasicMaterial({ color: 0xff5d6c })];
const CORES = { bola: 0xff5d4a, enxame: 0xffcf2e, lanca: 0x55c64c, muralha: 0xff9d2e, espinho: 0xff77c2 };
const gBravo = (() => { const m = new Malha(false); for (const s of [-1, 1]) m.add(G.bola, 0xffffff, s * 0.33, 0, -0.04, 0.26, 0.34, 0.09).add(G.caps, 0x1b1748, s * 0.33, 0.36, 0.08, 0.05, 0.26, 0.05, 0, 0, Math.PI / 2 + s * 0.42); return m.geo(); })(), mBravo = toon({ vertexColors: true });

function soldado(c, lado, x, z, nv = 0, esc = 1) {
  const cl = classe(c), a = lim(c.area, 0.5, 9), meu = lado > 0 && !duplo, m = new Molengo(lado > 0 ? CORES[cl] : PG.c, lado > 0 ? 0xffffff : 0x2a2360); m.vestir(c); if (nv) m.evoluir(evo(cl, nv)); cena.add(m.raiz); m.raiz.scale.setScalar(ESC * esc);
  if (lado < 0 && !duplo) { m.broto.visible = false; m.rosto.add(new THREE.Mesh(gBravo, mBravo)); }
  const b = new THREE.Group(), f = new THREE.Mesh(gBar, mBar[0]), v = new THREE.Mesh(gBar, mBar[lado > 0 ? 1 : 2]); f.scale.set(1.16, 0.2, 1); v.scale.set(1.08, 0.12, 1); v.position.z = 0.02; b.add(f, v); b.visible = false; cena.add(b);
  const k = { bola: [1, 1, 1.5, 0.35], enxame: [0.75, 0.95, 3.4, 0.35], lanca: [0.85, 1.15, 1.7, 2.5], muralha: [1.5, 0.6, 1.05, 0.4], espinho: [1.05, 0.95, 1.6, 0.4] }[cl], g = 1 + nv * 0.35, e3 = cl === 'enxame' ? 0.62 : 1;
  const hp = (34 + a * 20) * k[0] * g * e3 * (meu && cl === 'muralha' ? 1 + 0.35 * ct('muralha') : 1) * (lado < 0 && !duplo ? PG.forca : 1), u = { m, b, vb: v, lado, x, z, c, cl, nv, esc, hp, hpM: hp, dano: (9 + a * 2.6) * k[1] * g * e3 * (lado < 0 && !duplo ? PG.forca : 1), vel: k[2] * (1 - a * 0.025) * (meu ? 1 + 0.15 * ct('pressa') : 1), alc: k[3] + (meu && cl === 'lanca' ? 0.8 * ct('lanca') : 0), cd: rnd() * 0.4, emb: cl === 'bola' ? 1 : 0, rec: 0, esq: 0, kb: 0, larg: c.w * ESC * esc / 2, bate: 0, alt: 1.6 };
  tropa.push(u); return u;
}
export { passo };
const evo = (cl, n) => { const v = [0, 0, 0, 0]; v[{ lanca: 0, muralha: 1, espinho: 2, bola: 2, enxame: 3 }[cl]] = Math.min(3, n); return v; };
function convocar(c, lado, x, z, nv = 0) { const cl = classe(c); if (cl !== 'enxame') return [soldado(c, lado, x, z, nv)]; const q = lado > 0 && !duplo ? ct('enxame') : 0; return Array.from({ length: 3 + q }, (_, i) => i - 1).map(k => soldado(k ? analisar(c.pts) : c, lado, x - Math.abs(k) * 0.5 * lado, z + k * 0.8, nv, 0.9)); }

const preco = c => Math.round(custo(c) * (duplo ? 1 : 0.88 ** ct('eco')));
export function desenhar(pts, x = -7.5, z = null, lado = 1) {
  if (modo !== 'jogo') return false; const c = analisar(pts), k = preco(c), n = tropa.filter(u => u.lado === lado).length;
  if ((lado > 0 ? tinta : tinta2) < k) { c.geo.dispose(); som.tocar('nao'); aviso('Falta tinta. Espere encher ou desenhe menor.'); return false; }
  if (n >= 14) { c.geo.dispose(); som.tocar('nao'); aviso('O caderno está lotado.'); return false; }
  if (lado > 0) tinta -= k; else tinta2 -= k; desenhos++; const cl = classe(c), zz = z ?? [0, 1.7, -1.7, 3, -3][nasc++ % 5]; const xx = lado > 0 ? lim(x, -BASE + 0.4, -3) : lim(x, 3, BASE - 0.4), us = convocar(c, lado, xx, zz); if (!duplo) { const reg = { p: enxugar(c.pts, 26), c: cl, n: batizar(cl), k: 0, v: 0 }; album.push(reg); us.forEach(u => { u.reg = reg; }); } som.tocar('massa', c); caderno.push(c.pts); if (caderno.length > 8) caderno.shift();
  T.solta(14, V(xx, 1.2, zz), CORES[cl], 5, 0.16); aviso(`${CL[cl].nome}! ${CL[cl].dica}, vence ${CL[CL[cl].vence].nome.toLowerCase()}`); return cl;
}
// O Borrão folheia o caderno do jogador; às vezes responde com a classe que vence a última
function tropaBorrao() {
  let pts; const r = rnd(), ks = Object.keys(CL), esp = PG.w === 4 ? 0.3 : 0.05 + pag * 0.012;
  if (caderno.length && r < 0.55) { const o = caderno[Math.floor(Math.max(rnd(), rnd()) * caderno.length)], q = 0.85 + rnd() * 0.3; pts = o.map(p => [p[0] * q, p[1] * q]); copias++; if (copias === 1) { $('dica').textContent = 'O Borrão copiou um desenho seu. Desenhe quem vence ele.'; $('dica').classList.add('on'); tDica = 5; } }
  else if (caderno.length && pag > 0 && r < 0.55 + esp) { const u = classe(analisar(caderno.at(-1), true)); pts = CL[ks.find(k => CL[k].vence === u)].molde; }
  else pts = CL[ks[rnd() * ks.length | 0]].molde;
  convocar(analisar(pts), -1, BASE - 0.6, (rnd() - 0.5) * 6, Math.min(3, pag >> 2)); T.solta(12, V(BASE - 0.6, 1, 0), PG.c, 5, 0.2);
}
function ferir(u, q, de = null) {
  if (u.hp <= 0) return; if (de) { if (CL[de.cl].vence === u.cl) q *= 1.8; else if (CL[u.cl].vence === de.cl) q *= 0.65; if (u.cl === 'espinho' && de.alc < 1 && de.hp > 0) { de.hp -= q * (0.4 + (u.lado > 0 && !duplo ? 0.3 * ct('espinho') : 0)); de.b.visible = true; if (de.hp <= 0) morrer(de); } }
  if (u.esq > 0) { const s = Math.min(u.esq, q); u.esq -= s; q -= s; } u.hp -= q; u.m.vm = -5; u.b.visible = true; if (u.hp <= 0) { if (de?.reg) de.reg.k++; morrer(u); }
}
function morrer(u) { u.fim = true; u.hp = 0; T.solta(16, V(u.x, 0.9, u.z), u.lado > 0 ? CORES[u.cl] : PG.c, 6, 0.2); som.tocar('estoura'); if (u.lado < 0 && !duplo) { tinta = Math.min(100, tinta + 4); if (PG.w === 1 && u.cl !== 'enxame' && !u.filho && tropa.length < 26) fila.push([u.x, u.z]); } if (u.lado > 0 && !duplo && ct('boom')) { T.solta(12, V(u.x, 0.9, u.z), 0xffcf2e, 8, 0.2); for (const o of tropa) if (o.lado < 0 && !o.fim && Math.abs(o.x - u.x) < 1.6) ferir(o, 16 * ct('boom') * (1 + pag * 0.2)); } }
let fila = [];
const vidaM = () => (duplo ? 300 : 100 + 30 * ct('estojo'));
const limpar = f => { tropa = tropa.filter(u => { if (!f(u)) return true; u.m.livre(); u.b.removeFromParent(); return false; }); };

function golpe(i) {
  if (modo !== 'jogo' || duplo || i >= abertos || cds[i] > 0) return; cds[i] = HAB[i].cd * 0.8 ** ct('golpe'); const h = herois[i], ini = tropa.filter(u => u.lado < 0 && !u.fim).sort((a, b) => a.x - b.x), meus = tropa.filter(u => u.lado > 0 && !u.fim); h.pulo = 1; som.tocar(i === 3 || i === 4 ? 'porta' : 'quebra'); aviso(HAB[i].t); tremor = 0.3; const g = 1 + pag * 0.24;
  if (i === 0) { for (const u of ini.slice(0, 3)) { T.solta(14, V(u.x, 1, u.z), [0xffffff, 0xffcf2e], 7, 0.16); ferir(u, 55 * g); u.kb = 5; } if (!ini.length) { hpB -= 25 * g; batB = 1; } }
  if (i === 1) { gelo = 3.6; for (const u of ini) T.solta(6, V(u.x, 1, u.z), 0xd9b3ff, 2, 0.3, 1.4); }
  if (i === 2) for (const u of meus) { u.esq += 45 * g; T.solta(6, V(u.x, 1, u.z), 0x7fb4ff, 3, 0.14); }
  if (i === 3) { vida = Math.min(vidaM(), vida + 25); for (const u of meus) u.hp = Math.min(u.hpM, u.hp + u.hpM * 0.4); T.solta(24, V(-11, 2.5, 0), [0x8fe07a, 0xffffff], 6, 0.17); }
  if (i === 4) { tinta = Math.min(100, tinta + 50); T.solta(26, V(-8, 2, 0), [0xff77c2, 0xffcf2e], 7, 0.17); }
  if (i === 5) for (const u of ini) { T.solta(8, V(u.x, 2.5, u.z), [0xa5e34f, 0xffffff], 5, 0.12); ferir(u, 30 * g); }
}

let forte = 1;
function passo(dt) {
  const P = PG; tinta = Math.min(100, tinta + dt * (duplo ? 9 : 7.6 * (1 + 0.2 * ct('regen')))); if (duplo) tinta2 = Math.min(100, tinta2 + dt * 9); gelo = Math.max(0, gelo - dt); cds = cds.map(c => Math.max(0, c - dt)); relS -= dt;
  const inim = tropa.filter(u => u.lado < 0 && !u.fim).length; const furia = P.chefe && hpB < P.hp * 0.5; if (!duplo && relS <= 0 && inim < P.n + 3 && gelo <= 0) { relS = P.inter * (furia ? 0.72 : 1) * (0.85 + rnd() * 0.3); tropaBorrao(); }
  for (const [x, z] of fila) for (const q of [-0.5, 0.5]) { const o = soldado(analisar(CL.enxame.molde), -1, x + 0.3, z + q, 0, 0.8); o.filho = 1; o.hp *= 0.6; } fila = [];
  // tapa: as duas pontas do caderno se defendem de quem encosta
  if (!duplo && (tapa -= dt) <= 0) { const al = tropa.filter(u => u.lado > 0 && !u.fim && u.x > BASE - 2.4); if (al.length && gelo <= 0) { tapa = furia ? 2.1 : 3; batB = 1; tremor = 0.25; som.tocar('cai'); for (const u of al) { ferir(u, (15 + pag * 4.5) * DIF[dif].f); if (u.hp > 0) u.kb = Math.max(u.kb, u.cl === 'muralha' ? 5 : 9); } T.solta(12, V(BASE - 1, 0.6, 0), P.c, 8, 0.2); } else tapa = 0.4; }
  if (!duplo && (tapa2 -= dt) <= 0) { const al = tropa.filter(u => u.lado < 0 && !u.fim && u.x < -BASE + 2); if (al.length) { tapa2 = 4.2; for (const u of al) { ferir(u, 14 + pag * 5); if (u.hp > 0) u.kb = Math.max(u.kb, 6); } herois[0].pulo = 1; } else tapa2 = 0.4; }
  // música: a cada 4 segundos, uma batida
  forte = 1; if (P.w === 3 && !duplo) { batida -= dt; if (batida < 0.5) forte = 2; if (batida <= 0) { batida = 4; som.tocar('porta'); for (const u of tropa) u.alt = 0.6; } else if (batida < 0.5 && batida + dt >= 0.5) aviso('Agora!'); }
  if (!duplo && ct('cura')) for (const u of tropa) if (u.lado > 0) u.hp = Math.min(u.hpM, u.hp + u.hpM * 0.022 * ct('cura') * dt);
  if (P.w === 4 && !duplo && gelo <= 0 && (jato -= dt) <= 0) { jato = 5.5; const al = tropa.filter(u => u.lado > 0 && !u.fim).sort((a, b) => b.x - a.x)[0]; if (al) { batB = 0.6; T.solta(20, V(al.x, 0.8, al.z), P.c, 6, 0.26); som.tocar('agua'); for (const u of tropa) if (u.lado > 0 && !u.fim && Math.hypot(u.x - al.x, u.z - al.z) < 1.7) ferir(u, (12 + pag * 4) * DIF[dif].f); } }
  for (const u of tropa) {
    if (u.fim) continue; u.cd -= dt; u.bate = Math.max(0, u.bate - dt * 4); u.alt = Math.max(0, u.alt - dt * 5); u.anda = 0;
    if (u.kb > 0) { u.x = lim(u.x - u.lado * u.kb * dt, -BASE, BASE); u.kb = Math.max(0, u.kb - dt * 14); continue; }
    if (u.lado < 0 && gelo > 0) continue;
    let al = null, dm = 1e9; for (const o of tropa) if (o.lado !== u.lado && !o.fim) { const dx = (o.x - u.x) * u.lado; if (dx < -1.2) continue; const d = Math.max(0, dx - u.larg - o.larg) + Math.abs(o.z - u.z) * 0.12; if (d < dm) { dm = d; al = o; } }
    const db = BASE - u.x * u.lado - u.larg;
    if (al && dm < u.alc + 0.12 * Math.abs(al.z - u.z) + 0.05) {
      if (u.emb > 0.7) { u.emb = 0; u.rec = 4.5; tremor = 0.18; som.tocar('cai'); T.solta(9, V((u.x + al.x) / 2, 0.8, al.z), 0xffffff, 6, 0.14); for (const o of tropa) if (o.lado !== u.lado && !o.fim && Math.abs(o.x - al.x) < 1.3) { ferir(o, u.dano * 2.4 * forte * (u.lado > 0 && !duplo ? 1 + 0.6 * ct('bola') : 1), u); o.kb = Math.max(o.kb, o.cl === 'muralha' ? 1.5 : 6); } }
      else if (u.cd <= 0) { u.cd = 0.75; u.bate = 1; ferir(al, u.dano * forte, u); if (u.cl === 'lanca') { const o = tropa.find(q => q !== al && q.lado !== u.lado && !q.fim && Math.abs(q.x - al.x) < 1.2); if (o) ferir(o, u.dano * 0.6, u); } }
    } else if (db <= u.alc * 0.6) {
      if (u.cd <= 0) { const q = u.dano * forte * (u.emb > 0.7 ? 2.4 : 1); u.emb = 0; u.rec = 4.5; u.cd = 0.75; u.bate = 1; if (u.lado > 0) { hpB -= q; batB = 1; T.solta(5, V(BASE, 1.4, u.z), P.c, 5, 0.2); } else { vida -= duplo ? q : q * 0.28 / PG.forca * (0.8 + pag * 0.06); tremor = 0.2; T.solta(5, V(-BASE - 0.6, 1.2, u.z), 0xff9d2e, 5, 0.18); } som.tocar('cai'); }
    } else { if (u.cl === 'bola') { u.rec -= dt; if (u.rec <= 0) u.emb = Math.min(1, u.emb + dt * 1.5); } const v = u.vel * (1 + u.emb * 2.2) * (P.w === 2 && !duplo && Math.abs(u.x) < 1.6 && u.cl !== 'muralha' ? 0.42 : 1); u.x += v * dt * u.lado; u.anda = v; }
    for (const o of tropa) if (o !== u && !o.fim && o.lado === u.lado && Math.abs(o.x - u.x) < 0.9 && Math.abs(o.z - u.z) < 0.9) u.z += (u.z >= o.z ? 1 : -1) * dt * (u.z === o.z ? rnd() : 0.8); u.z = lim(u.z, -4.6, 4.6);
  }
  limpar(u => u.fim);
  if (tDica > 0 && (tDica -= dt) <= 0) $('dica').classList.remove('on');
  if (hpB <= 0) vencer(); else if (vida <= 0) perder();
}
function abrirPagina(k) {
  pag = k; PG = pagina(k); hpB = PG.hp; relS = k ? 2 : 4; jato = 5; gelo = 0; tapa = 3; batida = 4; fila = []; tinta = Math.max(tinta, 60); limpar(u => u.lado < 0); tropa.forEach((u, i) => { u.x = -7.5 - (i % 3) * 0.8; u.kb = 0; }); vida = Math.min(vidaM(), vida + (k ? 30 : 0)); vestirMundo(); pintaTime();
  $('na').textContent = 'Seu estojo'; $('nb').textContent = PG.chefe ? 'Borrão chefe' : 'Borrão'; $('pag').textContent = `${PG.nome} ${k % 2 + 1}/2`; $('dica').textContent = k % 10 === 0 && k ? 'Caderno novo, mais difícil.' : PG.chefe ? PG.ch : PG.d; $('dica').classList.add('on'); tDica = 7; document.body.classList.remove('duplo'); tela('jogo');
}
function vestirMundo() { matB.color.set(PG.c); papeis.forEach((p, i) => { p.visible = i === PG.w; }); const u = T.fundo.material.uniforms; u.a.value.set(PG.ceu[0]); u.b.value.set(PG.ceu[1]); neblina.uC.value.set(PG.ceu[1]); som.clima(PG.w === 4 ? 3 : 0); }
let proxima = null, escolhas = [];
function vencer() {
  if (duplo) return fimDuplo(1);
  hpB = 0; som.tocar('festa'); T.solta(60, V(BASE + 1, 2, 0), [PG.c, ...FESTA], 10, 0.3, 1.6); limpar(u => u.lado < 0 || u.fim); const viv = tropa.slice();
  for (const u of viv) { u.nv++; if (u.reg) u.reg.v = Math.max(u.reg.v, u.nv); u.hpM *= 1.25; u.hp = u.hpM; u.dano *= 1.25; if (u.nv <= 3) u.m.evoluir(evo(u.cl, u.nv)); u.m.mola = -0.5; u.m.vm = 0; T.solta(10, V(u.x, 1.2, u.z), FESTA, 5, 0.13); }
  const fim = pag === 9 && !infinito, novo = abertos < 6 && pag < 5 ? abertos++ : -1; marca[dif] = Math.max(marca[dif] || 0, pag + 1); guardar(); tela('fim');
  $('ft').textContent = fim ? 'O caderno é seu!' : `${PG.nome} ${pag % 2 + 1} vencida`; $('fx').textContent = `${viv.length ? `${viv.length} ${viv.length > 1 ? 'sobreviventes evoluíram' : 'sobrevivente evoluiu'}.` : 'Ninguém sobreviveu para evoluir.'} ${novo > 0 ? `${HEROIS[novo].nome} entrou no time. ${HAB[novo].t}.` : ''}${fim ? ` Foram ${desenhos} desenhos, e o Borrão copiou ${copias}.` : ' Escolha uma carta:'}`;
  if (fim) { escolhas = []; $('cartas').innerHTML = ''; $('prox').hidden = false; $('prox').textContent = 'Continuar no infinito'; proxima = () => { infinito = true; abrirPagina(pag + 1); }; }
  else { const ks = Object.keys(CARTAS); escolhas = []; while (escolhas.length < 3) { const k = ks[rnd() * ks.length | 0]; if (!escolhas.includes(k)) escolhas.push(k); } $('cartas').innerHTML = escolhas.map(k => `<button data-k="${k}"><b>${CARTAS[k].n}</b><span>${CARTAS[k].d}</span>${ct(k) ? `<small>você tem ${ct(k)}</small>` : ''}</button>`).join(''); $('prox').hidden = true; proxima = null; }
}
function pegar(k) { if (!escolhas.includes(k)) return; escolhas = []; cartas[k] = ct(k) + 1; if (k === 'estojo') vida = vidaM(); som.tocar('botao', 3); abrirPagina(pag + 1); }
function perder() {
  if (duplo) return fimDuplo(2);
  vida = 0; som.tocar('nao'); marca[dif] = Math.max(marca[dif] || 0, pag); guardar(); tela('fim'); $('cartas').innerHTML = ''; escolhas = []; $('ft').textContent = 'O Borrão manchou tudo'; $('fx').textContent = `Você parou em ${PG.nome} ${pag % 2 + 1}. Ele copiou ${copias} desenhos seus: olhe a roda e responda ao que ele copia.`; $('prox').hidden = false; $('prox').textContent = 'Tentar de novo'; proxima = () => { limpar(() => true); vida = vidaM(); tinta = 90; cds = cds.map(() => 0); abrirPagina(pag); };
}
function fimDuplo(q) { hpB = Math.max(0, hpB); som.tocar('festa'); T.solta(60, V(q === 1 ? BASE : -BASE, 2, 0), FESTA, 10, 0.3, 1.6); tela('fim'); $('cartas').innerHTML = ''; $('ft').textContent = q === 1 ? 'Vitória da esquerda!' : 'Vitória da direita!'; $('fx').textContent = `${desenhos} desenhos nesta partida.`; $('prox').hidden = false; $('prox').textContent = 'Revanche'; proxima = jogoDuplo; }
function zerar() { limpar(() => true); caderno = []; cds = [0, 0, 0, 0, 0, 0]; cartas = {}; abertos = 1; desenhos = copias = nasc = 0; infinito = false; escolhas = []; semente = 1 + (Math.random() * 2e9 | 0); }
function novoJogo() { duplo = false; zerar(); vida = 100; tinta = 75; abrirPagina(0); }
function jogoDuplo() { zerar(); duplo = true; pag = 0; PG = { ...pagina(0), hp: 300, forca: 1, c: 0x4f8df0 }; hpB = 300; vida = 300; tinta = tinta2 = 60; vestirMundo(); document.body.classList.add('duplo'); $('na').textContent = 'Esquerda'; $('nb').textContent = 'Direita'; $('pag').textContent = 'Duelo'; $('dica').textContent = 'Cada um desenha na sua metade da tela.'; $('dica').classList.add('on'); tDica = 6; tela('jogo'); }

// ---------- telas e entrada
function pintaTime() { $('time').innerHTML = HEROIS.map((h, i) => `<button data-i="${i}" ${i < abertos ? '' : 'disabled'} title="${i < abertos ? HAB[i].t : 'Ainda não chegou'}" aria-label="${i < abertos ? `${h.nome}. ${HAB[i].t}` : 'Herói ainda não chegou'}"><i style="${retrato(i)}"></i></button>`).join(''); }
$('roda').innerHTML = Object.keys(CL).map(k => `<span>${CL[k].nome} <b>vence</b> ${CL[CL[k].vence].nome.toLowerCase()}</span>`).join('');
$('time').onclick = e => { const b = e.target.closest('button'); if (b) { golpe(+b.dataset.i); b.blur(); } };
$('jogar').onclick = () => { som.ligar(); novoJogo(); }; $('duelo').onclick = () => { som.ligar(); jogoDuplo(); };
$('cartas').onclick = e => { const b = e.target.closest('button'); if (b) pegar(b.dataset.k); };
const pintaDif = () => { $('dif').innerHTML = DIF.map((d, i) => `<button data-d="${i}" aria-pressed="${i === dif}">${d.n}${marca[i] ? `<small>página ${marca[i]}</small>` : ''}</button>`).join(''); }; pintaDif(); $('dif').onclick = e => { const b = e.target.closest('button'); if (b) { dif = +b.dataset.d; pintaDif(); } };
const desenhinho = (p, c) => { const xs = p.map(q => q[0]), ys = p.map(q => -q[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y, l = Math.max(w, h, 1) + 0.7; return `<svg viewBox="${x - (l - w) / 2} ${y - (l - h) / 2} ${l} ${l}" aria-hidden="true"><polygon points="${p.map(q => `${+q[0]},${-q[1]}`).join(' ')}" fill="${c}" stroke="#3a1f3d" stroke-width=".44" stroke-linejoin="round"/><polygon points="${p.map(q => `${+q[0]},${-q[1]}`).join(' ')}" fill="${c}" stroke="${c}" stroke-width=".26" stroke-linejoin="round"/></svg>`; };
$('album').onclick = () => { tela('album'); const l = album.filter(a => CL[a.c] && Array.isArray(a.p)).slice().sort((a, b) => b.k + b.v * 3 - a.k - a.v * 3); $('bichos').innerHTML = l.length ? l.map(a => `<li>${desenhinho(a.p, '#' + new THREE.Color(CORES[a.c]).getHexString())}<b></b><small>${CL[a.c].nome}, ${+a.k} ${+a.k === 1 ? 'vitória' : 'vitórias'}${a.v ? `, evoluiu ${+a.v}x` : ''}</small></li>`).join('') : '<li class="vz">Seu álbum enche sozinho quando você joga. Cada desenho ganha um nome.</li>'; [...$('bichos').querySelectorAll('b')].forEach((b, i) => { b.textContent = l[i].n; }); };
const menu = () => { som.pausar(false); limpar(() => true); duplo = false; PG = pagina(0); vestirMundo(); document.body.classList.remove('duplo'); $('dica').classList.remove('on'); pintaDif(); tela('titulo'); }; for (const id of ['menu1', 'menu2', 'menu3']) $(id).onclick = menu;
$('prox').onclick = () => proxima?.();
const pausar = () => { tela('pausa'); som.pausar(true); }, voltar = () => { tela('jogo'); som.pausar(false); }; $('pausar').onclick = pausar; $('voltar').onclick = voltar; $('refazer').onclick = () => { voltar(); duplo ? jogoDuplo() : novoJogo(); };
$('som').onclick = () => { const v = $('som').getAttribute('aria-pressed') !== 'true'; $('som').setAttribute('aria-pressed', v); $('som').textContent = v ? 'Sem som' : 'Som'; som.silenciar(v); $('som').blur(); };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey) return; if (/^Digit[1-6]$/.test(e.code)) golpe(+e.code[5] - 1); if (e.code === 'Escape' || e.code === 'KeyP') modo === 'jogo' ? pausar() : modo === 'pausa' && voltar(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && modo === 'jogo') pausar(); });

const cv = $('tela'), lx = $('lousa').getContext('2d'); const riscos = new Map(); const un = () => Math.min(innerWidth, innerHeight * 0.85) / 8.4;
cv.addEventListener('pointerdown', e => { const lado = duplo && e.clientX > innerWidth / 2 ? -1 : 1; if (modo !== 'jogo' || e.button || [...riscos.values()].some(r => r.lado === lado)) return; e.preventDefault(); riscos.set(e.pointerId, { p: [[e.clientX, e.clientY]], lado, m: null }); try { cv.setPointerCapture(e.pointerId); } catch { /* ponteiro sintético */ } });
cv.addEventListener('pointermove', e => { const R = riscos.get(e.pointerId); if (!R) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const u = R.p.at(-1); if (Math.hypot(q.clientX - u[0], q.clientY - u[1]) > 3) { R.p.push([q.clientX, q.clientY]); R.m = null; } } });
const paraMundo = r => { const u = un(); return r.map(p => [p[0] / u, -p[1] / u]); };
const fimR = e => { const R = riscos.get(e.pointerId); if (!R) return; riscos.delete(e.pointerId); const r = R.p; if (e.type === 'pointercancel' || r.length < 4) return; const cx = (Math.min(...r.map(p => p[0])) + Math.max(...r.map(p => p[0]))) / 2; const v = V(cx / innerWidth * 2 - 1, 0, 0.5).unproject(cam), d = v.sub(cam.position), x = cam.position.x + d.x * (-cam.position.z / d.z); desenhar(paraMundo(r), x, null, R.lado); };
cv.addEventListener('pointerup', fimR); cv.addEventListener('pointercancel', fimR); cv.addEventListener('contextmenu', e => e.preventDefault());
let sujo = false;
function pintarRisco() {
  if (!riscos.size && !sujo) return; lx.setTransform(T.dpr, 0, 0, T.dpr, 0, 0); lx.clearRect(0, 0, innerWidth, innerHeight); sujo = false; for (const R of riscos.values()) {
  const risco = R.p; if (risco.length < 2) continue; sujo = true; const medida = R.m ??= (() => { const c = analisar(paraMundo(risco), true); return { cl: classe(c), k: preco(c) }; })(); const u = un(), pode = (R.lado > 0 ? tinta : tinta2) >= medida.k, c = '#' + new THREE.Color(pode ? CORES[medida.cl] : 0x9a94a4).getHexString();
  const cam2 = f => { lx.beginPath(); risco.forEach((p, i) => lx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); if (f) lx.closePath(); }; lx.lineJoin = lx.lineCap = 'round'; cam2(1); lx.globalAlpha = 0.45; lx.fillStyle = c; lx.fill(); lx.globalAlpha = 1; cam2(); lx.lineWidth = 0.34 * u + 7; lx.strokeStyle = '#3a1f3d'; lx.stroke(); cam2(); lx.lineWidth = 0.34 * u; lx.strokeStyle = c; lx.stroke();
  const t = `${CL[medida.cl].nome}, ${medida.k} de tinta`; lx.font = '900 20px Grandstander, system-ui, sans-serif'; const w = lx.measureText(t).width, X = lim(risco.at(-1)[0] - w / 2, 14, innerWidth - w - 14), Y = Math.max(40, Math.min(...risco.map(p => p[1])) - 26); lx.lineWidth = 7; lx.strokeStyle = '#3a1f3d'; lx.strokeText(t, X, Y); lx.fillStyle = '#fff'; lx.fillText(t, X, Y); }
}

// ---------- quadro
let pq = 0, tv = 0; const desfile = ['bola', 'lanca', 'espinho', 'muralha', 'enxame'], estado = { vx: 0, vy: 0, chao: true, rola: false, susto: false, alegre: false };
T.iniciar(dt => {
  tm += dt; const d = modo === 'pausa' ? 0 : dt * (!duplo && [...riscos.values()].some(r => r.p.length > 3) ? 0.35 : 1);
  if (modo === 'jogo') passo(d);
  if (modo === 'titulo') { if (!tropa.length) desfile.forEach((k, i) => { soldado(analisar(CL[k].molde), 1, -0.2 + i * 1.5, 1.6 + (i % 2) * 1.1); soldado(analisar(CL[k].molde), -1, 3.4 + i * 1.15, -2.6 + (i % 2) * 1.2); }); tropa.forEach(u => { u.alt = Math.max(0, Math.sin(tm * 3 + u.x)) * 0.25; }); }
  for (const u of tropa) {
    estado.vx = (u.anda || 0) * u.lado * 1.5; estado.rola = u.cl === 'bola' && u.emb > 0.3 && u.anda > 0; estado.alegre = modo === 'fim' && u.lado > 0 || modo === 'titulo'; estado.susto = u.kb > 1 || (u.lado < 0 && gelo > 0); u.m.atualizar(u.lado < 0 && gelo > 0 && modo === 'jogo' ? 0 : d, estado);
    u.m.raiz.position.set(u.x + Math.sin(u.bate * Math.PI) * 0.5 * u.lado, u.alt, u.z); u.m.raiz.rotation.y = u.lado * 0.45; u.m.mat.emissive.set(u.esq > 0 ? 0x1a3a7a : u.lado < 0 && gelo > 0 ? 0x553a88 : 0);
    u.b.position.set(u.x, u.c.h * ESC * u.esc + 0.45 + u.alt, u.z); u.b.quaternion.copy(cam.quaternion); const q = lim(u.hp / u.hpM, 0, 1); u.vb.scale.x = 1.08 * q + 0.001; u.vb.position.x = -0.54 * (1 - q);
  }
  herois.forEach((h, i) => { h.g.visible = modo === 'titulo' || duplo || i < abertos; h.pulo = Math.max(0, h.pulo - d * 1.4); h.g.position.y = 2.3 + Math.sin(h.pulo * Math.PI) * 1.6; h.atualizar(d, h.pulo > 0 || modo === 'fim' && vida > 0 || modo === 'titulo' ? 2 : 0); });
  batB = Math.max(0, batB - d * 3); const mor = modo === 'fim' && hpB <= 0, q = Math.sin(tm * 2.2) * 0.04 - Math.sin(batB * 3.14) * 0.14; bor.scale.x = mix(bor.scale.x, mor ? 1.5 : 1 - q, 0.2); bor.scale.z = bor.scale.x; bor.scale.y = mix(bor.scale.y, mor ? 0.06 : 1 + q, 0.2);
  const ar = cam.aspect, tit = modo === 'titulo', larg = tit && ar > 1 ? 21 : ar < 1 ? 25.5 : 29, D = Math.max(tit ? 21 : 24, larg / (2 * Math.tan(cam.fov * Math.PI / 360) * ar)); tremor = Math.max(0, tremor - dt); const ox = tit && ar > 1 ? 1.2 : 0, oy = ar < 1 ? 1 : 1.3; cam.position.set(ox + (calmo ? 0 : Math.sin(tm * 65) * tremor * 0.4), oy + D * (ar < 1 ? 0.62 : 0.42), D * (ar < 1 ? 0.8 : 0.9)); cam.lookAt(ox, oy, 0); neblina.uN.value = cena.fog.near = D + 20; neblina.uF.value = cena.fog.far = D + 110;
  sol.position.set(-9, 22, 13); if ((tAv -= dt) < 0) $('aviso').classList.remove('on'); pintarRisco();
  if ((pq -= dt) < 0 && modo === 'jogo') { pq = 0.1; $('va').firstElementChild.style.width = Math.max(0, vida / vidaM() * 100) + '%'; $('vb').firstElementChild.style.width = Math.max(0, hpB / PG.hp * 100) + '%'; $('tinta').querySelector('.barra>div').style.width = tinta + '%'; $('nt').textContent = duplo ? 'Tinta' : `Tinta ${tinta | 0}`; if (duplo) { $('t2').firstElementChild.style.width = tinta2 + '%'; } [...$('time').children].forEach((b, i) => b.style.setProperty('--r', cds[i] / HAB[i].cd * 100)); }
});
pintaTime(); vestirMundo();
globalThis.guerra = { passo, pegar, jogoDuplo, abrirPagina, setDif: v => { dif = v; }, get escolhas() { return escolhas; }, limpar: () => limpar(() => true), T, desenhar, golpe, classe, custo, CL, analisar, novoJogo, FORMAS, get e() { return { modo, pag, vida, hpB, tinta, tropa, cds, abertos, copias, desenhos }; }, prox: () => proxima?.(), semear: v => { semente = v; } };
