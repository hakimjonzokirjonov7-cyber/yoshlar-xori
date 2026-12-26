import { h, tugma, ikon, X, saqla, tanla, tebran } from './asos.js';
import { bosqich } from './bosqich.js';
import { tugadi } from './xorim.js';
import { chal, audio, notaNomi } from '../../umumiy/tovush.js';
import { GLIF } from '../../umumiy/glif.js';
const DIA = [0, 2, 4, 5, 7, 9, 11], JAMI = 10; // diatonik qadam: oktava*7 + pogʻona
const KALIT = { skripka: { past: 4 * 7 + 2, kq: 2, d: [-1, 9] }, bas: { past: 2 * 7 + 4, kq: 6, d: [-1, 9] } }; // past: pastki chiziq (Mi4 / Sol2)
export const qadamMidi = q => (Math.floor(q / 7) + 1) * 12 + DIA[((q % 7) + 7) % 7];
/** Nota yoʻli chizmasi. q — diatonik qadam */
export function notaYoʻli(kalit, q, sinf = '') {
  const K = KALIT[kalit], y = s => 120 - s * 10, s = q - K.past, k = .08; let l = '';
  for (let i = 0; i < 5; i++) l += `<path d="M10 ${y(i * 2)}H290"/>`;
  for (let i = -2; i >= s; i -= 2) l += `<path d="M166 ${y(i)}H214"/>`; for (let i = 10; i <= s; i += 2) l += `<path d="M166 ${y(i)}H214"/>`;
  const yuq = s >= 4;
  return `<svg class="nota ${sinf}" viewBox="0 0 300 172" role="img" aria-label="${kalit === 'bas' ? 'Bas' : 'Skripka'} kalitidagi nota"><g stroke="currentColor" stroke-width="1.700" fill="none">${l}</g><g fill="currentColor"><path transform="translate(22 ${y(K.kq)}) scale(${k} ${-k})" d="${GLIF[kalit]}"/><g class="nb"><path transform="translate(178 ${y(s)}) scale(${k} ${-k})" d="${GLIF.bosh}"/><path d="${yuq ? `M178.900 ${y(s) + 2}v62` : `M200.700 ${y(s) - 2}v-62`}" stroke="currentColor" stroke-width="2"/></g></g></svg>`;
}
export default function (el) {
  let tirik = true, soat = 0;
  const raund = tur => {
    audio(); let n = 0, ball = 0, q, kalit, eski = null, javob; const nuq = h('ol', { class: 'nuqta', 'aria-hidden': 'true' }, Array.from({ length: JAMI }, () => h('li', {}))), yoʻl = h('div', { class: 'nt-yoʻl' }), izoh = h('p', { class: 'ql-izoh', 'aria-live': 'polite' }), tg = h('div', { class: 'ql-javob notalar' }), t0 = performance.now();
    const savol = () => { javob = false; kalit = tur === 'ikkalasi' ? tanla(['skripka', 'bas']) : tur; const K = KALIT[kalit]; do q = K.past + K.d[0] + Math.floor(Math.random() * (K.d[1] - K.d[0] + 1)); while (q === eski); eski = q; yoʻl.innerHTML = notaYoʻli(kalit, q, 'kir'); izoh.textContent = 'Bu qaysi nota?'; nuq.children[n].className = 'hoz'; tg.replaceChildren(...DIA.map((d, i) => { const b = h('button', { type: 'button', onclick: () => ber(i, b) }, notaNomi(d)); return b; })); };
    const ber = (i, b) => { if (javob) return; javob = true; const t = ((q % 7) + 7) % 7, ha = i === t; if (ha) ball++; b.classList.add(ha ? 'ha' : 'yoʻq'); tg.children[t].classList.add('ha'); nuq.children[n].className = ha ? 'ha' : 'yoʻq'; izoh.textContent = ha ? 'Toʻgʻri!' : `Bu ${notaNomi(DIA[t])} edi`; tebran(ha ? 12 : 40); chal(qadamMidi(q), { uz: 1.4 }); n++; soat = setTimeout(() => { if (!tirik) return; n < JAMI ? savol() : tamom(); }, ha ? 850 : 2000); };
    const tamom = () => { const s = Math.round((performance.now() - t0) / 1000), e = X.nota[tur]; if (!e || ball > e.ball || (ball === e.ball && s < e.s)) X.nota[tur] = { ball, s }; saqla(); const b = X.nota[tur]; el.toz = tugadi(el, 'nota', { sarlavha: `${ball} / ${JAMI} toʻgʻri`, matn: `Vaqt: ${s} soniya. Eng yaxshi natija: ${b.ball} / ${JAMI}, ${b.s} soniya.`, yana: () => raund(tur) }); };
    bosqich(el, h('div', { class: 'ql' }, nuq, yoʻl, izoh, tg)); savol();
  };
  const T = [['skripka', 'Skripka kaliti', 'Soprano, alt va tenor partiyalari shu kalitda yoziladi'], ['bas', 'Bas kaliti', 'Bas partiyasi, baʼzan tenor ham'], ['ikkalasi', 'Ikkalasi aralash', 'Kalitga ham qarab turasiz']];
  bosqich(el, h('div', { class: 'menyu' }, h('h2', {}, 'Qaysi kalitni oʻqiymiz?'), h('div', { class: 'nt-namuna', html: notaYoʻli('skripka', 4 * 7 + 4) }), h('div', { class: 'tanlovlar' }, T.map(([id, n, i]) => h('button', { type: 'button', onclick: () => raund(id) }, h('b', {}, n), h('span', {}, i), X.nota[id] && h('small', {}, `Eng yaxshi: ${X.nota[id].ball} / ${JAMI}, ${X.nota[id].s} soniya`))))));
  return () => { tirik = false; clearTimeout(soat); el.toz?.(); };
}
