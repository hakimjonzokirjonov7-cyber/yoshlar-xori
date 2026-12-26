// Ilova asosi: xotira, kichik yordamchilar, Android koʻprigi
import { belgi } from '../../umumiy/belgi.js';
export { belgi };

export function h(teg, xossa, ...bola) {
  const e = document.createElement(teg);
  for (const [k, v] of Object.entries(xossa || {})) {
    if (v == null || v === false) continue;
    if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'uslub') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const b of bola.flat(3)) if (b != null && b !== false) e.append(b instanceof Node ? b : document.createTextNode(b));
  return e;
}
export const ikon = (n, o) => { const s = h('span', { class: 'ik', html: belgi(n, o) }); return s; };
export const tugma = (matn, onclick, { belgi: b, tur = '', ...q } = {}) => h('button', { type: 'button', class: 'tugma ' + tur, onclick, ...q }, b && ikon(b, 22), matn && h('span', {}, matn));

// ── xotira (faqat shu telefonda) ──
const KALIT = 'yoshlar-xori';
const BOSH = { soz: { mavzu: 'tizim', nota: 'dore', a4: 440, tebranish: true, eslatma: '' }, ovoz: null, xor: { son: 0, toʻliq: 0 }, kun: {}, quloq: {}, kuyla: {}, nota: {}, ayt: {}, metronom: { bpm: 80, olchov: '4/4' }, qizdirish: {}, qatlam: {} };
let xotira;
try { xotira = JSON.parse(localStorage.getItem(KALIT) || 'null'); } catch {}
xotira = xotira && typeof xotira === 'object' && !Array.isArray(xotira) ? xotira : {};
for (const k in BOSH) if (k !== 'ovoz' && (!xotira[k] || typeof xotira[k] !== 'object' || Array.isArray(xotira[k]))) xotira[k] = JSON.parse(JSON.stringify(BOSH[k]));
if (!(xotira.ovoz && ['soprano', 'alt', 'tenor', 'bas'].includes(xotira.ovoz.tur) && xotira.ovoz.past < xotira.ovoz.baland)) xotira.ovoz = null;
xotira.xor.son = Math.min(17, Math.max(0, xotira.xor.son | 0));
xotira.soz = { ...BOSH.soz, ...xotira.soz };
export const X = xotira;
const nusxa = v => JSON.parse(JSON.stringify(v));
export function saqla() { try { localStorage.setItem(KALIT, JSON.stringify(X)); } catch {} }
export function tozalash() { for (const k in BOSH) X[k] = nusxa(BOSH[k]); saqla(); }

// ── kun va ketma-ketlik ──
export const kunKaliti = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const bugun = () => X.kun[kunKaliti()] || [];
export function ketma() {
  let n = 0; const d = new Date();
  if (!bugun().length) d.setDate(d.getDate() - 1);
  while (X.kun[kunKaliti(d)]?.length) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export const XORSONI = 17;
/** Mashq tugadi: kuniga har mashq bitta xorchi qoʻshadi. Yangi xorchi soni yoki 0 qaytadi */
export function bajardi(id) {
  const k = kunKaliti(), b = X.kun[k] || (X.kun[k] = []);
  if (b.includes(id)) return 0;
  b.push(id);
  const kalitlar = Object.keys(X.kun).sort(); while (kalitlar.length > 400) delete X.kun[kalitlar.shift()];
  if (X.xor.son >= XORSONI) X.xor.son = 0;
  X.xor.son++; if (X.xor.son === XORSONI) X.xor.toʻliq++;
  saqla(); return X.xor.son;
}

// ── qurilma ──
const K = window.YXKoprik; // faqat telefon ilovasida bor (Android va iPhone)
export const ilovami = !!K;
/** 'apk' — saytdan oʻrnatilgan, 'play', 'ios' yoki brauzerda '' */
export const doʻkon = (() => { try { return K?.tur?.() || ''; } catch { return ''; } })();
export const tebran = (ms = 12) => { if (!X.soz.tebranish) return; try { K ? K.tebran(ms) : navigator.vibrate?.(ms); } catch {} };
let qulf;
export async function ekranYoniq(ha) {
  try { if (K) return K.ekran(!!ha); if (ha) qulf = await navigator.wakeLock?.request('screen'); else { await qulf?.release(); qulf = null; } } catch {}
}
export async function nusxala(matn) {
  try { await navigator.clipboard.writeText(matn); return true; } catch {}
  const t = h('textarea', { uslub: 'position:fixed;opacity:0' }); t.value = matn; document.body.append(t); t.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch {} t.remove(); return ok;
}
export async function ulash(matn, havola = '') {
  const toʻliq = [matn, havola].filter(Boolean).join('\n');
  if (K) { K.ulash(toʻliq); return; }
  if (navigator.share) { try { await navigator.share(havola ? { text: matn, url: havola } : { text: matn }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  xabar(await nusxala(toʻliq) ? 'Matn nusxalandi' : 'Nusxalab boʻlmadi');
}
export const kopirik = K;
/** Rasm yoki tovush faylini boshqa ilovaga beradi, bu iloji boʻlmasa yuklab oladi */
export async function faylUlash(blob, nom) {
  const tur = blob.type.split(';')[0];
  if (K?.fayl) { const r = await new Promise((ok, x) => { const f = new FileReader(); f.onload = () => ok(String(f.result)); f.onerror = () => x(f.error); f.readAsDataURL(blob); }); K.fayl(nom, tur, r.split(',')[1]); return; }
  const f = new File([blob], nom, { type: tur });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const u = URL.createObjectURL(blob); h('a', { href: u, download: nom }).click(); setTimeout(() => URL.revokeObjectURL(u), 20000);
}

// ── xabar ──
let xq, xt;
export function xabar(matn) {
  if (!xq) { xq = h('div', { class: 'xabar', role: 'status', 'aria-live': 'polite' }); document.body.append(xq); }
  xq.textContent = matn; xq.classList.add('bor'); clearTimeout(xt); xt = setTimeout(() => xq.classList.remove('bor'), 2600);
}
export const kam = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const aralash = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const tanla = a => a[Math.floor(Math.random() * a.length)];
export const kut = ms => new Promise(r => setTimeout(r, ms));
