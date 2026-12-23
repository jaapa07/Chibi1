// O corpo de massa desenhado: sozinho, ou vestido por um dos heróis.
import { THREE, G, Malha, toon, traco, contorno, lim } from './base.js';
import { analisar } from './corpo.js';
import { HEROIS, criarCabeca, criarArma, mecha } from './herois.js';

const preto = 0x35203a;
const gOlho = new Malha(false).add(G.bola, preto, 0, 0, 0, 0.2, 0.28, 0.1).add(G.bolinha, 0xffffff, -0.06, 0.11, 0.08, 0.075, 0.085, 0.04).add(G.bolinha, 0xffffff, 0.07, -0.1, 0.08, 0.04, 0.045, 0.03).geo();
const gBoca = new Malha(false).add(G.arco, preto, 0, 0, 0, 0.11, 0.11, 0.2, 0, 0, Math.PI).geo();
const gO = new Malha(false).add(G.bola, 0x8f2748, 0, -0.04, 0, 0.1, 0.13, 0.05).geo();
const gBroto = new Malha(false).add(G.cil, 0x3f9e5a, 0, 0.12, 0, 0.035, 0.3, 0.035).add(G.bolinha, 0x62d26f, -0.17, 0.32, 0, 0.2, 0.09, 0.12, 0, 0, -0.5).add(G.bolinha, 0x62d26f, 0.17, 0.32, 0, 0.2, 0.09, 0.12, 0, 0, 0.5).geo();
const brilho = new THREE.MeshBasicMaterial({ color: 0xfff27a }), brilho2 = new THREE.MeshBasicMaterial({ color: 0x8ff4ff });
const mv = toon({ vertexColors: true }), rosa = toon({ color: 0xff7f7f }), linhaG = contorno(1.25);

export class Molengo {
  constructor(cor = 0xffc92e, pe = 0xff6a3d) {
    this.raiz = new THREE.Group(); this.giro = new THREE.Group(); this.eixo = new THREE.Group(); this.massa = new THREE.Group();
    this.raiz.add(this.giro); this.giro.add(this.eixo); this.eixo.add(this.massa);
    this.mat = toon({ color: cor }); this.corpo = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); this.corpo.castShadow = true;
    this.linha = new THREE.Mesh(this.corpo.geometry, linhaG); this.massa.add(this.corpo, this.linha);
    this.rosto = new THREE.Group(); this.massa.add(this.rosto);
    this.olhos = [-1, 1].map(s => { const o = new THREE.Mesh(gOlho, mv); o.position.x = s * 0.33; this.rosto.add(o); return o; });
    for (const s of [-1, 1]) { const b = new THREE.Mesh(G.bolinha, rosa); b.scale.set(0.12, 0.075, 0.04); b.position.set(s * 0.58, -0.2, -0.03); this.rosto.add(b); }
    this.boca = new THREE.Mesh(gBoca, mv); this.boca.position.set(0, -0.12, 0.05); this.ooo = new THREE.Mesh(gO, mv); this.ooo.position.set(0, -0.2, 0.05); this.rosto.add(this.boca, this.ooo);
    this.broto = new THREE.Mesh(gBroto, mv); this.broto.castShadow = true; this.broto.add(new THREE.Mesh(gBroto, traco)); this.massa.add(this.broto);
    const mp = toon({ color: pe });
    const parte = () => { const m = new THREE.Mesh(G.bolinha, mp); m.castShadow = true; m.add(new THREE.Mesh(G.bolinha, linhaG)); return m; };
    this.pes = [parte(), parte()]; this.pes.forEach(p => { p.scale.set(0.2, 0.15, 0.27); this.giro.add(p); });
    this.maos = [parte(), parte()]; this.maos.forEach(p => { p.scale.setScalar(0.14); p.material = this.mat; this.massa.add(p); });
    this.ang = 0; this.mola = 0; this.vm = 0; this.fase = 0; this.pisca = 2; this.vira = 0;
  }
  // troca quem está dentro da massa
  heroi(i) {
    this.cabs ??= []; this.armas ??= [];
    for (const o of [...this.cabs, ...this.armas]) if (o) o.visible = false;
    if (!this.cabs[i]) {
      const c = criarCabeca(i), h = HEROIS[i];
      const gola = new Malha(false).add(G.anel, new THREE.Color(h.massa).multiplyScalar(0.72), 0, -0.05, -0.12, 0.56, 0.5, 0.8).mesh(); c.add(gola);
      this.cabs[i] = c; this.massa.add(c); this.armas[i] = criarArma(i); this.maos[1].parent.add(this.armas[i]);
    }
    this.h = i; this.cab = this.cabs[i]; this.arma = this.armas[i]; this.cab.visible = this.arma.visible = true;
    this.mat.color.set(HEROIS[i].massa); this.pes[0].material.color.set(HEROIS[i].bota); this.rosto.visible = this.broto.visible = false;
    if (this.c) this.ajustar();
  }
  // ev = [chifres, asas, espinhos, faíscas], cada um de 0 a 3
  evoluir(ev) {
    this.ev = ev; this.evo?.removeFromParent(); this.evo = new THREE.Group(); this.massa.add(this.evo);
    this.asas = []; this.chif = null; this.esp = []; this.fai = [];
    if (ev[1]) for (const s of [-1, 1]) { const m = new Malha(false), n = ev[1] + 2; for (let k = 0; k < n; k++) { const a = 0.8 - k * 0.38, l = 0.75 + ev[1] * 0.24 - k * 0.1; m.add(mecha([0, 0, 0], [s * l * 0.6, a * l + 0.25, -0.1], [s * l * 1.15, a * l - 0.1, -0.15], 0.34, 0.35), k % 2 ? 0xdff6ff : 0xffffff); } m.add(G.bolinha, 0xffcf2e, 0, 0, 0.03, 0.12); const o = m.mesh(); this.asas.push(o); this.evo.add(o); }
    if (ev[0]) { const m = new Malha(false), l = 0.35 + ev[0] * 0.2; for (const s of [-1, 1]) { m.add(mecha([s * 0.1, 0, 0], [s * 0.4, l * 0.5, 0], [s * 0.3, l * 1.2, 0], 0.13, 1), 0xffe7b0); for (let k = 1; k < ev[0]; k++) m.add(mecha([s * 0.27, l * 0.32 * k, 0], [s * 0.5, l * 0.35 * k, 0], [s * 0.6, l * 0.35 * k + 0.25, 0], 0.08, 1), 0xffc870); } this.chif = m.mesh(); this.evo.add(this.chif); }
    const ge = ev[2] && new Malha(false).add(G.cone, 0xffcf2e, 0, 0.1, 0, 0.13, 0.32 + ev[2] * 0.06, 0.13).geo();
    for (let k = 0; k < ev[2] * 4 + 2 && ev[2]; k++) { const o = new THREE.Mesh(ge, mv); o.add(new THREE.Mesh(ge, traco)); this.esp.push(o); this.evo.add(o); }
    for (let k = 0; k < ev[3] * 2; k++) { const o = new THREE.Mesh(G.bolinha, k % 2 ? brilho : brilho2); o.scale.setScalar(0.09); this.fai.push(o); this.evo.add(o); }
    if (this.c) this.ajustar();
  }
  ajustar() {
    if (this.evo) {
      const c = this.c, L = c.linhas, m = this.meio();
      this.asas.forEach((o, i) => o.position.set(this.mx[i], this.my + 0.25, -0.1));
      this.chif?.position.set(c.topo.x, c.topo.y - m - 0.05, 0);
      this.esp.forEach((o, i) => { const a = (i + 0.5) / this.esp.length * 6.2832, y = m + Math.sin(a) * (c.h / 2 - 0.16), l = L.reduce((p, q) => Math.abs((q.y0 + q.y1) / 2 - y) < Math.abs((p.y0 + p.y1) / 2 - y) ? q : p); const dir = Math.cos(a), x = Math.abs(dir) < 0.35 ? (l.x0 + l.x1) / 2 + dir * (l.x1 - l.x0) / 2 : dir > 0 ? l.x1 : l.x0; o.position.set(x, y - m, -0.05); o.rotation.z = a - Math.PI / 2; });
    }
    if (!this.cab) return; const c = this.c, e = lim(c.rosto.r * 1.18, 0.42, 1.5);
    this.cab.scale.setScalar(e); this.cab.position.set(c.rosto.x, c.rosto.y - this.meio(), Math.max(c.rosto.z - 0.18 * e, 0.12)); this.arma.scale.setScalar(lim(e * 0.95, 0.55, 1.1));
  }
  vestir(c, estouro = true) {
    this.c = c; this.corpo.geometry.dispose(); this.corpo.geometry = this.linha.geometry = c.geo;
    const e = lim(c.rosto.r * 1.15, 0.3, 1.15);
    this.rosto.position.set(c.rosto.x, c.rosto.y - this.meio(), c.rosto.z + 0.02); this.rosto.scale.setScalar(e);
    this.corpo.position.y = this.linha.position.y = -this.meio();
    this.broto.position.set(c.topo.x, c.topo.y - this.meio() - 0.06, 0); this.broto.scale.setScalar(lim(Math.sqrt(c.area) * 0.6, 0.6, 1.3));
    this.eixo.position.y = this.meio();
    const b = c.linhas[0], b2 = c.linhas[1] || b, lb = Math.min(b.x0, b2.x0), rb = Math.max(b.x1, b2.x1), v = Math.min(0.75, (rb - lb) * 0.27), m = (lb + rb) / 2;
    this.px = [m - v, m + v];
    const lm = c.linhas.reduce((a, l) => Math.abs((l.y0 + l.y1) / 2 - c.rosto.y + 0.25) < Math.abs((a.y0 + a.y1) / 2 - c.rosto.y + 0.25) ? l : a);
    this.mx = [lm.x0 - 0.05, lm.x1 + 0.05]; this.my = (lm.y0 + lm.y1) / 2 - this.meio();
    this.ajustar(); this.ang = 0; if (estouro) { this.mola = -0.55; this.vm = 0; }
  }
  meio() { return this.c.h / 2; }
  // e: {vx, vy, chao, rola, susto, alegre, dir}
  atualizar(dt, e) {
    this.vm += (-this.mola * 260 - this.vm * 13) * dt; this.mola += this.vm * dt;
    const sq = lim(this.mola + lim(e.vy * 0.008, -0.12, 0.1) * (e.chao ? 0 : 1), -0.6, 0.45);
    this.fase += dt * (4 + Math.abs(e.vx) * 1.9);
    const and = lim(Math.abs(e.vx) / 6, 0, 1) * (e.chao ? 1 : 0), resp = Math.sin(this.fase * 0.7) * 0.018 * (1 - and);
    this.massa.scale.set(1 - sq * 0.6 - resp, 1 + sq + resp, 1 - sq * 0.6);
    this.massa.position.y = -this.meio() * (1 - this.massa.scale.y) + (e.rola ? 0 : Math.abs(Math.sin(this.fase)) * 0.09 * and);
    if (e.rola) this.ang -= e.vx * dt / Math.max(0.35, this.meio());
    else { const alvo = Math.round(this.ang / 6.2832) * 6.2832 - lim(e.vx * 0.016, -0.14, 0.14) + Math.sin(this.fase) * 0.05 * and + (e.alegre ? Math.sin(this.fase * 1.4) * 0.16 : 0); this.ang += (alvo - this.ang) * Math.min(1, dt * 12); }
    this.eixo.rotation.z = this.ang;
    const alvoV = e.rola ? 0 : lim(e.vx * 0.09, -0.5, 0.5); this.vira += (alvoV - this.vira) * Math.min(1, dt * 9); this.giro.rotation.y = this.vira;
    this.pes.forEach((p, i) => {
      const f = this.fase + i * Math.PI; p.visible = !e.rola;
      p.position.set(this.px[i] + Math.sin(f) * 0.2 * and, 0.14 + Math.max(0, Math.cos(f)) * 0.2 * and - (e.chao ? 0 : 0.04), 0.1);
      p.rotation.x = e.chao ? 0 : 0.5;
    });
    this.maos.forEach((p, i) => { const s = i ? 1 : -1, sobe = e.alegre || e.susto ? 0.4 + Math.sin(this.fase * 2 + i) * 0.12 : !e.chao ? 0.25 : Math.sin(this.fase + i * Math.PI) * 0.12 * and; p.position.set(this.mx[i] + s * 0.04, this.my + sobe, 0.12); });
    this.pisca -= dt; if (this.pisca < -0.13) this.pisca = 1.5 + Math.random() * 3;
    for (const o of this.olhos) { o.scale.y = this.pisca < 0 ? 0.12 : e.susto ? 1.2 : 1; o.position.x = Math.sign(o.position.x) * 0.33 + lim(e.vx * 0.006, -0.05, 0.05); }
    this.ooo.visible = !!(e.susto || e.alegre); this.boca.visible = !this.ooo.visible;
    if (this.cab) {
      this.cab.userData.pisca(this.pisca < 0); this.cab.rotation.set(lim(-e.vy * 0.015, -0.2, 0.2), this.vira * 0.5, Math.sin(this.fase * 0.5) * 0.04);
      this.arma.position.copy(this.maos[1].position); this.arma.position.z += 0.05; this.arma.visible = !e.rola;
      this.arma.rotation.z = this.h === 2 ? 0 : e.alegre ? -0.2 + Math.sin(this.fase * 2) * 0.3 : this.h < 2 ? -0.9 - and * 0.5 : -0.25;
    }
    this.asas?.forEach((o, i) => { const s = i ? 1 : -1; o.rotation.z = s * (e.chao ? -0.25 : 0.1 + Math.sin(this.fase * 2.4) * 0.35); o.visible = !e.rola; });
    this.fai?.forEach((o, i) => { const a = this.fase * 0.5 + i * 6.2832 / this.fai.length, r = Math.max(0.7, this.c.w * 0.62); o.position.set(Math.cos(a) * r, Math.sin(a * 2) * 0.3, Math.sin(a) * r); });
    this.broto.rotation.z = lim(e.vx * 0.05, -0.6, 0.6) + Math.sin(this.fase * 0.8) * 0.12;
  }
  livre() { this.corpo.geometry.dispose(); this.mat.dispose(); this.raiz.removeFromParent(); }
}

export function figurante(pts, cor, h = -1) { const m = new Molengo(cor, 0xffffff); if (h >= 0) m.heroi(h); m.vestir(analisar(pts)); return m; }
