// Sons e música, tudo gerado na hora.
let ac, vol, mus, mudo = false, relogio, passo = 0, prox = 0, noite = 0;
let ritmo = 1, tom = 0, ron;
export const tema = (r, t) => { ritmo = r; tom = t; };
const hz = n => 440 * 2 ** ((n - 69) / 12);
export function ligar() {
  if (ac) { ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  vol = ac.createGain(); vol.gain.value = mudo ? 0 : 0.5; vol.connect(ac.destination);
  mus = ac.createGain(); mus.gain.value = 0.32; mus.connect(vol);
  prox = ac.currentTime + 0.1; relogio = setInterval(compasso, 90);
}
export const silenciar = v => { mudo = v; if (vol) vol.gain.setTargetAtTime(v ? 0 : 0.5, ac.currentTime, 0.03); };
export const pausar = v => ac && (v ? ac.suspend() : ac.resume());
export const clima = b => { noite = b === 3 ? 1 : 0; };
function nota(f, t, d, tipo, g, dest = vol, f2) {
  const o = ac.createOscillator(), a = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + 0.008); a.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(a).connect(dest); o.start(t); o.stop(t + d + 0.02);
}
function chiado(t, d, g, f, dest = vol) {
  const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length) ** 2;
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; a.gain.value = g; s.connect(q).connect(a).connect(dest); s.start(t);
}
const ACORDES = [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]], MEL = [7, 0, 4, 2, 0, 0, 4, 0, 9, 0, 7, 4, 0, 2, 0, 0, 5, 0, 9, 7, 0, 5, 0, 4, 2, 0, 4, 7, 0, 11, 0, 0];
function compasso() {
  while (prox < ac.currentTime + 0.25) {
    const p = passo % 32, ac3 = ACORDES[(p / 8) | 0].map(n => n + tom), t = prox;
    if (p % 4 === 0) nota(hz(ac3[0] - 24), t, 0.34, 'triangle', 0.5, mus);
    if (p % 2) nota(hz(ac3[(p >> 1) % 3]), t, 0.2, 'sine', 0.24, mus);
    if (MEL[p] && (passo % 128 > 31)) { const n = hz(72 + tom + MEL[p] - (noite ? 12 : 0)); nota(n, t, noite ? 0.7 : 0.32, 'sine', 0.26, mus); nota(n * 4, t, 0.07, 'sine', 0.06, mus); }
    if (p % 4 === 2) chiado(t, 0.05, 0.16, 7000, mus);
    prox += (noite ? 0.2 : 0.172) * ritmo; passo++;
  }
}
// ronrom contínuo, volume de 0 a 1
export function ronronar(v) {
  if (!ac || ac.state !== 'running') return;
  if (!ron) {
    const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), am = ac.createGain(), o = ac.createOscillator(), og = ac.createGain(); ron = ac.createGain(); ron.gain.value = 0;
    s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 190; o.type = 'triangle'; o.frequency.value = 23; og.gain.value = 0.5; am.gain.value = 0.5; o.connect(og).connect(am.gain); s.connect(f).connect(am).connect(ron).connect(vol); s.start(); o.start();
  }
  ron.gain.setTargetAtTime(v * 1.6, ac.currentTime, 0.25);
}
const S = {
  pente: k => chiado(ac.currentTime, 0.09, 0.1 + 0.1 * k, 2400 + k * 1500),
  miau: () => { const t = ac.currentTime; nota(420, t, 0.18, 'sawtooth', 0.09, vol, 760); nota(760, t + 0.16, 0.34, 'sawtooth', 0.09, vol, 380); },
  massa: k => { const t = ac.currentTime, f = 520 / Math.sqrt(k.area); nota(f * 0.6, t, 0.12, 'sine', 0.5, vol, f * 1.7); nota(f * 1.7, t + 0.1, 0.16, 'triangle', 0.3, vol, f); chiado(t, 0.12, 0.25, 900); },
  pulo: () => nota(300, ac.currentTime, 0.16, 'sine', 0.35, vol, 620),
  cai: () => { chiado(ac.currentTime, 0.09, 0.35, 300); },
  botao: k => { const n = [72, 74, 76, 79, 81, 84][k % 6]; nota(hz(n), ac.currentTime, 0.18, 'sine', 0.35); nota(hz(n + 12), ac.currentTime + 0.06, 0.25, 'sine', 0.22); },
  quebra: () => { const t = ac.currentTime; chiado(t, 0.4, 0.9, 420); nota(140, t, 0.25, 'square', 0.18, vol, 50); },
  nao: () => { nota(220, ac.currentTime, 0.1, 'square', 0.1, vol, 180); nota(180, ac.currentTime + 0.11, 0.16, 'square', 0.1, vol, 130); },
  estoura: () => { const t = ac.currentTime; nota(700, t, 0.22, 'sine', 0.4, vol, 90); chiado(t, 0.1, 0.5, 1800); },
  agua: () => chiado(ac.currentTime, 0.35, 0.5, 1100),
  porta: () => [60, 64, 67, 72, 76].forEach((n, i) => nota(hz(n + 12), ac.currentTime + i * 0.08, 0.4, 'triangle', 0.32)),
  festa: () => [60, 64, 67, 72, 67, 72, 76, 79, 84].forEach((n, i) => nota(hz(n + 12), ac.currentTime + i * 0.11, 0.5, 'triangle', 0.32))
};
export const tocar = (n, k) => { if (ac && ac.state === 'running') S[n](k); };
