import { h, tugma, ikon, X } from './asos.js';
import { bosqich } from './bosqich.js';
import { audio, chal, nota, notaNomi, a4, chastota } from '../../umumiy/tovush.js';
import { klaviatura } from '../../umumiy/klaviatura.js';
export default function (el) {
  const c0 = 36, c1 = 84, chalin = new Map(); let ton = 0, tur = 'major', kam, soat = [];
  const kl = klaviatura({ past: c0, baland: c1, nom: (m, t) => t ? nota(m) : m % 12 === 0 ? nota(m) : notaNomi(m), bos: m => { chalin.get(m)?.toʻxta(); chalin.set(m, chal(m, { uz: 2.6, kuch: .6 })); }, qoʻy: m => { chalin.get(m)?.toʻxta(); chalin.delete(m); } }), kj = h('div', { class: 'pn-klav' }, kl.el);
  const kamBt = h('button', { type: 'button', class: 'tugma oltin keng', 'aria-pressed': 'false', onclick: () => { if (kam) { kamToʻx(); return; } const c = audio(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = chastota(69); g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(.25, c.currentTime + .05); o.connect(g); g.connect(c.destination); o.start(); kam = { o, g }; kamBt.lastChild.textContent = 'Kamertonni toʻxtatish'; kamBt.setAttribute('aria-pressed', 'true'); } }, ikon('sozlagich', 22), h('span', {}, `Kamerton: ${nota(69)} ${a4()} Hz`));
  const kamToʻx = () => { if (!kam) return; const c = audio(); kam.g.gain.setTargetAtTime(0, c.currentTime, .03); kam.o.stop(c.currentTime + .2); kam = null; kamBt.lastChild.textContent = `Kamerton: ${nota(69)} ${a4()} Hz`; kamBt.setAttribute('aria-pressed', 'false'); };
  // Xorga ohang: bas, tenor, alt, soprano
  const ohang = () => { const t = ton, u = tur === 'major' ? 4 : 3, past = t > 7 ? t - 12 : t; return [48 + past, 55 + past, 60 + past + u, 72 + past]; };
  const ber = () => { audio(); soat.forEach(clearTimeout); soat = []; const v = ohang(), t = audio().currentTime + .08; v.forEach((m, i) => { chal(m, { t: t + i * .7, uz: 1.4, kuch: .55 }); chal(m, { t: t + 3, uz: 3, kuch: .38 }); soat.push(setTimeout(() => { kl.belgila([m]); kj.scrollTo({ left: kl.kal.get(m).offsetLeft - kj.clientWidth / 2, behavior: 'smooth' }); }, i * 700 + 80)); }); soat.push(setTimeout(() => kl.belgila(v), 3080), setTimeout(() => kl.belgila([]), 6000)); };
  const koʻrs = h('p', { class: 'pn-oh' }), yoz = () => { koʻrs.textContent = ['Bas', 'Tenor', 'Alt', 'Soprano'].map((n, i) => `${n} ${nota(ohang()[i])}`).join(', '); };
  bosqich(el, h('div', { class: 'pn' }, h('h2', { class: 'koʻrinmas' }, 'Pianino'), kj, kamBt, h('section', { class: 'pn-ber' }, h('h3', {}, 'Xorga ohang berish'), h('div', { class: 'seg oʻrama' }, Array.from({ length: 12 }, (_, i) => [h('input', { type: 'radio', name: 'pt', id: 'pt-' + i, checked: !i, onchange: () => { ton = i; yoz(); } }), h('label', { for: 'pt-' + i }, notaNomi(i))])), h('div', { class: 'seg' }, ['major', 'minor'].map(k => [h('input', { type: 'radio', name: 'pm', id: 'pm-' + k, checked: k === tur, onchange: () => { tur = k; yoz(); } }), h('label', { for: 'pm-' + k }, k === 'major' ? 'Major' : 'Minor')])), koʻrs, tugma('Toʻrt ovozga ohang berish', ber, { belgi: 'karnay', tur: 'oq keng' }))));
  yoz(); setTimeout(() => { kj.scrollLeft = kl.kal.get(60).offsetLeft - 20; }, 30);
  return () => { kamToʻx(); soat.forEach(clearTimeout); kl.yechish(); chalin.forEach(x => x.toʻxta()); };
}
