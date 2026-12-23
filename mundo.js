// Cenário: terreno, decoração por bioma, gata gigante no centro do anel, moldes e portas.
import { THREE, G, R, Malha, bloco, curva, por, sorteio, toon, toonCores, traco, contorno, neblina } from './base.js';
import { SOLIDOS, MOVEIS, PORTAS, AGUA, BOTOES, FORMAS, BIOMAS, PONTOS, biomaEm } from './nivel.js';

const alturaEm = x => { let y = -9; for (const s of SOLIDOS) if (!s.teto && x >= s.x0 && x <= s.x1) y = Math.max(y, s.y1); return y; };
export { alturaEm };

const plantas = [
  (m, x, y, z, e, r) => { // árvore de bolas
    const c = [0x2fae62, 0x7fdc5a, 0xff8fb0][r() * 3 | 0];
    m.add(G.tronco, 0x8a5136, x, y + e * 0.7, z, e * 0.2, e * 1.5, e * 0.2);
    m.add(G.bola, c, x, y + e * 1.9, z, e * 0.85); m.add(G.bola, c, x - e * 0.6, y + e * 1.5, z + e * 0.1, e * 0.55); m.add(G.bola, c, x + e * 0.62, y + e * 1.55, z, e * 0.5);
  },
  (m, x, y, z, e, r) => { // coral
    const c = [0xff7f9e, 0xffc64a, 0xff9a62][r() * 3 | 0];
    m.add(G.caps, c, x, y + e * 0.8, z, e * 0.22, e * 0.8, e * 0.22);
    for (const s of [-1, 1]) { m.add(G.caps, c, x + s * e * 0.45, y + e * (0.9 + r() * 0.4), z, e * 0.16, e * 0.4, e * 0.16, 0, 0, -s * 0.6); m.add(G.bolinha, 0xfff3d6, x + s * e * 0.75, y + e * 1.55, z, e * 0.2); }
    m.add(G.bolinha, 0xfff3d6, x, y + e * 2.05, z, e * 0.27);
  },
  (m, x, y, z, e, r) => { // cacto chibi
    const c = r() < 0.5 ? 0x3fa98a : 0x57c07a;
    m.add(G.caps, c, x, y + e * 0.9, z, e * 0.42, e * 0.75, e * 0.42);
    m.add(G.caps, c, x + e * 0.65, y + e * 1.15, z, e * 0.17, e * 0.3, e * 0.17); m.add(G.caps, c, x - e * 0.62, y + e * 0.9, z, e * 0.15, e * 0.25, e * 0.15);
    m.add(G.bolinha, 0xff5f9a, x, y + e * 2.05, z, e * 0.24);
  },
  (m, x, y, z, e, r) => { // pirulito
    const c = [0xff6fa8, 0x55d6e8, 0xffd24a][r() * 3 | 0];
    m.add(G.cil, 0xfff4ea, x, y + e, z, e * 0.09, e * 2, e * 0.09);
    m.add(G.cil, c, x, y + e * 2.4, z, e * 0.8, e * 0.32, e * 0.8, Math.PI / 2); m.add(G.anel, 0xffffff, x, y + e * 2.4, z + e * 0.14, e * 0.45, e * 0.45, e * 0.3);
  }
];

export function criarMundo(cena) {
  const M = { solidos: SOLIDOS.map(s => ({ ...s })), portas: [], botoes: [], bandeiras: [] };
  const r = sorteio(77);
  const anel = new THREE.Group(); cena.add(anel);

  // --- terreno, um pedaço por bioma
  BIOMAS.forEach((b, bi) => {
    const m = new Malha(), dentro = x => x >= b.x0 && x < b.x1;
    for (const s of SOLIDOS) {
      const meio = (s.x0 + s.x1) / 2; if (!dentro(meio)) continue;
      if (s.prego) {
        m.add(bloco(s.x0, s.x1, s.y0, s.y1, -2.2, 1.9), 0x5b4a6b);
        for (let x = s.x0 + 0.3; x < s.x1; x += 0.55) for (let z = -1.6; z < 1.8; z += 0.8) m.add(G.cone, 0xe9eef7, x + (Math.round(z * 1.25) % 2) * 0.25, s.y1 + 0.24, z, 0.16, 0.6, 0.16);
        continue;
      }
      m.add(bloco(s.x0, s.x1, s.y0, s.y1 - 0.12, -2.2, 1.9), b.terra);
      m.add(bloco(s.x0 - 0.08, s.x1 + 0.08, s.y1 - 0.55, s.y1, -2.4, 2.1, 0.24), b.topo);
      // cobertura escorrendo na frente
      for (let x = s.x0 + 0.6; x < s.x1 - 0.4; x += 0.75 + r() * 0.5) m.add(G.bolinha, b.topo, x, s.y1 - 0.62, 1.92, 0.34 + r() * 0.14, 0.26 + r() * 0.26, 0.15);
      // pedrinhas na parede da frente
      for (let x = s.x0 + 1; x < s.x1 - 0.8; x += 1.7 + r() * 2) m.add(G.bolinha, new THREE.Color(b.terra).multiplyScalar(r() < 0.5 ? 0.78 : 1.18), x, s.y1 - 1.5 - r() * Math.min(3.5, s.y1 - s.y0 - 2), 1.88, 0.25 + r() * 0.3, 0.16 + r() * 0.12, 0.1);
      if (s.teto) continue;
      for (let x = s.x0 + 0.5; x < s.x1 - 0.3; x += 0.7 + r() * 1.3) {
        const z = r() < 0.4 ? 1.55 : -1.9 + r() * 0.5, t = r();
        if (SOLIDOS.some(o => o.teto && x > o.x0 - 0.4 && x < o.x1 + 0.4)) continue;
        if (t < 0.45) for (const d of [-0.12, 0, 0.12]) m.add(G.cone, b.topo, x + d, s.y1 + 0.13, z, 0.07, 0.34, 0.07, 0, 0, -d * 3);
        else if (t < 0.8) { m.add(G.cil, 0x3f9e5a, x, s.y1 + 0.16, z, 0.03, 0.34, 0.03); const c = [0xffffff, 0xff7fb0, 0xffd84d, 0x8fd0ff][r() * 4 | 0]; for (let k = 0; k < 5; k++) m.add(G.bolinha, c, x + Math.cos(k * 1.257) * 0.1, s.y1 + 0.38 + Math.sin(k * 1.257) * 0.1, z, 0.075); m.add(G.bolinha, 0xffb52e, x, s.y1 + 0.38, z + 0.05, 0.065); }
        else if (z < 0) { m.add(G.cil, 0xfff1df, x, s.y1 + 0.2, z, 0.12, 0.4, 0.12); m.add(G.meia, bi === 3 ? 0x5fd8ee : 0xff5b5b, x, s.y1 + 0.36, z, 0.32, 0.27, 0.32); m.add(G.bolinha, 0xffffff, x + 0.1, s.y1 + 0.55, z + 0.18, 0.06); }
      }
    }
    // colinas de trás (para dentro do anel)
    for (let x = Math.max(b.x0, -12); x < Math.min(b.x1, 264); x += 5.5) {
      const y = Math.min(alturaEm(x), alturaEm(x + 2)), z = -7 - r() * 4, l = 4 + r() * 2.2, a = 2.6 + r() * 2.2, base = y - 3.4;
      m.add(G.bola, new THREE.Color(b.topo).multiplyScalar(0.8 + r() * 0.14), x, base, z, l, a, 3.2);
      plantas[bi](m, x + r() * 2 - 1, base + a * 0.95, z, 1.1 + r() * 0.9, r);
      if (r() < 0.6) plantas[bi](m, x + 2.6, base + a * 0.7, z + 0.6, 0.8 + r() * 0.5, r);
    }
    anel.add(m.mesh());
  });
  // paredes de fundo das partes fechadas
  const f = new Malha();
  for (const [x0, x1, y0, y1, c] of [[20, 30, 3, 5.4, 0x9a5638], [94, 112.4, -5.4, -1.5, 0x2f5795], [155.5, 168.4, -5.4, 11, 0x8b2f56], [66.4, 70.6, -6, 0, 0x2f5795]]) f.add(bloco(x0, x1, y0, y1, -2.7, -2.1, 0.1), c);
  anel.add(f.mesh(null));

  // --- lagoa
  const am = new THREE.MeshBasicMaterial({ color: 0x3cc4f5, transparent: true, opacity: 0.42, depthWrite: false });
  const ag = new Malha().add(bloco(AGUA.x0, AGUA.x1, -5.3, AGUA.y, -2.2, 1.8, 0.05), 0xffffff);
  const agua = new THREE.Mesh(ag.geo(), am); agua.renderOrder = 5; anel.add(agua);
  const es = new Malha(); for (let x = AGUA.x0 + 0.6; x < AGUA.x1 - 0.5; x += 1.3) if (x < 66.4 || x > 70.4) es.add(G.caps, 0xffffff, x, AGUA.y, 1.75 - (x % 2), 0.09, 0.26, 0.09, 0, 0, Math.PI / 2);
  M.espuma = es.mesh(null, false); anel.add(M.espuma);

  // --- peças móveis
  M.moveis = MOVEIS.map(d => {
    const s = { ...d }, m = new Malha(), b = biomaEm((s.x0 + s.x1) / 2);
    if (s.tipo === 'racha') {
      m.add(bloco(s.x0 + 0.04, s.x1 - 0.04, s.y0, s.y1, -2.2, 1.9, 0.2), 0xf2d9a0);
      for (let k = 0; k < 9; k++) m.add(G.caps, 0x5b3a35, s.x0 + 0.6 + (k % 3) * 1.05 + r() * 0.3, s.y1, -1.4 + (k / 3 | 0) * 1.3, 0.05, 0.36, 0.03, Math.PI / 2, r() * 3);
      for (let k = 0; k < 5; k++) m.add(G.caps, 0x5b3a35, s.x0 + 0.5 + k * 0.62, s.y1 - 0.35, 1.9, 0.045, 0.22, 0.04, 0, 0, k % 2 ? 0.7 : -0.7);
    } else if (s.tipo === 'tijolo') {
      for (let y = s.y0, k = 0; y < s.y1 - 0.1; y += 1, k++) for (let z = -2.2; z < 1.8; z += 1.35) m.add(bloco(s.x0, s.x1, y + 0.04, y + 0.98, z + (k % 2) * 0.1, z + 1.3 + (k % 2) * 0.1, 0.14), k % 2 ? 0xffc773 : 0xf7a94f);
    } else {
      m.add(bloco(s.x0 + 0.05, s.x1 - 0.05, s.y0, s.y1, -1.7, 1.5, 0.22), s.i % 2 ? 0xffa8cf : 0xfff0dc);
      m.add(bloco(s.x0 + 0.05, s.x1 - 0.05, s.y0 - 0.25, s.y0 + 0.2, -1.6, 1.4, 0.2), 0xb46a3c);
    }
    s.mesh = m.mesh(); anel.add(s.mesh); M.solidos.push(s); return s;
  });

  // --- moldes, portas e bolhas
  const claro = toon({ color: 0xfff2dc }), escuro = toon({ color: 0x5a3560 }), cheio = toon({ color: 0xffcf2e, emissive: 0x7a4a00 });
  PORTAS.forEach((p, i) => {
    const cor = [0xff5d86, 0xffa62b, 0x4fb4ff, 0xb46bff][i];
    const g = new THREE.Group(); por(g, p.x, p.y, -1.75); anel.add(g);
    const tb = new Malha(false).add(bloco(-2.5, 2.5, 0, 5, -0.4, 0.2, 0.3), 0xfff2dc).add(bloco(-2.9, 2.9, -0.2, 0.35, -0.6, 0.5, 0.2), cor);
    tb.add(G.bola, cor, -2.35, 5, 0, 0.36).add(G.bola, cor, 2.35, 5, 0, 0.36);
    g.add(tb.mesh());
    const pts = FORMAS[p.forma].map(q => new THREE.Vector2(q[0], q[1])), sh = new THREE.Shape(pts);
    const furo = new THREE.Mesh(new THREE.ShapeGeometry(sh), escuro); furo.position.set(0, 2.65, 0.22); g.add(furo);
    const cv = new THREE.CatmullRomCurve3(pts.slice(0, -1).map(q => new THREE.Vector3(q.x, q.y, 0)), true, 'catmullrom', p.forma === 'estrela' ? 0.02 : 0.3);
    const aro = new THREE.Mesh(new THREE.TubeGeometry(cv, 120, 0.09, 6, true), toon({ color: cor })); aro.position.copy(furo.position); g.add(aro);
    const ench = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelSize: 0.08, bevelThickness: 0.12, bevelSegments: 3 }), cheio);
    ench.position.copy(furo.position); ench.visible = false; ench.add(new THREE.Mesh(ench.geometry, traco)); g.add(ench);
    // porta
    const pm = new Malha(false).add(bloco(-0.5, 0.5, 0, 4.2, -2, 1.7, 0.35), cor).add(bloco(-0.62, 0.62, 3.8, 4.5, -2.2, 1.9, 0.3), 0xfff2dc);
    for (const y of [1, 2.4]) pm.add(bloco(-0.56, 0.56, y, y + 0.3, -2.05, 1.75, 0.12), 0xfff2dc);
    const porta = pm.mesh(); por(porta, p.porta, p.y); anel.add(porta);
    const bolha = new THREE.Mesh(G.bola, new THREE.MeshBasicMaterial({ color: 0xc8f4ff, transparent: true, opacity: 0.35, depthWrite: false })); bolha.scale.setScalar(1.35); bolha.renderOrder = 6; anel.add(bolha);
    const sol = { x0: p.porta - 0.55, x1: p.porta + 0.55, y0: p.y, y1: p.y + 14, tipo: 'porta' };
    M.solidos.push(sol); M.portas.push({ ...p, i, g, ench, aro, mesh: porta, bolha, sol, aberta: false, t: 0 });
  });

  // --- botões de costura para colecionar
  const bm = new Malha(false).add(G.cil, 0xffffff, 0, 0, 0, 0.3, 0.12, 0.3, Math.PI / 2).add(G.anel, 0xffffff, 0, 0, 0, 0.27, 0.27, 0.42);
  for (const [a, b] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) bm.add(G.bolinha, 0x6b3a5e, a * 0.08, b * 0.08, 0, 0.045, 0.045, 0.09);
  const bg = bm.geo(); M.bi = new THREE.InstancedMesh(bg, toonCores, BOTOES.length); M.bl = new THREE.InstancedMesh(bg, traco, BOTOES.length); M.bl.instanceMatrix = M.bi.instanceMatrix;
  M.bi.frustumCulled = M.bl.frustumCulled = false; M.bi.castShadow = true; cena.add(M.bi, M.bl);
  BOTOES.forEach(([x, y], i) => { M.botoes.push({ x, y, pego: false, s: 1 }); M.bi.setColorAt(i, new THREE.Color([0xff6b9a, 0x3fc6f0, 0xff9b38, 0x9b7bff][i % 4])); });

  // --- bandeirinhas de retorno
  PONTOS.forEach((x, i) => {
    if (!i) return;
    const m = new Malha(false).add(G.cil, 0xfff2dc, 0, 0.7, 0, 0.05, 1.4, 0.05).add(G.cone, 0xff5d86, 0.3, 1.2, 0, 0.22, 0.6, 0.06, 0, 0, -Math.PI / 2).add(G.bolinha, 0xffcf2e, 0, 1.45, 0, 0.1).mesh();
    por(m, x, alturaEm(x), -1.5); m.scale.setScalar(0.6); anel.add(m); M.bandeiras[i] = m;
  });

  // --- palco da festa
  const pl = new Malha();
  for (const [z0, z1, y, c] of [[-4.4, -2.3, -0.3, 0xff8fbf], [-6.4, -4.2, 0.5, 0x8fd8ff], [-8.4, -6.2, 1.3, 0xffd76a]]) { pl.add(bloco(242, 260, -10, y, z0, z1, 0.25), c); for (let x = 243; x < 260; x += 1) pl.add(G.bolinha, 0xffffff, x, y - 0.25, z1, 0.13); }
  for (const x of [241.5, 260.5]) { pl.add(G.cil, 0xfff2dc, x, 3, -3, 0.2, 9, 0.2); pl.add(G.bola, 0xffcf2e, x, 7.7, -3, 0.5); }
  for (let k = 0; k <= 18; k++) { const t = k / 18; pl.add(G.cone, [0xff5d86, 0xffcf2e, 0x4fd0f0, 0x8fe07a][k % 4], 241.5 + 19 * t, 7.2 - 8 * t * (1 - t), -2.9, 0.4, 0.8, 0.08, Math.PI); }
  anel.add(pl.mesh());

  // --- gata gigante no meio do anel
  const gata = new THREE.Group(); cena.add(gata); gata.position.y = -6; M.gata = gata;
  const crm = 0xfff1dc, lar = 0xffa652, cz = 0x8a6a7a, gm = new Malha(false);
  gm.add(G.bola, 0xff6f91, 0, -7, 0, 25, 6, 25).add(G.anel, 0xffcf2e, 0, -6.4, 0, 24.6, 24.6, 6, Math.PI / 2);
  gm.add(G.bola, crm, 0, 4, -1, 16, 10.5, 14).add(G.bola, lar, -5, 8, -4, 11.5, 7.6, 10.6).add(G.bola, cz, 9, 6, -5, 7.5, 6.4, 8.4);
  for (const s of [-1, 1]) gm.add(G.bola, crm, s * 6, -2, 12, 3.6, 2.6, 4.2);
  gm.add(G.caps, lar, 15, -1, 6, 2.2, 5, 2.2, 0.4, 0, 1.2);
  gata.add(gm.mesh(contorno(1.6), false));
  const cab = new THREE.Group(); cab.position.set(0, 14, 8); gata.add(cab); M.cabeca = cab;
  const cm = new Malha(false).add(G.bola, crm, 0, 0, 0, 11, 9, 9).add(G.bola, lar, -5.4, 4.2, -0.6, 6, 5.2, 7.4).add(G.bola, cz, 5.8, 4.3, -0.6, 5.6, 5, 7.2);
  for (const s of [-1, 1]) {
    cm.add(G.cone, s < 0 ? lar : cz, s * 7, 9, 0, 3.4, 6.5, 2.4, 0, 0, -s * 0.35).add(G.cone, 0xffa3b8, s * 6.9, 8.4, 1.2, 2, 4.4, 1.6, 0, 0, -s * 0.35);
    cm.add(G.bola, 0xffa3b8, s * 6.6, -2.6, 6.2, 1.7, 1.1, 0.8, 0, s * 0.7).add(G.arco, 0x4a2a45, s * 0.95, -2.7, 8.75, 0.95, 0.95, 1.2, 0, 0, Math.PI);
    for (const k of [0, 1]) cm.add(G.caps, 0x4a2a45, s * 10.4, -1.6 - k * 1.5, 4.6, 0.11, 1.9, 0.11, 0, 0, Math.PI / 2 + s * (0.12 - k * 0.25));
  }
  cm.add(G.bola, 0xff7f9c, 0, -1.6, 9, 0.9, 0.6, 0.5); cab.add(cm.mesh(contorno(1.6), false));
  M.olhos = [-1, 1].map(s => { const o = new Malha(false).add(G.bola, 0x35203a, 0, 0, 0, 1.5, 2, 0.7).add(G.bola, 0xffffff, -0.45, 0.75, 0.55, 0.55, 0.6, 0.25).add(G.bola, 0xffffff, 0.5, -0.7, 0.55, 0.28, 0.3, 0.2).mesh(null, false); o.position.set(s * 4.3, 0.3, 8.05); o.rotation.y = s * 0.4; cab.add(o); return o; });

  // --- mar de nuvens
  const nu = new Malha(false);
  for (let k = 0; k < 170; k++) { const a = r() * 6.283, d = 22 + Math.sqrt(r()) * 85, e = 3 + r() * 5; nu.add(G.bolinha, 0xffffff, Math.sin(a) * d, -16 - r() * 2 - (d > 60 ? (d - 60) * 0.12 : 0), Math.cos(a) * d, e * 1.5, e * 0.62, e); }
  M.nuvens = new THREE.Mesh(nu.geo(), toon({ vertexColors: true, color: 0xffffff })); cena.add(M.nuvens);
  const alto = new Malha(false);
  for (let k = 0; k < 15; k++) { const a = k / 15 * 6.283 + r() * 0.2, d = 24 + r() * 8, y = 24 + r() * 14, e = 1.8 + r() * 1.6; for (const [dx, dy, s] of [[0, 0, 1], [-1.2, -0.25, 0.7], [1.25, -0.2, 0.75], [0.4, 0.45, 0.7]]) alto.add(G.bolinha, 0xffffff, Math.sin(a) * d + Math.cos(a) * dx * e, y + dy * e, Math.cos(a) * d - Math.sin(a) * dx * e, e * s, e * s * 0.75, e * s * 0.7); }
  M.altas = new THREE.Mesh(alto.geo(), M.nuvens.material); cena.add(M.altas);

  // --- céu
  M.ceu = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: new THREE.Color() }, b: neblina.uC, n: { value: 0 } },
    vertexShader: 'varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 a,b; uniform float n; varying vec3 v;
    float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
    void main(){ vec3 c=mix(b,a,smoothstep(-.05,.5,v.y)); vec2 g=vec2(atan(v.x,v.z)*24.,v.y*42.), i=floor(g), q=fract(g)-.5;
    float s=h(i); c+=n*step(.86,s)*smoothstep(.16*s,.05,length(q+vec2(h(i+3.)-.5,h(i+7.)-.5)*.5))*smoothstep(.0,.3,v.y); gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` }));
  M.ceu.renderOrder = -1; cena.add(M.ceu);
  return M;
}
