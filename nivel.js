// O percurso, em unidades planas. topo/base em y; x cresce para a frente.
const circ = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n * Math.PI * 2, i));
export const FORMAS = {
  coracao: circ(48, t => [0.1 * 16 * Math.sin(t) ** 3, 0.1 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]),
  estrela: circ(10, (t, i) => [Math.sin(t) * (i % 2 ? 0.8 : 1.8), Math.cos(t) * (i % 2 ? 0.8 : 1.8)]),
  lua: [...Array.from({ length: 25 }, (_, i) => { const a = 0.85 + i / 24 * (Math.PI * 2 - 1.7); return [1.6 * Math.cos(a), 1.6 * Math.sin(a)]; }),
    ...Array.from({ length: 19 }, (_, i) => { const a = -1.32 - i / 18 * (Math.PI * 2 - 2.64) + 0; return [0.75 + 1.24 * Math.cos(a), 1.24 * Math.sin(a)]; })],
  gato: [[-1.35, 1.75], [-0.6, 1.05], [0, 1.12], [0.6, 1.05], [1.35, 1.75], [1.5, 0.6], [1.45, -0.2], [1.1, -0.85], [0.5, -1.15], [0, -1.2], [-0.5, -1.15], [-1.1, -0.85], [-1.45, -0.2], [-1.5, 0.6], [-1.35, 1.75]],
  // formas só de vitrine
  feijao: circ(30, t => [0.52 * Math.cos(t) * (1 - 0.12 * Math.sin(t)), 0.72 * Math.sin(t)]),
  bola: circ(30, t => [0.62 * Math.cos(t), 0.62 * Math.sin(t)]),
  torre: circ(30, t => [0.5 * Math.cos(t), 2 * Math.sin(t)]),
  asa: circ(30, t => [1.9 * Math.cos(t), 0.42 * Math.sin(t) + 0.3 * Math.cos(2 * t)])
};
export const NOMES = { coracao: 'coração', estrela: 'estrela', lua: 'lua', gato: 'gato' };

export const BIOMAS = [
  { nome: 'Jardim do Quintal', x0: -20, x1: 56, topo: 0x62d26f, terra: 0xd98452, ceu: [0x2fa8ee, 0xc6f4f2], luz: 0xffffff },
  { nome: 'Lagoa Funda', x0: 56, x1: 112, topo: 0x35d0bd, terra: 0x4f86c9, ceu: [0x1d8fe0, 0xfff0bf], luz: 0xffffff },
  { nome: 'Cânion do Assobio', x0: 112, x1: 177, topo: 0xff9166, terra: 0xc7456f, ceu: [0xff7d7d, 0xffe6a8], luz: 0xfff0dd },
  { nome: 'Noite de Doce', x0: 177, x1: 275, topo: 0xc58dff, terra: 0x6a45b8, ceu: [0x2a1f73, 0xd06ac0], luz: 0xe9dcff }
];
export const biomaEm = x => BIOMAS.find(b => x < b.x1) || BIOMAS[3];

const F = -14; // fundo das colunas
const chao = (x0, x1, y1, y0 = F) => ({ x0, x1, y0, y1 });
export const SOLIDOS = [
  chao(-14, 14, 0), chao(14, 30, 3.6), { ...chao(21, 29, 10, 4.75), teto: 1 }, chao(30, 33, 0), { ...chao(33, 41, -0.3), prego: 1 }, chao(41, 56, 0),
  chao(56, 80, -5.2), { ...chao(67, 70, 6.2, -3.1), teto: 1 }, chao(80, 94, 0), { ...chao(97.5, 112, 9, -2.1), teto: 1 }, chao(94, 134, -5),
  chao(150, 156, 2), { ...chao(157.5, 168, 11, -2.6), teto: 1 }, chao(156, 183, -5), { ...chao(183, 189, -5.3), prego: 1 }, chao(189, 198, -5),
  chao(214, 226, -5), chao(226, 233, -1.4), chao(233, 240, 2.2), chao(240, 266, -1)
];
export const MOVEIS = [
  { ...chao(94, 97.5, 0, -0.8), tipo: 'racha' },
  { ...chao(124, 125.4, 6, -5), tipo: 'tijolo' },
  ...Array.from({ length: 8 }, (_, i) => ({ ...chao(198 + i * 2, 200 + i * 2, -5, -5.7), tipo: 'ponte', i }))
];
export const PORTAS = [
  { x: 47, porta: 51, y: 0, forma: 'coracao', min: 0.8, giro: 4 },
  { x: 87, porta: 91, y: 0, forma: 'estrela', min: 0.68, giro: 7 },
  { x: 172, porta: 176, y: -5, forma: 'lua', min: 0.72, giro: 5 },
  { x: 218.5, porta: 222.5, y: -5, forma: 'gato', min: 0.77, giro: 4 }
];
export const AGUA = { x0: 56, x1: 80, y: -0.35 };
export const SOPRO = { x0: 135.5, x1: 149.5, y1: 6.5 };       // vento que sobe
export const CONTRA = { x0: 179, x1: 191 };                   // vento contra
export const PONTOS = [0, 17, 31.4, 43, 53.5, 82, 93, 104, 114, 129, 151.6, 164, 178, 191.5, 216, 224.8, 229, 236];
export const FIM = 250;

export const DICAS = [
  [-9, 13.9, 'Muro alto. Desenhe um corpo bem comprido e pule para subir.'],
  [14, 30, 'Túnel baixo. Desenhe algo pequeno e achatado.'],
  [30, 41, 'Pregos! Quem é largo divide o peso e passa sem estourar.'],
  [43, 51, 'Molde de coração. Desenhe a forma igual para abrir a porta.'],
  [52, 67, 'Corpo largo boia, corpo estreito afunda. A pedra só deixa passar por baixo.'],
  [67, 80, 'Depois da pedra, fique largo de novo para subir.'],
  [83, 91, 'Agora uma estrela. Pode ser num traço só.'],
  [92, 98, 'Chão rachado. Fique bem pequeno e pule: massa junta pesa mais.'],
  [112, 125.5, 'Desenhe um círculo e pegue embalo. Bola rápida quebra tijolo.'],
  [126, 149, 'O vento sobe do abismo. Abra um corpo bem largo e plane.'],
  [150, 157.6, 'Fresta estreita. Só passa quem for fininho.'],
  [169, 176, 'Molde de lua. A curva pode virar para qualquer lado.'],
  [177, 190, 'O vento empurra quem é alto, e há pregos. Fique baixo e largo.'],
  [192, 213, 'A ponte cai atrás de você. Role, ou plane, ou invente.'],
  [215, 222, 'Último molde: cabeça de gato, com duas orelhas.'],
  [223, 240, 'A festa é logo ali em cima. Escale!']
];

const fila = (x0, x1, y, n) => Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * i / Math.max(1, n - 1), y]);
const arco = (x0, x1, y, h, n) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [x0 + (x1 - x0) * t, y + h * 4 * t * (1 - t)]; });
export const BOTOES = [
  ...fila(5, 9, 0.8, 3), ...fila(15.5, 19, 4.5, 3), [25, 11.2], ...fila(23, 27, 4.2, 3), ...fila(34.5, 39.5, 1.4, 4),
  ...arco(57, 66, 0.4, 0.8, 4), ...fila(60, 65, -4.4, 3), [68.5, -4.3], ...fila(73, 78, 0.5, 3), [85, 3.8],
  ...fila(100, 110, -4.2, 5), ...fila(116, 122, -4.2, 4), ...arco(137, 148, 1.5, 3, 6), [153, 6.2], [156.75, -1], [156.75, -3.5],
  ...fila(161, 167, -4.2, 3), ...fila(183.5, 188.5, -4.2, 3), ...fila(199, 213, -4.2, 6), [229.5, 1.2], [236.5, 3.6]
];
// herói solto numa bolha (os outros quatro ficam nas portas)
export const SOLTO = { x: 129.5, y: -3.6, heroi: 3 };
export const PRESOS = [1, 2, 4, 5];
