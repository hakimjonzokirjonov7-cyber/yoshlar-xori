// Tovush dvigateli: hammasi Web Audio bilan shu yerda sintez qilinadi, audio fayl yoʻq.
let ctx, chiqish, shovqin, balandlik = 0.9, uyqu;

/** iPhone: jim rejim tugmasi yoqilgan boʻlsa ham ohang eshitilsin; mikrofon paytida ikkalasi birga */
export function ovozRejimi(r) { try { if (navigator.audioSession) navigator.audioSession.type = r; } catch {} }

export function audio() {
  clearTimeout(uyqu);
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('audio-yoq');
    ctx = new AC({ latencyHint: 'interactive' });
    const siq = ctx.createDynamicsCompressor();
    siq.threshold.value = -14; siq.ratio.value = 5; siq.attack.value = .004; siq.release.value = .2;
    chiqish = ctx.createGain(); chiqish.gain.value = balandlik;
    // oxirgi himoya: 0.7 dan yuqorisi yumshoq egiladi, tovush hech qachon qirqilmaydi
    const him = ctx.createWaveShaper(), egri = new Float32Array(4097); for (let i = 0; i < 4097; i++) { const x = (i - 2048) / 2048 * 2, a = Math.abs(x); egri[i] = Math.sign(x) * (a < .7 ? a : .7 + .25 * Math.tanh((a - .7) / .25)); } him.curve = egri; him.oversample = '2x';
    const yarim = ctx.createGain(); yarim.gain.value = .5; // egri chiziq -2..2 oraligʻi uchun
    chiqish.connect(siq); siq.connect(yarim); yarim.connect(him); him.connect(ctx.destination);
    ovozRejimi('playback');
    const n = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    shovqin = n;
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
}
export const audioBormi = () => ctx;
/** Mashqdan chiqilganda: oxirgi ovoz tinsin, keyin tizim uxlaydi. Fondagi musiqa va batareya tinch qoladi */
export function uxlat() { clearTimeout(uyqu); if (ctx) uyqu = setTimeout(() => ctx.suspend().catch(() => {}), 5000); }
export const chiqishga = () => { audio(); return chiqish; };
export function balandlikQoʻy(v) { balandlik = v; if (chiqish) chiqish.gain.setTargetAtTime(v, ctx.currentTime, .02); }

let A4 = 440;
export const a4 = v => (v ? (A4 = v) : A4);
export const chastota = m => A4 * 2 ** ((m - 69) / 12);
export const midi = f => 69 + 12 * Math.log2(f / A4);

const DO = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'Lya', 'Lya♯', 'Si'];
const CD = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
let lotin = false;
export const notaTili = v => { lotin = v === 'lotin'; };
export const notaNomi = m => (lotin ? CD : DO)[((Math.round(m) % 12) + 12) % 12];
export const oktava = m => Math.floor(Math.round(m) / 12) - 1;
export const nota = m => notaNomi(m) + oktava(m);

/** Pianinoga oʻxshash qisqa tovush. t — boshlanish vaqti (audio soati). */
export function chal(m, { t = 0, uz = 1.2, kuch = .5 } = {}) {
  const c = audio(), s = Math.max(c.currentTime + .005, t || 0), f = chastota(m);
  const g = c.createGain(), lp = c.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 9), s); lp.frequency.exponentialRampToValueAtTime(Math.max(500, f * 2.2), s + uz);
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(kuch * .85, s + .006);
  g.gain.exponentialRampToValueAtTime(kuch * .34, s + .18); g.gain.exponentialRampToValueAtTime(.0008, s + uz);
  g.connect(lp); lp.connect(chiqish);
  const os = [[1, 1, 'triangle'], [2, .32, 'sine'], [3, .16, 'sine'], [4.01, .07, 'sine']].map(([k, a, tur]) => {
    const o = c.createOscillator(), og = c.createGain();
    o.type = tur; o.frequency.value = f * k; og.gain.value = a; o.connect(og); og.connect(g); o.start(s); o.stop(s + uz + .05); return o;
  });
  os[0].onended = () => { g.disconnect(); lp.disconnect(); };
  return { toʻxta() { const n = c.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, .04); os.forEach(o => { try { o.stop(n + .3); } catch {} }); } };
}

/** Metronom urishi */
export function urish(kuchli, t = 0) {
  const c = audio(), s = Math.max(c.currentTime, t || 0), o = c.createOscillator(), g = c.createGain();
  o.type = 'square'; o.frequency.setValueAtTime(kuchli ? 1760 : 1175, s); o.frequency.exponentialRampToValueAtTime(kuchli ? 900 : 640, s + .035);
  g.gain.setValueAtTime(kuchli ? .85 : .5, s); g.gain.exponentialRampToValueAtTime(.0008, s + .06);
  o.connect(g); g.connect(chiqish); o.start(s); o.stop(s + .08); o.onended = () => g.disconnect();
}

/** Toʻgʻri / notoʻgʻri javob ohangi */
export function belgi(ha) {
  const c = audio(), t = c.currentTime + .02;
  if (ha) { chal(84, { t, uz: .35, kuch: .22 }); chal(88, { t: t + .09, uz: .5, kuch: .22 }); }
  else { chal(55, { t, uz: .4, kuch: .3 }); chal(54, { t: t + .11, uz: .5, kuch: .3 }); }
}

// ── Xor ovozi: arra toʻlqin + unli formantlari ───────────────────────────
const UNLI = { // [chastota, kuch, kenglik]
  a: [[800, 1, 90], [1150, .5, 100], [2900, .22, 130], [3900, .09, 160]],
  o: [[450, 1, 80], [800, .42, 90], [2830, .1, 120], [3800, .06, 160]],
  bas: [[600, 1, 75], [1040, .42, 85], [2250, .2, 120], [2700, .14, 140]],
};
export const OVOZ_TEMBR = { soprano: { u: 'a', k: 1.25, n: 3 }, alt: { u: 'a', k: 1.05, n: 3 }, tenor: { u: 'o', k: 1.15, n: 3 }, bas: { u: 'bas', k: 1.25, n: 3 } };

/** Choʻziladigan xor ovozi. {nota(m), kuch(v), toʻxta()} qaytaradi. */
export function xorOvozi(ovoz, m, kuch = 1) {
  const c = audio(), tb = OVOZ_TEMBR[ovoz], t = c.currentTime + .01, g = c.createGain(), kirish = c.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(tb.k * kuch, t + .22);
  UNLI[tb.u].forEach(([f, a, b]) => {
    const p = c.createBiquadFilter(), pg = c.createGain();
    p.type = 'bandpass'; p.frequency.value = f; p.Q.value = f / b; pg.gain.value = a; kirish.connect(p); p.connect(pg); pg.connect(g);
  });
  const iliq = c.createBiquadFilter(), ig = c.createGain(); iliq.type = 'lowpass'; iliq.frequency.value = 420; ig.gain.value = .22; kirish.connect(iliq); iliq.connect(ig); ig.connect(g);
  g.connect(chiqish);
  const os = [], lf = [];
  for (let i = 0; i < tb.n; i++) {
    const o = c.createOscillator(), v = c.createOscillator(), vg = c.createGain(), og = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = chastota(m); o.detune.value = [-7, 1, 8][i]; og.gain.value = .33;
    v.frequency.value = 4.7 + i * .45; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(13, t + .9); v.connect(vg); vg.connect(o.detune);
    o.connect(og); og.connect(kirish); o.start(t); v.start(t); os.push(o); lf.push(v);
  }
  const nf = c.createBufferSource(), ng = c.createGain(); nf.buffer = shovqin; nf.loop = true; ng.gain.value = .012; nf.connect(ng); ng.connect(kirish); nf.start(t); lf.push(nf);
  let tirik = true;
  return {
    nota(y, silliq = .05) { if (tirik) os.forEach(o => o.frequency.setTargetAtTime(chastota(y), c.currentTime, silliq)); },
    kuch(v) { if (tirik) g.gain.setTargetAtTime(tb.k * v, c.currentTime, .08); },
    toʻxta(s = .28) {
      if (!tirik) return; tirik = false; const n = c.currentTime;
      g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, s / 3);
      [...os, ...lf].forEach(o => o.stop(n + s * 2)); os[0].onended = () => g.disconnect();
    },
  };
}

/** Toʻrt ovozli qisqa kuy. Har ustun: bas, tenor, alt, soprano */
export const KUY = [[53, 60, 65, 69], [50, 62, 65, 69], [46, 62, 65, 70], [48, 60, 64, 67], [45, 60, 65, 72], [46, 62, 65, 74], [48, 58, 64, 72], [53, 57, 65, 72]];
export const OVOZLAR = ['bas', 'tenor', 'alt', 'soprano'];

/** Xor: ovozlar alohida yoqiladi, hammasi bitta kuyni birga aytadi */
export class Xor {
  constructor(qadamda = () => {}) { this.yasa = xorOvozi; this.on = new Map(); this.q = 0; this.k = 1; this.qadamda = qadamda; }
  get yoniq() { return [...this.on.keys()]; }
  almashtir(ov, holat = !this.on.has(ov)) {
    if (holat && !this.on.has(ov)) this.on.set(ov, this.yasa(ov, KUY[this.q][OVOZLAR.indexOf(ov)], this.k));
    if (!holat && this.on.has(ov)) { this.on.get(ov).toʻxta(); this.on.delete(ov); }
    if (this.on.size && !this.soat) this.soat = setInterval(() => this.qadam(), 1900);
    if (!this.on.size) this.tozala();
    return this.on.has(ov);
  }
  qadam() { this.q = (this.q + 1) % KUY.length; this.on.forEach((v, ov) => v.nota(KUY[this.q][OVOZLAR.indexOf(ov)])); this.qadamda(this.q); }
  kuch(v) { this.k = v; this.on.forEach(o => o.kuch(v)); }
  tozala() { clearInterval(this.soat); this.soat = 0; this.q = 0; }
  toʻxta() { this.on.forEach(v => v.toʻxta()); this.on.clear(); this.tozala(); }
}
