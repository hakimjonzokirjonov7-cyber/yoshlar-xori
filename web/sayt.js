import { TIL } from './til.js';
import { xorchi, XOR } from './umumiy/xorchi.js';
import { audio, Xor, OVOZLAR, chal, xorOvozi } from './umumiy/tovush.js';
import { klaviatura, oqmi } from './umumiy/klaviatura.js';
import * as M from './umumiy/malumot.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const kam = matchMedia('(prefers-reduced-motion:reduce)').matches, tor = matchMedia('(max-width:760px)'), gsap = window.gsap, ST = window.ScrollTrigger;
const e = (t, x = {}, ...b) => { const n = document.createElement(t); for (const [k, v] of Object.entries(x)) if (v != null && v !== false) k.startsWith('on') ? n.addEventListener(k.slice(2), v) : k === 'html' ? n.innerHTML = v : n.setAttribute(k, v === true ? '' : v); n.append(...b.flat().filter(q => q != null && q !== false)); return n; };
let til = 'uz'; try { til = localStorage.getItem('yx-til') || 'uz'; } catch {} const soʻr = new URLSearchParams(location.search).get('til'); if (TIL[soʻr]) til = soʻr; if (!TIL[til]) til = 'uz';
let T = TIL[til];

// ── Xor sahnasi ──
const TARTIB = ['tenor', 'bas', 'soprano', 'alt'], guruh = {}; let uch = null; // uch — 3D sahna, boʻlmasa chizma
for (const o of TARTIB) { const b = e('button', { type: 'button', class: `xg ${o} yoniq`, 'data-o': o, tabindex: -1, 'aria-hidden': 'true', onclick: () => ovozBos(o), onpointerenter: ev => ev.pointerType === 'mouse' && uch?.ustida(o), onpointerleave: () => uch?.ustida(null) }, XOR.filter(x => x.ovoz === o).map((x, i) => e('span', { html: xorchi(x.tur, i) }))); guruh[o] = b; $('#xor').append(b); }
const xor = new Xor(() => notalar()), bt = {}, soz = $('#xor-soz');
for (const o of ['soprano', 'alt', 'tenor', 'bas']) $('#xor-tugma').append(bt[o] = e('button', { type: 'button', 'aria-pressed': 'false', onclick: () => ovozBos(o) }));
const ham = e('button', { type: 'button', class: 'ham', onclick: () => { sahnaJim(); audio(); const h = xor.on.size === 4; OVOZLAR.forEach(o => xor.almashtir(o, !h)); holat(); if (!h) notalar(); } }); $('#xor-tugma').append(ham);
function ovozBos(o) { yakkaJim(); audio(); if (xor.almashtir(o)) { holat(); notalar(o); } else holat(); }
function holat() {
  const n = xor.on.size; for (const o of TARTIB) { const s = xor.on.has(o); guruh[o].classList.toggle('yoniq', !n || s); guruh[o].classList.toggle('kuylayapti', s); bt[o].setAttribute('aria-pressed', s); }
  ham.textContent = n === 4 ? T.jim : T.ham; soz.textContent = !n ? T.h1 : n === 4 ? (matchMedia('(hover:hover)').matches ? T.h3 : T.h4) : T.h2;
  uch?.kuylasin(xor.yoniq); if (gsap && !kam) gsap.to(kuch, { v: n / 4, duration: .7, overwrite: true }); if (n && !toʻlqinda) toʻlqin();
}
const NOTA = '<svg viewBox="0 0 40 60" width="26" aria-hidden="true"><path d="M16 48V8L36 3V14L21 18V48" fill="currentColor"/><ellipse cx="13" cy="49" rx="10" ry="7.500" transform="rotate(-18 13 49)" fill="currentColor"/></svg>';
function notalar(faqat) {
  if (uch) return uch.nota(faqat); if (kam || !gsap || document.hidden) return; const sahna = $('#bosh'), R = sahna.getBoundingClientRect(); if (R.bottom < 100) return;
  for (const o of faqat ? [faqat] : xor.yoniq) { const s = $$('span', guruh[o]), q = s[Math.floor(Math.random() * s.length)].getBoundingClientRect(), n = e('i', { class: 'nota-u', html: NOTA }); sahna.append(n);
    gsap.fromTo(n, { x: q.left - R.left + q.width * .4, y: q.top - R.top, scale: .3, opacity: 1, rotation: -12 }, { y: q.top - R.top - 150 - Math.random() * 130, x: `+=${(Math.random() - .5) * 130}`, scale: 1.25, rotation: 14, opacity: 0, duration: 2.3, ease: 'power1.out', onComplete: () => n.remove() }); }
}
// Sarlavha harflari: xor kuylaganda qalinligi toʻlqinlanadi
const harflar = []; $$('#bosh h1 span').forEach(s => { const t = s.textContent; s.textContent = ''; s.setAttribute('aria-hidden', 'true'); for (const c of t) { const i = e('i', c === ' ' ? { class: 'bq' } : {}, c === ' ' ? '\u00a0' : c); s.append(i); harflar.push(i); } });
const vazn = (el, w) => { el.style.fontVariationSettings = `"wght" ${w | 0}`; }, kuch = { v: 0 }; let toʻlqinda = false;
function toʻlqin() { if (kam || !gsap) return; toʻlqinda = true; const k = t => { if (kuch.v < .004 && !xor.on.size) { harflar.forEach(h => vazn(h, 800)); toʻlqinda = false; return; } harflar.forEach((h, i) => vazn(h, 800 - 620 * kuch.v * (.5 + .5 * Math.sin(t / 300 - i * .62)))); requestAnimationFrame(k); }; requestAnimationFrame(k); }
$('#bosh').addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' && xor.on.size) xor.kuch(Math.max(.3, 1.3 - ev.clientY / innerHeight * 1.05)); });
const sahnaJim = () => yakkaJim(), xorJim = () => { if (xor.on.size) { xor.toʻxta(); holat(); } };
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
const chizmaga = () => TARTIB.forEach(o => guruh[o].removeAttribute('style'));
function uchYukla() {
  const past = $('.sahna-past'), supa = $('.supa'), h1 = $('#h-bosh');
  const hudud = () => { const w = bosh3d.clientWidth, y = h1.offsetTop + h1.offsetHeight + bosh3d.clientHeight * .025, d = w < 761 ? .07 : .09; return { x: w * d, w: w * (1 - 2 * d), y, h: Math.max(120, past.offsetTop + supa.offsetTop - y - 4) }; };
  let oxirgi = null; const joylandi = q => { oxirgi = q; if (uch) for (const o of TARTIB) Object.assign(guruh[o].style, { left: q[o].x + 'px', top: q[o].y - past.offsetTop + 'px', width: q[o].w + 'px', height: q[o].h + 'px' }); };
  const voz = () => { try { sessionStorage.setItem('yx-3d', 'yoʻq'); } catch {} uch = null; $('#bosh').classList.remove('uch'); gsap.set('.parda', { scaleX: .05 }); chizmaga(); };
  return new Promise(r => (window.requestIdleCallback || (f => setTimeout(f, 200)))(r, { timeout: 600 })).then(() => import('./sahna3d.js')).then(m => m.sahna3d({ joy: bosh3d, xor: XOR, hudud, joylandi, voz, majbur: MAJBUR }))
    .then(s => { uch = s; $('#bosh').classList.add('uch'); joylandi(oxirgi); holat(); if (MAJBUR) { window.__uch = s; if (/[?&]kadr/.test(location.search)) s.tinch(true); } return s; }).catch(x => { if (MAJBUR) console.error(x); chizmaga(); bosh3d.replaceChildren(); return null; });
}

// ── Toʻrt ovoz ──
const DIA = { bas: [40, 64], tenor: [48, 69], alt: [53, 74], soprano: [60, 81] }, RANG = { bas: ['#520a1e', '#fff'], tenor: ['#0f4b39', '#fff'], alt: ['#ffc46b', '#241017'], soprano: ['#ffdbe3', '#7c0f2d'] }, KET = ['bas', 'tenor', 'alt', 'soprano'];
const PO = [0, 2, 4, 5, 7, 9, 11], nom = m => { const i = PO.indexOf(m % 12); return i < 0 ? T.notalar[PO.indexOf(m % 12 - 1)] + '♯' : T.notalar[i]; }, nomO = m => nom(m) + (Math.floor(m / 12) - 1);
let kl, yakka, hozir = -1; const ovB = {};
function klavQur() { kl?.yechish(); kl = klaviatura({ past: 36, baland: 84, yorliq: 'Pianino', nom: (m, t) => t ? (m % 12 && oqmi(m) ? `${nom(m)} ${Math.floor(m / 12) - 1}` : nomO(m)) : m % 12 ? nom(m) : nomO(m), bos: m => chal(m, { uz: 1.8, kuch: .6 }) }); $('#ov-klav').replaceChildren(kl.el); kl.kal.forEach(b => { b.tabIndex = -1; }); if (hozir >= 0) { const [a, b] = DIA[KET[hozir]]; kl.belgila(Array.from({ length: b - a + 1 }, (_, i) => a + i)); } }
function yakkaJim() { if (!yakka) return; yakka.s.forEach(clearTimeout); yakka.v.toʻxta(); const b = $('button', ovB[yakka.o]); b.setAttribute('aria-pressed', 'false'); b.firstChild.textContent = T.eshit; $('#ov-guruh').classList.remove('kuylayapti'); kl.belgila([], 'bosildi'); yakka = null; }
function yakkaKuy(o) {
  if (yakka) { const shu = yakka.o === o; yakkaJim(); if (shu) return; } xorJim(); audio(); const [a, b] = DIA[o], q = [0, 4, 7, 12, 16, 12, 7, 4, 0].map(x => a + 3 + x).filter(m => m <= b), v = xorOvozi(o, q[0], 1.5); kl.belgila([q[0]], 'bosildi');
  yakka = { o, v, s: q.slice(1).map((m, i) => setTimeout(() => { v.nota(m); kl.belgila([m], 'bosildi'); }, (i + 1) * 520)) }; yakka.s.push(setTimeout(yakkaJim, q.length * 520 + 500)); $('#ov-guruh').classList.add('kuylayapti'); const t = $('button', ovB[o]); t.setAttribute('aria-pressed', 'true'); t.firstChild.textContent = T.eshitj;
}
for (const o of KET) $('#ov-matn').append(ovB[o] = e('article', { class: 'ov-b' }, e('h3'), e('div', {}, e('p', { class: 'dia' }), e('p', { class: 'tv' }), e('button', { type: 'button', 'aria-pressed': 'false', onclick: () => yakkaKuy(o) }, e('span')))));
function ovozga(i) {
  if (i === hozir) return; const old = hozir; hozir = i; const o = KET[i], [f, s] = RANG[o], sec = $('#ovozlar'); yakkaJim(); sec.style.setProperty('--f', f); sec.style.setProperty('--s', s);
  KET.forEach((x, j) => ovB[x].classList.toggle('shu', j === i)); const [a, b] = DIA[o]; kl.belgila(Array.from({ length: b - a + 1 }, (_, k) => a + k));
  const g = $('#ov-guruh'), k1 = parseFloat(kl.kal.get(a).style.left), k2 = parseFloat(kl.kal.get(b).style.left) + parseFloat(kl.kal.get(b).style.width), nech = tor.matches ? 3 : 4; g.style.width = Math.min(k2 - k1, 100) + '%';
  g.classList.add('yoniq'); g.innerHTML = ''; XOR.filter(x => x.ovoz === o).slice(0, nech).forEach((x, j) => g.append(e('span', { html: xorchi(x.tur, j) })));
  if (gsap && !kam) { const yoʻn = i > old ? 1 : -1; gsap.fromTo(g, { left: (old < 0 ? k1 : Math.max(0, k1 - 14 * yoʻn)) + '%' }, { left: k1 + '%', duration: .7, ease: 'power3.out', overwrite: true }); if (old >= 0) { gsap.fromTo($$('span', g), { yPercent: 105 }, { yPercent: 0, duration: .6, stagger: .05, ease: 'back.out(1.4)' }); gsap.fromTo($('h3', ovB[o]), { fontVariationSettings: '"wght" 200' }, { fontVariationSettings: '"wght" 800', duration: .75, ease: 'power2.out' }); } } else g.style.left = k1 + '%';
}

// ── Ilova ──
const EK = ['qatlam', 'ovoz', 'kuyla', 'quloq', 'qizdirish', 'sozlagich', 'metronom', 'pianino', 'nota'], li = {}, rs = {};
for (const k of EK) { $('#il-roʻy').append(li[k] = e('li', {}, e('a', { href: `ilova/#/mashq/${k}` }, e('b'), e('span')))); li[k].addEventListener('pointerenter', ev => ev.pointerType === 'mouse' && ekran(k)); li[k].firstChild.addEventListener('focus', () => ekran(k)); $('#il-ekran').append(rs[k] = e('img', { src: `rasm/ekran-${k}.webp`, alt: '', width: 390, height: 800, loading: 'lazy' })); }
let ek; function ekran(k) { if (k === ek) return; const old = ek; ek = k; EK.forEach(x => { li[x].classList.toggle('shu', x === k); rs[x].style.zIndex = x === k ? 3 : x === old ? 2 : 1; }); if (gsap && !kam && old) { const y = EK.indexOf(k) > EK.indexOf(old) ? 100 : -100; gsap.fromTo(rs[k], { yPercent: y }, { yPercent: 0, duration: .55, ease: 'power3.out', overwrite: true }); } }

// ── Maʼlumotga bogʻliq boʻlimlar ──
let m = null; const OY = { ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
const sana = k => { const d = new Date(+M.vaqt(k) + 5 * 36e5), n = d.getUTCDate(), o = d.getUTCMonth(); return til === 'uz' ? `${n}-${M.OYLAR[o]}` : `${n} ${OY[til][o]}`; };
function maʼlumot() {
  if (!m) return; const hv = M.havolalar(m.aloqa), tg = hv.find(x => x.tur === 'telegram') || hv[0], tash = { target: '_blank', rel: 'noopener' };
  $('#ko-roʻy').replaceChildren(...(m.kelasi.length ? m.kelasi.map(k => e('article', { class: 'kq' }, e('time', { datetime: k.vaqt ? `${k.sana}T${k.vaqt}+05:00` : k.sana }, sana(k), e('small', {}, k.vaqt ? `${M.yil(k)}, ${T.soat} ${k.vaqt}` : M.yil(k))), e('div', {}, e('h3', {}, k.nomi), M.joyMatni(k) && e('p', {}, M.joyMatni(k)), k.kirish && e('p', {}, k.kirish)), e('div', { class: 't' }, k.chipta && /^https:/.test(k.chipta) && e('a', { href: k.chipta, ...tash }, T.chi), k.vaqt && e('a', { href: M.googleKalendar(k), ...tash }, T.kal), M.joyMatni(k) && e('a', { href: M.xarita(k), ...tash }, T.xar)))) : [e('div', { class: 'boʻsh' }, e('p', {}, T.k2), tg && e('a', { href: tg.url, ...tash }, T.k3.replace('Telegram', tg.nom)))]),
    ...(m.otgan.length ? [e('div', { class: 'ot-r' }, e('h3', {}, T.k4), e('ul', {}, m.otgan.map(k => e('li', {}, `${sana(k)} ${M.yil(k)}: ${k.nomi}${k.joy ? ', ' + k.joy : ''}`))))] : []));
  const ras = m.rasmlar, yo = m.yozuvlar; $('#media').hidden = !(ras.length || yo.length); if (!$('#media').hidden) $('#me-r').replaceChildren(e('div', { class: 'yoz' }, yo.map(y => y.fayl ? e('div', {}, e('b', {}, y.nomi), e('audio', { controls: true, preload: 'none', src: M.faylYoʻli(m, 'yozuv', y.fayl) })) : e('a', { href: y.havola, ...tash }, e('b', {}, y.nomi), til === 'uz' && y.izoh && e('span', {}, y.izoh), e('small', {}, M.manba(y.havola)[1])))), e('div', { class: 'sur' }, ras.map(r => e('img', { src: M.faylYoʻli(m, 'rasm', r.fayl), alt: r.izoh || '', loading: 'lazy' }))));
  const j = m.jamoa, bir = [j.tuzilgan_yil && T.yilb(j.tuzilgan_yil), j.rahbar && T.rah(j.rahbar)].filter(Boolean).join(' '), hq = (til !== 'uz' && j['haqida_' + til]?.length ? j['haqida_' + til] : j.haqida) || []; $('#haqida').hidden = !(bir || hq.length); $('#ha-m').replaceChildren(...[bir, ...hq].filter(Boolean).map(p => e('p', {}, p)));
  $('#ch-q').hidden = !m.qoshilish?.ochiq; $('#al').replaceChildren(...hv.map(x => e('a', { href: x.url, ...tash }, `${x.nom}: ${x.yozuv}`)));
  $('#apk-izoh').textContent = ['APK', m.apk?.versiya, m.apk?.hajm].filter(Boolean).join(', '); if (m.apk?.fayl) $('#apk').href = m.apk.fayl;
}

// ── Til ──
function tilQoʻy(t, saqla) {
  til = t; T = TIL[t]; document.documentElement.lang = t; document.title = T.sarlavha; if (saqla) { try { localStorage.setItem('yx-til', t); } catch {} }
  $$('[data-t]').forEach(x => { const v = T[x.dataset.t]; if (v) x.textContent = v; }); $$('.til button').forEach(b => b.setAttribute('aria-pressed', b.dataset.til === t));
  for (const o of OVOZLAR) { bt[o].textContent = T[o]; $('h3', ovB[o]).textContent = T[o]; $('.dia', ovB[o]).textContent = T.dia(nomO(DIA[o][0]), nomO(DIA[o][1])); $('.tv', ovB[o]).textContent = T['t_' + o]; $('button span', ovB[o]).textContent = T.eshit; }
  for (const k of EK) { $('b', li[k]).textContent = T[k][0]; $('span', li[k]).textContent = T[k][1]; }
  $('#sa-r').replaceChildren(...T.s.map(([s, j]) => e('details', {}, e('summary', {}, s), e('p', {}, j)))); yakkaJim(); klavQur(); holat(); maʼlumot(); ST?.refresh();
}
$$('.til button').forEach(b => b.addEventListener('click', () => tilQoʻy(b.dataset.til, true)));
tilQoʻy(til); ovozga(0); ekran('ovoz');
M.yukla('kontent/malumot.json').then(x => { m = x; maʼlumot(); ST?.refresh(); });

// ── Taʼzim (sahifa oxiri) ──
const tz = $('#taʼzim'); for (const o of TARTIB) tz.append(e('span', { class: `xg ${o} yoniq` }, XOR.filter(x => x.ovoz === o).map((x, i) => e('span', { html: xorchi(x.tur, i) }))));

// ── Harakat ──
if (gsap && ST) {
  gsap.registerPlugin(ST);
  ST.create({ trigger: '#ovozlar', start: 'top top', end: 'bottom bottom', onUpdate: s => ovozga(Math.min(3, Math.floor(s.progress * 4))) });
  ST.matchMedia({ '(min-width:761px)': () => EK.forEach(k => ST.create({ trigger: li[k], start: 'top 56%', end: 'bottom 56%', onToggle: s => s.isActive && ekran(k) })) });
  if (!kam) {
    gsap.set('.parda', { scaleX: 1, visibility: 'visible' }); const kir = { v: 0 }; harflar.forEach(h => vazn(h, 120));
    // Sarlavha va tugmalar parda oldida, darrov koʻrinadi; parda esa 3D sahna tayyor boʻlganda (yoki 2 soniyadan keyin) ochiladi
    gsap.to(kir, { v: 1, duration: 1.7, delay: .15, ease: 'none', onUpdate: () => harflar.forEach((h, i) => { const p = Math.min(1, Math.max(0, kir.v * 2.2 - i / harflar.length * 1.2)); vazn(h, 120 + 680 * (1 - (1 - p) ** 3)); }) });
    let ochildi = false; const chizmaOch = () => {
      if (ochildi) return; ochildi = true; const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } }).to('.parda', { scaleX: () => innerWidth < 761 ? .045 : .05, duration: 1.7 }, .1).from('.nurlar i', { opacity: 0, duration: 1, stagger: .15 }, .8)
        .from($$('#xor .xg>span'), { yPercent: 70, opacity: 0, duration: .8, ease: 'back.out(1.3)', stagger: { each: .035, from: 'center' } }, .7); addEventListener('pointerdown', () => tl.timeScale(3), { once: true });
    };
    if (kuchli()) { const kut = setTimeout(chizmaOch, 2200); uchYukla().then(s => { clearTimeout(kut); if (!s) return chizmaOch(); s.och(ochildi); ochildi = true; }); } else chizmaOch();
    ST.create({ trigger: '#bosh', start: 'top top', end: 'bottom top', onUpdate: s => uch?.varaq(s.progress) });
    gsap.to('#bosh h1', { yPercent: -22, ease: 'none', scrollTrigger: { trigger: '#bosh', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.nurlar i', { rotation: '+=7', duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: .8 }, scrollTrigger: { trigger: '#bosh', toggleActions: 'play pause resume pause' } });
    gsap.timeline({ scrollTrigger: { trigger: tz, start: 'top 82%' } }).from($$('.xg>span', tz), { yPercent: 100, duration: .7, ease: 'back.out(1.3)', stagger: .025 }).to($$('.xg>span svg', tz), { scaleY: .8, transformOrigin: '50% 100%', duration: .55, ease: 'power2.inOut', stagger: .02 }, '+=.25').to($$('.xg>span svg', tz), { scaleY: 1, duration: .6, ease: 'power2.inOut', stagger: .02 }, '+=.35');
    document.documentElement.classList.add('js');
  }
  document.fonts?.ready.then(() => ST.refresh()); addEventListener('load', () => ST.refresh());
}
tor.addEventListener?.('change', () => { const h = hozir; hozir = -1; ovozga(Math.max(0, h)); });
