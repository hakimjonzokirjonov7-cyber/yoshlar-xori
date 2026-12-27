// Xor madhiyasi: jonli yozuv. Fonda past ovozda, bosh sahnada toʻliq yangraydi. Fayllar kontent/malumot.json dagi «madhiya» boʻlimida yoziladi.
import { audio, chiqishga } from './tovush.js';

const FON = .13, OVOZ = ['soprano', 'alt', 'tenor', 'bas'];

export class Madhiya {
  /** yoʻl(fayl) — manzil; yoqiq — fon yoqilganmi; oʻzgardi() — tugma holatini yangilash; blob — faylni avval toʻliq oʻqish (ilova ichida) */
  constructor(m, yoʻl, { yoqiq = true, oʻzgardi = () => {}, blob = false } = {}) {
    const q = (m && m.madhiya) || {}; this.toliq = q.toliq ? yoʻl(q.toliq) : ''; this.qism = OVOZ.every(o => q[o]) ? [...OVOZ, ...(q.birga ? ['birga'] : [])].map(o => [o, yoʻl(q[o])]) : null; this.halqa = q.halqa; // halqa: [boshi, oxiri, ayollar kirishi, erkaklar kirishi] soniyada; parcha shu oraliqda uzluksiz aylanadi
    this.yoqiq = yoqiq; this.oʻzgardi = oʻzgardi; this.blob = blob; this.bosildi = this.tutildi = this.dam = false; this.sah = null; this.kuch = 1;
    if (!this.toliq) return;
    this.el = new Audio(); this.el.loop = true; this.el.preload = 'none'; this.el.crossOrigin = 'anonymous';
    if (blob) fetch(this.toliq).then(r => r.blob()).then(b => { this.el.src = URL.createObjectURL(b); }).catch(() => { this.el.src = this.toliq; }); else this.el.src = this.toliq;
    document.addEventListener('visibilitychange', () => this.yangila());
  }
  get bor() { return !!this.toliq; }
  /** Hozir fonda yangrayaptimi (yoki birinchi bosishni kutyaptimi) */
  get ochiq() { return this.bor && this.yoqiq && !this.dam; }
  /** Brauzer qoidasi: ovoz faqat odam ekranga birinchi marta tekkandan keyin chiqadi */
  birinchiBosish() { if (!this.bosildi && this.bor) { this.bosildi = true; this.yangila(); } }
  almashtir() { this.bosildi = true; const h = !this.ochiq; this.yoqiq = h; this.dam = false; this.yangila(); this.oʻzgardi(); return h; }
  /** Boshqa ovoz yangrayotganda (mashq, kuy, pianino) madhiya kutib turadi */
  tut(ha) { this.tutildi = !!ha; this.yangila(); }
  /** Shu ovozlar toʻplamini jonli yozuv bilan aytish mumkinmi: 'qism' — alohida yozuvlar, 'toliq' — butun xor */
  qoplaydi(k) { return !k.length ? '' : this.qism ? 'qism' : this.toliq && k.length === 4 ? 'toliq' : ''; }
  /** Bosh sahna: qaysi ovozlar kuylaydi. Boʻsh roʻyxat — sahna tugadi; jim — fonga ham qaytmasin */
  sahna(k, jim) {
    const old = this.sah; this.sah = k.length ? this.qoplaydi(k) : null; if (this.sah || old) this.bosildi = true; if (jim && old) { this.dam = true; this.oʻzgardi(); }
    if (this.sah === 'toliq' && old !== 'toliq') { try { this.el.currentTime = 0; } catch {} }
    if (this.sah === 'qism') this.qismlar(k); else this.qismJim();
    this.yangila();
  }
  yangila() {
    if (!this.el) return; const v = document.hidden ? 0 : this.sah === 'toliq' ? 1 : this.sah ? 0 : this.ochiq && this.bosildi && !this.tutildi ? FON : 0;
    clearTimeout(this.kut);
    if (v) {
      const c = audio(); if (!this.g) { this.g = c.createGain(); this.g.gain.value = 0; c.createMediaElementSource(this.el).connect(this.g); this.g.connect(chiqishga()); }
      this.g.gain.setTargetAtTime(v, c.currentTime, v === 1 ? .12 : .6); this.yangrayapti = true;
      const p = this.el.play(); if (p) p.catch(() => { if (this.el.paused) { this.bosildi = this.yangrayapti = false; } });
    } else if (this.g) { this.g.gain.setTargetAtTime(0, audio().currentTime, .09); this.yangrayapti = false; this.kut = setTimeout(() => this.el.pause(), 420); }
  }
  /** Toʻrt ovoz va asl yozuv («birga») bir soatda yuradi. Bosilgan ovoz birinchi yuklanadi, qolganlari orqadan; toʻrttalasi birga boʻlsa, asl yozuv yangraydi */
  qismlar(k) {
    this.kerak = k; const asl = k.length === 4 && this.qism.some(x => x[0] === 'birga'), h = asl ? ['birga'] : k;
    Promise.all(h.map(o => this.ol(o))).then(() => { this.ula(); return Promise.all(this.qism.map(x => this.kerak && this.ol(x[0]))); }).then(() => this.ula()).catch(() => {});
  }
  ol(o) { const c = audio(), b = this.buf || (this.buf = {}); return b[o] || (b[o] = fetch(this.qism.find(x => x[0] === o)[1]).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(x => new Promise((ha, yoʻq) => c.decodeAudioData(x, ha, yoʻq))).then(x => (b[o].tayyor = x)).catch(x => { delete b[o]; throw x; })); }
  /** Tayyor boʻlgan yozuvlarni umumiy soatning ayni joyidan ulaydi va balandliklarni qoʻyadi */
  ula() {
    if (!this.kerak) return; const c = audio(), t = c.currentTime + .05, y = this.yur || (this.yur = {}), T = this.qism.map(x => x[0]).filter(o => this.buf[o] && this.buf[o].tayyor); if (!T.length) return;
    const [h0, h1, ayol = h0, erkak = ayol] = this.halqa || [0, Math.min(...T.map(o => this.buf[o].tayyor.duration))]; if (this.soat == null) this.soat = t - (this.kerak.some(o => o === 'soprano' || o === 'alt') ? ayol : erkak); let p = t - this.soat; if (p >= h1) p = h0 + (p - h0) % (h1 - h0);
    for (const o of T) if (!y[o]) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf[o].tayyor; s.loop = true; s.loopStart = h0; s.loopEnd = h1; g.gain.value = 0; s.connect(g); g.connect(chiqishga()); s.start(t, p); y[o] = { s, g }; }
    const n = this.kerak.length, asl = n === 4 && y.birga, v = n > 1 ? .8 : 1; for (const o in y) y[o].g.gain.setTargetAtTime(this.kuch * (o === 'birga' ? +!!asl : !asl && this.kerak.includes(o) ? v : 0), t, .08);
  }
  kuchQoʻy(v) { this.kuch = v; if (this.yur) this.ula(); }
  qismJim() { this.kerak = this.soat = null; if (!this.yur) return; const y = this.yur, c = audio(); this.yur = null; for (const o in y) { const x = y[o]; x.g.gain.setTargetAtTime(0, c.currentTime, .1); x.s.stop(c.currentTime + .6); x.s.onended = () => x.g.disconnect(); } }
}
