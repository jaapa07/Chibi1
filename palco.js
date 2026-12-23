// Base dos modelos 2 e 3: tela, luz, partículas, qualidade automática e laço.
import { THREE, G, Malha, toonCores, traco, neblina, mix } from './base.js';
export const $ = id => document.getElementById(id);
export const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const FESTA = [0xff5d86, 0xffcf2e, 0x4fd0f0, 0x8fe07a, 0xb98bff];
export const retrato = i => `background-position:${[0, 1, 2, 5, 3, 4][i] * 20}% 0`;

export function criarPalco({ fov = 40, sombra = 16, ceu = [0x88ccff, 0xffffff], perto = 40, longe = 160 }) {
  const render = new THREE.WebGLRenderer({ canvas: $('tela'), antialias: true, powerPreference: 'high-performance' });
  render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFSoftShadowMap;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, 0.5, 600);
  neblina.uC.value.set(ceu[1]); neblina.uN.value = perto; neblina.uF.value = longe;
  cena.fog = new THREE.Fog(0xffffff, perto, longe); cena.fog.color = neblina.uC.value;
  const sol = new THREE.DirectionalLight(0xffffff, 2.3), geral = new THREE.HemisphereLight(0xffffff, 0xd9b0c8, 1.55);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.normalBias = 0.06; sol.shadow.bias = -0.0004;
  Object.assign(sol.shadow.camera, { left: -sombra, right: sombra, top: sombra, bottom: -sombra, near: 1, far: 90 }); cena.add(sol, sol.target, geral);
  const fundo = new THREE.Mesh(new THREE.SphereGeometry(280, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false,
    uniforms: { a: { value: new THREE.Color(ceu[0]) }, b: { value: new THREE.Color(ceu[1]) } },
    vertexShader: 'varying vec4 v; void main(){ v=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=v; }',
    fragmentShader: 'uniform vec3 a,b; varying vec4 v; void main(){ gl_FragColor=vec4(mix(b,a,smoothstep(-.9,1.,v.y/v.w)),1.);\n#include <colorspace_fragment>\n}' }));
  fundo.renderOrder = -10; fundo.frustumCulled = false; cena.add(fundo);

  // partículas em espaço livre
  const N = 200, g = new Malha(false).add(G.bolinha, 0xffffff).geo(), inst = new THREE.InstancedMesh(g, toonCores, N), lin = new THREE.InstancedMesh(g, traco, N);
  lin.instanceMatrix = inst.instanceMatrix; inst.frustumCulled = lin.frustumCulled = false; cena.add(inst, lin);
  const ps = Array.from({ length: N }, () => ({ v: 0, p: new THREE.Vector3(), d: new THREE.Vector3(), r: 0.1 })), cor = new THREE.Color(), mt = new THREE.Matrix4(); let k = 0;
  for (let i = 0; i < N; i++) inst.setColorAt(i, cor.set(0xffffff));
  const P = { render, cena, cam, sol, fundo, gravidade: new THREE.Vector3(0, -12, 0), dpr: 1 };
  P.solta = (n, pos, c, f = 4, r = 0.13, vida = 0.8, cima = null) => {
    for (let i = 0; i < (calmo ? n / 3 : n); i++) {
      const q = ps[k]; q.v = vida * (0.6 + Math.random() * 0.6); q.r = r * (0.6 + Math.random() * 0.8);
      q.d.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(); q.p.copy(pos).addScaledVector(q.d, 0.25); q.d.multiplyScalar(f * (0.5 + Math.random() * 0.6)); if (cima) q.d.addScaledVector(cima, f * 0.7);
      inst.setColorAt(k, cor.set(Array.isArray(c) ? c[Math.random() * c.length | 0] : c)); k = (k + 1) % N;
    } inst.instanceColor.needsUpdate = true;
  };
  P.partes = dt => { ps.forEach((q, i) => { q.v -= dt; if (q.v > 0) { q.d.addScaledVector(P.gravidade, dt); q.p.addScaledVector(q.d, dt); const e = q.r * Math.min(1, q.v * 3); mt.makeScale(e, e, e).setPosition(q.p); } else mt.makeScale(0.001, 0.001, 0.001).setPosition(0, -900, 0); inst.setMatrixAt(i, mt); }); inst.instanceMatrix.needsUpdate = true; };

  const lousa = $('lousa'); let qual = 1, lentos = 0, ult = 0;
  P.medir = () => { P.dpr = Math.min(devicePixelRatio || 1, 2); if (lousa) { lousa.width = innerWidth * P.dpr; lousa.height = innerHeight * P.dpr; } render.setPixelRatio(Math.min(P.dpr, 1.75) * qual); render.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); P.aoMedir?.(); };
  addEventListener('resize', P.medir);
  P.iniciar = quadro => {
    P.medir(); $('carregando')?.remove();
    P.quadro = dt => { quadro(dt); P.partes(dt); fundo.position.copy(cam.position); if (!globalThis.SEMTELA) render.render(cena, cam); };
    const f = t => { const dt = Math.min(0.05, (t - ult) / 1000 || 0.016); if (ult && t - ult > 30) lentos++; else lentos = Math.max(0, lentos - 0.5); ult = t; if (lentos > 50 && qual > 0.5) { qual -= 0.2; lentos = 0; if (qual < 0.7) render.shadowMap.enabled = false; P.medir(); } if (!globalThis.MANUAL) P.quadro(dt); requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };
  return P;
}
export { mix };
