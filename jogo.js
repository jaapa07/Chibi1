// Molengo: laço principal, física, entrada e telas.
import { THREE, G, R, Malha, curva, por, lim, mix, neblina, toonCores, traco } from './base.js';
import { analisar, semelhanca, enxugar } from './corpo.js';
import { criarMundo, alturaEm } from './mundo.js';
import { Molengo, figurante } from './molengo.js';
import { HEROIS, criarHeroi } from './herois.js';
import { FORMAS, NOMES, BIOMAS, biomaEm, AGUA, SOPRO, CONTRA, PONTOS, FIM, DICAS, BOTOES, SOLTO, PRESOS } from './nivel.js';
import * as som from './som.js';

const $ = id => document.getElementById(id), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const render = new THREE.WebGLRenderer({ canvas: $('tela'), antialias: true, powerPreference: 'high-performance' });
render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFSoftShadowMap;
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.5, 700);
cena.fog = new THREE.Fog(0xffffff, 40, 150); cena.fog.color = neblina.uC.value;
const sol = new THREE.DirectionalLight(0xffffff, 2.3), ceuLuz = new THREE.HemisphereLight(0xffffff, 0xd9a8c8, 1.55);
sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.normalBias = 0.06; sol.shadow.bias = -0.0004;
Object.assign(sol.shadow.camera, { left: -17, right: 17, top: 15, bottom: -15, near: 1, far: 70 });
cena.add(sol, sol.target, ceuLuz);
const M = criarMundo(cena);

// ---------- estado
const LINHAGENS = [
  { nome: 'Chifres de escalada', uso: 'escalou', dom: 'alcança mais alto' },
  { nome: 'Asas de vento', uso: 'planou', dom: 'cai mais devagar' },
  { nome: 'Espinhos de roda', uso: 'rolou', dom: 'rola mais rápido' },
  { nome: 'Faíscas de bolso', uso: 'andou pequeno', dom: 'corre e pula mais' }
];
const inicial = () => ({ cp: 0, tempo: 0, desenhos: 0, botoes: [], herois: [0], heroi: 0, portas: 0, ev: [0, 0, 0, 0], xp: [0, 0, 0, 0], formas: [], quebrou: [] });
const CHAVE = 'molengo-v1';
let E = inicial(), modo = 'titulo', lento = 1;
const lerSalvo = () => { try { const v = JSON.parse(localStorage.getItem(CHAVE)); return v && Array.isArray(v.herois) ? { ...inicial(), ...v } : null; } catch { return null; } };
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch { /* sem armazenamento, sem problema */ } };

const padrao = analisar(FORMAS.feijao), alvos = {};
for (const p of M.portas) alvos[p.forma] = analisar(FORMAS[p.forma], true);
const heroi = new Molengo(); cena.add(heroi.raiz); heroi.heroi(0); heroi.vestir(padrao, false);
const P = { x: 0, y: 0, vx: 0, vy: 0, c: padrao, chao: true, coyote: 0, sobe: null, boia: false, naAgua: false, rola: false, morto: 0, pulos: 0, dir: 1, susto: 0, alegre: 0, vq: 0 };
const amigos = HEROIS.map((_, i) => { const a = criarHeroi(i); cena.add(a.g); a.g.visible = false; a.p = new THREE.Vector3(); return a; });
const bolhaSolta = new THREE.Mesh(G.bola, M.portas[0].bolha.material); bolhaSolta.scale.setScalar(1.45); cena.add(bolhaSolta);
const tem = i => E.heroi === i;

// ---------- partículas
const NP = 170, gP = new Malha(false).add(G.bolinha, 0xffffff).geo(), part = new THREE.InstancedMesh(gP, toonCores, NP), pl = new THREE.InstancedMesh(gP, traco, NP);
pl.instanceMatrix = part.instanceMatrix; part.frustumCulled = pl.frustumCulled = false; cena.add(part, pl);
const ps = Array.from({ length: NP }, () => ({ v: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0.1, g: 14 })); let pi = 0;
for (let i = 0; i < NP; i++) part.setColorAt(i, new THREE.Color(1, 1, 1));
const cor = new THREE.Color();
function solta(n, x, y, z, c, f = 4, r = 0.13, g = 14, vida = 0.8) {
  for (let i = 0; i < (calmo ? n / 3 : n); i++) {
    const p = ps[pi], a = Math.random() * 6.283, q = f * (0.4 + Math.random() * 0.6);
    Object.assign(p, { v: vida * (0.6 + Math.random() * 0.6), x: x + Math.cos(a) * 0.3, y: y + Math.sin(a) * 0.3, z, vx: Math.cos(a) * q, vy: Math.sin(a) * q + f * 0.4, vz: (Math.random() - 0.3) * f * 0.6, r: r * (0.6 + Math.random() * 0.8), g });
    part.setColorAt(pi, cor.set(Array.isArray(c) ? c[Math.random() * c.length | 0] : c)); pi = (pi + 1) % NP;
  }
  part.instanceColor.needsUpdate = true;
}
const FESTA = [0xff5d86, 0xffcf2e, 0x4fd0f0, 0x8fe07a, 0xb98bff];
// riscos de vento
const NV = 46, vento = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.05, 1, 3, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false }), NV); vento.frustumCulled = false; cena.add(vento);
const vs = Array.from({ length: NV }, (_, i) => ({ sobe: i < 28, a: Math.random(), b: Math.random(), z: Math.random() * 3.4 - 1.8, v: 0.35 + Math.random() * 0.3 }));

// ---------- física: o corpo é uma pilha de faixas, o mundo é uma lista de retângulos
const EPS = 0.0004; // menor que a queda de um passo parado, senão o chão "pisca"
function bate(x, y, c, s) {
  if (y >= s.y1 - EPS || y + c.h <= s.y0 + EPS || x + c.w / 2 <= s.x0 + EPS || x - c.w / 2 >= s.x1 - EPS) return false;
  for (const l of c.linhas) if (y + l.y0 < s.y1 - EPS && y + l.y1 > s.y0 + EPS && x + l.x0 < s.x1 - EPS && x + l.x1 > s.x0 + EPS) return true;
  return false;
}
const ativo = s => !s.fora;
const livre = (x, y, c) => !M.solidos.some(s => ativo(s) && bate(x, y, c, s));
const corta = (ax, ay, bx, by) => M.solidos.some(s => { if (!ativo(s)) return false; for (let i = 0; i <= 12; i++) { const x = mix(ax, bx, i / 12), y = mix(ay, by, i / 12); if (x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1) return true; } return false; });

function moverX(dx) {
  let r = null; P.x += dx;
  for (const s of M.solidos) {
    if (!ativo(s) || !bate(P.x, P.y, P.c, s)) continue;
    if (s.tipo === 'tijolo' && ((P.rola && Math.abs(P.vx) > 8.5) || tem(3))) { quebrar(s); continue; }
    let e = 0;
    for (const l of P.c.linhas) if (P.y + l.y0 < s.y1 - EPS && P.y + l.y1 > s.y0 + EPS) {
      const o = dx > 0 ? s.x0 - (P.x + l.x1) : s.x1 - (P.x + l.x0);
      if (dx > 0 ? o < e : o > e) if (P.x + l.x1 > s.x0 && P.x + l.x0 < s.x1) e = o;
    }
    P.x += e; if (!r || s.y1 > r.y1) r = s;
  }
  return r;
}
function moverY(dy) {
  let r = null; P.y += dy;
  for (const s of M.solidos) {
    if (!ativo(s) || !bate(P.x, P.y, P.c, s)) continue;
    if (dy <= 0) { let e = 0; for (const l of P.c.linhas) if (P.x + l.x0 < s.x1 - EPS && P.x + l.x1 > s.x0 + EPS && P.y + l.y0 < s.y1 && P.y + l.y1 > s.y0) e = Math.max(e, s.y1 - (P.y + l.y0)); P.y += e; r = s; }
    else { let e = 0; for (const l of P.c.linhas) if (P.x + l.x0 < s.x1 - EPS && P.x + l.x1 > s.x0 + EPS && P.y + l.y1 > s.y0 && P.y + l.y0 < s.y1) e = Math.min(e, s.y0 - (P.y + l.y1)); P.y += e; r = s; }
  }
  return r;
}
function quebrar(s, guardar = true) {
  s.fora = true; s.mesh.visible = false; if (!guardar) return;
  E.quebrou.push(s.tipo); som.tocar('quebra'); tremor = 0.5;
  for (let y = s.y0; y < s.y1; y += 1.2) solta(9, (s.x0 + s.x1) / 2, y + 0.5, 0, [0xffc773, 0xf7a94f, 0xf2d9a0], 7, 0.26);
  aviso(s.tipo === 'racha' ? 'Craque! Tem um caminho lá embaixo.' : 'Strike!');
}

const ctrl = { e: 0, d: 0, p: 0 }; let puloPedido = 0, tremor = 0, corre = -1;
const teclas = {};
function passoFisico(dt) {
  if (P.morto > 0) { P.morto -= dt; if (P.morto <= 0) renascer(); return; }
  const c = P.c, x0 = P.x, dirI = (teclas.d || ctrl.d ? 1 : 0) - (teclas.e || ctrl.e ? 1 : 0), dir = modo === 'jogo' ? dirI : 0;
  P.susto = Math.max(0, P.susto - dt); P.alegre = Math.max(0, P.alegre - dt); puloPedido = Math.max(0, puloPedido - dt);
  P.naAgua = P.x > AGUA.x0 && P.x < AGUA.x1 && P.y < AGUA.y - 0.1;
  const flut = P.naAgua && c.w >= 2.2; P.rola = c.redondo && !P.naAgua;
  // escalada em andamento
  if (P.sobe) {
    P.y += 11 * dt; P.vy = 0;
    if (P.y >= P.sobe.y + 0.01) { P.y = P.sobe.y + 0.01; P.x += P.sobe.d * 0.16; P.vx = P.sobe.d * 3; P.sobe = null; P.chao = true; }
    return;
  }
  // andar
  let max = P.rola ? 11 + E.ev[2] * 1.1 : 6 + E.ev[3] * 0.35, ac = P.rola ? 15 : 46;
  if (P.naAgua) { max *= 0.62; ac *= 0.5; }
  const alvo = dir * max, atr = P.rola && !dir ? 7 : ac; P.vx += lim(alvo - P.vx, -atr * dt, atr * dt); if (dir) P.dir = dir;
  // vento contra: empurra quem é alto
  let emp = 0; if (P.x > CONTRA.x0 && P.x < CONTRA.x1) emp = -15 * lim((c.h - 1.05) / 0.8, 0, 1.4);
  // pular
  P.coyote = P.chao || P.boia ? 0.1 : P.coyote - dt; if (P.chao || P.boia) P.pulos = 0;
  if (puloPedido > 0 && modo === 'jogo' && (P.coyote > 0 || (tem(1) && P.pulos < 1))) {
    if (P.coyote <= 0) { P.pulos++; solta(8, P.x, P.y, 0, 0xd9b3ff, 3); }
    P.vy = 8.1 + (tem(0) ? 1.5 : 0) + E.ev[3] * 0.3; P.coyote = 0; puloPedido = 0; P.chao = P.boia = false; som.tocar('pulo');
  }
  // gravidade, planar, vento que sobe, água
  const asa = c.w + (tem(4) ? 0.9 : 0) + E.ev[1] * 0.35, vt = 22 / (1 + (asa / 1.9) ** 3); P.boia = false; let planando = false;
  if (flut) { const f = AGUA.y - 0.3 - P.y; P.vy = mix(P.vy, lim(f * 5, -3, 3.4), Math.min(1, dt * 7)); if (Math.abs(f) < 0.35) P.boia = true; }
  else if (P.naAgua) { P.vy = Math.max(P.vy - 13 * dt, -3.2); }
  else {
    P.vy -= 26 * dt;
    if (P.vy < -vt) { P.vy = mix(P.vy, -vt, Math.min(1, dt * 14)); planando = asa >= 2.6 && !P.chao; }
    if (P.x > SOPRO.x0 && P.x < SOPRO.x1 && P.y < SOPRO.y1 && c.w >= 2.2) { const q = 7 * Math.min(1, (asa - 1.4) / 1.6) * lim((SOPRO.y1 - P.y) / 2.5, 0, 1); P.vy = mix(P.vy, q, Math.min(1, dt * 4)); planando = true; }
  }
  // mover
  const parede = moverX((P.vx + emp) * dt), vq = P.vy; P.vq = vq;
  const batY = moverY(P.vy * dt), era = P.chao; P.chao = false;
  if (batY) {
    if (vq <= 0) {
      P.chao = true; P.vy = 0;
      if (batY.tipo === 'racha' && ((c.compacto && vq < -6) || (tem(3) && vq < -6))) { E.xp[3] += 3; quebrar(batY); P.chao = false; P.vy = -4; }
      else { if (!era && vq < -5) { heroi.vm -= lim(-vq * 0.5, 2, 7); som.tocar('cai'); solta(5, P.x, P.y + 0.1, 0.6, 0xffffff, 2.2, 0.12, 2, 0.4); } }
      if (batY.tipo === 'ponte' && corre < 0) corre = 0;
    } else P.vy = 0;
  }
  // escalar
  if (parede && dir && Math.sign(P.vx || dir) === dir) {
    const topo = Math.max(...M.solidos.filter(s => ativo(s) && bate(P.x + dir * 0.06, P.y, c, s)).map(s => s.y1), parede.y1), alt = topo - P.y;
    if (alt > 0.01 && alt <= c.h * (0.65 + E.ev[0] * 0.06) + (P.boia ? 0.4 : 0) && livre(P.x + dir * 0.16, topo + 0.01, c)) { P.sobe = { y: topo, d: dir }; if (alt > 0.7) E.xp[0] += alt * 1.3; }
    else P.vx = 0;
  }
  // experiência por uso
  const and = Math.abs(P.x - x0); if (planando || P.boia) E.xp[1] += dt * 1.1; if (P.rola && P.chao) E.xp[2] += and * 0.16; if (c.compacto && !P.rola && P.chao) E.xp[3] += and * 0.12;
  // perigos
  if (!tem(2) && c.w < 2.6) for (const s of M.solidos) if (s.prego && P.x + c.linhas[0].x1 > s.x0 && P.x + c.linhas[0].x0 < s.x1 && P.y < s.y1 + 0.3) { morrer('Ploc! Corpo estreito fura nos pregos.'); return; }
  if (P.y < -15) { morrer('Opa. Quem é largo cai devagar.'); return; }
  if (P.x < -11) P.x = -11;
  // ponte que cai
  if (corre >= 0) { corre += dt; const f = 198 + (corre - 0.45) * 8.6; for (const s of M.moveis) if (s.tipo === 'ponte' && !s.fora && s.x1 < f) { s.fora = true; s.cai = 0.01; } }
}
function morrer(t) { P.morto = 0.75; heroi.raiz.visible = false; solta(26, P.x, P.y + P.c.h / 2, 0.3, HEROIS[E.heroi].massa, 6, 0.24); som.tocar('estoura'); aviso(t); }
function renascer() {
  const x = PONTOS[E.cp], y = alturaEm(x); corre = -1;
  for (const s of M.moveis) if (s.tipo === 'ponte') { s.fora = false; s.cai = 0; s.mesh.position.y = 0; s.mesh.visible = true; }
  Object.assign(P, { x, y: y + 0.02, vx: 0, vy: 0, morto: 0, sobe: null, chao: true }); heroi.raiz.visible = true;
  if (!livre(P.x, P.y, P.c)) vestir(padrao); else vestir(P.c);
}
function vestir(c) { P.c = c; heroi.vestir(c); }

// Troca de corpo no lugar: procura o encaixe mais próximo que não atravesse parede.
function encaixar(c) {
  const a = P.c, cy = P.y + a.h / 2, noChao = P.chao || (P.naAgua && !P.boia), base = noChao ? P.y : cy - c.h / 2; let m = null;
  const lx = c.w / 2 + 0.25;
  for (let dy = -2.6; dy <= 2.61; dy += 0.2) for (let dx = -lx; dx <= lx + 0.01; dx += lx / 8) {
    const y = base + dy, d = Math.abs(dx) + Math.abs(dy) * 1.3; if ((m && d >= m.d) || (noChao && dy < -0.01)) continue;
    if (livre(P.x + dx, y, c) && !corta(P.x, cy, P.x + dx, Math.max(y + Math.min(c.h / 2, a.h / 2), y + 0.1))) m = { x: P.x + dx, y, d };
  }
  return m;
}
export function desenhar(pts) {
  if (modo !== 'jogo' || P.morto > 0) return false;
  const c = analisar(pts), m = encaixar(c);
  if (!m) { c.geo.dispose(); som.tocar('nao'); aviso('Essa forma não cabe aqui.'); heroi.vm = 4; return false; }
  P.x = m.x; P.y = m.y; P.sobe = null; E.desenhos++; vestir(c); som.tocar('massa', c);
  E.formas.push(c.pts); if (E.formas.length > 16) E.formas.splice(1, 1);
  solta(14, P.x, P.y + c.h / 2, 0.4, HEROIS[E.heroi].massa, 4.5, 0.17); mostrarForma(); testarMolde(true); return true;
}
function testarMolde(avisar) {
  const p = M.portas.find(q => !q.aberta && Math.abs(P.x - q.x) < 3.4); if (!p) return;
  const s = semelhanca(P.c, alvos[p.forma], p.giro);
  if (s.nota >= p.min) abrir(p);
  else if (avisar) aviso(`${Math.round(s.nota / p.min * 99)}% parecido com ${NOMES[p.forma]}. ${s.nota > p.min * 0.8 ? 'Quase!' : 'Capriche no contorno.'}`);
}
function abrir(p, ja = false) {
  p.aberta = true; p.sol.fora = true; p.ench.visible = true; p.bolha.visible = false; if (ja) { p.t = 9; return; }
  const h = PRESOS[p.i]; E.portas = p.i + 1; som.tocar('porta'); P.alegre = 2; tremor = 0.25;
  solta(40, p.x, p.y + 3, -1, FESTA, 7, 0.17, 9, 1.3); libertar(h, evoluir());
}
function evoluir() {
  let b = 0; for (let i = 0; i < 4; i++) if (E.ev[i] < 3 && (E.ev[b] >= 3 || E.xp[i] > E.xp[b])) b = i;
  E.ev[b]++; const q = LINHAGENS[b]; E.xp = E.xp.map((v, i) => i === b ? v * 0.35 : v); heroi.evoluir(E.ev); heroi.mola = -0.5; pintaEvo();
  return `Evoluiu: ${q.nome} ${E.ev[b]}. Você ${q.uso} bastante, agora ${q.dom}.`;
}
function libertar(h, extra = '') {
  if (!E.herois.includes(h)) E.herois.push(h); amigos[h].p.copy(amigos[h].g.position); cartao(h, extra); pintaTime(); salvar();
}
function trocar(i) {
  if (!E.herois.includes(i) || i === E.heroi || P.morto > 0 || (modo !== 'jogo' && modo !== 'titulo')) return;
  E.heroi = i; heroi.heroi(i); heroi.mola = -0.4; som.tocar('massa', { area: 1 }); solta(12, P.x, P.y + P.c.h / 2, 0.4, HEROIS[i].massa, 4); pintaTime(); mostrarForma(); aviso(`${HEROIS[i].nome}: ${HEROIS[i].poder.toLowerCase()}.`);
}

// ---------- telas
let tAviso = 0, tDica = 0, dicaAtual = -1;
const aviso = t => { $('aviso').textContent = t; $('aviso').classList.add('on'); tAviso = 2.8; };
const fundoR = i => `background-position:${[0, 1, 2, 5, 3, 4][i] * 20}% 0`;
let tCartao = 0;
function cartao(h, extra) { $('cartao').innerHTML = `<i style="${fundoR(h)}"></i><div><b>${HEROIS[h].nome} entrou no time</b><span>${HEROIS[h].poder}. Toque no retrato para trocar.</span>${extra ? `<span class="ev">${extra}</span>` : ''}</div>`; $('cartao').classList.add('on'); tCartao = 6.5; }
function pintaTime() { $('time').innerHTML = HEROIS.map((h, i) => { const t = E.herois.includes(i); return `<button id="h${i}" data-h="${i}" ${t ? '' : 'disabled'} aria-pressed="${i === E.heroi}" aria-label="${t ? `${h.nome}: ${h.poder}` : 'Herói ainda preso'}" title="${t ? `${h.nome}: ${h.poder}` : 'Ainda preso'}"><i style="${fundoR(i)}"></i></button>`; }).join(''); }
function pintaEvo() { $('evo').innerHTML = LINHAGENS.map((l, i) => E.ev[i] ? `${l.nome} ${E.ev[i]}` : '').filter(Boolean).join(', '); }
const mini = $('mini').getContext('2d');
function mostrarForma() {
  const c = P.c, k = 58 / Math.max(c.w, c.h, 1.6); mini.clearRect(0, 0, 80, 80); mini.lineJoin = mini.lineCap = 'round'; mini.fillStyle = mini.strokeStyle = '#' + new THREE.Color(HEROIS[E.heroi].massa).getHexString();
  const b = c.pts.reduce((a, p) => [Math.min(a[0], p[0]), Math.max(a[1], p[0]), Math.min(a[2], p[1]), Math.max(a[3], p[1])], [9, -9, 9, -9]);
  mini.beginPath(); c.pts.forEach((p, i) => mini[i ? 'lineTo' : 'moveTo'](40 + (p[0] - (b[0] + b[1]) / 2) * k, 40 - (p[1] - (b[2] + b[3]) / 2) * k)); mini.lineWidth = 0.34 * k; mini.stroke(); mini.closePath(); mini.fill();
  $('traits').textContent = tracos(c);
}
function tracos(c) { const t = []; if (c.redondo) t.push('redondo: rola'); if (c.w >= 2.6) t.push('largo: plana e boia'); else if (c.w >= 2.2) t.push('boia'); if (c.alto) t.push('alto: escala'); if (c.compacto && !c.redondo) t.push('pequeno: pesado'); return t.join(', ') || 'comum'; }
const tempoTxt = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
function hud() { $('nb').textContent = `${E.botoes.length}/${BOTOES.length}`; $('nt').textContent = tempoTxt(E.tempo); }

// ---------- desenho na tela
const lousa = $('lousa'), lx = lousa.getContext('2d'); let risco = null, idR = null, dpr = 1;
const raio = new THREE.Raycaster(), plano = new THREE.Plane(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
function telaMundo(px, py) {
  const a = P.x / R; v2.set(Math.sin(a), 0, Math.cos(a)); plano.setFromNormalAndCoplanarPoint(v2, curva(P.x, 0, 0, v1));
  raio.setFromCamera({ x: px / innerWidth * 2 - 1, y: 1 - py / innerHeight * 2 }, cam); const q = raio.ray.intersectPlane(plano, v2); if (!q) return null;
  curva(P.x, 0, 0, v1); return [(q.x - v1.x) * Math.cos(a) - (q.z - v1.z) * Math.sin(a), q.y];
}
function traçar() {
  lx.setTransform(dpr, 0, 0, dpr, 0, 0); lx.clearRect(0, 0, innerWidth, innerHeight); if (!risco || risco.length < 2) return;
  const o = telaMundo(innerWidth / 2, innerHeight / 2), o2 = telaMundo(innerWidth / 2 + 10, innerHeight / 2), u = o && o2 ? 10 / Math.abs(o2[0] - o[0]) : 40;
  const c = '#' + new THREE.Color(HEROIS[E.heroi].massa).getHexString(); lx.lineJoin = lx.lineCap = 'round';
  const cam2 = f => { lx.beginPath(); risco.forEach((p, i) => lx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); if (f) lx.closePath(); };
  cam2(true); lx.globalAlpha = 0.4; lx.fillStyle = c; lx.fill(); lx.globalAlpha = 1; cam2(); lx.lineWidth = 0.34 * u + 7; lx.strokeStyle = '#3a1f3d'; lx.stroke(); cam2(); lx.lineWidth = 0.34 * u; lx.strokeStyle = c; lx.stroke();
  cam2(); lx.translate(-0.05 * u, -0.06 * u); lx.lineWidth = 0.07 * u; lx.strokeStyle = 'rgba(255,255,255,.65)'; lx.stroke(); lx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const pw = risco.map(p => telaMundo(p[0], p[1])).filter(Boolean); if (pw.length > 3 && Math.hypot(pw[0][0] - pw.at(-1)[0], pw[0][1] - pw.at(-1)[1]) + pw.length > 5) {
    const m = analisar(pw, true), t = `${m.w.toFixed(1)} × ${(m.h).toFixed(1)}  ${tracos(m)}`; lx.font = '700 17px Grandstander, system-ui, sans-serif'; const w = lx.measureText(t).width, [x, y] = risco.at(-1), X = lim(x - w / 2, 14, innerWidth - w - 14), Y = Math.max(40, Math.min(...risco.map(p => p[1])) - 26);
    lx.lineWidth = 6; lx.strokeStyle = '#3a1f3d'; lx.strokeText(t, X, Y); lx.fillStyle = '#fff'; lx.fillText(t, X, Y);
  }
}
lousa.addEventListener('pointerdown', e => { if (modo !== 'jogo' || risco || e.button) return; e.preventDefault(); risco = [[e.clientX, e.clientY]]; idR = e.pointerId; try { lousa.setPointerCapture(idR); } catch { /* ponteiro sintético */ } });
lousa.addEventListener('pointermove', e => { if (!risco || e.pointerId !== idR) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const u = risco.at(-1); if (Math.hypot(q.clientX - u[0], q.clientY - u[1]) > 3) risco.push([q.clientX, q.clientY]); } });
const fimR = e => {
  if (!risco || e.pointerId !== idR) return; const r = risco; risco = null; traçar(); if (e.type === 'pointercancel') return;
  let l = 0; for (let i = 1; i < r.length; i++) l += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]);
  if (l < 16) puloPedido = 0.14; else desenhar(r.map(p => telaMundo(p[0], p[1])).filter(Boolean));
};
lousa.addEventListener('pointerup', fimR); lousa.addEventListener('pointercancel', fimR); lousa.addEventListener('contextmenu', e => e.preventDefault());
const mapa = { ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd' };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (mapa[e.code]) { teclas[mapa[e.code]] = 1; if (modo === 'jogo') e.preventDefault(); }
  if (['Space', 'ArrowUp', 'KeyW'].includes(e.code) && modo === 'jogo') { if (!e.repeat) puloPedido = 0.14; e.preventDefault(); }
  if (/^Digit[1-6]$/.test(e.code)) trocar(+e.code[5] - 1);
  if (e.code === 'Escape' || e.code === 'KeyP') modo === 'jogo' ? pausar() : modo === 'pausa' && voltar();
  if (e.code === 'KeyM') $('som').click(); if (e.code === 'KeyR' && modo === 'jogo') renascer();
});
addEventListener('keyup', e => { if (mapa[e.code]) teclas[mapa[e.code]] = 0; });
const soltaTudo = () => { teclas.e = teclas.d = ctrl.e = ctrl.d = 0; risco = null; };
addEventListener('blur', soltaTudo); document.addEventListener('visibilitychange', () => { if (document.hidden && modo === 'jogo') pausar(); });
for (const [id, k] of [['be', 'e'], ['bd', 'd']]) { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); ctrl[k] = 1; }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { ctrl[k] = 0; }); b.addEventListener('contextmenu', e => e.preventDefault()); }
$('bp').addEventListener('pointerdown', e => { e.preventDefault(); puloPedido = 0.14; });
$('time').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { trocar(+b.dataset.h); b.blur?.(); } });
$('som').addEventListener('click', e => { const v = $('som').getAttribute('aria-pressed') !== 'true'; $('som').setAttribute('aria-pressed', v); $('som').textContent = v ? 'Sem som' : 'Som'; som.silenciar(v); e.currentTarget.blur(); });
const tela = n => { modo = n; document.body.dataset.modo = n; soltaTudo(); };
function pausar() { tela('pausa'); som.pausar(true); }
function voltar() { tela('jogo'); som.pausar(false); }
$('pausar').onclick = pausar; $('voltar').onclick = voltar; $('refazer').onclick = () => { voltar(); renascer(); }; $('zerar').onclick = () => { voltar(); comecar(true); };

function comecar(novo) {
  som.ligar(); E = novo ? inicial() : lerSalvo() || inicial(); limparFesta();
  for (const p of M.portas) { p.aberta = false; p.sol.fora = false; p.ench.visible = false; p.bolha.visible = true; p.t = 0; p.mesh.position.y = p.y; if (p.i < E.portas) abrir(p, true); }
  for (const s of M.moveis) { s.fora = false; s.mesh.visible = true; s.mesh.position.y = 0; s.cai = 0; if (E.quebrou.includes(s.tipo)) quebrar(s, false); }
  M.botoes.forEach((b, i) => { b.pego = E.botoes.includes(i); b.s = b.pego ? 0 : 1; });
  amigos.forEach((a, i) => { a.g.visible = E.herois.includes(i); a.p.set(0, -99, 0); });
  heroi.heroi(E.heroi); heroi.evoluir(E.ev); P.c = padrao; renascer(); camX = P.x; camY = P.y; dicaAtual = -1; pintaTime(); pintaEvo(); mostrarForma(); hud(); tela('jogo'); salvar();
}
$('novo').onclick = () => comecar(true); $('continuar').onclick = () => comecar(false); $('denovo').onclick = () => comecar(true);
const sv = lerSalvo(); if (sv && sv.cp > 0) $('continuar').hidden = false;

// ---------- festa final
let bailes = [];
function limparFesta() { bailes.forEach(b => b.livre()); bailes = []; }
function festa() {
  tela('festa'); som.tocar('festa'); P.vx = 0; P.alegre = 1e9; heroi.raiz.visible = true;
  E.formas.slice(-14).forEach((f, i) => { const b = figurante(f, FESTA[i % 5]), l = 1 + (i / 7 | 0); b.raiz.scale.setScalar(0.62); cena.add(b.raiz); por(b.raiz, 243.6 + (i % 7) * 2.45 + (l % 2) * 0.6, [0, 0.5, 1.3][l], [0, -5.3, -7.3][l]); b.f = i * 0.7; bailes.push(b); });
  $('fb').textContent = `${E.botoes.length} de ${BOTOES.length}`; $('ft').textContent = tempoTxt(E.tempo); $('fd').textContent = E.desenhos;
  const top = LINHAGENS.map((l, i) => [E.ev[i], l.nome]).filter(v => v[0]).sort((a, b) => b[0] - a[0]); $('fe').textContent = top.map(v => `${v[1]} ${v[0]}`).join(', ') || 'nenhuma';
  try { localStorage.removeItem(CHAVE); } catch { /* nada a apagar */ }
}

// ---------- quadro
let camX = 0, camY = 0, tm = 0, sobra = 0, zoom = 0; const mt = new THREE.Matrix4(), q1 = new THREE.Quaternion(), e1 = new THREE.Euler(), s1 = new THREE.Vector3(), ca = new THREE.Color(), cb = new THREE.Color(), alvoC = new THREE.Vector3();
const vitrine = ['feijao', 'coracao', 'asa', 'estrela', 'torre', 'gato', 'bola', 'lua']; let iv = 0, tv = 0;
function clima(x, dt) {
  const b = biomaEm(x), k = dt > 1 ? 1 : Math.min(1, dt * 1.4); neblina.uC.value.lerp(cb.set(b.ceu[1]), k); M.ceu.material.uniforms.a.value.lerp(ca.set(b.ceu[0]), k);
  const n = M.ceu.material.uniforms.n; n.value = mix(n.value, b === BIOMAS[3] ? 1 : 0, k); sol.color.lerp(ca.set(b.luz), k); M.nuvens.material.color.lerp(ca.set(b === BIOMAS[3] ? 0xb79bf0 : b === BIOMAS[2] ? 0xffe3d0 : 0xffffff), k); som.clima(BIOMAS.indexOf(b));
}
function quadro(dt) {
  tm += dt; const alvoL = risco && risco.length > 2 ? 0.1 : 1; lento += (alvoL - lento) * Math.min(1, dt * 16); const d = modo === 'pausa' ? 0 : dt * lento;
  if (modo === 'jogo' || modo === 'festa') { sobra = Math.min(sobra + d, 0.1); while (sobra >= 1 / 120) { passoFisico(1 / 120); sobra -= 1 / 120; } }
  if (modo === 'jogo') {
    E.tempo += d;
    for (let i = E.cp + 1; i < PONTOS.length; i++) if (P.x > PONTOS[i] - 0.4 && P.x < PONTOS[i] + 6 && P.chao && P.y > alturaEm(PONTOS[i]) - 1) { E.cp = i; salvar(); }
    const ima = tem(5) ? 4.5 : 0;
    M.botoes.forEach((b, i) => { if (b.pego) return; const dx = Math.max(0, Math.abs(b.x - P.x) - P.c.w / 2), dy = b.y < P.y ? P.y - b.y : Math.max(0, b.y - P.y - P.c.h), r = Math.hypot(dx, dy); if (P.morto <= 0 && r < 0.45 + ima) { b.pego = true; E.botoes.push(i); som.tocar('botao', E.botoes.length); solta(7, b.x, b.y, 0.2, 0xffffff, 3, 0.08); } });
    if (!E.herois.includes(SOLTO.heroi) && Math.abs(P.x - SOLTO.x) < 1.2 + P.c.w / 2 && Math.abs(P.y - SOLTO.y + 1) < 3) { som.tocar('porta'); solta(30, SOLTO.x, SOLTO.y, 0, FESTA, 6); libertar(SOLTO.heroi); }
    if (P.morto <= 0) testarMolde(false);
    if (P.x > FIM && P.chao) festa();
    const id = DICAS.findIndex(v => P.x >= v[0] && P.x <= v[1]); if (id !== dicaAtual) { dicaAtual = id; tDica = 0; $('dica').classList.remove('on'); } tDica += d;
    if (tCartao > 0) $('dica').classList.remove('on'); else if (id >= 0 && tDica > (id < 1 ? 0.4 : 0.9) && !$('dica').classList.contains('on')) { $('dica').textContent = DICAS[id][2]; $('dica').classList.add('on'); }
    hud(); traçar();
  }
  if (modo === 'titulo') { tv += dt; if (tv > 1.9) { tv = 0; iv++; vestir(analisar(FORMAS[vitrine[iv % vitrine.length]])); const h = iv % 6; heroi.heroi(h); solta(12, P.x, P.y + P.c.h / 2, 0.5, HEROIS[h].massa, 4); } P.rola = false; P.alegre = 1; }
  if ((tAviso -= dt) < 0) $('aviso').classList.remove('on'); if ((tCartao -= dt) < 0) $('cartao').classList.remove('on');
  // herói
  por(heroi.raiz, P.x, P.y, 0); heroi.atualizar(d, { vx: P.sobe ? 0 : P.vx, vy: P.chao ? 0 : P.vy, chao: P.chao || P.boia, rola: P.rola && modo === 'jogo', susto: P.vy < -9, alegre: P.alegre > 0 });
  // amigos
  let ordem = 0; const xt = modo === 'titulo';
  amigos.forEach((a, i) => {
    const solto = E.herois.includes(i), porta = M.portas.find(p => PRESOS[p.i] === i); let m = 0; a.g.visible = true; a.g.scale.setScalar(1);
    if (xt) { a.g.visible = i !== iv % 6; por(a.g, -2.7 + i * 1.45, 0, -1.5); m = 0; }
    else if (modo === 'festa') { por(a.g, 243.8 + i * 2.5, -0.3, -3.2); a.g.visible = i !== E.heroi; m = 2; }
    else if (!solto) { const x = porta ? porta.porta : SOLTO.x, y = porta ? porta.y + 5.7 : SOLTO.y; por(a.g, x, y - 0.95 + Math.sin(tm * 2 + i) * 0.12, 0); const bo = porta ? porta.bolha : bolhaSolta; bo.position.copy(curva(x, y + Math.sin(tm * 2 + i) * 0.12, 0, v1)); }
    else if (i === E.heroi) a.g.visible = false;
    else { // segue planando atrás
      ordem++; curva(P.x - P.dir * (0.6 + ordem * 1.15), P.y + 1.3 + Math.sin(tm * 2 + i) * 0.2 + (ordem % 2) * 0.5, -1.0, v1); if (a.p.y < -50) a.p.copy(v1); a.p.lerp(v1, Math.min(1, d * 3.2)); a.g.position.copy(a.p); a.g.rotation.y = P.x / R; a.g.scale.setScalar(0.62); m = 1; a.g.visible = P.morto <= 0;
    }
    a.atualizar(d || 0, m);
  });
  bolhaSolta.visible = !xt && !E.herois.includes(SOLTO.heroi);
  bailes.forEach(b => { b.f += d; b.atualizar(d, { vx: 0, vy: 0, chao: true, alegre: true }); b.giro.position.y = Math.abs(Math.sin(b.f * 5)) * 0.35; });
  if (modo === 'festa' && Math.random() < dt * 7) solta(5, 243 + Math.random() * 16, 6.5, -1, FESTA, 1.5, 0.14, 3, 2.6);
  // portas e ponte
  for (const p of M.portas) { p.aro.rotation.z = 0; if (p.aberta) { p.t += d; p.mesh.position.y = p.y - Math.min(4.8, p.t * p.t * 6); p.ench.scale.setScalar(1 + Math.max(0, 0.5 - p.t) * Math.sin(p.t * 20) * 0.5); } }
  for (const s of M.moveis) if (s.cai) { s.cai += d; s.mesh.position.y = -9 * s.cai * s.cai; if (s.cai > 2.4) s.mesh.visible = false; }
  M.bandeiras.forEach((b, i) => { if (b) b.scale.setScalar(mix(b.scale.x, i <= E.cp && !xt ? 1 : 0.55, Math.min(1, d * 6))); });
  // botões
  M.botoes.forEach((b, i) => { b.s = b.pego ? Math.max(0, b.s - d * 5) : 1; const pux = b.pego ? 1 - b.s : 0, x = mix(b.x, P.x, pux), y = b.s <= 0 ? -900 : mix(b.y + Math.sin(tm * 2.4 + b.x) * 0.1, P.y + P.c.h / 2, pux); mt.compose(curva(x, y, 0.1, v1), q1.setFromEuler(e1.set(0, x / R + tm * 1.8 + i, 0)), s1.setScalar(Math.max(0.001, b.s))); M.bi.setMatrixAt(i, mt); }); M.bi.instanceMatrix.needsUpdate = true;
  // partículas
  ps.forEach((p, i) => { p.v -= d; if (p.v > 0) { p.vy -= p.g * d; p.x += p.vx * d; p.y += p.vy * d; p.z += p.vz * d; } mt.compose(p.v > 0 ? curva(p.x, p.y, p.z, v1) : v1.set(0, -900, 0), q1.identity(), s1.setScalar(p.v > 0 ? p.r * Math.min(1, p.v * 3) : 0.0001)); part.setMatrixAt(i, mt); }); part.instanceMatrix.needsUpdate = true;
  vs.forEach((w, i) => { w.a = (w.a + d * w.v) % 1; const k = Math.sin(w.a * Math.PI); let x, y; if (w.sobe) { x = mix(SOPRO.x0 + 0.5, SOPRO.x1 - 0.5, w.b) + Math.sin(w.a * 9) * 0.3; y = mix(-11, SOPRO.y1 + 1, w.a); e1.set(0, x / R, 0); } else { x = mix(CONTRA.x1, CONTRA.x0, w.a); y = -4 + w.b * 4; e1.set(0, x / R, Math.PI / 2); } mt.compose(curva(x, y, w.z, v1), q1.setFromEuler(e1), s1.set(k, k * 1.3, k)); vento.setMatrixAt(i, mt); }); vento.instanceMatrix.needsUpdate = true;
  M.espuma.position.y = Math.sin(tm * 1.7) * 0.06;
  // câmera por fora do anel
  const ar = innerWidth / innerHeight, fest = modo === 'festa', perto = xt ? 13 : fest ? 17 : 14.5; let dist = Math.max(perto, (xt ? 9.6 : fest ? 17 : 12.2) / (2 * Math.tan(cam.fov * Math.PI / 360) * ar)); dist = Math.min(dist, 32);
  const lado = xt && ar > 1 ? -3.2 : 0, fx = fest ? 251 : P.x + (xt ? lado : P.dir * 1.3 + P.vx * 0.12), fy = fest ? 0.6 : P.y + Math.min(P.c.h, 3) * 0.32 + (xt ? (ar > 1 ? 2.1 : 0.9) : 1.1); zoom = zoom ? mix(zoom, dist, Math.min(1, dt * 3)) : dist;
  if (P.morto <= 0) { camX = mix(camX, fx, Math.min(1, d * 4.5)); camY = mix(camY, xt ? fy : fy, Math.min(1, d * 4)); }
  tremor = Math.max(0, tremor - dt); const tr = calmo ? 0 : tremor * 0.35; curva(camX, camY + (xt ? 0.9 : 2.7), zoom, cam.position); curva(camX, camY, 0, alvoC); cam.position.y += Math.sin(tm * 70) * tr; cam.lookAt(alvoC);
  clima(camX, dt); neblina.uN.value = cena.fog.near = zoom + 22; neblina.uF.value = cena.fog.far = zoom + 150;
  M.ceu.position.copy(cam.position); M.altas.rotation.y = tm * 0.006;
  const a = camX / R; sol.target.position.copy(alvoC); sol.position.copy(curva(camX - 9, camY + 19, 13, v1)); 
  let dg = a - M.gata.rotation.y; M.gata.rotation.y += dg * Math.min(1, dt * 1.6); M.cabeca.rotation.z = Math.sin(tm * 0.7) * 0.05; M.cabeca.rotation.x = 0.12 + Math.sin(tm * 0.9) * 0.02; const pz = (tm + 3) % 5.2 < 0.16 ? 0.1 : 1; M.olhos.forEach(o => { o.scale.y = pz; });
  if (!globalThis.SEMTELA) render.render(cena, cam);
}
let qual = 1, lentos = 0;
function medir() { dpr = Math.min(devicePixelRatio || 1, 2); lousa.width = innerWidth * dpr; lousa.height = innerHeight * dpr; render.setPixelRatio(Math.min(dpr, 1.75) * qual); render.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); zoom = 0; }
addEventListener('resize', medir); medir(); clima(0, 2); pintaTime();
let ult = 0;
function laço(t) {
  const dt = Math.min(0.05, (t - ult) / 1000 || 0.016); if (ult && t - ult > 30) lentos++; else lentos = Math.max(0, lentos - 0.5); ult = t;
  if (lentos > 50 && qual > 0.5) { qual -= 0.2; lentos = 0; if (qual < 0.7) render.shadowMap.enabled = false; medir(); }
  if (!globalThis.MANUAL) quadro(dt); requestAnimationFrame(laço);
}
document.body.dataset.modo = 'titulo'; $('carregando').remove(); requestAnimationFrame(laço);
globalThis.molengo = { P, M, get E() { return E; }, quadro, desenhar, comecar, teclas, trocar, pular: () => { puloPedido = 0.14; }, get modo() { return modo; }, analisar, semelhanca, alvos, FORMAS, renascer, render };
