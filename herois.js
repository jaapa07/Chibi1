// Os seis heróis, modelados em 3D a partir da arte de referência.
import { THREE, G, Malha, bloco, toonCores, traco } from './base.js';

export const HEROIS = [
  { nome: 'Guerreiro', massa: 0xf2513f, poder: 'Pulo mais alto', pele: 0xffcfa4, cab: 0xf47a24, olho: '#19a7a0', sobr: '#8c3a12', bota: 0x9a5a2e },
  { nome: 'Ninja', massa: 0x8455dd, poder: 'Pulo duplo', pele: 0xf3bd92, cab: 0xdfe2ec, olho: '#17b3b8', sobr: '#33303f', bota: 0x4b4356 },
  { nome: 'Cavaleira', massa: 0x3f7be8, poder: 'Pisa em pregos', pele: 0xffd6b4, cab: 0xf2602a, olho: '#1a9fae', sobr: '#a33d14', bota: 0xb9c3d4 },
  { nome: 'Engenheiro', massa: 0xff9d2e, poder: 'Quebra tudo', pele: 0xf9bd8d, cab: 0xf4f1ee, olho: '#5a3a20', sobr: '#b9aca4', bota: 0x8d5229, feliz: 1 },
  { nome: 'Maga', massa: 0xff77c2, poder: 'Plana mais', pele: 0xffd4b8, cab: 0xff86b6, olho: '#5a3a20', sobr: '#c1507f', bota: 0x8d5229, feliz: 1 },
  { nome: 'Arqueira', massa: 0x55c64c, poder: 'Atrai botões', pele: 0xffd2a6, cab: 0xffcf55, olho: '#2f9a3a', sobr: '#a8701c', bota: 0x8d5a30 }
];
const OURO = 0xf5b93a, ACO = 0xc4cfde, COURO = 0x87502b, b = G.bola, bb = G.bolinha;

// mecha: tubo que afina ao longo de uma curva
export function mecha(p0, p1, p2, r, chato = 0.7) {
  const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...p0), new THREE.Vector3(...p1), new THREE.Vector3(...p2)), S = 9, K = 8, P = [], I = [];
  const f = c.computeFrenetFrames(S, false), v = new THREE.Vector3();
  for (let i = 0; i <= S; i++) {
    const t = i / S, q = c.getPoint(t), e = r * Math.sqrt(Math.max(0, 1 - t)) * (0.72 + 0.6 * Math.sin(t * Math.PI) * 0.6) + 0.002;
    for (let k = 0; k < K; k++) { const a = k / K * 6.2832; v.copy(q).addScaledVector(f.normals[i], Math.cos(a) * e).addScaledVector(f.binormals[i], Math.sin(a) * e * chato); P.push(v.x, v.y, v.z); }
  }
  for (let i = 0; i < S; i++) for (let k = 0; k < K; k++) { const a = i * K + k, d = i * K + (k + 1) % K; I.push(a, d, a + K, d, d + K, a + K); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const tubo = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 24, r, 6);

function rosto(h, pisca) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), feliz = h.feliz || pisca;
  x.lineCap = x.lineJoin = 'round';
  for (const s of [-1, 1]) {
    const ex = 256 + s * 104, ey = 262;
    const gr = x.createRadialGradient(ex + s * 48, ey + 92, 4, ex + s * 48, ey + 92, 52); gr.addColorStop(0, 'rgba(255,110,100,.55)'); gr.addColorStop(1, 'rgba(255,110,100,0)'); x.fillStyle = gr; x.fillRect(0, 0, 512, 512);
    x.strokeStyle = '#3a1f2d';
    if (feliz) { x.lineWidth = 13; x.beginPath(); if (h.feliz) x.arc(ex, ey + 34, 42, Math.PI * 1.12, Math.PI * 1.88); else x.arc(ex, ey - 22, 44, Math.PI * 0.15, Math.PI * 0.85); x.stroke(); }
    else {
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ex, ey, 47, 60, 0, 0, 7); x.fill();
      x.save(); x.clip();
      x.fillStyle = h.olho; x.beginPath(); x.ellipse(ex - s * 5, ey + 3, 36, 52, 0, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(ex - s * 5, ey + 32, 24, 18, 0, 0, 7); x.fill();
      x.fillStyle = '#1b1a2c'; x.beginPath(); x.ellipse(ex - s * 5, ey, 19, 30, 0, 0, 7); x.fill();
      x.fillStyle = 'rgba(30,15,40,.35)'; x.fillRect(ex - 60, ey - 64, 120, 28);
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ex - 17, ey - 22, 12, 15, 0, 0, 7); x.ellipse(ex + 12, ey + 22, 6, 7, 0, 0, 7); x.fill(); x.restore();
      x.lineWidth = 15; x.beginPath(); x.ellipse(ex, ey, 48, 60, 0, Math.PI * 1.08, Math.PI * 1.92); x.stroke();
      x.lineWidth = 10; x.beginPath(); x.moveTo(ex + s * 44, ey - 26); x.lineTo(ex + s * 62, ey - 40); x.stroke();
    }
    x.strokeStyle = h.sobr; x.lineWidth = 17; x.beginPath();
    if (h.feliz) { x.moveTo(ex - 36, ey - 58); x.quadraticCurveTo(ex, ey - 84, ex + 36, ey - 58); } else { x.moveTo(ex - s * 46, ey - 62); x.quadraticCurveTo(ex, ey - 84, ex + s * 52, ey - 96); } x.stroke();
  }
  x.fillStyle = 'rgba(200,100,70,.5)'; x.beginPath(); x.ellipse(256, 322, 9, 6, 0, 0, 7); x.fill();
  if (h.feliz) { x.fillStyle = '#8f2740'; x.beginPath(); x.moveTo(206, 350); x.quadraticCurveTo(256, 366, 306, 350); x.quadraticCurveTo(300, 420, 256, 422); x.quadraticCurveTo(212, 420, 206, 350); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(214, 353); x.quadraticCurveTo(256, 367, 298, 353); x.lineTo(292, 368); x.quadraticCurveTo(256, 378, 220, 368); x.fill(); x.fillStyle = '#ff7f86'; x.beginPath(); x.ellipse(256, 410, 24, 11, 0, 0, 7); x.fill(); }
  else { x.strokeStyle = '#7c3226'; x.lineWidth = 9; x.beginPath(); x.arc(256, 340, 34, Math.PI * 0.3, Math.PI * 0.7); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false });
}
const gRosto = new THREE.SphereGeometry(1, 24, 18, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.8, 1.6);
const mats = HEROIS.map(h => [rosto(h, false), rosto(h, true)]);

function capuz(m, cor, bor, r = 0.66) {
  const w = 0.98; // meia abertura
  m.add(new THREE.SphereGeometry(1, 28, 16, Math.PI / 2 + w, Math.PI * 2 - 2 * w), cor, 0, 0.06, -0.04, r, r * 0.98, r);
  m.add(new THREE.SphereGeometry(0.97, 28, 16, Math.PI / 2 + w, Math.PI * 2 - 2 * w).scale(-1, 1, 1), 0x2b2335, 0, 0.06, -0.04, -r, r * 0.98, r);
  for (const s of [-1, 1]) m.add(tubo(Array.from({ length: 13 }, (_, i) => { const t = 0.06 + i / 12 * 2.75; return [s * Math.sin(w) * Math.sin(t) * r, 0.06 + Math.cos(t) * r * 0.98, -0.04 + Math.cos(w) * Math.sin(t) * r]; }), 0.05), bor);
  m.add(mecha([0, 0.52, -0.2], [0, 0.86, -0.4], [0, 0.7, -0.85], 0.34, 1), cor);
}

// cabeça com raio ~0,55, centro na origem
export function criarCabeca(i) {
  const h = HEROIS[i], m = new Malha(false), c = h.cab, M = (p, q, r, e, z) => m.add(mecha(p, q, r, e, z), c);
  m.add(b, h.pele, 0, 0, 0, 0.56, 0.5, 0.5);
  if (i !== 1 && i !== 5) for (const s of [-1, 1]) m.add(b, h.pele, s * 0.56, -0.06, -0.02, 0.1, 0.13, 0.07, 0, 0, -s * 0.2);
  if (i === 0) {
    m.add(b, c, 0, 0.13, -0.1, 0.6, 0.47, 0.52);
    for (const [a, q, r, e] of [
      [[-0.3, 0.3, 0], [-0.7, 0.65, 0], [-0.98, 0.42, -0.05], 0.24], [[-0.15, 0.45, 0], [-0.5, 1.05, -0.05], [-0.92, 0.95, -0.1], 0.26], [[0.02, 0.48, 0], [-0.1, 1.2, -0.05], [-0.52, 1.35, -0.1], 0.27],
      [[0.2, 0.45, 0], [0.35, 1.0, -0.05], [0.14, 1.25, -0.1], 0.25], [[0.35, 0.35, 0], [0.7, 0.8, -0.05], [0.72, 1.0, -0.1], 0.2], [[-0.42, 0.1, -0.1], [-0.85, 0.2, -0.1], [-0.92, -0.05, -0.12], 0.18], [[0.42, 0.2, -0.05], [0.8, 0.3, -0.1], [0.84, 0.05, -0.1], 0.17],
      [[-0.1, 0.4, 0.3], [-0.45, 0.35, 0.55], [-0.58, 0.02, 0.36], 0.16], [[0, 0.42, 0.32], [-0.2, 0.3, 0.66], [-0.3, 0.12, 0.5], 0.16], [[0.1, 0.42, 0.32], [0.1, 0.3, 0.68], [0.03, 0.13, 0.55], 0.15], [[0.15, 0.42, 0.3], [0.45, 0.35, 0.55], [0.52, 0.05, 0.38], 0.16], [[0, 0.3, -0.4], [0.1, 0.3, -0.85], [0, -0.05, -0.9], 0.3]]) M(a, q, r, e);
  } else if (i === 1) {
    capuz(m, 0x474052, 0x8a4fd6);
    M([-0.05, 0.42, 0.25], [-0.3, 0.36, 0.6], [-0.42, 0.08, 0.42], 0.15); M([0.02, 0.43, 0.28], [-0.05, 0.32, 0.68], [-0.14, 0.12, 0.54], 0.15); M([0.1, 0.42, 0.26], [0.35, 0.36, 0.6], [0.38, 0.06, 0.44], 0.16);
    m.add(new THREE.SphereGeometry(1, 20, 10, Math.PI / 2 - 1.15, 2.3, 1.78, 1.0), 0x7a3fc4, 0, 0, 0.012, 0.575, 0.515, 0.515);
  } else if (i === 2) {
    m.add(b, c, 0, 0.12, -0.1, 0.6, 0.48, 0.52);
    M([0.05, 0.45, 0.28], [-0.45, 0.42, 0.66], [-0.55, -0.1, 0.34], 0.19); M([0.08, 0.45, 0.3], [-0.1, 0.32, 0.7], [-0.28, 0.1, 0.52], 0.16); M([0.1, 0.45, 0.28], [0.52, 0.42, 0.56], [0.54, -0.1, 0.34], 0.19);
    for (const s of [-1, 1]) M([s * 0.5, 0.1, 0.12], [s * 0.72, -0.4, 0.2], [s * 0.5, -0.8, 0.22], 0.15);
    m.add(G.anel, OURO, 0.2, 0.62, -0.12, 0.14, 0.14, 0.3, 1.2, 0.35); M([0.2, 0.56, -0.12], [0.95, 1.35, -0.2], [1.15, 0.0, -0.2], 0.33, 0.8); M([0.25, 0.6, -0.12], [1.05, 1.0, -0.15], [0.86, -0.15, -0.15], 0.24, 0.8);
  } else if (i === 3) {
    for (const [x, y, z, r] of [[0, 0.3, -0.15, 0.46], [-0.4, 0.2, -0.08, 0.27], [0.4, 0.2, -0.08, 0.27], [-0.5, -0.05, -0.15, 0.2], [0.5, -0.05, -0.15, 0.2], [0, 0, -0.35, 0.42]]) m.add(b, c, x, y, z, r);
    for (const [x, e] of [[-0.36, 0.14], [-0.14, 0.15], [0.1, 0.15], [0.33, 0.14]]) M([x, 0.36, 0.28], [x - 0.02, 0.3, 0.58], [x - 0.12, 0.1, 0.5 - Math.abs(x) * 0.25], e);
    m.add(G.anel, COURO, 0, 0.34, -0.02, 0.5, 0.5, 0.5, Math.PI / 2 - 0.25);
    for (const s of [-1, 1]) m.add(G.cil, OURO, s * 0.21, 0.46, 0.4, 0.19, 0.16, 0.19, Math.PI / 2 - 0.45).add(G.cil, 0x9ff3ff, s * 0.21, 0.485, 0.45, 0.135, 0.15, 0.135, Math.PI / 2 - 0.45).add(bb, 0xffffff, s * 0.21 - 0.05, 0.545, 0.51, 0.035);
  } else if (i === 4) {
    m.add(b, c, 0, 0.1, -0.1, 0.6, 0.47, 0.52);
    for (const s of [-1, 1]) for (const [y, z, l] of [[0.1, 0.18, 0.2], [0.05, 0, 0.32], [0, -0.22, 0.3]]) { M([s * 0.45, y, z], [s * 1.0, -0.4, z + 0.05], [s * 0.5, -0.75 - l, z], 0.24); }
    M([0, 0.1, -0.4], [0, -0.5, -0.8], [0.1, -1.1, -0.45], 0.42); M([0.1, 0.42, 0.28], [-0.4, 0.4, 0.66], [-0.52, 0.02, 0.38], 0.19); M([0.1, 0.42, 0.28], [0.05, 0.3, 0.7], [-0.12, 0.14, 0.54], 0.15); M([0.1, 0.42, 0.28], [0.48, 0.38, 0.6], [0.52, 0, 0.38], 0.18);
    m.add(b, 0x4a45c8, 0, 0.42, -0.06, 1.0, 0.09, 0.88, 0.1, 0, 0.16).add(new THREE.TorusGeometry(1, 0.04, 6, 32), OURO, 0, 0.42, -0.06, 0.98, 0.86, 0.9, Math.PI / 2 + 0.1, 0.16, 0);
    m.add(G.tronco, 0x4a45c8, -0.03, 0.66, -0.08, 0.56, 0.5, 0.52, 0, 0, 0.16).add(G.cil, OURO, -0.01, 0.53, -0.08, 0.56, 0.12, 0.53, 0, 0, 0.16).add(mecha([-0.08, 0.82, -0.08], [-0.2, 1.4, -0.1], [-0.85, 1.2, -0.1], 0.46, 1), 0x6a4be0);
    m.add(b, OURO, 0.03, 0.6, 0.47, 0.14, 0.14, 0.05).add(b, 0xffe89a, 0.03, 0.6, 0.5, 0.07, 0.07, 0.05);
  } else {
    capuz(m, 0x4fae3a, 0x9be04a); m.add(b, 0xa5e34f, 0.1, 0.66, 0.3, 0.13, 0.05, 0.2, 0.7, 0.5).add(b, 0xa5e34f, -0.06, 0.68, 0.28, 0.13, 0.05, 0.18, 0.7, -0.6);
    M([-0.02, 0.42, 0.26], [-0.45, 0.4, 0.6], [-0.5, -0.12, 0.36], 0.17); M([0, 0.43, 0.28], [-0.1, 0.32, 0.7], [-0.2, 0.1, 0.54], 0.15); M([0.06, 0.42, 0.26], [0.45, 0.4, 0.6], [0.5, -0.12, 0.36], 0.17);
    for (const s of [-1, 1]) M([s * 0.42, 0.05, 0.22], [s * 0.6, -0.35, 0.36], [s * 0.42, -0.72, 0.3], 0.12);
  }
  const g = new THREE.Group(), cm = m.mesh(); cm.receiveShadow = false; g.add(cm);
  const f = new THREE.Mesh(gRosto, mats[i][0]); f.scale.set(0.572, 0.512, 0.514); f.renderOrder = 2; g.add(f);
  g.userData.pisca = v => { f.material = mats[i][v ? 1 : 0]; };
  if (i === 1) f.position.y = 0.03;
  return g;
}

// arma com o punho na origem
export function criarArma(i) {
  const m = new Malha(false);
  if (i === 0) m.add(G.cil, COURO, 0, 0, 0, 0.05, 0.26, 0.05).add(bloco(-0.24, 0.24, 0.12, 0.22, -0.07, 0.07, 0.04), OURO).add(b, 0x35d6b4, 0, 0.17, 0.08, 0.05).add(bb, OURO, 0, -0.16, 0, 0.07).add(bloco(-0.13, 0.13, 0.2, 0.95, -0.035, 0.035, 0.03), 0xeef3fa).add(G.cone, 0xeef3fa, 0, 1.06, 0, 0.17, 0.26, 0.045).add(bloco(-0.03, 0.03, 0.24, 0.9, -0.05, 0.05, 0.015), OURO);
  if (i === 1) m.add(G.cil, 0x3b3346, 0, 0, 0, 0.045, 0.2, 0.045).add(bloco(-0.12, 0.12, 0.09, 0.15, -0.05, 0.05, 0.025), 0x8a4fd6).add(G.cone, 0xd9b3ff, 0, 0.42, 0, 0.1, 0.56, 0.04);
  if (i === 2) { // escudo
    const s = new THREE.Shape(); s.moveTo(0, 0.55); s.quadraticCurveTo(0.25, 0.42, 0.46, 0.42); s.quadraticCurveTo(0.5, -0.2, 0, -0.6); s.quadraticCurveTo(-0.5, -0.2, -0.46, 0.42); s.quadraticCurveTo(-0.25, 0.42, 0, 0.55);
    const e = d => new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
    m.add(e(0.06), OURO, 0, 0, 0.1).add(e(0.06), 0x2f49b8, 0, 0, 0.15, 0.82, 0.82, 1);
    for (const r of [0, 1, 2, 3]) m.add(G.cone, 0xffd45c, Math.sin(r * 1.571) * 0.16, 0.02 + Math.cos(r * 1.571) * 0.16, 0.26, 0.09, 0.34, 0.03, 0, 0, -r * 1.571);
  }
  if (i === 3) m.add(G.cil, COURO, 0, 0.25, 0, 0.055, 1.0, 0.055).add(bloco(-0.42, 0.42, 0.68, 1.12, -0.22, 0.22, 0.07), 0x9aa3b5).add(bloco(-0.5, -0.32, 0.64, 1.16, -0.26, 0.26, 0.06), ACO).add(bloco(0.32, 0.5, 0.64, 1.16, -0.26, 0.26, 0.06), ACO).add(bloco(-0.31, -0.25, 0.66, 1.14, -0.24, 0.24, 0.02), OURO).add(bloco(0.25, 0.31, 0.66, 1.14, -0.24, 0.24, 0.02), OURO).add(G.anel, OURO, 0, 0.9, 0.23, 0.11, 0.11, 0.2).add(G.cil, OURO, 0, 1.17, 0, 0.09, 0.12, 0.09);
  if (i === 4) { m.add(G.cil, 0x8a5136, 0, 0.2, 0, 0.045, 1.4, 0.045).add(G.cil, OURO, 0, 0.88, 0, 0.09, 0.12, 0.09).add(new THREE.OctahedronGeometry(1), 0xe07bff, 0, 1.24, 0, 0.17, 0.25, 0.17); for (const s of [-1, 1]) m.add(mecha([0, 0.92, 0], [s * 0.42, 0.98, 0], [s * 0.26, 1.36, 0], 0.09, 1), OURO); }
  if (i === 5) m.add(tubo([[-0.22, 0.78, 0], [0.06, 0.6, 0], [0.12, 0.22, 0], [0, 0, 0], [0.12, -0.22, 0], [0.06, -0.6, 0], [-0.22, -0.78, 0]], 0.05), 0xd8963a).add(bb, 0xa5e34f, 0.1, 0.5, 0, 0.1, 0.16, 0.07).add(bb, 0xa5e34f, 0.1, -0.5, 0, 0.1, 0.16, 0.07).add(G.cil, 0xffffff, -0.22, 0, 0, 0.012, 1.55, 0.012);
  return m.mesh();
}

const ROUPA = [[0xf3ead9, 0x3b3440], [0x4f4660, 0x37313f], [ACO, 0x5b6377], [0xe98a2f, 0x6b4326], [0x4a55d8, 0xffd4b8], [0x3f8f3a, 0xe6bd90]], CAPA = [0xd8342c, 0x5a3f86, 0, 0, 0x4a45c8, 0x4fae3a];
// boneco completo (pés na origem, ~1,75 de altura)
export function criarHeroi(i) {
  const h = HEROIS[i], g = new THREE.Group(), m = new Malha(false), [cr, cp] = ROUPA[i], gordo = i === 3 ? 1.2 : 1;
  for (const s of [-1, 1]) m.add(G.caps, cp, s * 0.14 * gordo, 0.3, 0, 0.1 * gordo, 0.14, 0.1).add(G.tronco, h.bota, s * 0.15 * gordo, 0.16, 0, 0.13, 0.22, 0.13).add(b, h.bota, s * 0.16 * gordo, 0.07, 0.06, 0.14, 0.09, 0.2).add(G.cil, i === 1 ? 0x8a7fa0 : OURO, s * 0.15 * gordo, 0.27, 0, 0.125, 0.05, 0.125);
  m.add(G.tronco, cr, 0, 0.6, 0, 0.29 * gordo, 0.42, 0.22 * gordo).add(b, cr, 0, 0.76, 0, 0.23 * gordo, 0.12, 0.18);
  m.add(G.cil, COURO, 0, 0.47, 0, 0.29 * gordo, 0.09, 0.23 * gordo).add(bloco(-0.07, 0.07, 0.42, 0.53, 0.2 * gordo, 0.27 * gordo, 0.02), OURO);
  if (i === 0) m.add(b, 0xe8382e, 0, 0.8, 0.02, 0.27, 0.1, 0.23).add(mecha([-0.2, 0.8, 0.15], [0, 0.7, 0.35], [0.24, 0.5, 0.2], 0.09), 0xe8382e);
  if (i === 1) m.add(b, 0x5a3f86, 0, 0.8, 0, 0.3, 0.1, 0.25).add(bloco(-0.05, 0.05, 0.62, 0.72, 0.16, 0.24, 0.03), ACO, 0, 0, 0);
  if (i === 2) { for (const s of [-1, 1]) m.add(b, ACO, s * 0.31, 0.77, 0, 0.16, 0.14, 0.16); m.add(bloco(-0.12, 0.12, 0.14, 0.46, 0.2, 0.26, 0.02), 0x2f49b8).add(b, OURO, 0, 0.7, 0.17, 0.08, 0.1, 0.05).add(b, OURO, 0, 0.29, 0.26, 0.05, 0.08, 0.02); }
  if (i === 3) { for (const s of [-1, 1]) m.add(bloco(s * 0.15 - 0.04, s * 0.15 + 0.04, 0.5, 0.86, 0.12, 0.26, 0.03), 0x5d3b22).add(bloco(s * 0.27 - 0.08, s * 0.27 + 0.08, 0.34, 0.5, 0.1, 0.28, 0.03), COURO); }
  if (i === 4) m.add(G.tronco, 0xfff4e4, 0, 0.36, 0, 0.33, 0.2, 0.28).add(b, OURO, 0, 0.76, 0.17, 0.07).add(bb, 0xe858b8, -0.24, 0.42, 0.2, 0.08);
  if (i === 5) { m.add(G.tronco, 0x3f8f3a, 0, 0.36, 0, 0.36, 0.18, 0.29).add(G.cil, COURO, -0.26, 0.62, -0.22, 0.1, 0.42, 0.1, 0, 0, 0.5); for (const d of [-0.05, 0.02, 0.08]) m.add(bb, 0xfff1d8, -0.42 + d, 0.9 + d, -0.22, 0.05, 0.11, 0.05, 0, 0, 0.5); }
  if (CAPA[i]) { const k = new THREE.CylinderGeometry(0.24, 0.62, 0.72, 20, 3, true, Math.PI / 2 + 0.3, Math.PI - 0.6), kp = k.attributes.position; for (let q = 0; q < kp.count; q++) if (kp.getY(q) < -0.3) kp.setY(q, kp.getY(q) + Math.abs(Math.sin(kp.getX(q) * 14)) * 0.08); m.add(k, CAPA[i], 0, 0.5, 0).add(k.clone().scale(-0.97, 1, 0.97), new THREE.Color(CAPA[i]).multiplyScalar(0.6), 0, 0.5, 0); }
  g.add(m.mesh());
  const cab = criarCabeca(i); cab.position.y = 1.24; g.add(cab);
  const bracos = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * 0.27 * gordo, 0.74, 0); a.add(new Malha(false).add(G.caps, i === 4 ? 0xfff4e4 : i === 5 ? h.pele : cr, s * 0.1, 0, 0, 0.075, 0.12, 0.075, 0, 0, Math.PI / 2).add(G.cil, i === 2 ? ACO : COURO, s * 0.25, 0, 0, 0.09, 0.15, 0.09, 0, 0, Math.PI / 2).add(b, i === 4 ? h.pele : i === 2 ? 0x7c879b : COURO, s * 0.38, 0, 0, 0.1).mesh()); g.add(a); return a; });
  const arma = criarArma(i); arma.position.set(i === 2 ? 0.4 : 0.38, 0, 0.04); arma.scale.setScalar(0.85); bracos[1].add(arma);
  if (i === 1) { const o = criarArma(1); o.position.set(-0.38, 0, 0.04); o.scale.setScalar(0.85); bracos[0].add(o); }
  // guarda-chuva para seguir voando
  const u = new Malha(false).add(G.cil, 0xfff2dc, 0, 0.55, 0, 0.03, 1.5, 0.03).add(G.meia, h.massa, 0, 1.2, 0, 0.95, 0.45, 0.95);
  for (let k = 0; k < 10; k++) u.add(bb, 0xffffff, Math.cos(k * 0.628) * 0.92, 1.2, Math.sin(k * 0.628) * 0.92, 0.1);
  const guarda = u.mesh(); guarda.position.set(-0.62, 1.0, 0); guarda.rotation.z = 0.12; g.add(guarda);
  const o = { g, i, nome: h.nome, f: i * 1.7, arma, atualizar(dt, modo) { // 0 parado, 1 voando, 2 festa
    o.f += dt; guarda.visible = modo === 1; const w = Math.sin(o.f * (modo === 2 ? 9 : 3));
    bracos[0].rotation.z = modo === 1 ? -0.85 : modo === 2 ? -0.7 + w * 0.4 : i === 4 ? -0.1 + w * 0.15 : 0.95 + w * 0.05;
    bracos[1].rotation.z = i === 2 ? -0.7 + w * 0.06 : modo === 2 ? 0.7 + w * 0.4 : i === 0 || i === 1 ? -0.8 + w * 0.05 : i === 5 ? 0 : 0.75 + w * 0.08;
    arma.rotation.z = -bracos[1].rotation.z + (i === 0 || i === 1 ? -2.3 : 0); cab.rotation.z = Math.sin(o.f * (modo === 2 ? 4.5 : 1.6)) * (modo === 2 ? 0.14 : 0.04);
    cab.userData.pisca(o.f % 3.4 < 0.12); g.children[0].scale.y = 1 + Math.sin(o.f * 3) * 0.012;
  } };
  return o;
}
