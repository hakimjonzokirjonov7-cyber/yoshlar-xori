import { TIL } from './til.js';
import { xorchi, XOR } from './umumiy/xorchi.js';
import { atlasFon, atlasYassi, qarash } from './atlas.js';
import { audio, Xor, OVOZLAR, chal, xorOvozi } from './umumiy/tovush.js';
import { klaviatura, oqmi } from './umumiy/klaviatura.js';
import * as M from './umumiy/malumot.js';
import { Madhiya } from './umumiy/madhiya.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const kam = matchMedia('(prefers-reduced-motion:reduce)').matches, tor = matchMedia('(max-width:760px)'), gsap = window.gsap, ST = window.ScrollTrigger;
const e = (t, x = {}, ...b) => { const n = document.createElement(t); for (const [k, v] of Object.entries(x)) if (v != null && v !== false) k.startsWith('on') ? n.addEventListener(k.slice(2), v) : k === 'html' ? n.innerHTML = v : n.setAttribute(k, v === true ? '' : v); n.append(...b.flat().filter(q => q != null && q !== false)); return n; };
let til = 'uz'; try { til = localStorage.getItem('yx-til') || 'uz'; } catch {} const soʻr = new URLSearchParams(location.search).get('til'); if (TIL[soʻr]) til = soʻr; if (!TIL[til]) til = 'uz';
let T = TIL[til];

// Matoning toʻzgʻigan qirrasi: har ip har xil uzunlikda tugaydi
const tasodif = u => () => (u = (u * 16807) % 2147483647) / 2147483647;
function qirra(n, bal, u, past) { const q = tasodif(u), t = [], pt = []; for (let i = 0; i < n; i++) { const a = i / n * 100, b = (i + 1) / n * 100, h = (q() * q() * bal).toFixed(1); t.push(`${a.toFixed(2)}% ${h}px`, `${b.toFixed(2)}% ${h}px`); if (past) { const g = (q() * q() * bal).toFixed(1); pt.unshift(`${b.toFixed(2)}% calc(100% - ${g}px)`, `${a.toFixed(2)}% calc(100% - ${g}px)`); } } return `polygon(${[...t, ...(past ? pt : ['100% 100%', '0 100%'])].join()})`; }
// Ilova ichidagi brauzerlarda svh koʻrinadigan balandlikdan kichik chiqadi: bosh sahna haqiqiy balandlikni oladi (faqat en oʻzgarganda qayta oʻlchanadi)
let oxEn = 0; function balandlik() { if (innerWidth === oxEn) return; oxEn = innerWidth; const s = $('#bosh'); s.style.removeProperty('--bal'); if (innerHeight > s.offsetHeight + 4 && innerHeight >= 540) s.style.setProperty('--bal', innerHeight + 'px'); } balandlik(); addEventListener('resize', balandlik);
function qirralar() { const n = Math.min(170, Math.round(innerWidth / 9)), st = document.documentElement.style; st.setProperty('--tish', qirra(n, tor.matches ? 22 : 40, 77)); st.setProperty('--tish2', qirra(n >> 1, 20, 41, true)); } qirralar();

// ── Xor sahnasi ──
const TARTIB = ['tenor', 'bas', 'soprano', 'alt'], guruh = {}; let uch = null; // uch — 3D sahna, boʻlmasa surat
// Joylashuv: keng ekranda ikki qator (k), telefonda toʻrt qator (t); hammasi foizda
const joyi = (o, i) => { const ayol = o === 'soprano' || o === 'alt', q = 10.4, k = ayol ? [i * q - 1 + (o === 'alt' ? 5 * q + 2.8 : 0), 28.5] : [7.2 + i * 9.6 + (o === 'bas' ? 4 * 9.6 + 2.6 : 0), 3.5], t = { bas: -5, tenor: 12, alt: 29, soprano: 47 }[o]; return `--kx:${k[0]}%;--ky:${k[1]}%;--kw:16.4%;--tx:${o === 'soprano' ? -3 + i * 18.7 : (o === 'tenor' ? 3 : 1) + i * 22}%;--ty:${t}%;--tw:31%`; };
const odamlar = o => XOR.filter(x => x.ovoz === o).map((x, i) => e('span', { style: joyi(o, i), html: xorchi(x.n) }));
for (const o of TARTIB) $('#xor').append(guruh[o] = e('button', { type: 'button', class: `xg ${o} yoniq`, tabindex: -1, 'aria-hidden': 'true', onclick: () => ovozBos(o), onpointerover: ev => ev.pointerType === 'mouse' && ustida(o), onpointerleave: () => ustida(null) }, odamlar(o)));
const ustida = o => { uch?.ustida(o); ustidagi = o; }; let ustidagi = null;
const xor = new Xor(() => notalar()), bt = {}, soz = $('#xor-soz');
for (const o of ['soprano', 'alt', 'tenor', 'bas']) $('#xor-tugma').append(bt[o] = e('button', { type: 'button', class: 'ov-t', 'data-o': o, 'aria-pressed': 'false', onclick: () => ovozBos(o) }, e('span')));
const ham = e('button', { type: 'button', class: 'ham', onclick: () => { sahnaJim(); audio(); const h = xor.on.size === 4; xorQoʻy(h ? [] : [...OVOZLAR], true); if (!h) notalar(); } }); $('#xor-tugma').append(ham);
// Madhiyaning jonli yozuvi boʻlsa, xor oʻsha bilan kuylaydi; boʻlmasa ovozlar sintez qilinadi
let mad = null, xorManba = ''; const jimOvoz = { nota() {}, kuch() {}, toʻxta() {} };
function xorQoʻy(k, jim) {
  const y = mad?.qoplaydi(k) || ''; if (y !== xorManba) { xor.toʻxta(); xorManba = y; } xor.yasa = y ? () => jimOvoz : xorOvozi;
  OVOZLAR.forEach(o => xor.almashtir(o, k.includes(o))); if (mad) { mad.sahna(y ? k : [], jim); mad.tut(k.length && !y); } holat();
}
function ovozBos(o) { yakkaJim(); audio(); const bor = xor.on.has(o); xorQoʻy(bor ? xor.yoniq.filter(x => x !== o) : [...xor.yoniq, o], true); if (!bor) notalar(o); }
function holat() {
  const n = xor.on.size; for (const o of TARTIB) { const s = xor.on.has(o); guruh[o].classList.toggle('yoniq', !n || s); guruh[o].classList.toggle('kuylayapti', s); bt[o].setAttribute('aria-pressed', s); }
  ham.textContent = n === 4 ? T.jim : T.ham; soz.textContent = !n ? T.h1 : n === 4 ? (matchMedia('(hover:hover)').matches ? T.h3 : T.h4) : T.h2;
  uch?.kuylasin(xor.yoniq); matoYurgiz(); if (gsap && !kam) gsap.to(kuch, { v: n / 4, duration: .7, overwrite: true }); if (n && !toʻlqinda) toʻlqin();
}
const NOTA = '<svg viewBox="0 0 40 60" width="26" aria-hidden="true"><path d="M16 48V8L36 3V14L21 18V48" fill="currentColor"/><ellipse cx="13" cy="49" rx="10" ry="7.500" transform="rotate(-18 13 49)" fill="currentColor"/></svg>';
function notalar(faqat) {
  if (uch) return uch.nota(faqat); if (kam || !gsap || document.hidden) return; const sahna = $('#bosh'), R = sahna.getBoundingClientRect(); if (R.bottom < 100) return;
  for (const o of faqat ? [faqat] : xor.yoniq) { const s = $$('.xorchi', guruh[o]), q = s[Math.floor(Math.random() * s.length)].getBoundingClientRect(), n = e('i', { class: 'nota-u', html: NOTA }); sahna.append(n);
    gsap.fromTo(n, { x: q.left - R.left + q.width * .4, y: q.top - R.top, scale: .3, opacity: 1, rotation: -12 }, { y: q.top - R.top - 150 - Math.random() * 130, x: `+=${(Math.random() - .5) * 130}`, scale: 1.25, rotation: 14, opacity: 0, duration: 2.3, ease: 'power1.out', onComplete: () => n.remove() }); }
}
// Sarlavha harflari: xor kuylaganda qalinligi toʻlqinlanadi
const harflar = []; $$('.katta-soz').forEach(s => { const t = s.textContent; s.textContent = ''; for (const c of t) { const i = e('i', c === ' ' ? { class: 'bq' } : {}, c === ' ' ? '\u00a0' : c); s.append(i); harflar.push(i); } });
const vazn = (el, w) => { el.style.fontVariationSettings = `"wght" ${w | 0}`; }, kuch = { v: 0 }; let toʻlqinda = false;
function toʻlqin() { if (kam || !gsap) return; toʻlqinda = true; const k = t => { if (kuch.v < .004 && !xor.on.size) { harflar.forEach(h => vazn(h, 800)); toʻlqinda = false; return; } harflar.forEach((h, i) => vazn(h, 800 - 620 * kuch.v * (.5 + .5 * Math.sin(t / 300 - i * .62)))); requestAnimationFrame(k); }; requestAnimationFrame(k); }
$('#bosh').addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' && xor.on.size) xor.kuch(Math.max(.3, 1.3 - ev.clientY / innerHeight * 1.05)); });
const sahnaJim = () => yakkaJim(), xorJim = () => { if (xor.on.size) xorQoʻy([]); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { xorJim(); yakkaJim(); } });
new IntersectionObserver(([x]) => { if (!x.isIntersecting) xorJim(); }, { threshold: .12 }).observe($('#bosh'));

// ── 3D sahna: faqat kuchi yetadigan qurilmada va kam trafik rejimi oʻchiq boʻlsa; aks holda chizma qoladi ──
const MAJBUR = /[?&]3d=1/.test(location.search), bosh3d = $('#uch-joy');
function kuchli() {
  if (MAJBUR) return true; const c = navigator.connection; let q; try { q = sessionStorage.getItem('yx-3d'); } catch {}
  if (!(q !== 'yoʻq' && !!window.WebGL2RenderingContext && !c?.saveData && !/2g|3g/.test(c?.effectiveType || '') && (navigator.deviceMemory === undefined || navigator.deviceMemory >= 4 && navigator.hardwareConcurrency >= 4))) return false; // iPhone xotirani aytmaydi, yadroni kam koʻrsatadi
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); const d = gl?.getExtension('WEBGL_debug_renderer_info'), nom = gl ? String(gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : '';
  gl?.getExtension('WEBGL_lose_context')?.loseContext(); return !!gl && !/swiftshader|llvmpipe|softpipe|basic render|software/i.test(nom); // videokartasiz qurilma 3D faylni yuklamaydi ham
}
// ── Sahna ortidagi atlas: avval oʻzi yuradi, 3D sahna tayyor boʻlgach kadrlarni oʻsha boshqaradi ──
const atlas = (() => { try { return atlasFon($('#atlas')); } catch { return null; } })(), bosh = $('#bosh'), matoK = [0, 0, 0, 0]; let matoOch = kam ? 1 : 0, matoV = 0, matoTirik = false, matoOldin = 0, boshKoʻr = true;
const tor3 = () => $('#xor').clientWidth / $('#xor').clientHeight < 1.35;
function matoKadr(dt) {
  if (!atlas || uch) return; matoV += dt; matoOch = Math.min(1, matoOch + dt / 2.6); const n = xor.on.size; OVOZLAR.forEach((o, i) => { const g = n ? (xor.on.has(o) ? 1 : 0) : ustidagi === o ? .75 : .42 + .1 * Math.sin(matoV * .5 + i * 1.57); matoK[i] += (g - matoK[i]) * (kam ? 1 : 1 - Math.exp(-3.2 * dt)); });
  const w = bosh.clientWidth, h = bosh.clientHeight, x = $('#xor'), t = tor3(), d = (t ? 3.3 : 5.95) * w / x.clientWidth / (.3527 * w / h), q = t ? .11 : .085, y0 = t ? 1.45 : 1, z0 = t ? -1.1 : -.4, kam_ = [0, y0 + Math.sin(q) * d, z0 + Math.cos(q) * d];
  const f = [0, y0 - kam_[1], z0 - kam_[2]], L = Math.hypot(...f), a = -kam_[1], b = -kam_[2], ch = (f[1] * a + f[2] * b) / L, yu = (-f[2] * a + f[1] * b) / L, sur = yu / ch / .17633 - (1 - 2 * (x.offsetTop + x.clientHeight) / h);
  atlas.olcham(w, h, Math.min(devicePixelRatio || 1, .8)); const s = matoOch * matoOch * (3 - 2 * matoOch); atlas.chiz({ ...qarash(w / h, { kam: kam_, nishon: [0, y0, z0], sur }), vaqt: matoV, och: s, ov: matoK });
}
/** Surat holatida mato faqat ochilayotganda va xor kuylayotganda harakatlanadi: batareya tejaladi */
function matoYurgiz() {
  if (!atlas || uch) return; if (kam) return matoKadr(1); if (matoTirik || !boshKoʻr) return; matoTirik = true; matoOldin = performance.now(); let tinch = 0;
  const k = t => { const dt = t - matoOldin; if (uch || !boshKoʻr || document.hidden) { matoTirik = false; return; } if (dt > 30) { matoOldin = t; matoKadr(Math.min(.05, dt / 1000)); tinch = matoOch < 1 || xor.on.size ? 0 : tinch + dt; } if (tinch > 1600) { matoTirik = false; return; } requestAnimationFrame(k); }; requestAnimationFrame(k);
}
new IntersectionObserver(([x]) => { boshKoʻr = x.isIntersecting; matoYurgiz(); }).observe(bosh); new ResizeObserver(() => { if (!uch) matoKadr(0); }).observe(bosh); document.addEventListener('visibilitychange', () => !document.hidden && matoYurgiz()); $('#atlas').addEventListener('webglcontextlost', ev => ev.preventDefault());

const chizmaga = () => { TARTIB.forEach(o => guruh[o].removeAttribute('style')); bosh.classList.remove('uch', 'kutish'); };
function uchYukla() {
  const quti = $('#xor'), hudud = () => ({ x: quti.offsetLeft, y: quti.offsetTop, w: quti.offsetWidth, h: quti.offsetHeight });
  let oxirgi = null; const joylandi = q => { oxirgi = q; if (uch) for (const o of TARTIB) Object.assign(guruh[o].style, { left: q[o].x - quti.offsetLeft + 'px', top: q[o].y - quti.offsetTop + 'px', width: q[o].w + 'px', height: q[o].h + 'px' }); };
  const voz = () => { try { sessionStorage.setItem('yx-3d', 'yoʻq'); } catch {} uch = null; chizmaga(); matoYurgiz(); };
  return new Promise(r => (window.requestIdleCallback || (f => setTimeout(f, 200)))(r, { timeout: 600 })).then(() => import('./sahna3d.js')).then(m => m.sahna3d({ joy: bosh3d, fon: atlas, hudud, joylandi, voz, majbur: MAJBUR }))
    .then(s => { uch = s; bosh.classList.add('uch'); joylandi(oxirgi); holat(); if (MAJBUR) { window.__uch = s; if (/[?&]kadr/.test(location.search)) s.tinch(true); } return s; }).catch(x => { if (MAJBUR) console.error(x); chizmaga(); bosh3d.replaceChildren(); return null; });
}

// ── Toʻrt ovoz ──
const DIA = { bas: [40, 64], tenor: [48, 69], alt: [53, 74], soprano: [60, 81] }, RANG = { bas: ['#9fb0ff', '#c3cdff'], tenor: ['#4fe0cd', '#a4ece2'], alt: ['#ffc14d', '#ffdd9c'], soprano: ['#ff8aa8', '#ffc2d0'] }, KET = ['bas', 'tenor', 'alt', 'soprano'];
const PO = [0, 2, 4, 5, 7, 9, 11], nom = m => { const i = PO.indexOf(m % 12); return i < 0 ? T.notalar[PO.indexOf(m % 12 - 1)] + '♯' : T.notalar[i]; }, nomO = m => nom(m) + (Math.floor(m / 12) - 1);
let kl, klKut, yakka, hozir = -1; const ovB = {};
function klavQur() { kl?.yechish(); kl = klaviatura({ past: 36, baland: 84, yorliq: 'Pianino', nom: (m, t) => t ? (m % 12 && oqmi(m) ? `${nom(m)} ${Math.floor(m / 12) - 1}` : nomO(m)) : m % 12 ? nom(m) : nomO(m), bos: m => { if (mad) { mad.tut(true); clearTimeout(klKut); klKut = setTimeout(() => mad.tut(!!yakka), 4000); } chal(m, { uz: 1.8, kuch: .6 }); } }); $('#ov-klav').replaceChildren(kl.el); kl.kal.forEach(b => { b.tabIndex = -1; }); if (hozir >= 0) { const [a, b] = DIA[KET[hozir]]; kl.belgila(Array.from({ length: b - a + 1 }, (_, i) => a + i)); } }
function yakkaJim() { if (!yakka) return; yakka.s.forEach(clearTimeout); yakka.v.toʻxta(); mad?.tut(false); const b = $('button', ovB[yakka.o]); b.setAttribute('aria-pressed', 'false'); b.firstChild.textContent = T.eshit; gsap?.killTweensOf(rasm[yakka.o], 'rotation'); gsap?.set(rasm[yakka.o], { rotation: 0 }); kl.belgila([], 'bosildi'); yakka = null; }
function yakkaKuy(o) {
  if (yakka) { const shu = yakka.o === o; yakkaJim(); if (shu) return; } xorJim(); audio(); mad?.tut(true); const [a, b] = DIA[o], q = [0, 4, 7, 12, 16, 12, 7, 4, 0].map(x => a + 3 + x).filter(m => m <= b), v = xorOvozi(o, q[0], 1.5); kl.belgila([q[0]], 'bosildi');
  yakka = { o, v, s: q.slice(1).map((m, i) => setTimeout(() => { v.nota(m); kl.belgila([m], 'bosildi'); }, (i + 1) * 520)) }; yakka.s.push(setTimeout(yakkaJim, q.length * 520 + 500)); if (gsap && !kam) gsap.fromTo(rasm[o], { rotation: -.9 }, { rotation: .9, duration: .95, ease: 'sine.inOut', repeat: -1, yoyo: true, transformOrigin: '50% 100%' }); const t = $('button', ovB[o]); t.setAttribute('aria-pressed', 'true'); t.firstChild.textContent = T.eshitj;
}
const rasm = {}, yoʻl = {};
for (const o of KET) {
  $('#ov-matn').append(ovB[o] = e('article', { class: 'ov-b', 'data-o': o }, e('h3'), e('div', {}, e('p', { class: 'dia' }), e('p', { class: 'tv' }), e('button', { type: 'button', 'aria-pressed': 'false', onclick: () => yakkaKuy(o) }, e('span')))));
  $('#ov-guruh').append(rasm[o] = e('img', { alt: '', height: 720, decoding: 'async' }));
  $('#ov-yoʻl').append(yoʻl[o] = e('button', { type: 'button', 'data-o': o, onclick: () => { const s = $('#ovozlar'); scrollTo({ top: s.offsetTop + (s.offsetHeight - innerHeight) * (KET.indexOf(o) + .5) / 4, behavior: kam ? 'instant' : 'smooth' }); } }));
}
// Ovoz almashsa, mato tepadan pastga ip-ip qayta toʻqiladi
// Bu suratlar birinchi ekranda koʻrinmaydi: sahifa ochilib boʻlgach yoki odam aylantira boshlaganda yuklanadi
const rasmlar = () => { for (const o of OVOZLAR) if (!rasm[o].src) rasm[o].src = `rasm/ovoz-${o}.webp`; }; addEventListener('scroll', rasmlar, { once: true, passive: true }); addEventListener('load', () => setTimeout(rasmlar, 2500));
const yassi = (() => { try { return atlasYassi($('#ov-atlas')); } catch { return null; } })(), toʻqish = { u: 1 }; let matoDan = 'bas', matoGa = 'bas', yassiKoʻr = false, yassiTirik = false;
function yassiKadr(t = performance.now()) { if (!yassi) return; const k = $('#ov-atlas'), w = k.clientWidth, h = k.clientHeight; if (!w) return; yassi.olcham(w, h, Math.min(devicePixelRatio || 1, 1.25)); yassi.chiz({ dan: matoDan, ga: matoGa, u: toʻqish.u, vaqt: kam ? 0 : t / 1000, kat: tor.matches ? .62 : Math.min(1.25, w / 1440) }); }
function yassiYurgiz() { if (kam || yassiTirik || !yassiKoʻr) return yassiKadr(); yassiTirik = true; let old = 0; const k = t => { if (!yassiKoʻr || document.hidden) { yassiTirik = false; return; } if (toʻqish.u < 1 || t - old > 31) { old = t; yassiKadr(t); } requestAnimationFrame(k); }; requestAnimationFrame(k); }
if (yassi) { new IntersectionObserver(([x]) => { yassiKoʻr = x.isIntersecting; if (yassiKoʻr) yassiYurgiz(); }).observe($('.yopishqoq')); new ResizeObserver(() => yassiKadr()).observe($('.yopishqoq')); document.addEventListener('visibilitychange', () => !document.hidden && yassiYurgiz()); } else $('#ov-atlas').hidden = true;
function ovozga(i) {
  if (i === hozir) return; const old = hozir; hozir = i; const o = KET[i], sec = $('.yopishqoq'); yakkaJim(); sec.dataset.o = o; sec.style.setProperty('--rang', RANG[o][0]); sec.style.setProperty('--och', RANG[o][1]);
  KET.forEach((x, j) => { ovB[x].classList.toggle('shu', j === i); rasm[x].classList.toggle('shu', j === i); j === i ? yoʻl[x].setAttribute('aria-current', 'true') : yoʻl[x].removeAttribute('aria-current'); }); const [a, b] = DIA[o]; kl.belgila(Array.from({ length: b - a + 1 }, (_, k) => a + k));
  matoDan = matoGa; matoGa = o; toʻqish.u = 1; if (old < 0) matoDan = o;
  if (gsap && !kam && old >= 0) {
    gsap.fromTo(toʻqish, { u: 0 }, { u: 1, duration: 1.15, ease: 'power1.inOut', overwrite: true, onComplete: () => { matoDan = matoGa; } });
    gsap.fromTo(rasm[o], { yPercent: 62 }, { yPercent: 0, duration: .85, delay: .12, ease: 'power3.out', overwrite: true }); gsap.fromTo($('h3', ovB[o]), { fontVariationSettings: '"wght" 200' }, { fontVariationSettings: '"wght" 800', duration: .8, ease: 'power2.out' });
  } else yassiKadr();
}

// ── Yonga yuradigan xonandalar: bosilsa toʻxtaydi, ekrandan chiqsa ham toʻxtaydi ──
const yur = $$('.yurish'), yurNom = b => b.setAttribute('aria-label', b.getAttribute('aria-pressed') === 'true' ? T.yur2 : T.yur);
for (const b of yur) { const s = e('span', { 'aria-hidden': 'true' }), k = b.dataset.yurish.split(' '); s.append(...[...k, ...k].map(o => e('img', { 'data-src': `rasm/qator-${o}.webp`, alt: '', decoding: 'async' }))); b.append(s); b.setAttribute('aria-pressed', 'false'); if (kam) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); } else b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); yurNom(b); }); }
{ const ku = new IntersectionObserver(x => x.forEach(q => { q.target.classList.toggle('koʻrinadi', q.isIntersecting); if (q.isIntersecting) $$('img:not([src])', q.target).forEach(r => { r.src = r.dataset.src; }); }), { rootMargin: '300px' }); yur.forEach(b => ku.observe(b)); }

// ── Ilova ──
const EK = ['qatlam', 'ovoz', 'kuyla', 'quloq', 'qizdirish', 'sozlagich', 'metronom', 'pianino', 'nota'], li = {}, rs = {};
for (const k of EK) { $('#il-roʻy').append(li[k] = e('li', {}, e('a', { href: `ilova/#/mashq/${k}` }, e('b'), e('span')))); li[k].addEventListener('pointerenter', ev => ev.pointerType === 'mouse' && ekran(k)); li[k].firstChild.addEventListener('focus', () => ekran(k)); $('#il-ekran').append(rs[k] = e('img', { src: `rasm/ekran-${k}.webp`, alt: '', width: 390, height: 800, loading: 'lazy' })); }
let ek; function ekran(k) { if (k === ek) return; const old = ek; ek = k; EK.forEach(x => { li[x].classList.toggle('shu', x === k); rs[x].style.zIndex = x === k ? 3 : x === old ? 2 : 1; }); if (gsap && !kam && old) { const y = EK.indexOf(k) > EK.indexOf(old) ? 100 : -100; gsap.fromTo(rs[k], { yPercent: y }, { yPercent: 0, duration: .55, ease: 'power3.out', overwrite: true }); } }

// ── Maʼlumotga bogʻliq boʻlimlar ──
let m = null; const OY = { ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
const sana = k => { const d = new Date(+M.vaqt(k) + 5 * 36e5), n = d.getUTCDate(), o = d.getUTCMonth(); return til === 'uz' ? `${n}-${M.OYLAR[o]}` : `${n} ${OY[til][o]}`; };
const muqova = (y, bos) => e('span', { class: 'muq', 'aria-hidden': 'true' }, y.muqova && e('img', { src: M.faylYoʻli(m, 'rasm', y.muqova), alt: '', width: 1280, height: 720, loading: 'lazy', decoding: 'async', onerror: ev => ev.target.remove() }), bos && e('i', { html: '<svg viewBox="0 0 20 20"><path d="M3 1.500 18 10 3 18.500z"/></svg>' }));
function maʼlumot() {
  if (!m) return; const hv = M.havolalar(m.aloqa), tg = hv.find(x => x.tur === 'telegram') || hv[0], tash = { target: '_blank', rel: 'noopener' };
  $('#ko-roʻy').replaceChildren(...(m.kelasi.length ? m.kelasi.map(k => e('article', { class: 'kq' }, e('time', { datetime: k.vaqt ? `${k.sana}T${k.vaqt}+05:00` : k.sana }, sana(k), e('small', {}, k.vaqt ? `${M.yil(k)}, ${T.soat} ${k.vaqt}` : M.yil(k))), e('div', {}, e('h3', {}, k.nomi), M.joyMatni(k) && e('p', {}, M.joyMatni(k)), k.kirish && e('p', {}, k.kirish)), e('div', { class: 't' }, k.chipta && /^https:/.test(k.chipta) && e('a', { href: k.chipta, ...tash }, T.chi), k.vaqt && e('a', { href: M.googleKalendar(k), ...tash }, T.kal), M.joyMatni(k) && e('a', { href: M.xarita(k), ...tash }, T.xar)))) : [e('div', { class: 'boʻsh' }, e('p', {}, T.k2), tg && e('a', { href: tg.url, ...tash }, T.k3.replace('Telegram', tg.nom)))]),
    ...(m.otgan.length ? [e('div', { class: 'ot-r' }, e('h3', {}, T.k4), e('ul', {}, m.otgan.map(k => e('li', {}, `${sana(k)} ${M.yil(k)}: ${k.nomi}${k.joy ? ', ' + k.joy : ''}`))))] : []));
  const ras = m.rasmlar, yo = m.yozuvlar; $('#media').hidden = !(ras.length || yo.length); if (!$('#media').hidden) $('#me-r').replaceChildren(e('div', { class: 'yoz' }, yo.map((y, i) => y.fayl ? e('div', { 'data-o': OVOZLAR[i % 4] }, muqova(y), e('b', {}, y.nomi), e('audio', { controls: true, preload: 'none', src: M.faylYoʻli(m, 'yozuv', y.fayl) })) : e('a', { href: y.havola, 'data-o': OVOZLAR[i % 4], ...tash }, muqova(y, true), e('b', {}, y.nomi), e('span', {}, [til === 'uz' && y.izoh, M.manba(y.havola)[1]].filter(Boolean).join(', '))))), e('div', { class: 'sur' }, ras.map(r => e('img', { src: M.faylYoʻli(m, 'rasm', r.fayl), alt: r.izoh || '', loading: 'lazy' }))));
  const j = m.jamoa, bir = [j.tuzilgan_yil && T.yilb(j.tuzilgan_yil), j.rahbar && T.rah(j.rahbar)].filter(Boolean).join(' '), hq = (til !== 'uz' && j['haqida_' + til]?.length ? j['haqida_' + til] : j.haqida) || []; $('#haqida').hidden = !(bir || hq.length); $('#ha-m').replaceChildren(...[bir, ...hq].filter(Boolean).map(p => e('p', {}, p)));
  $('#ch-q').hidden = !m.qoshilish?.ochiq; $('#al').replaceChildren(...hv.map(x => e('a', { href: x.url, ...tash }, `${x.nom}: ${x.yozuv}`)));
  $('#apk-izoh').textContent = ['APK', m.apk?.versiya, m.apk?.hajm].filter(Boolean).join(', '); if (m.apk?.fayl) $('#apk').href = m.apk.fayl;
}

// ── Til ──
function tilQoʻy(t, saqla) {
  til = t; T = TIL[t]; document.documentElement.lang = t; document.title = T.sarlavha; if (saqla) { try { localStorage.setItem('yx-til', t); } catch {} }
  $$('[data-t]').forEach(x => { const v = T[x.dataset.t]; if (v) x.textContent = v; }); $$('.til button').forEach(b => b.setAttribute('aria-pressed', b.dataset.til === t));
  for (const o of OVOZLAR) { bt[o].firstChild.textContent = T[o]; yoʻl[o].setAttribute('aria-label', T[o]); $('h3', ovB[o]).textContent = T[o]; $('.dia', ovB[o]).textContent = T.dia(nomO(DIA[o][0]), nomO(DIA[o][1])); $('.tv', ovB[o]).textContent = T['t_' + o]; $('button span', ovB[o]).textContent = T.eshit; }
  for (const k of EK) { $('b', li[k]).textContent = T[k][0]; $('span', li[k]).textContent = T[k][1]; }
  yur.forEach(yurNom); fonHolat(); $('#sa-r').replaceChildren(...T.s.map(([s, j]) => e('details', {}, e('summary', {}, s), e('p', {}, j)))); yakkaJim(); klavQur(); holat(); maʼlumot(); ST?.refresh();
}
$$('.til button').forEach(b => b.addEventListener('click', () => tilQoʻy(b.dataset.til, true)));
tilQoʻy(til); ovozga(0); ekran('ovoz');
const fonT = $('#fon-t');
function fonHolat() { if (!mad?.bor) return; const fonT = $('#fon-t'); fonT.hidden = false; fonT.setAttribute('aria-pressed', mad.ochiq); fonT.setAttribute('aria-label', mad.ochiq ? T.fon1 : T.fon0); $('#f3').textContent = T.f4; }
M.yukla('kontent/malumot.json').then(x => {
  m = x; let yoq = false; try { yoq = localStorage.getItem('yx-fon') === '0'; } catch {}
  const q = new Madhiya(m, f => M.faylYoʻli(m, 'ovoz', f), { yoqiq: !yoq, oʻzgardi: fonHolat });
  if (q.bor) { mad = q; fonT.addEventListener('click', () => { const h = mad.almashtir(); try { localStorage.setItem('yx-fon', h ? '1' : '0'); } catch {} }); for (const t of ['pointerup', 'keydown']) addEventListener(t, ev => { if (!ev.target.closest?.('#fon-t')) mad.birinchiBosish(); }); }
  fonHolat(); maʼlumot(); ST?.refresh();
});

// ── Taʼzim (sahifa oxiri) ──
const tz = $('#taʼzim'); for (const o of TARTIB) tz.append(e('span', { class: `xg ${o} yoniq` }, XOR.filter(x => x.ovoz === o).map(x => e('span', { html: xorchi(x.n) }))));

// ── Harakat ──
if (gsap && ST) {
  gsap.registerPlugin(ST);
  ST.create({ trigger: '#ovozlar', start: 'top top', end: 'bottom bottom', onUpdate: s => ovozga(Math.min(3, Math.floor(s.progress * 4))) });
  ST.matchMedia({ '(min-width:761px)': () => EK.forEach(k => ST.create({ trigger: li[k], start: 'top 56%', end: 'bottom 56%', onToggle: s => s.isActive && ekran(k) })) });
  if (!kam) {
    const kir = { v: 0 }; harflar.forEach(h => vazn(h, 200));
    // Atlas darrov toʻqila boshlaydi, sarlavha qalinlashadi; xor 3D sahna tayyor boʻlganda (yoki 2,2 soniyadan keyin suratda) chiqadi
    gsap.to(kir, { v: 1, duration: 1.7, delay: .15, ease: 'none', onUpdate: () => { if (!toʻlqinda) harflar.forEach((h, i) => { const p = Math.min(1, Math.max(0, kir.v * 2.2 - i / harflar.length * 1.2)); vazn(h, 200 + 600 * (1 - (1 - p) ** 3)); }); } });
    let ochildi = false; const suratda = () => { if (ochildi) return; ochildi = true; bosh.classList.remove('kutish'); gsap.from($$('#xor .xg>span'), { yPercent: 26, opacity: 0, duration: .75, ease: 'power3.out', stagger: { each: .035, from: 'center' } }); };
    if (kuchli()) { bosh.classList.add('kutish'); const kut = setTimeout(suratda, 2200); uchYukla().then(s => { clearTimeout(kut); if (!s) return suratda(); s.och(ochildi, matoOch); ochildi = true; }); } else suratda();
    ST.create({ trigger: bosh, start: 'top top', end: 'bottom top', onUpdate: s => uch?.varaq(s.progress) });
    gsap.timeline({ scrollTrigger: { trigger: tz, start: 'top 78%' } }).from($$('.xg>span', tz), { yPercent: 100, duration: .7, ease: 'power3.out', stagger: .025 }).to($$('.xg>span', tz), { rotationX: -34, duration: .6, ease: 'power2.inOut', stagger: .02 }, '+=.2').to($$('.xg>span', tz), { rotationX: 0, duration: .65, ease: 'power2.inOut', stagger: .02 }, '+=.35');
    document.documentElement.classList.add('js');
  }
  document.fonts?.ready.then(() => ST.refresh()); addEventListener('load', () => ST.refresh());
}
const tepa = $('.tepa'), tepaHolat = () => tepa.classList.toggle('ishda', scrollY > innerHeight * .55); addEventListener('scroll', tepaHolat, { passive: true }); tepaHolat();
tor.addEventListener?.('change', () => { qirralar(); const h = hozir; hozir = -1; ovozga(Math.max(0, h)); });
