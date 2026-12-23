// Modelo 3 — Cafuné: o pelo é um campo de direções sobre uma esfera, e tudo desliza por ele.
import { THREE, G, Malha, toon, toonCores, traco, contorno, bloco, sorteio, lim } from './base.js';
import { criarPalco, $, calmo, FESTA, retrato, mix } from './palco.js';
import { HEROIS, criarHeroi } from './herois.js';
import { FORMAS } from './nivel.js';
import * as som from './som.js';

const RAIO = 10, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const T = criarPalco({ fov: 38, sombra: 15, ceu: [0x8a6be0, 0xffb59e], perto: 60, longe: 400 }), { cena, cam, sol } = T;
som.tema(1.3, -3);

// ---------- pelagens: a gata muda a cada fase
const c1 = new THREE.Color(), c2 = new THREE.Color();
const ruido = (n, k) => Math.sin(n.x * k + Math.sin(n.y * k * 0.7) * 2) * Math.cos(n.z * k * 0.9 + n.y * k * 0.5);
const PELOS = [
  { nome: 'Laranjinha', pele: 0xe07a35, f: n => Math.sin(n.y * 13 + Math.sin(n.x * 4) * 1.4) > 0.45 ? 0xe57a2c : n.z > 0.62 ? 0xfff0d8 : 0xffa94d },
  { nome: 'Frajola', pele: 0x4a3f58, f: n => ruido(n, 2.6) > 0.18 || n.z > 0.72 ? 0xffffff : 0x57496b },
  { nome: 'Siamesa', pele: 0xb98f70, f: n => { const d = Math.max(-n.z, Math.abs(n.y) - 0.35); return n.z > 0.86 || d > 0.45 ? 0x80594d : d > 0.2 ? 0xd3ab8b : 0xffedd3; } },
  { nome: 'Tricolor', pele: 0xd9b08a, f: n => ruido(n, 3) > 0.3 ? 0xff9a42 : ruido(n, 3) < -0.32 ? 0x6b5266 : 0xfff3e0 },
  { nome: 'Algodão-doce', pele: 0xd873b0, f: n => Math.sin(n.y * 7 + n.x * 5 + n.z * 3) > 0 ? 0xffa3d4 : 0x9fe0ff },
  { nome: 'Russa azul', pele: 0x5f7396, f: n => ruido(n, 5) > 0.35 ? 0x8fa6c9 : 0x7488ae },
  { nome: 'Tigresa', pele: 0xb5762c, f: n => Math.sin(n.y * 17 + Math.sin(n.x * 7) * 2) > 0.5 ? 0x4b3040 : n.z > 0.66 ? 0xfff2d6 : 0xf2ae48 },
  { nome: 'Moranguinho', pele: 0xd63f5e, f: (n, r) => r < 0.07 ? 0xffe59a : n.y > 0.72 ? 0x67c456 : 0xff6480 },
  { nome: 'Menta', pele: 0x3fae96, f: (n, r) => r < 0.08 ? 0x6b4636 : ruido(n, 3.4) > 0.25 ? 0xd8fff0 : 0x8ae8cd },
  { nome: 'Lava', pele: 0xff7a1f, f: n => Math.abs(ruido(n, 3.6)) < 0.13 ? 0xffd23c : Math.abs(ruido(n, 3.6)) < 0.26 ? 0xff6a2a : 0x54303c },
  { nome: 'Arco-íris', pele: 0xb08ad8, f: n => [0xff6b7d, 0xffa24d, 0xffdc55, 0x7bdc74, 0x5cc3f5, 0xa987f0][Math.floor((n.y + 1) * 5.99) % 6] },
  { nome: 'Galáxia', pele: 0x2b1f66, f: (n, r) => r < 0.05 ? 0xfff6b0 : ruido(n, 2.2) > 0.25 ? 0xd35bd6 : ruido(n, 2.2) < -0.2 ? 0x3f62e0 : 0x4a35a8 }
];

// ---------- pelo: milhares de tufos que deitam na direção penteada
const N = innerWidth < 700 ? 6200 : 8200, no = [], campo = new Float32Array(N * 3), idade = new Float32Array(N), ns = new Float32Array(N * 3), cs = new Float32Array(N * 3), tam = new Float32Array(N);
const FACE = V(0, 0.3, 1).normalize(), rnd = sorteio(5);
for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + 0.5) / N, a = i * 2.39996, r = Math.sqrt(1 - y * y), n = V(Math.cos(a) * r, y, Math.sin(a) * r); no.push(n); n.toArray(ns, i * 3); const d = n.angleTo(FACE); tam[i] = (0.95 + rnd() * 0.45) * lim((d - 0.3) * 4, 0.22, 1); }
const lam = new THREE.ConeGeometry(0.5, 1, 5, 4, true); lam.translate(0, 0.5, 0);
const gp = new THREE.InstancedBufferGeometry(); gp.index = lam.index; gp.setAttribute('position', lam.attributes.position); gp.instanceCount = N;
gp.setAttribute('iN', new THREE.InstancedBufferAttribute(ns, 3)); gp.setAttribute('iT', new THREE.InstancedBufferAttribute(tam, 1));
const aD = new THREE.InstancedBufferAttribute(campo, 3).setUsage(THREE.DynamicDrawUsage), aC = new THREE.InstancedBufferAttribute(cs, 3); gp.setAttribute('iD', aD); gp.setAttribute('iC', aC);
const mp = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: { value: 0 }, luz: { value: V(0, 1, 0) }, treme: { value: 0 }, brilho: { value: 0 } },
  vertexShader: `attribute vec3 iN,iD,iC; attribute float iT; uniform float t,treme; varying vec3 vC,vN; varying float vY,vB;
  void main(){ vec3 n=iN; float b=clamp(length(iD),0.,1.); vec3 d=b>.01?iD/length(iD):normalize(cross(n,vec3(.3,1.,.2)));
  vec3 s=cross(n,d); float y=position.y, a=b*1.32*pow(y,.6)+sin(t*1.7+n.x*5.+n.y*7.)*.07*y+sin(t*50.+n.y*40.)*treme*.35*y;
  vec3 e=n*cos(a)+d*sin(a), w=normalize(cross(s,e)); float larg=.5*(1.-y*.25);
  vec3 p=n*(${RAIO.toFixed(1)}-.15)+e*y*iT*(1.+b*.25)+s*position.x*larg*1.15+w*position.z*larg*.8; vC=iC; vN=normalize(n+d*b*.55+s*position.x*.7); vY=y; vB=b;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: `uniform vec3 luz; uniform float brilho; varying vec3 vC,vN; varying float vY,vB;
  void main(){ float l=dot(normalize(vN),luz); float q=l>.42?1.:l>.0?.84:.66; vec3 c=vC*q*mix(.52,1.12,smoothstep(.0,.75,vY)); c=mix(c,vec3(1.,.98,.9),step(.55,vB)*step(.72,vY)*.38); c+=vec3(.22,.06,.12)*brilho*vY; gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` });
const pelo = new THREE.Mesh(gp, mp); pelo.frustumCulled = false; cena.add(pelo);
const pele = new THREE.Mesh(new THREE.SphereGeometry(RAIO - 0.05, 48, 32), toon({ color: 0xffffff })); pele.receiveShadow = true; cena.add(pele);
let vest = 0;
function pelagem(k) { vest = k % PELOS.length; const p = PELOS[vest], r = sorteio(11); pele.material.color.set(p.pele); no.forEach((n, i) => { c1.set(p.f(n, r())); c1.multiplyScalar(0.94 + r() * 0.12); c1.toArray(cs, i * 3); }); aC.needsUpdate = true; for (const m of tintas) m.material.color.set(p.pele).lerp(c2.set(0xffffff), 0.18); }

// ---------- partes da gata
const grudar = (o, n, alt = 0, frente = null) => { // apoia o objeto na superfície
  o.position.copy(n).multiplyScalar(RAIO + alt); const f = (frente || V(0, 1, 0)).clone().addScaledVector(n, -(frente || V(0, 1, 0)).dot(n)); if (f.lengthSq() < 0.01) f.set(1, 0, 0).addScaledVector(n, -n.x); f.normalize(); const x = V().crossVectors(n, f).normalize(); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, f)); };
const tintas = [], gata = new THREE.Group(); cena.add(gata);
const face = new THREE.Group(); gata.add(face); face.position.copy(FACE).multiplyScalar(RAIO); face.lookAt(FACE.clone().multiplyScalar(30));
const mf = new Malha(false).add(G.bola, 0xff7f9c, 0, -0.25, 0.75, 0.5, 0.33, 0.3);
for (const s of [-1, 1]) { mf.add(G.arco, 0x4a2a45, s * 0.42, -0.75, 0.72, 0.42, 0.42, 0.8, 0, 0, Math.PI); for (const k of [0, 1, 2]) mf.add(G.caps, 0xffffff, s * 3.4, -0.35 - k * 0.55, 0.55, 0.055, 1.1, 0.055, 0, s * 0.45, Math.PI / 2 + s * (0.18 - k * 0.2)); mf.add(G.bola, 0xff9fb4, s * 2.35, -0.55, 0.5, 0.62, 0.4, 0.25, 0, s * 0.25); }
face.add(mf.mesh(contorno(1.1), false));
const olhos = [-1, 1].map(s => { const o = new Malha(false).add(G.bola, 0x35203a, 0, 0, 0, 0.62, 0.82, 0.3).add(G.bola, 0xffffff, -0.18, 0.3, 0.24, 0.22, 0.25, 0.1).add(G.bola, 0xffffff, 0.2, -0.28, 0.24, 0.11, 0.12, 0.08).mesh(null, false); o.position.set(s * 1.55, 0.6, 0.6); o.rotation.y = s * 0.15; face.add(o); return o; });
const feliz = [-1, 1].map(s => { const o = new Malha(false).add(G.arco, 0x35203a, 0, 0, 0, 0.6, 0.55, 1).mesh(null, false); o.position.set(s * 1.55, 0.35, 0.8); face.add(o); return o; });
const ORE = [-1, 1].map(s => V(s * 0.52, 0.8, 0.36).normalize());
for (const s of [-1, 1]) { const n = ORE[s < 0 ? 0 : 1], o = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.9, 12), toon({ color: 0xffffff })); o.castShadow = true; o.add(new THREE.Mesh(o.geometry, traco)); const d = new Malha(false).add(G.cone, 0xffa3b8, 0, -0.35, 0.75, 1.15, 2.7, 0.95).mesh(null, false); o.add(d); grudar(o, n, 1.15, V(0, -0.2, 1)); o.scale.z = 0.7; gata.add(o); tintas.push(o); }
{ const pts = Array.from({ length: 16 }, (_, i) => { const t = i / 15, a = 2.6 + t * 2.7; return V(Math.sin(a) * (10.6 + t * 2.4), -3.5 + Math.sin(t * 5) * 1.6 + t * 2.5, Math.cos(a) * (10.6 + t * 2.4)); }); const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 50, 0.95, 10), toon({ color: 0xffffff })); o.castShadow = true; o.add(new THREE.Mesh(o.geometry, traco)); const b = new THREE.Mesh(G.bola, o.material); b.scale.setScalar(1.25); b.position.copy(pts[15]); b.add(new THREE.Mesh(G.bola, traco)); o.add(b); gata.add(o); tintas.push(o); }

// céu: novelos, estrelas e lua de queijo
const sk = new Malha(false), rs = sorteio(9), dirAl = () => V(rs() - 0.5, rs() - 0.5, rs() - 0.5).normalize();
for (let k = 0; k < 16; k++) { const p = dirAl().multiplyScalar(34 + rs() * 40), e = 1.6 + rs() * 2.4, c = FESTA[k % 5]; sk.add(G.bola, c, p.x, p.y, p.z, e); for (let j = 0; j < 4; j++) sk.add(G.anel, new THREE.Color(c).multiplyScalar(0.75), p.x, p.y, p.z, e * 0.98, e * 0.98, e * 0.3, rs() * 3, rs() * 3, 0); }
for (let k = 0; k < 140; k++) { const p = dirAl().multiplyScalar(110 + rs() * 60); sk.add(G.bolinha, 0xfff3c0, p.x, p.y, p.z, 0.35 + rs() * 0.5); }
const ceu = sk.mesh(traco, false); cena.add(ceu);

// ---------- pente
const pente = new Malha(false).add(bloco(-1.1, 1.1, 0.95, 1.6, -0.2, 0.2, 0.18), 0xff5d86); for (let k = 0; k < 7; k++) pente.add(G.cone, 0xffcf2e, -0.9 + k * 0.3, 0.5, 0, 0.12, 1.1, 0.12, Math.PI);
const mpente = pente.mesh(); mpente.visible = false; cena.add(mpente);

// ---------- estado da fase
const FASES = [
  { h: [0], p: 0, n: 0, c: 0, a: 1.15, t: 40, d: 'Arraste no pelo, do Guerreiro até a almofada vermelha.' },
  { h: [0, 1], p: 0, n: 2, c: 0, a: 1.6, t: 70, d: 'Nós seguram todo mundo. Penteie várias vezes em cima para desfazer.' },
  { h: [2, 3], p: 3, n: 1, c: 0, a: 1.7, t: 80, d: 'Pulgas! Penteie elas para dentro da bacia de espuma.' },
  { h: [0, 4, 5], p: 3, n: 1, c: 1, a: 1.8, t: 110, d: 'No coração rosa a gata sente cócega: insista e ela sacode todas as pulgas.' },
  { h: [1, 2, 3, 4], p: 5, n: 3, c: 1, a: 2, t: 150, d: 'Um caminho penteado serve para vários ao mesmo tempo.' },
  { h: [0, 5], p: 2, n: 1, c: 0, a: 2.1, t: 90, o: 1, d: 'As orelhas são um túnel: entre por uma e saia pela outra.' },
  { h: [4, 1, 3], p: 3, n: 1, c: 0, a: 1.8, t: 120, e: 2, d: 'Pelo elétrico! Dentro do raio amarelo, todos vão ao contrário.' },
  { h: [2, 5, 4], p: 3, n: 2, c: 1, a: 2, t: 130, l: 2, r: 1, d: 'Leite dá velocidade. Pegar o rato de corda enche o ronrom.' },
  { h: [0, 1, 2, 5], p: 4, n: 2, c: 1, a: 2, t: 160, s: 15, d: 'Ela vai espirrar! Quem estiver perto do rosto voa.' },
  { h: [0, 3, 4, 5], p: 6, n: 3, c: 1, a: 2.2, t: 180, e: 2, l: 1, o: 1, d: 'Lava só na cor. Junte túnel, leite e pelo elétrico.' },
  { h: [0, 1, 2, 3, 4], p: 6, n: 4, c: 2, a: 2.2, t: 210, e: 2, l: 1, r: 1, s: 20, o: 1, d: 'Uma avenida bem penteada resolve metade do trabalho.' },
  { h: [0, 1, 2, 3, 4, 5], p: 7, n: 3, c: 2, a: 2.3, t: 240, e: 3, l: 2, r: 1, s: 18, o: 1, d: 'O time inteiro na Galáxia. Aproveite o ronrom.' }
];
const PODER = ['derruba pulgas', 'pulgas não enxergam', 'derruba pulgas', 'desfaz nós', 'desliza mais', 'pega peixe de longe'];
let fase = 0, modo = 'titulo', tempo = 0, ronrom = 0, irrit = 0, treme = 0, peixes = 0, tAv = 0, tm = 0; const recordes = (() => { try { return JSON.parse(localStorage.getItem('cafune-v2')) || {}; } catch { return {}; } })();
let raios = [], leites = [], rato = null, espirro = 0, livre = false, tinta = null, bonecos = [], pulgas = [], nos = [], cocegas = [], bacias = [], comida = [], soltos = new THREE.Group(); cena.add(soltos);
const herois = HEROIS.map((_, i) => { const h = criarHeroi(i); h.g.visible = false; cena.add(h.g); return h; });
const aviso = t => { $('aviso').textContent = t; $('aviso').classList.add('on'); tAv = 2.6; };
const tela = m => { modo = m; document.body.dataset.modo = m; };

function almofada(i) { const m = new Malha(false), c = HEROIS[i].massa; m.add(G.bola, c, 0, 0.55, 0, 1.35, 0.5, 1.35).add(G.bola, 0xfff4e0, 0, 0.82, 0, 1.0, 0.3, 1.0); for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) m.add(G.bolinha, 0xffcf2e, x * 1.02, 0.6, z * 1.02, 0.22); m.add(G.cil, 0xfff4e0, 0, 2, -1.1, 0.07, 3, 0.07).add(bloco(0, 1.15, 2.7, 3.5, -1.15, -1.05, 0.05), c).add(G.bolinha, 0xffcf2e, 0, 3.55, -1.1, 0.16); return m.mesh(); }
function bacia() { const m = new Malha(false).add(G.cil, 0x4fc6f2, 0, 0.45, 0, 1.45, 0.9, 1.45).add(G.anel, 0xffffff, 0, 0.9, 0, 1.42, 1.42, 0.8, Math.PI / 2); const r = sorteio(3); for (let k = 0; k < 16; k++) m.add(G.bolinha, k % 3 ? 0xffffff : 0xd8f4ff, (r() - 0.5) * 2, 0.95 + r() * 0.35, (r() - 0.5) * 2, 0.25 + r() * 0.22); return m.mesh(); }
function pulga() { const m = new Malha(false).add(G.bola, 0x4b3550, 0, 0.5, 0, 0.48, 0.44, 0.55).add(G.bola, 0x6d4f73, 0, 0.72, -0.12, 0.34, 0.26, 0.38); for (const s of [-1, 1]) { m.add(G.bolinha, 0xffffff, s * 0.19, 0.6, 0.42, 0.17, 0.2, 0.12).add(G.bolinha, 0x2a1830, s * 0.17, 0.58, 0.53, 0.07, 0.09, 0.05).add(G.caps, 0x4b3550, s * 0.16, 1.1, 0.2, 0.035, 0.2, 0.035, 0, 0, -s * 0.4).add(G.bolinha, 0xff5d86, s * 0.27, 1.32, 0.2, 0.08); for (const z of [-0.25, 0.1]) m.add(G.caps, 0x4b3550, s * 0.42, 0.22, z, 0.06, 0.25, 0.06, 0, 0, s * 0.5); } return m.mesh(); }
function novelo() { const c = new THREE.Color(PELOS[vest].pele), m = new Malha(false).add(G.bola, c, 0, 0.6, 0, 1.25, 1.05, 1.25), r = sorteio(4); for (let k = 0; k < 6; k++) m.add(G.anel, c.clone().multiplyScalar(k % 2 ? 1.25 : 0.75), 0, 0.6, 0, 1.22, 1.1, 0.8, r() * 3, r() * 3, 0); return m.mesh(); }
function coracao() { const g = new THREE.ExtrudeGeometry(new THREE.Shape(FORMAS.coracao.map(p => new THREE.Vector2(p[0], p[1]))), { depth: 0.2, bevelSize: 0.12, bevelThickness: 0.14, bevelSegments: 3 }); return new Malha(false).add(g, 0xff8fb8, 0, 0.85, 0, 0.85, 0.85, 1, -Math.PI / 2, 0, Math.PI).mesh(); }
function raioZona() { const s = new THREE.Shape([[0.1, 0.7], [-0.4, -0.1], [-0.05, -0.1], [-0.2, -0.75], [0.4, 0.12], [0.05, 0.12], [0.3, 0.7]].map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1 }), m = new Malha(false); for (let k = 0; k < 7; k++) { const a = k * 0.898; m.add(g, 0xffe23c, Math.sin(a) * 2.7, 1.5, Math.cos(a) * 2.7, 0.8, 0.8, 0.8, 0, a); } return m.mesh(); }
function poca() { const m = new Malha(false).add(G.bola, 0xffffff, 0, 0.72, 0, 1.6, 0.26, 1.35).add(G.bola, 0xffffff, 1.1, 0.7, 0.7, 0.7, 0.2, 0.6).add(G.bola, 0xffffff, -1.1, 0.7, -0.6, 0.6, 0.2, 0.7); m.add(G.cil, 0xeaf6ff, -0.4, 1.35, 0.1, 0.42, 1, 0.42).add(G.tronco, 0xeaf6ff, -0.4, 2.0, 0.1, 0.42, 0.35, 0.42).add(G.cil, 0x4fb4ff, -0.4, 2.25, 0.1, 0.32, 0.16, 0.32).add(G.cil, 0x4fb4ff, -0.4, 1.35, 0.1, 0.44, 0.3, 0.44); return m.mesh(); }
function ratinho() { const m = new Malha(false).add(G.bola, 0xb9c3d4, 0, 0.5, 0, 0.5, 0.45, 0.75).add(G.bolinha, 0xff7fa8, 0, 0.5, 0.78, 0.11); for (const s of [-1, 1]) m.add(G.bola, 0xb9c3d4, s * 0.32, 0.95, 0.25, 0.25, 0.27, 0.08).add(G.bola, 0xffb3c8, s * 0.32, 0.95, 0.31, 0.16, 0.18, 0.06).add(G.bolinha, 0x2a1830, s * 0.2, 0.62, 0.62, 0.07); m.add(G.cil, 0xffcf2e, 0, 1.05, -0.3, 0.05, 0.4, 0.05).add(G.anel, 0xffcf2e, 0.18, 1.32, -0.3, 0.16).add(G.anel, 0xffcf2e, -0.18, 1.32, -0.3, 0.16); return m.mesh(); }
function peixe() { return new Malha(false).add(G.bola, 0x5cc8f5, 0, 1.4, 0, 0.42, 0.27, 0.16).add(G.cone, 0x5cc8f5, -0.5, 1.4, 0, 0.25, 0.4, 0.1, 0, 0, -Math.PI / 2).add(G.bolinha, 0x35203a, 0.2, 1.46, 0.13, 0.05).mesh(); }

function montar(k) {
  fase = k; pintaTintasSe(); soltos.removeFromParent(); soltos.traverse(o => o.isMesh && o.geometry !== G.bola && o.geometry.dispose()); soltos = new THREE.Group(); cena.add(soltos);
  livre = k < 0; const F = livre ? { h: [0, 1, 2, 3, 4, 5], p: 0, n: 0, c: 1, a: 1, t: 1e9, o: 1, d: 'Sem pressa. Escolha uma cor, penteie e pinte a gata.' } : k < FASES.length ? FASES[k] : { h: [0, 1, 2, 3, 4, 5], p: 6 + (k % 4), n: 3, c: 2, a: 2.3, t: 190, d: 'Gata surpresa: tudo muda de lugar.' }, r = sorteio(101 + k * 37), usados = [FACE.clone(), ...ORE], folgas = [0.55, 0.2, 0.2]; raios = []; leites = []; rato = null; espirro = F.s || 0; tinta = null; document.body.classList.toggle('livre', livre);
  pelagem(livre ? vest : k); campo.fill(0); idade.fill(9); tempo = 0; peixes = 0; ronrom = 0.15; irrit = 0; treme = 0; bonecos = []; pulgas = []; nos = []; cocegas = []; bacias = []; comida = [];
  const lugar = (min, perto = null, dist = 0) => { let m = null, mv = -9; for (let j = 0; j < 260; j++) { const n = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); let v = 9; usados.forEach((u, q) => { v = Math.min(v, n.angleTo(u) - folgas[q]); }); if (perto) v = Math.min(v, 0.3 - Math.abs(n.angleTo(perto) - dist)); if (n.y > 0.55 && n.z > 0) v -= 0.4; if (v > mv) { mv = v; m = n; } if (v > min) break; } usados.push(m); folgas.push(0.14); return m; };
  const centro = k === 0 ? V(-0.75, -0.25, 0.75).normalize() : null;
  F.h.forEach((i, j) => { const n = centro ? centro.clone() : lugar(0.22), a = k === 0 ? V(0.8, -0.4, 0.55).normalize() : lugar(0.22, n, F.a * (0.75 + 0.25 * r())); if (centro) { usados.push(n, a); folgas.push(0.14, 0.14); } if (livre) { bonecos.push({ i, n, v: V(), a: null, ok: false, susto: 0, alt: 0, va: 0, j }); return; } const o = almofada(i); grudar(o, a, -0.1); soltos.add(o); bonecos.push({ i, n, v: V(), a, ok: false, susto: 0, alt: 0, va: 0, j }); });
  if (F.p) for (let j = 0; j < 1 + (F.p > 4); j++) { const n = lugar(0.25), o = bacia(); grudar(o, n, -0.1); soltos.add(o); bacias.push({ n }); }
  for (let j = 0; j < F.n; j++) { const b = bonecos[j % bonecos.length], n = V().copy(b.n).lerp(b.a, 0.5).normalize(); if (usados.some((u, q) => n.angleTo(u) < 0.3 + (q ? 0 : 0.35)) || k === 0) n.copy(lugar(0.2)); else { usados.push(n); folgas.push(0.16); } const o = novelo(); grudar(o, n, 0); soltos.add(o); nos.push({ n, o, q: 0 }); }
  for (let j = 0; j < F.c; j++) { const n = lugar(0.2), o = coracao(); grudar(o, n, 0); soltos.add(o); cocegas.push({ n, o, q: 0, d: 0 }); }
  for (let j = 0; j < F.p; j++) { const o = pulga(); soltos.add(o); pulgas.push({ n: lugar(0.12), v: V(), o, pulo: r() * 2, f: 0, fora: 0 }); }
  for (let j = 0; j < 5; j++) { const b = bonecos[j % bonecos.length], n = k < 2 && k >= 0 ? V().copy(b.n).lerp(b.a, 0.2 + 0.15 * j).normalize() : lugar(0.1), o = peixe(); if (k < 2 && k >= 0) n.addScaledVector(V().crossVectors(b.n, b.a), Math.sin(j * 2) * 0.1).normalize(); soltos.add(o); comida.push({ n, o, pego: 0 }); }
  for (let j = 0; j < (F.e || 0); j++) { const b = bonecos[j % bonecos.length], n = V().copy(b.n).lerp(b.a, 0.35 + 0.3 * r()).normalize(); if (usados.some((u, q) => n.angleTo(u) < 0.36 + (q ? 0 : 0.3))) n.copy(lugar(0.25)); else { usados.push(n); folgas.push(0.25); } const o = raioZona(); grudar(o, n, -0.6); soltos.add(o); raios.push({ n, o }); }
  for (let j = 0; j < (F.l || 0); j++) { const n = lugar(0.2), o = poca(); grudar(o, n, 0); soltos.add(o); leites.push({ n }); }
  if (F.r || livre) { const o = ratinho(); soltos.add(o); rato = { n: lugar(0.1), v: V(), o, a: 0, fora: 0 }; }
  herois.forEach(h => { h.g.visible = F.h.includes(h.i); }); fatual = F; pintaTime(); $('fase').textContent = PELOS[vest].nome; $('dica').textContent = F.d; $('dica').classList.add('on');
  mirar(livre ? FACE.clone().add(V(0, -0.35, 0)).normalize() : V().copy(bonecos[0].n).lerp(bonecos[0].a, 0.3).normalize());
}
let fatual = FASES[0]; const pintaTintasSe = () => { tinta = null; if ($('tintas').children.length) pintaTintas(); };
function pintaTime() { $('time').innerHTML = bonecos.map((b, j) => `<button data-j="${j}" class="${b.ok ? 'ok' : ''}" style="border-color:#${c1.set(HEROIS[b.i].massa).getHexString()}" aria-label="Achar ${HEROIS[b.i].nome}" title="${HEROIS[b.i].nome}: ${PODER[b.i]}"><i style="${retrato(b.i)}"></i></button>`).join(''); }

// ---------- câmera: gira em volta do planeta
const Q = new THREE.Quaternion(), Qa = new THREE.Quaternion(), qt = new THREE.Quaternion(); let voo = 0, dist = 30;
const EX = V(1, 0, 0), EY = V(0, 1, 0), EZ = V(0, 0, 1), camDir = V(), camCima = V(), camLado = V();
function mirar(n) { // põe n na parte de baixo do centro, para ver os bonecos de lado
  const cima = V(0, 1, 0).applyQuaternion(Q); const d = n.clone(), x = V().crossVectors(cima, d).normalize(), y = V().crossVectors(d, x); Qa.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, d)); voo = 1.1; }
const girar = (dx, dy) => { Q.multiply(qt.setFromAxisAngle(EY, -dx)).multiply(qt.setFromAxisAngle(EX, -dy)).normalize(); voo = 0; };

// ---------- entrada
const raio = new THREE.Raycaster(), esfera = new THREE.Sphere(V(), RAIO + 0.35); let toque = null; const teclas = {};
function acha(px, py) { raio.setFromCamera({ x: px / innerWidth * 2 - 1, y: 1 - py / innerHeight * 2 }, cam); const p = raio.ray.intersectSphere(esfera, V()); return p && p.normalize(); }
const cv = $('tela');
cv.addEventListener('pointerdown', e => { if (modo !== 'jogo' || toque || e.button) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { /* ponteiro sintético */ } const n = acha(e.clientX, e.clientY); toque = { id: e.pointerId, n, x: e.clientX, y: e.clientY, pente: !!n, t: performance.now() }; if (n) voo = 0; });
cv.addEventListener('pointermove', e => { if (!toque || e.pointerId !== toque.id) return; if (!toque.pente) girar((e.clientX - toque.x) * 0.006, (e.clientY - toque.y) * 0.006); toque.x = e.clientX; toque.y = e.clientY; });
const larga = e => { if (toque && e.pointerId === toque.id) toque = null; }; for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, larga); cv.addEventListener('contextmenu', e => e.preventDefault());
const mapa = { ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd', ArrowUp: 'c', KeyW: 'c', ArrowDown: 'b', KeyS: 'b' };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey) return; if (mapa[e.code]) { teclas[mapa[e.code]] = 1; if (modo === 'jogo') e.preventDefault(); } if (e.code === 'Escape' || e.code === 'KeyP') modo === 'jogo' ? pausar() : modo === 'pausa' && voltar(); }); addEventListener('keyup', e => { if (mapa[e.code]) teclas[mapa[e.code]] = 0; });
addEventListener('blur', () => { toque = null; teclas.e = teclas.d = teclas.c = teclas.b = 0; }); document.addEventListener('visibilitychange', () => { if (document.hidden && modo === 'jogo') pausar(); });
let ultJ = -1; $('time').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const q = bonecos[+b.dataset.j]; if (ultJ === +b.dataset.j && q.a) { mirar(q.a); ultJ = -1; } else { mirar(q.n); ultJ = +b.dataset.j; } b.blur(); });
function pausar() { tela('pausa'); som.pausar(true); } function voltar() { tela('jogo'); som.pausar(false); }
$('jogar').onclick = () => { som.ligar(); mapa12(); };
for (const id of ['mapaf', 'mapap']) $(id).onclick = () => { som.pausar(false); mapa12(); }; $('pausar').onclick = pausar; $('voltar').onclick = voltar; $('refazer').onclick = () => { voltar(); montar(fase); }; $('denovo').onclick = () => { tela('jogo'); montar(fase); }; $('prox').onclick = () => { tela('jogo'); montar(fase + 1); };
$('som').onclick = () => { const v = $('som').getAttribute('aria-pressed') !== 'true'; $('som').setAttribute('aria-pressed', v); $('som').textContent = v ? 'Sem som' : 'Som'; som.silenciar(v); $('som').blur(); };

// ---------- pentear
let ultS = 0;
export function pentear(a, b, dt) { // de a até b, direções unitárias
  const d = V().subVectors(b, a), l = d.length() * RAIO; if (l < 0.04) return false; const vel = l / Math.max(dt, 0.004), meio = V().addVectors(a, b).normalize(), cosR = Math.cos(1.75 / RAIO + l / RAIO / 2); d.normalize();
  const nx = meio.x, ny = meio.y, nz = meio.z, ab = V().subVectors(b, a), ab2 = ab.lengthSq();
  for (let i = 0; i < N; i++) { const n = no[i]; if (n.x * nx + n.y * ny + n.z * nz < cosR) continue; const t = lim(((n.x - a.x) * ab.x + (n.y - a.y) * ab.y + (n.z - a.z) * ab.z) / ab2, 0, 1), ex = n.x - a.x - ab.x * t, ey = n.y - a.y - ab.y * t, ez = n.z - a.z - ab.z * t, q = Math.sqrt(ex * ex + ey * ey + ez * ez) * RAIO; if (q > 1.75) continue; const k = lim((1.75 - q) * 1.6, 0, 1) * 0.75, o = i * 3, dn = d.x * n.x + d.y * n.y + d.z * n.z; campo[o] += (d.x - n.x * dn - campo[o]) * k; campo[o + 1] += (d.y - n.y * dn - campo[o + 1]) * k; campo[o + 2] += (d.z - n.z * dn - campo[o + 2]) * k; idade[i] = 0; if (tinta) { c1.set(tinta); cs[o] += (c1.r - cs[o]) * k; cs[o + 1] += (c1.g - cs[o + 1]) * k; cs[o + 2] += (c1.b - cs[o + 2]) * k; } }
  if (tinta) aC.needsUpdate = true;
  if (vel > 75) { irrit = Math.min(1, irrit + l * 0.02); ronrom = Math.max(0, ronrom - l * 0.012); } else ronrom = Math.min(1, ronrom + l * 0.0075);
  if (tm - ultS > 0.07) { ultS = tm; som.tocar('pente', lim(vel / 40, 0, 1)); }
  for (const k of nos) if (k.q < 1 && k.n.angleTo(meio) * RAIO < 1.9) { k.q += l / 17; k.o.scale.setScalar(1 - k.q * 0.45); k.o.rotation.y += l * 0.08; if (k.q >= 1) desfaz(k); }
  for (const c of cocegas) if (c.d <= 0 && c.n.angleTo(meio) * RAIO < 1.7) { c.q += l / 22; if (c.q >= 1) sacode(c); }
  return true;
}
function desfaz(k) { k.q = 1; k.o.visible = false; T.solta(22, k.n.clone().multiplyScalar(RAIO + 1), [PELOS[vest].pele, 0xffffff], 6, 0.24, 0.9, k.n); som.tocar('quebra'); aviso('Nó desfeito'); }
function sacode(c) { c.q = 0; c.d = 14; treme = 1.3; som.tocar('miau'); aviso('Cócega! A gata sacudiu tudo'); campo.fill(0); for (const p of pulgas) if (!p.fora) { p.fora = 9; T.solta(6, p.o.position, 0x4b3550, 7, 0.14, 0.8, p.n); } for (const b of bonecos) if (!b.ok) { b.va = 9; b.v.add(V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(3)); } }

const tmp = V(), tmp2 = V();
function fluxo(n, out, rai = 1.35) { const c = Math.cos(rai / RAIO); out.set(0, 0, 0); let s = 0; for (let i = 0; i < N; i++) { const m = no[i], d = m.x * n.x + m.y * n.y + m.z * n.z; if (d < c) continue; const o = i * 3; out.x += campo[o]; out.y += campo[o + 1]; out.z += campo[o + 2]; s++; } return s ? out.multiplyScalar(1 / s) : out; }
function deslizar(o, dt, vmax, tr = 3) {
  fluxo(o.n, tmp); for (const z of raios) if (z.n.angleTo(o.n) * RAIO < 2.7) { tmp.negate(); break; } o.v.lerp(tmp.multiplyScalar(vmax), Math.min(1, dt * tr));
  const repele = (n, r, f) => { const a = o.n.angleTo(n) * RAIO; if (a < r) { tmp2.subVectors(o.n, n).addScaledVector(o.n, -tmp2.subVectors(o.n, n).dot(o.n)).normalize(); o.v.addScaledVector(tmp2, (r - a) * f * dt); } };
  repele(FACE, 3.3, 45); for (const k of nos) if (k.q < 1) repele(k.n, 1.9, 60);
  o.v.addScaledVector(o.n, -o.v.dot(o.n)); o.n.addScaledVector(o.v, dt / RAIO).normalize(); o.v.addScaledVector(o.n, -o.v.dot(o.n));
}
const mb = new THREE.Matrix4(), bx = V(), by = V(), bz = V();
// bonecos ficam inclinados para a câmera, para o rosto sempre aparecer
function postar(g, n, alt, v, esc, deita = 1.35) { by.copy(n).addScaledVector(camCima, deita).normalize(); bz.copy(camDir).addScaledVector(v, 0.12).addScaledVector(by, -tmp.copy(camDir).addScaledVector(v, 0.12).dot(by)).normalize(); bx.crossVectors(by, bz); g.quaternion.slerp(qt.setFromRotationMatrix(mb.makeBasis(bx, by, bz)), 0.3); g.position.copy(n).multiplyScalar(RAIO + alt); g.scale.setScalar(esc); }

function passo(dt) {
  tempo += dt; irrit = Math.max(0, irrit - dt * 0.4); ronrom = Math.max(0, ronrom - dt * 0.012);
  if (toque?.pente) { const n = acha(toque.x, toque.y); if (n && toque.n) { const ag = performance.now(); if (pentear(toque.n, n, dt)) { toque.d = V().subVectors(n, toque.n).normalize(); toque.n = n; } toque.t = ag; const fo = n.angleTo(camDir); if (fo > 0.62) { tmp.copy(n).addScaledVector(camDir, -n.dot(camDir)).normalize(); girar(-tmp.dot(camLado) * (fo - 0.62) * 2.2 * dt, tmp.dot(camCima) * (fo - 0.62) * 2.2 * dt); } } else if (n) toque.n = n; }
  for (let i = 0; i < N; i++) { idade[i] += dt; if (idade[i] > 16) { const k = 1 - dt * 0.35, o = i * 3; campo[o] *= k; campo[o + 1] *= k; campo[o + 2] *= k; } }
  const vm = 5.2 * (1 + (ronrom > 0.6 ? 0.55 : 0));
  for (const b of bonecos) {
    b.va -= 24 * dt; b.alt = Math.max(0, b.alt + b.va * dt); if (b.alt === 0) b.va = 0; b.susto = Math.max(0, b.susto - dt); if (b.ok) continue;
    b.turbo = Math.max(0, (b.turbo || 0) - dt); b.tunel = Math.max(0, (b.tunel || 0) - dt);
    deslizar(b, dt, vm * (b.i === 4 ? 1.3 : 1) * (b.turbo > 0 ? 1.6 : 1));
    if (fatual.o && b.tunel <= 0) for (const e of [0, 1]) if (b.n.angleTo(ORE[e]) * RAIO < 1.7) { const z = ORE[1 - e]; T.solta(14, ORE[e].clone().multiplyScalar(RAIO + 3), 0xffa3b8, 5, 0.18); b.n.copy(z).addScaledVector(V(z.x, -0.2, -0.6), 0.28).normalize(); b.v.set(z.x, 0, -1).multiplyScalar(6); b.va = 9; b.tunel = 2.5; som.tocar('pulo'); T.solta(14, z.clone().multiplyScalar(RAIO + 3), 0xffa3b8, 5, 0.18); aviso('Entrou por uma orelha e saiu pela outra'); break; }
    for (const l of leites) if (b.turbo <= 0 && l.n.angleTo(b.n) * RAIO < 1.7) { b.turbo = 5; som.tocar('agua'); aviso(`${HEROIS[b.i].nome} tomou leite e acelerou`); }
    if (rato && rato.fora <= 0 && rato.n.angleTo(b.n) * RAIO < 1.5) { rato.fora = livre ? 6 : 1e9; ronrom = 1; som.tocar('porta'); T.solta(16, rato.o.position, FESTA, 5, 0.15); aviso('Pegou o rato! A gata adorou'); }
    if (b.a && b.n.angleTo(b.a) * RAIO < 1.55) { b.ok = true; b.n.copy(b.a); b.v.set(0, 0, 0); b.va = 6; som.tocar('porta'); T.solta(26, b.a.clone().multiplyScalar(RAIO + 1.5), FESTA, 6, 0.17, 1.2, b.a); pintaTime(); aviso(`${HEROIS[b.i].nome} chegou`); if (bonecos.every(q => q.ok)) venceu(); continue; }
    if (b.i === 3) for (const k of nos) if (k.q < 1 && k.n.angleTo(b.n) * RAIO < 2.1) desfaz(k);
  }
  if (rato) { rato.fora -= dt; if (rato.fora <= 0) { rato.a += dt; tmp.crossVectors(rato.n, tmp2.set(Math.sin(rato.a * 0.4), 1, Math.cos(rato.a * 0.53))).normalize(); rato.v.lerp(tmp.multiplyScalar(4.5), dt * 2); const fv = fluxo(rato.n, V()); rato.v.addScaledVector(fv, dt * 9); rato.v.addScaledVector(rato.n, -rato.v.dot(rato.n)); rato.n.addScaledVector(rato.v, dt / RAIO).normalize(); if (rato.n.angleTo(FACE) < 0.4) rato.v.addScaledVector(tmp2.subVectors(rato.n, FACE), 3); } }
  if (fatual.s) { const an = espirro; espirro -= dt; if (an > 3 && espirro <= 3) { aviso('A… aa… aaa…'); som.tocar('miau'); } if (espirro <= 0) { espirro = fatual.s; treme = 0.6; som.tocar('quebra'); aviso('ATCHIM!'); T.solta(40, FACE.clone().multiplyScalar(RAIO + 1.5), [0xffffff, 0xc8f4ff], 13, 0.24, 1, FACE); for (const b of [...bonecos, ...pulgas]) { if (b.ok) continue; const an2 = b.n.angleTo(FACE); if (an2 < 1.35) { b.v.addScaledVector(tmp.subVectors(b.n, FACE).normalize(), 20 * (1.35 - an2)); if (b.va !== undefined) b.va = 7; } } } }
  for (const p of pulgas) {
    if (p.fora > 0) { p.fora -= dt; if (p.fora <= 0 && p.fim) p.fora = 1e9; continue; }
    deslizar(p, dt, 4.4); p.pulo -= dt; p.f = Math.max(0, p.f - dt * 2.4);
    if (p.pulo < 0 && p.v.length() < 1.6) { p.pulo = 1 + rnd() * 1.4; p.f = 1; const al = bonecos.filter(b => !b.ok && b.i !== 1 && b.n.angleTo(p.n) < 0.75)[0]; p.v.copy(al ? tmp.subVectors(al.n, p.n) : tmp.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5)).normalize().multiplyScalar(5.5); }
    for (const q of bacias) if (q.n.angleTo(p.n) * RAIO < 1.7) { p.fora = 1; p.fim = 1; som.tocar('agua'); T.solta(18, q.n.clone().multiplyScalar(RAIO + 1.2), [0xffffff, 0xd8f4ff], 5, 0.22, 0.9, q.n); aviso('Pulga de molho'); }
    for (const b of bonecos) if (!b.ok && !p.fora && b.susto <= 0 && b.n.angleTo(p.n) * RAIO < 1.05) { if (b.i === 0 || b.i === 2) { p.fora = 1; p.fim = 1; som.tocar('estoura'); T.solta(10, p.o.position, 0x4b3550, 6, 0.16, 0.7, p.n); aviso(`${HEROIS[b.i].nome} derrubou a pulga`); } else if (b.i !== 1) { b.susto = 2; b.va = 8; b.v.subVectors(b.n, p.n).normalize().multiplyScalar(11); som.tocar('nao'); aviso(`A pulga mordeu: ${HEROIS[b.i].nome} saiu pulando`); } }
  }
  for (const c of comida) if (!c.pego) for (const b of bonecos) if (!b.ok && b.n.angleTo(c.n) * RAIO < (b.i === 5 ? 3 : 1.3)) { c.pego = 1; c.o.visible = false; peixes++; ronrom = Math.min(1, ronrom + 0.12); som.tocar('botao', peixes); T.solta(8, c.o.position, 0x5cc8f5, 4, 0.12, 0.6, c.n); break; }
  for (const c of cocegas) { c.d -= dt; c.q = Math.max(0, c.q - dt * 0.06); c.o.visible = c.d <= 0; c.o.scale.setScalar(1 + c.q * 0.35 + Math.sin(tm * 5) * 0.05); }
  if (tempo > 9) $('dica').classList.remove('on');
}
const guardar = () => { try { localStorage.setItem('cafune-v2', JSON.stringify(recordes)); } catch { /* sem armazenamento */ } };
function venceu() {
  const F = fatual, est = tempo < F.t * 0.6 ? 3 : tempo < F.t ? 2 : 1, r = recordes[fase] || { t: 1e9, e: 0 }; recordes[fase] = { t: Math.min(r.t, tempo), e: Math.max(r.e, est) }; guardar();
  som.tocar('festa'); setTimeout(() => { if (modo !== 'jogo') return; tela('fim'); $('ft').textContent = ['A gata cochilou', 'A gata ronronou', 'A gata apaixonou'][est - 1]; $('fx').textContent = `${est} de 3 patinhas. Tempo ${tempo.toFixed(0)} s, recorde ${recordes[fase].t.toFixed(0)} s, ${peixes} de 5 peixes.${!r.e && ACES[fase] ? ` Ela ganhou: ${ACES[fase].nome}.` : ''}${fase + 1 < 12 ? ` Na próxima, a gata acorda ${PELOS[fase + 1].nome}.` : ' Todas as gatas foram penteadas!'}`; }, 1300);
}

let pq = 0;
T.iniciar(dt => {
  tm += dt; const d = modo === 'pausa' ? 0 : dt; mp.uniforms.t.value = calmo ? 0 : tm; treme = Math.max(0, treme - d); mp.uniforms.treme.value = Math.min(1, treme * 2); mp.uniforms.brilho.value = mix(mp.uniforms.brilho.value, ronrom > 0.6 ? 0.5 + Math.sin(tm * 6) * 0.3 : 0, 0.1);
  if (modo === 'jogo') { const g = 1.9 * dt; if (teclas.e || teclas.d || teclas.c || teclas.b) girar(((teclas.e || 0) - (teclas.d || 0)) * g, ((teclas.c || 0) - (teclas.b || 0)) * g); passo(dt); }
  if (modo === 'titulo') { // demonstração: a gata sendo penteada
    girar(calmo ? 0 : -dt * 0.09, 0); const a = tm * 1.1, p = t => V(Math.sin(t * 0.7) * 0.75, Math.sin(t * 1.3) * 0.55, 1).applyQuaternion(Q).normalize(); pentear(p(a), p(a + 0.03), 0.05); ronrom = 0.4;
    herois.forEach((h, i) => { h.n ??= V(Math.sin(i * 1.05 - 2.6), 0.1 + (i % 2) * 0.25, Math.cos(i * 1.05 - 2.6)).normalize(); h.v ??= V(); h.g.visible = true; deslizar(h, dt, 4); });
  }
  aD.needsUpdate = true;
  if (voo > 0) { voo -= dt; Q.slerp(Qa, Math.min(1, dt * 5)); }
  camDir.copy(EZ).applyQuaternion(Q); camCima.copy(EY).applyQuaternion(Q); camLado.copy(EX).applyQuaternion(Q);
  const ar = cam.aspect, larg = modo === 'titulo' && ar > 1 ? 5.5 : 0; dist = mix(dist, Math.max(31, 11.6 / (Math.tan(cam.fov * Math.PI / 360) * ar) + 1), Math.min(1, dt * 4)); const alvo = tmp2.copy(camLado).multiplyScalar(-larg).addScaledVector(camCima, 1.2);
  cam.position.copy(camDir).multiplyScalar(dist).add(alvo).addScaledVector(camCima, 5); if (treme > 0 && !calmo) cam.position.addScaledVector(camLado, Math.sin(tm * 60) * treme * 0.25); cam.up.copy(camCima); cam.lookAt(alvo);
  sol.position.copy(camDir).multiplyScalar(22).addScaledVector(camCima, 24).addScaledVector(camLado, -14); mp.uniforms.luz.value.copy(sol.position).normalize(); T.gravidade.copy(camCima).multiplyScalar(-6);
  // desenhar bonecos
  const lista = modo === 'titulo' ? herois.map(h => ({ i: h.i, n: h.n, v: h.v, alt: 0, susto: 0 })) : bonecos;
  for (const b of lista) { const h = herois[b.i], vv = b.v.length(); postar(h.g, b.n, (b.ok ? 0.85 : 0.35) + b.alt + Math.abs(Math.sin(tm * 9 + b.i)) * 0.12 * lim(vv, 0, 1), b.v, 1.45); h.atualizar(d, b.ok || vv > 1.2 || b.susto > 0 ? 2 : 0); }
  for (const p of pulgas) { p.o.visible = !(p.fora > 0); if (p.o.visible) postar(p.o, p.n, 0.3 + Math.sin(p.f * Math.PI) * 1.3, p.v, 1.15, 0.5); }
  for (const c of comida) if (!c.pego) { postar(c.o, c.n, Math.sin(tm * 3 + c.n.x * 9) * 0.15, tmp.set(0, 0, 0), 1.15, 0.4); }
  for (const z of raios) { z.o.rotation.y; z.o.scale.setScalar(1 + Math.sin(tm * 12) * 0.03); }
  if (rato) { rato.o.visible = rato.fora <= 0; if (rato.o.visible) { postar(rato.o, rato.n, 0.35 + Math.abs(Math.sin(tm * 12)) * 0.12, rato.v, 1.25, 0.6); } }
  if (toque?.pente && toque.n && modo === 'jogo') { mpente.visible = true; postar(mpente, toque.n, 0.35, tmp.set(0, 0, 0), 1, 0.35); } else mpente.visible = false;
  const bom = ronrom > 0.6 || modo === 'fim' || treme > 0 || (fatual.s && modo === 'jogo' && espirro < 3), zanga = irrit > 0.55; olhos.forEach((o, i) => { o.visible = !bom; o.scale.y = zanga ? 0.45 : (tm + 2) % 4.6 < 0.14 ? 0.1 : 1; o.rotation.z = zanga ? (i ? 1 : -1) * -0.35 : 0; }); feliz.forEach(o => { o.visible = bom; });
  if (modo === 'jogo' && ronrom > 0.6 && Math.random() < dt * 5) T.solta(1, FACE.clone().multiplyScalar(RAIO + 1.5), 0xff7fa8, 2, 0.25, 1.4, FACE);
  som.ronronar(modo === 'jogo' || modo === 'fim' ? lim((ronrom - 0.35) * 1.4, 0, 0.8) : 0);
  if ((tAv -= dt) < 0) $('aviso').classList.remove('on');
  if ((pq -= dt) < 0 && modo === 'jogo') { pq = 0.15; $('rel').textContent = `${tempo | 0} s`; $('ron').firstElementChild.style.width = ronrom * 100 + '%'; $('px').textContent = livre ? 'livre' : `${peixes}/5 peixes`; if (livre) $('rel').textContent = ''; }
});
// ---------- guarda-roupa: cada gata penteada dá um acessório
const topo = V(0, 0.93, 0.37).normalize();
const ACES = [
  { nome: 'laço vermelho', n: V(0.36, 0.85, 0.5), f: m => { for (const s of [-1, 1]) m.add(G.bola, 0xff4d6a, s * 1.0, 1.4, 0, 1.0, 0.45, 0.75, 0, 0, s * 0.35); m.add(G.bola, 0xffcf2e, 0, 1.4, 0, 0.42); } },
  { nome: 'óculos redondos', face: 1, f: m => { for (const s of [-1, 1]) m.add(G.anel, 0x35203a, s * 1.55, 0.6, 1.05, 1.05, 1.05, 0.8); m.add(G.caps, 0x35203a, 0, 0.75, 1.1, 0.12, 0.35, 0.12, 0, 0, Math.PI / 2); } },
  { nome: 'coroa', n: topo, f: m => { m.add(G.cil, 0xffcf2e, 0, 1.3, 0, 1.3, 0.8, 1.3); for (let k = 0; k < 7; k++) { const a = k * 0.898; m.add(G.cone, 0xffcf2e, Math.sin(a) * 1.15, 2.1, Math.cos(a) * 1.15, 0.36, 0.95, 0.36).add(G.bolinha, FESTA[k % 5], Math.sin(a) * 1.15, 2.65, Math.cos(a) * 1.15, 0.2); } } },
  { nome: 'margarida', n: V(-0.42, 0.8, 0.52), f: m => { for (let k = 0; k < 8; k++) m.add(G.bola, 0xffffff, Math.sin(k * 0.785) * 0.95, 1.2, Math.cos(k * 0.785) * 0.95, 0.5, 0.2, 0.5); m.add(G.bola, 0xffb52e, 0, 1.3, 0, 0.55, 0.3, 0.55); } },
  { nome: 'sininho', face: 1, f: m => m.add(G.bola, 0xf2513f, 0, -3.1, 0.9, 1.7, 0.28, 0.35).add(G.bola, 0xffcf2e, 0, -3.6, 1.1, 0.62).add(G.bola, 0x7a4a00, 0, -3.8, 1.62, 0.13, 0.2, 0.1) },
  { nome: 'cartola', n: topo, f: m => m.add(G.cil, 0x43304f, 0, 1.05, 0, 2, 0.2, 2).add(G.cil, 0x43304f, 0, 2.1, 0, 1.25, 2.1, 1.25).add(G.cil, 0xff5d86, 0, 1.4, 0, 1.3, 0.45, 1.3) },
  { nome: 'bigode postiço', face: 1, f: m => { for (const s of [-1, 1]) m.add(G.bola, 0x5a3323, s * 0.7, -0.72, 1.05, 0.75, 0.28, 0.25, 0, 0, s * 0.25).add(G.bola, 0x5a3323, s * 1.4, -0.5, 1.0, 0.4, 0.18, 0.2, 0, 0, s * 0.8); } },
  { nome: 'chapéu de festa', n: topo, f: m => { m.add(G.cone, 0x4fd0f0, 0, 2.3, 0, 1.2, 3, 1.2).add(G.bola, 0xffcf2e, 0, 3.9, 0, 0.4); for (let k = 0; k < 9; k++) m.add(G.bolinha, FESTA[k % 5], Math.sin(k * 2.4) * (1 - k * 0.09), 1.2 + k * 0.25, Math.cos(k * 2.4) * (1 - k * 0.09), 0.17); } },
  { nome: 'antenas', n: topo, f: m => { for (const s of [-1, 1]) m.add(G.caps, 0x35203a, s * 0.9, 1.8, 0, 0.08, 1.3, 0.08, 0, 0, -s * 0.35).add(G.bola, 0xff77c2, s * 1.35, 2.95, 0, 0.42); } },
  { nome: 'chifre de unicórnio', n: V(0, 0.72, 0.7), f: m => { m.add(G.cone, 0xfff1c0, 0, 2.2, 0, 0.6, 3.4, 0.6); for (let k = 0; k < 4; k++) m.add(G.anel, 0xffb3d9, 0, 1.2 + k * 0.6, 0, 0.5 - k * 0.1, 0.5 - k * 0.1, 0.4, Math.PI / 2 + 0.2); } },
  { nome: 'óculos de estrela', face: 1, f: m => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(FORMAS.estrela.map(p => new THREE.Vector2(p[0], p[1]))), { depth: 0.15, bevelEnabled: false }); for (const s of [-1, 1]) m.add(g, 0xff4fa0, s * 1.6, 0.6, 0.98, 0.72); m.add(G.caps, 0xff4fa0, 0, 0.75, 1.1, 0.12, 0.3, 0.12, 0, 0, Math.PI / 2); } },
  { nome: 'auréola', n: topo, f: m => m.add(G.anel, 0xffe95c, 0, 3.1, 0, 1.7, 1.7, 1, Math.PI / 2) }
];
const AMOSTRA = [[0xffa94d, 0xfff0d8], [0xffffff, 0x57496b], [0xffedd3, 0x80594d], [0xfff3e0, 0xff9a42], [0xffa3d4, 0x9fe0ff], [0x8fa6c9, 0x5f7396], [0xf2ae48, 0x4b3040], [0xff6480, 0x67c456], [0x8ae8cd, 0x6b4636], [0xff6a2a, 0x54303c], [0xffdc55, 0xa987f0], [0x4a35a8, 0xd35bd6]];
let vestido = null; function vestirGata(k) { recordes.ace = k; if (vestido) { vestido.removeFromParent(); vestido.geometry.dispose(); vestido = null; } const a = ACES[k]; if (!a) return; const m = new Malha(false); a.f(m); vestido = m.mesh(contorno(1.1)); if (a.face) face.add(vestido); else { grudar(vestido, a.n.clone().normalize(), -0.2, V(0, -0.2, 1)); gata.add(vestido); } }
const hex = c => '#' + c1.set(c).getHexString();
function mapa12() {
  tela('mapa'); $('dica').classList.remove('on'); let soma = 0; const ab = Array.from({ length: 12 }, (_, k) => k === 0 || !!recordes[k - 1]);
  $('gatas').innerHTML = PELOS.map((p, k) => { const e = recordes[k]?.e || 0; soma += e; const [a, b] = AMOSTRA[k]; return `<button data-k="${k}" ${ab[k] ? '' : 'disabled'}><svg viewBox="0 0 60 52" aria-hidden="true"><path d="M9 28 11 4 26 14h8L49 4l2 24z" fill="${hex(b)}" stroke="#3a1f3d" stroke-width="3" stroke-linejoin="round"/><ellipse cx="30" cy="31" rx="24" ry="19" fill="${hex(a)}" stroke="#3a1f3d" stroke-width="3"/><circle cx="21" cy="30" r="3.6" fill="#3a1f3d"/><circle cx="39" cy="30" r="3.6" fill="#3a1f3d"/><path d="M26 37q2 3 4 0 2 3 4 0" fill="none" stroke="#3a1f3d" stroke-width="2.4" stroke-linecap="round"/></svg><b>${p.nome}</b><small>${ab[k] ? (e ? `${e} de 3 patinhas` : 'nova') : 'dormindo'}</small></button>`; }).join('');
  $('soma').textContent = `${soma} de 36 patinhas`; const tenho = ACES.map((a, k) => recordes[k]?.e ? `<button data-a="${k}" aria-pressed="${recordes.ace === k}">${a.nome}</button>` : '').join(''); $('roupas').innerHTML = tenho ? `<button data-a="-1" aria-pressed="${!(recordes.ace >= 0)}">nada</button>${tenho}` : '<span>Cada gata penteada ganha um acessório para vestir aqui.</span>';
}
$('gatas').onclick = e => { const b = e.target.closest('button'); if (b) { tela('jogo'); montar(+b.dataset.k); } };
$('roupas').onclick = e => { const b = e.target.closest('button'); if (b) { vestirGata(+b.dataset.a); guardar(); mapa12(); } };
$('livre').onclick = () => { tela('jogo'); montar(-1); };
const TINTAS = [null, 0xff5d86, 0xffa23c, 0xffdc45, 0x6fd66a, 0x4fc3f5, 0x8f6cf0, 0xffffff, 0x4b3550];
const pintaTintas = () => { $('tintas').innerHTML = TINTAS.map((c, i) => `<button data-c="${i}" aria-pressed="${tinta === c}" aria-label="${c === null ? 'Só pentear' : 'Tinta ' + i}" style="background:${c === null ? 'var(--creme)' : hex(c)}">${c === null ? 'pente' : ''}</button>`).join('') + '<button data-g="1">Outra gata</button><button data-g="2">Peixes</button><button data-g="3">Mapa</button>'; };
$('tintas').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.g === '1') pelagem(vest + 1); else if (b.dataset.g === '3') mapa12(); else if (b.dataset.g === '2') { comida.forEach(c => { c.pego = 0; c.o.visible = true; c.n.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(); }); } else tinta = TINTAS[+b.dataset.c]; pintaTintas(); };
pintaTintas(); vestirGata(recordes.ace ?? -1);
pelagem(0); girar(0.25, -0.1);
globalThis.cafune = { T, pentear, montar, girar, mirar, get bonecos() { return bonecos; }, get pulgas() { return pulgas; }, get nos() { return nos; }, get cocegas() { return cocegas; }, get modo() { return modo; }, get raios() { return raios; }, get rato() { return rato; }, mapa12, vestirGata, recordes, get est() { return { tempo, ronrom, peixes, fase }; }, tela, V, FACE };
