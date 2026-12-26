// Mikrofondan ovoz balandligini aniqlash. Ovoz yozib olinmaydi va hech qayerga yuborilmaydi.
import { ovozRejimi, audio } from './tovush.js';

/** NSDF (McLeod) usuli. {f, aniqlik, kuch} yoki f=0 qaytaradi. */
export function balandlik(buf, sr, fmin = 60, fmax = 1200) {
  const n = buf.length; let e = 0, oʻrta = 0;
  for (let i = 0; i < n; i++) oʻrta += buf[i]; oʻrta /= n;
  for (let i = 0; i < n; i++) { const v = buf[i] - oʻrta; e += v * v; }
  const kuch = Math.sqrt(e / n);
  if (kuch < .004) return { f: 0, aniqlik: 0, kuch };
  const lo = Math.floor(sr / fmax), hi = Math.min(Math.ceil(sr / fmin) + 1, (n >> 1)), w = n - hi, r = new Float32Array(hi + 1);
  let m0 = 0; for (let i = 0; i < w; i++) { const v = buf[i] - oʻrta; m0 += v * v; }
  let mt = m0;
  for (let t = 0; t <= hi; t++) {
    let a = 0; for (let i = 0; i < w; i++) a += (buf[i] - oʻrta) * (buf[i + t] - oʻrta);
    r[t] = 2 * a / (m0 + mt + 1e-12);
    if (t < hi) { const x = buf[t] - oʻrta, y = buf[t + w] - oʻrta; mt += y * y - x * x; }
  }
  // birinchi nol kesishuvidan keyingi choʻqqilar
  let t = 1; while (t < hi && r[t] > 0) t++;
  const ch = []; let eng = 0;
  while (t < hi) {
    while (t < hi && r[t] <= 0) t++;
    let bt = 0, bv = 0;
    while (t < hi && r[t] > 0) { if (r[t] > bv) { bv = r[t]; bt = t; } t++; }
    if (bt >= lo && bt < hi) { ch.push([bt, bv]); if (bv > eng) eng = bv; }
  }
  if (!ch.length || eng < .5) return { f: 0, aniqlik: eng, kuch };
  const [bt, bv] = ch.find(c => c[1] >= eng * .9);
  const a = r[bt - 1], b = r[bt], c = r[bt + 1], d = a - 2 * b + c, s = d ? (a - c) / (2 * d) : 0;
  return { f: sr / (bt + s), aniqlik: bv, kuch };
}

export class Mikrofon {
  /** qaytim({f, aniqlik, kuch}) — taxminan sekundiga 25 marta */
  async yoq(qaytim) {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('yoq'), { name: 'NotSupportedError' });
    ovozRejimi('play-and-record');
    this.oqim = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (this.oʻchdi) { this.oqim.getTracks().forEach(t => t.stop()); return; }
    const c = audio(), man = c.createMediaStreamSource(this.oqim), an = c.createAnalyser();
    an.fftSize = 4096; man.connect(an); this.man = man;
    const buf = new Float32Array(c.sampleRate > 50000 ? 4096 : 2560), toʻla = new Float32Array(4096);
    let oxirgi = 0;
    const aylan = now => {
      this.raf = requestAnimationFrame(aylan);
      if (now - oxirgi < 38) return; oxirgi = now;
      an.getFloatTimeDomainData(toʻla); buf.set(toʻla.subarray(toʻla.length - buf.length));
      qaytim(balandlik(buf, c.sampleRate));
    };
    this.raf = requestAnimationFrame(aylan);
  }
  oʻchir() { this.oʻchdi = true; cancelAnimationFrame(this.raf); this.man?.disconnect(); this.oqim?.getTracks().forEach(t => t.stop()); ovozRejimi('playback'); }
}

export function mikrofonXatosi(e) {
  const n = e?.name || '';
  if (/NotAllowed|Security|Permission/.test(n)) return ['Mikrofonga ruxsat yoʻq', 'Telefon sozlamalarida shu ilovaga (yoki brauzerga) mikrofon ruxsatini yoqing, keyin qayta urinib koʻring.'];
  if (/NotFound|Overconstrained/.test(n)) return ['Mikrofon topilmadi', 'Qurilmada mikrofon borligini yoki quloqchin ulanganini tekshiring.'];
  if (/NotReadable|Abort/.test(n)) return ['Mikrofon band', 'Uni boshqa ilova ishlatyapti. Qoʻngʻiroq yoki yozuvni yopib, qayta urinib koʻring.'];
  return ['Mikrofon ochilmadi', 'Bu brauzer mikrofonni qoʻllamaydi. Chrome yoki Safari orqali oching yoki ilovani oʻrnating.'];
}
