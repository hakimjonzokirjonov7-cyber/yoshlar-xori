import { h, tugma, ikon, X, saqla, aralash, tanla, tebran } from './asos.js';
import { bosqich } from './bosqich.js';
import { tugadi } from './xorim.js';
import { audio, chal, belgi as ohang } from '../../umumiy/tovush.js';

const INT = { 1: 'Kichik sekunda', 2: 'Katta sekunda', 3: 'Kichik tersiya', 4: 'Katta tersiya', 5: 'Sof kvarta', 6: 'Triton', 7: 'Sof kvinta', 8: 'Kichik seksta', 9: 'Katta seksta', 10: 'Kichik septima', 11: 'Katta septima', 12: 'Oktava' };
const GAMMA = [[0, 'Do'], [2, 'Re'], [4, 'Mi'], [5, 'Fa'], [7, 'Sol'], [9, 'Lya'], [11, 'Si']];
const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const interval = toʻp => () => { const d = tanla(toʻp), m = r(55, 72 - Math.max(0, d - 7)); return { javob: d, chalish: t => { chal(m, { t, uz: 1.1 }); chal(m + d, { t: t + .75, uz: 1.4 }); chal(m, { t: t + 1.9, uz: 1.6, kuch: .4 }); chal(m + d, { t: t + 1.9, uz: 1.6, kuch: .4 }); } }; };
const TUR = [
  { id: 'baland', nom: 'Baland yoki past', izoh: 'Ikkinchi nota birinchisidan balandmi? Eng oson boshlanish', savol: 'Ikkinchi nota qanday?', javob: [[1, 'Balandroq'], [-1, 'Pastroq']], yarat: n => { const d = n < 3 ? r(4, 7) : n < 6 ? r(2, 4) : r(1, 2), y = tanla([1, -1]), m = r(57, 74); return { javob: y, chalish: t => { chal(m, { t, uz: 1 }); chal(m + d * y, { t: t + .85, uz: 1.3 }); } }; } },
  { id: 'akkord', nom: 'Major yoki minor', izoh: 'Yorugʻ akkordmi, maʼyusmi?', savol: 'Bu qaysi akkord?', javob: [['j', 'Major'], ['n', 'Minor']], yarat: () => { const j = tanla(['j', 'n']), m = r(53, 66); return { javob: j, chalish: t => { [0, j === 'j' ? 4 : 3, 7].forEach((s, i) => { chal(m + s, { t: t + i * .32, uz: .7, kuch: .4 }); chal(m + s, { t: t + 1.2, uz: 2, kuch: .4 }); }); } }; } },
  { id: 'int1', nom: 'Interval: asosiylar', izoh: 'Katta tersiya, kvinta va oktava', savol: 'Qaysi interval?', javob: [4, 7, 12].map(k => [k, INT[k]]), yarat: interval([4, 7, 12]) },
  { id: 'int2', nom: 'Interval: oʻrta', izoh: 'Sekunda, tersiya, kvarta, kvinta, oktava', savol: 'Qaysi interval?', javob: [2, 3, 4, 5, 7, 12].map(k => [k, INT[k]]), yarat: interval([2, 3, 4, 5, 7, 12]) },
  { id: 'int3', nom: 'Interval: hammasi', izoh: 'Kichik sekundadan oktavagacha, 12 ta', savol: 'Qaysi interval?', javob: Object.entries(INT).map(([k, v]) => [+k, v]), yarat: interval(Object.keys(INT).map(Number)) },
  { id: 'pogʻona', nom: 'Qaysi nota?', izoh: 'Avval Do major yangraydi, keyin bitta nota', savol: 'Oxirgi nota qaysi edi?', javob: GAMMA, yarat: () => { const [s] = tanla(GAMMA); return { javob: s, chalish: t => { [0, 4, 7, 12].forEach(k => chal(60 + k, { t, uz: 1.3, kuch: .28 })); chal(60 + s, { t: t + 1.6, uz: 1.8 }); } }; } },
];
const JAMI = 10;
export default function (el) {
  let tirik = true, soat = 0;
  const raund = t => {
    audio(); let n = 0, ball = 0, joriy, javob = false; const xatolar = {};
    const nuq = h('ol', { class: 'nuqta', 'aria-hidden': 'true' }, Array.from({ length: JAMI }, () => h('li', {}))), izoh = h('p', { class: 'ql-izoh', 'aria-live': 'polite' }), eshit = h('button', { type: 'button', class: 'ql-eshit', onclick: () => cha() }, ikon('karnay', 64), h('span', {}, 'Qayta eshitish')), tg = h('div', { class: 'ql-javob' + (t.javob.length > 7 ? ' zich' : t.javob.length > 3 ? ' ikki' : '') });
    const cha = () => { joriy.chalish(audio().currentTime + .08); eshit.classList.remove('urdi'); void eshit.offsetWidth; eshit.classList.add('urdi'); };
    const savol = () => { javob = false; joriy = t.yarat(n); izoh.textContent = t.savol; nuq.children[n].className = 'hoz'; tg.replaceChildren(...t.javob.map(([v, nom]) => { const b = h('button', { type: 'button', onclick: () => javobBer(v, b) }, nom); b.dataset.v = v; return b; })); cha(); };
    const javobBer = (v, b) => {
      if (javob) return; javob = true; const ha = v === joriy.javob; ha ? ball++ : (xatolar[joriy.javob] = (xatolar[joriy.javob] || 0) + 1); b.classList.add(ha ? 'ha' : 'yoʻq'); [...tg.children].find(x => x.dataset.v === String(joriy.javob)).classList.add('ha');
      nuq.children[n].className = ha ? 'ha' : 'yoʻq'; const nom = t.javob.find(x => x[0] === joriy.javob)[1]; izoh.textContent = ha ? 'Toʻgʻri!' : `Bu ${nom} edi. Yana bir eshiting.`; tebran(ha ? 12 : 40); if (ha) ohang(true); else soat = setTimeout(() => tirik && cha(), 500);
      n++; soat = setTimeout(() => { if (!tirik) return; n < JAMI ? savol() : tamom(); }, ha ? 1100 : 3400);
    };
    const tamom = () => {
      const q = X.quloq[t.id] || (X.quloq[t.id] = { eng: 0, soni: 0 }); const rek = ball > q.eng; q.eng = Math.max(q.eng, ball); q.soni++; saqla();
      const k = Object.entries(xatolar).sort((a, b) => b[1] - a[1])[0], qiyin = k && t.javob.length > 2 ? ` Koʻproq mashq kerak: ${t.javob.find(x => String(x[0]) === k[0])[1]}.` : '';
      el.toz = tugadi(el, 'quloq', { sarlavha: `${ball} / ${JAMI} toʻgʻri`, matn: (ball === JAMI ? 'Birorta ham xato yoʻq.' : rek ? 'Bu sizning eng yaxshi natijangiz.' : `Eng yaxshi natijangiz: ${q.eng}.`) + qiyin, yana: () => raund(t) });
    };
    bosqich(el, h('div', { class: 'ql' }, nuq, izoh, eshit, tg)); savol();
  };
  bosqich(el, h('div', { class: 'menyu' }, h('h2', {}, 'Nimani mashq qilamiz?'), h('div', { class: 'tanlovlar' }, TUR.map(t => h('button', { type: 'button', onclick: () => raund(t) }, h('b', {}, t.nom), h('span', {}, t.izoh), X.quloq[t.id] && h('small', {}, `Eng yaxshi natija: ${X.quloq[t.id].eng} / ${JAMI}`)))), h('p', { class: 'mayda' }, 'Quloqchin bilan osonroq.')));
  return () => { tirik = false; clearTimeout(soat); el.toz?.(); };
}
