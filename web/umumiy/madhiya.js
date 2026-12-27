// Xor madhiyasi: jonli yozuv. Fonda past ovozda, bosh sahnada toʻliq yangraydi. Fayllar kontent/malumot.json dagi «madhiya» boʻlimida yoziladi.
import { audio, chiqishga } from './tovush.js';

const FON = .13, OVOZ = ['soprano', 'alt', 'tenor', 'bas'];

export class Madhiya {
  /** yoʻl(fayl) — manzil; yoqiq — fon yoqilganmi; oʻzgardi() — tugma holatini yangilash; blob — faylni avval toʻliq oʻqish (ilova ichida) */
  constructor(m, yoʻl, { yoqiq = true, oʻzgardi = () => {}, blob = false } = {}) {
    const q = (m && m.madhiya) || {}; this.toliq = q.toliq ? yoʻl(q.toliq) : ''; this.qism = OVOZ.every(o => q[o]) ? [...OVOZ, ...(q.birga ? ['birga'] : [])].map(o => [o, yoʻl(q[o])]) : null; this.halqa = q.halqa; // halqa: [boshi, oxiri] soniyada — parcha shu oraliqda uzluksiz aylanadi
    this.yoqiq = yoqiq; this.oʻzgardi = oʻzgardi; this.blob = blob; this.bosildi = this.tutildi = this.dam = false; this.sah = null;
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
  /** Toʻrt ovoz va asl yozuv («birga») bir soatda yuradi: ovoz qoʻshilganda yoki olinganda faqat balandligi oʻzgaradi. Toʻrttalasi birga boʻlsa, asl yozuv yangraydi */
  async qismlar(k) {
    this.kerak = k; const c = audio();
    if (!this.buf) this.buf = Promise.all(this.qism.map(async ([o, u]) => [o, await c.decodeAudioData(await (await fetch(u)).arrayBuffer())]));
    let b; try { b = await this.buf; } catch { this.buf = null; return; }
    if (!this.kerak) return;
    if (!this.yur) { const t = c.currentTime + .06, [h0, h1] = this.halqa || [0, Math.min(...b.map(x => x[1].duration))]; this.yur = b.map(([o, x]) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = x; s.loop = true; s.loopStart = h0; s.loopEnd = h1; g.gain.value = 0; s.connect(g); g.connect(chiqishga()); s.start(t, h0); return { o, s, g }; }); }
    const n = this.kerak.length, asl = n === 4 && this.yur.some(x => x.o === 'birga'), v = n > 1 ? .8 : 1;
    this.yur.forEach(x => x.g.gain.setTargetAtTime(x.o === 'birga' ? +asl : !asl && this.kerak.includes(x.o) ? v : 0, c.currentTime, .08));
  }
  qismJim() { this.kerak = null; if (!this.yur) return; const y = this.yur, c = audio(); this.yur = null; y.forEach(x => { x.g.gain.setTargetAtTime(0, c.currentTime, .1); x.s.stop(c.currentTime + .6); x.s.onended = () => x.g.disconnect(); }); }
}
