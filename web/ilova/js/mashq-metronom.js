import { h, ikon, X, saqla, ekranYoniq } from './asos.js';
import { bosqich } from './bosqich.js';
import { audio, urish } from '../../umumiy/tovush.js';
// Dirijyor oʻng qoʻli, dirijyorning oʻzi koʻrgandek: zarb nuqtalari (x, y)
const OLCHOV = {
  '2/4': { n: 2, z: [[150, 196], [186, 168]] }, '3/4': { n: 3, z: [[150, 196], [232, 172], [170, 140]] }, '4/4': { n: 4, z: [[150, 196], [74, 172], [230, 172], [168, 138]] }, '6/8': { n: 2, bol: 3, z: [[150, 196], [186, 168]] },
};
/** f: 0..n, qoʻl oʻrni. Zarbda tez, oʻrtada sekin; zarblar orasida yuqoriga yoy */
export function qoʻl(o, f) { const { n, z } = OLCHOV[o], i = Math.floor(f) % n, p = f - Math.floor(f), a = z[i], b = z[(i + 1) % n], s = p * p * (3 - 2 * p), kot = i === n - 1 ? 150 : 62; return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s - Math.sin(Math.PI * p) ** .85 * kot * (i === n - 1 ? .82 : 1)]; }
export const NOMI = b => b < 60 ? 'Largo' : b < 76 ? 'Adagio' : b < 108 ? 'Andante' : b < 120 ? 'Moderato' : b < 168 ? 'Allegro' : b < 200 ? 'Presto' : 'Prestissimo';
export default function (el) {
  const S = X.metronom; if (!OLCHOV[S.olchov]) S.olchov = '4/4'; S.bpm = Math.min(220, Math.max(40, +S.bpm || 80));
  let yur = false, soat = 0, raf = 0, keyingi = 0, zarb = 0, reja = [], urdi = [];
  const son = h('b', {}), nom = h('span', {}), sur = h('input', { type: 'range', min: 40, max: 220, value: S.bpm, 'aria-label': 'Tezlik, daqiqada zarb', oninput: e => tez(+e.target.value) }), svg = h('div', { class: 'mt-svg' }), nuqta = h('ol', { class: 'mt-z', 'aria-hidden': 'true' });
  const tez = v => { S.bpm = Math.min(220, Math.max(40, Math.round(v))); son.textContent = S.bpm; nom.textContent = NOMI(S.bpm); sur.value = S.bpm; saqla(); };
  const chiz = () => { const { n } = OLCHOV[S.olchov]; let d = ''; for (let i = 0; i <= 160; i++) { const [x, y] = qoʻl(S.olchov, i / 160 * n * .99999); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } svg.innerHTML = `<svg viewBox="30 14 240 206" aria-hidden="true"><path d="${d}Z"/>${OLCHOV[S.olchov].z.map(([x, y], i) => `<text x="${x}" y="${y + 19}">${i + 1}</text>`).join('')}<circle r="11" cx="${OLCHOV[S.olchov].z[0][0]}" cy="${OLCHOV[S.olchov].z[0][1]}"/></svg>`; nuqta.replaceChildren(...Array.from({ length: n }, () => h('li', {}))); };
  const rejala = () => { const c = audio(), o = OLCHOV[S.olchov], bol = o.bol || 1; while (keyingi < c.currentTime + .14) { const z = Math.floor(zarb / bol) % o.n, bosh = zarb % bol === 0; urish(bosh && z === 0, keyingi); if (bosh) reja.push([keyingi, z]); keyingi += 60 / S.bpm / bol; zarb = (zarb + 1) % (o.n * bol); } reja = reja.slice(-6); };
  const kadr = () => { raf = requestAnimationFrame(kadr); const t = audio().currentTime; let k = -1; for (let i = 0; i < reja.length; i++) if (reja[i][0] <= t) k = i; if (k < 0) return; const [a, z] = reja[k], p = Math.min(.9999, (t - a) / (60 / S.bpm)), [x, y] = qoʻl(S.olchov, z + p), d = svg.querySelector('circle'); d.setAttribute('cx', x); d.setAttribute('cy', y); d.setAttribute('r', 11 + 8 * Math.max(0, 1 - p * 5)); [...nuqta.children].forEach((e, i) => e.classList.toggle('hoz', i === z)); };
  const toʻxta = () => { yur = false; clearInterval(soat); cancelAnimationFrame(raf); ekranYoniq(false); bt.replaceChildren(ikon('oyna', 40)); bt.setAttribute('aria-label', 'Boshlash'); };
  const boshla = () => { const c = audio(); yur = true; zarb = 0; reja = []; keyingi = c.currentTime + .1; rejala(); soat = setInterval(rejala, 30); raf = requestAnimationFrame(kadr); ekranYoniq(true); bt.replaceChildren(ikon('pauza', 40)); bt.setAttribute('aria-label', 'Toʻxtatish'); };
  const bt = h('button', { type: 'button', class: 'mt-oʻyna', 'aria-label': 'Boshlash', onclick: () => yur ? toʻxta() : boshla() }, ikon('oyna', 40));
  const tap = () => { const n = performance.now(); if (urdi.length && n - urdi.at(-1) > 2000) urdi = []; urdi.push(n); urdi = urdi.slice(-6); if (urdi.length > 1) tez(60000 / ((urdi.at(-1) - urdi[0]) / (urdi.length - 1))); };
  const q = (d, b, y) => h('button', { type: 'button', class: 'dumaloq', 'aria-label': y, onclick: () => tez(S.bpm + d) }, ikon(b));
  bosqich(el, h('div', { class: 'mt' }, h('h2', { class: 'koʻrinmas' }, 'Metronom'), svg, nuqta, h('div', { class: 'mt-son' }, q(-1, 'minus', 'Bittaga sekin'), h('p', {}, son, nom), q(1, 'plus', 'Bittaga tez')), sur,
    h('div', { class: 'seg' }, Object.keys(OLCHOV).map(o => [h('input', { type: 'radio', name: 'mo', id: 'mo-' + o, checked: o === S.olchov, onchange: () => { S.olchov = o; saqla(); chiz(); if (yur) { toʻxta(); boshla(); } } }), h('label', { for: 'mo-' + o }, o)])), h('div', { class: 'mt-p' }, bt, h('button', { type: 'button', class: 'tugma shaffof', onpointerdown: tap, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } } }, 'Zarbga qarab bosing'))));
  tez(S.bpm); chiz(); return toʻxta;
}
