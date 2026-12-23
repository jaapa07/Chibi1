// Peças comuns: curvatura do mundo, materiais toon, contorno e construtor de malhas.
import * as THREE from './vendor/three.module.min.js';
export { THREE };

// O caminho é plano na lógica (x para frente, y para cima) e enrolado num anel de raio R na tela.
export const R = 48;
export const curva = (x, y, z, v = new THREE.Vector3()) => {
  const a = x / R, r = R + z;
  return v.set(Math.sin(a) * r, y, Math.cos(a) * r);
};
export const por = (o, x, y, z = 0) => { curva(x, y, z, o.position); o.rotation.y = x / R; };

export const sorteio = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const lim = (v, a, b) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;

const degraus = new THREE.DataTexture(new Uint8Array([120, 190, 255, 255]), 4, 1, THREE.RedFormat);
degraus.minFilter = degraus.magFilter = THREE.NearestFilter;
degraus.needsUpdate = true;

export const toon = o => new THREE.MeshToonMaterial({ gradientMap: degraus, ...o });
export const toonCores = toon({ vertexColors: true });

export const neblina = { uC: { value: new THREE.Color() }, uN: { value: 40 }, uF: { value: 150 } };
export const contorno = (larg = 1, cor = 0x3a1f3d) => new THREE.ShaderMaterial({
  side: THREE.BackSide,
  uniforms: { ...neblina, uL: { value: larg * 0.0026 }, uCor: { value: new THREE.Color(cor) } },
  vertexShader: `uniform float uL; varying float vD;
  void main(){ vec4 p=vec4(position,1.); vec3 n=normal;
  #ifdef USE_INSTANCING
  p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
  #endif
  vec4 m=modelViewMatrix*p; n=normalize(normalMatrix*n+vec3(1e-5)); vD=-m.z;
  m.xyz+=n*uL*clamp(vD,5.,60.); gl_Position=projectionMatrix*m; }`,
  fragmentShader: `uniform vec3 uCor,uC; uniform float uN,uF; varying float vD;
  void main(){ gl_FragColor=vec4(mix(uCor,uC,smoothstep(uN,uF,vD)),1.);
  #include <colorspace_fragment>
  }`
});
export const traco = contorno(1);

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(),
  _p = new THREE.Vector3(), _s = new THREE.Vector3(), _n = new THREE.Vector3(), _nm = new THREE.Matrix3(), _c = new THREE.Color();

// Junta muitas formas coloridas numa malha só (poucas chamadas de desenho).
export class Malha {
  constructor(curvar = true) { this.curvar = curvar; this.p = []; this.n = []; this.c = []; this.i = []; }
  add(g, cor, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
    _nm.getNormalMatrix(_m); _c.set(cor);
    const P = g.attributes.position, N = g.attributes.normal, base = this.p.length / 3;
    for (let k = 0; k < P.count; k++) {
      _p.fromBufferAttribute(P, k).applyMatrix4(_m);
      _n.fromBufferAttribute(N, k).applyMatrix3(_nm).normalize();
      if (this.curvar) {
        const a = _p.x / R, s = Math.sin(a), c = Math.cos(a), nx = _n.x, nz = _n.z;
        curva(_p.x, _p.y, _p.z, _p);
        _n.set(nx * c + nz * s, _n.y, -nx * s + nz * c);
      }
      this.p.push(_p.x, _p.y, _p.z); this.n.push(_n.x, _n.y, _n.z); this.c.push(_c.r, _c.g, _c.b);
    }
    const I = g.index;
    if (I) for (let k = 0; k < I.count; k++) this.i.push(base + I.getX(k));
    else for (let k = 0; k < P.count; k++) this.i.push(base + k);
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i);
    return g;
  }
  mesh(linha = traco, sombra = true) {
    const g = this.geo(), m = new THREE.Mesh(g, toonCores);
    m.castShadow = m.receiveShadow = sombra;
    if (linha) m.add(new THREE.Mesh(g, linha));
    return m;
  }
}

// Bloco de cantos macios, já subdividido para acompanhar a curva.
export function bloco(x0, x1, y0, y1, z0, z1, r = 0.3) {
  const L = [x1 - x0, y1 - y0, z1 - z0];
  r = Math.min(r, L[0] / 2.01, L[1] / 2.01, L[2] / 2.01);
  const eixo = (l, passo) => {
    const a = [0, r * 0.3, r], n = Math.max(1, Math.round((l - 2 * r) / passo));
    for (let k = 1; k < n; k++) a.push(r + (l - 2 * r) * k / n);
    return a.concat([l - r, l - r * 0.3, l]);
  };
  const A = [eixo(L[0], 1.6), eixo(L[1], 4), eixo(L[2], 4)];
  const g = new THREE.BoxGeometry(1, 1, 1, A[0].length - 1, A[1].length - 1, A[2].length - 1);
  const P = g.attributes.position, N = g.attributes.normal, v = [0, 0, 0], q = [0, 0, 0];
  for (let k = 0; k < P.count; k++) {
    let d = 0;
    for (let e = 0; e < 3; e++) {
      const i = Math.round((P.getComponent(k, e) + 0.5) * (A[e].length - 1));
      v[e] = A[e][i]; q[e] = lim(v[e], r, L[e] - r); d += (v[e] - q[e]) ** 2;
    }
    d = Math.sqrt(d) || 1;
    const n = v.map((c, e) => (c - q[e]) / d);
    P.setXYZ(k, x0 + q[0] + n[0] * r, y0 + q[1] + n[1] * r, z0 + q[2] + n[2] * r);
    N.setXYZ(k, n[0], n[1], n[2]);
  }
  return g;
}

export const G = {
  bola: new THREE.SphereGeometry(1, 18, 12),
  bolinha: new THREE.SphereGeometry(1, 8, 6),
  cil: new THREE.CylinderGeometry(1, 1, 1, 16),
  cone: new THREE.ConeGeometry(1, 1, 9),
  tronco: new THREE.CylinderGeometry(0.7, 1, 1, 12),
  caps: new THREE.CapsuleGeometry(1, 1, 4, 10),
  anel: new THREE.TorusGeometry(1, 0.22, 6, 20),
  arco: new THREE.TorusGeometry(1, 0.16, 6, 14, Math.PI),
  meia: new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2)
};
