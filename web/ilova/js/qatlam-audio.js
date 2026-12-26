// «Bir oʻzim xor»: yozish, tekislash, aralashtirish va WAV
import { audio, ovozRejimi } from '../../umumiy/tovush.js';

let modul;
export class Yozgich {
  /** Mikrofonni ochadi. Boʻlaklar audio soati bilan keladi, shuning uchun qatlamlar aniq ustma-ust tushadi. */
  async och() {
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) throw Object.assign(new Error('yoq'), { name: 'NotSupportedError' });
    ovozRejimi('play-and-record'); const c = audio();
    this.oqim = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    try { await (modul = modul || c.audioWorklet.addModule(new URL('../../umumiy/yozgich.js', import.meta.url).href)); } catch (e) { modul = null; this.yop(); throw e; }
    if (this.yopiq) return this.yop();
    this.man = c.createMediaStreamSource(this.oqim); this.tug = new AudioWorkletNode(c, 'yozgich', { numberOfOutputs: 1 });
    this.jim = c.createGain(); this.jim.gain.value = 0; this.q = []; this.kuch = 0;
    this.tug.port.onmessage = ({ data }) => { let e = 0; for (const v of data[1]) e += v * v; this.kuch = Math.sqrt(e / data[1].length); this.q.push(data); };
    this.man.connect(this.tug); this.tug.connect(this.jim); this.jim.connect(c.destination);
  }
  /** t0 dan boshlab uz soniyani bitta yoʻlga yigʻadi */
  ol(t0, uz) {
    const sr = audio().sampleRate, n = Math.round(uz * sr), a = new Int16Array(n);
    for (const [t, b] of this.q) { let i = Math.round((t - t0) * sr); for (const v of b) { if (i >= 0 && i < n) a[i] = Math.max(-1, Math.min(1, v)) * 32767; i++; } }
    return { sr, a };
  }
  yop() { this.yopiq = true; for (const x of [this.man, this.tug, this.jim]) try { x?.disconnect(); } catch {} this.oqim?.getTracks().forEach(t => t.stop()); ovozRejimi('playback'); }
}

/** Yozuv kuchi. Sukut boʻlsa 0 qaytadi */
export function daraja(a) {
  const B = 2048, k = []; for (let i = 0; i + B <= a.length; i += B) { let e = 0; for (let j = i; j < i + B; j++) e += a[j] * a[j]; k.push(Math.sqrt(e / B) / 32768); }
  k.sort((x, y) => x - y); return k[Math.floor(k.length * .88)] || 0;
}

/** Zal aksi: soʻnib boruvchi shovqin */
function zal(c, s = 1.7) {
  const n = Math.round(c.sampleRate * s), b = c.createBuffer(2, n, c.sampleRate);
  for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let o = 0; for (let i = 0; i < n; i++) { const t = i / n; o += ((Math.random() * 2 - 1) - o) * (.55 - .42 * t); d[i] = o * (1 - t) ** 3.2 * (i < 400 ? i / 400 : 1); } }
  return b;
}
const JOY = { soprano: -.5, alt: -.18, tenor: .2, bas: .5 };

/** yoʻl: {id, sr, a, kuch}. chiq ga ulaydi, {manba, kuchlar} qaytaradi */
export function aralashtir(c, chiq, yoʻllar, { t0, kech = 0, zalmi = true, ochiq = () => true }) {
  const bus = c.createGain(); bus.gain.value = .8; bus.connect(chiq);
  if (zalmi) { const v = c.createConvolver(), g = c.createGain(); v.buffer = zal(c); g.gain.value = .5; bus.connect(v); v.connect(g); g.connect(chiq); }
  const manba = [], kuchlar = {};
  for (const y of yoʻllar) {
    const b = c.createBuffer(1, y.a.length, y.sr), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = y.a[i] / 32768;
    const s = c.createBufferSource(), hp = c.createBiquadFilter(), n = c.createGain(), g = c.createGain(); s.buffer = b;
    hp.type = 'highpass'; hp.frequency.value = 75; n.gain.value = Math.min(9, .16 / Math.max(.004, y.kuch)); g.gain.value = ochiq(y.id) ? 1 : 0;
    s.connect(hp); hp.connect(n); n.connect(g);
    if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = JOY[y.id]; g.connect(p); p.connect(bus); } else g.connect(bus);
    s.start(t0, kech); manba.push(s); kuchlar[y.id] = g;
  }
  return { manba, kuchlar, uz() { manba.forEach(s => { try { s.stop(); } catch {} }); setTimeout(() => bus.disconnect(), 2500); } };
}

/** Hamma yoqilgan ovozni bitta WAV faylga chiqaradi */
export async function wav(yoʻllar, uz, soz) {
  const sr = 44100, O = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new O(2, Math.round(sr * (uz + 1.8)), sr);
  aralashtir(c, c.destination, yoʻllar, { ...soz, t0: 0 }); const b = await c.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1);
  let ch = 0; for (let i = 0; i < L.length; i++) ch = Math.max(ch, Math.abs(L[i]), Math.abs(R[i])); const k = ch ? Math.min(12, .9 / ch) : 1;
  const v = new DataView(new ArrayBuffer(44 + L.length * 4)), y = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  y(0, 'RIFF'); v.setUint32(4, 36 + L.length * 4, true); y(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); y(36, 'data'); v.setUint32(40, L.length * 4, true);
  for (let i = 0, o = 44; i < L.length; i++, o += 4) { v.setInt16(o, L[i] * k * 32767, true); v.setInt16(o + 2, R[i] * k * 32767, true); }
  return new Blob([v.buffer], { type: 'audio/wav' });
}

// ── yozilgan ovozlar telefonda turadi ──
const baza = () => new Promise((ok, x) => { const r = indexedDB.open('yx-qatlam', 1); r.onupgradeneeded = () => r.result.createObjectStore('y', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => x(r.error); });
const ish = async (rej, f) => { const b = await baza(); try { return await new Promise((ok, x) => { const t = b.transaction('y', rej), q = f(t.objectStore('y')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => x(t.error); }); } finally { b.close(); } };
export const hammasi = () => ish('readonly', s => s.getAll()), qoʻy = y => ish('readwrite', s => s.put(y)), oʻchir = id => ish('readwrite', s => s.delete(id));
