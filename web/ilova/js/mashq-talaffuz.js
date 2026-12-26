import { h, tugma, ikon, X, saqla, tebran } from './asos.js';
import { bosqich } from './bosqich.js';
import { tugadi } from './xorim.js';
const AYT = [
  { m: 'Bir tup tut tagida bir tup turp.', t: 't, p' }, { m: 'Gʻani gʻildirakni gʻizillatib gʻildiratdi.', t: 'gʻ, r' }, { m: 'Oq choynakka oq qopqoq, koʻk choynakka koʻk qopqoq.', t: 'q, k, ch' },
  { m: 'Lola arralaydi, Sora allalaydi.', t: 'l, r' }, { m: 'Bir tup tut, toʻrt tup turp.', t: 't, r' }, { m: 'Oltin oʻtloq, oq oʻtloq.', t: 'o, oʻ, q' },
];
const BOʻG = [
  { nom: 'Lab undoshlari', q: ['ba be bi bo bu', 'pa pe pi po pu', 'ma me mi mo mu', 'pba pbe pbi pbo pbu'] }, { nom: 'Til uchi', q: ['da de di do du', 'ta te ti to tu', 'tda tde tdi tdo tdu', 'la le li lo lu'] },
  { nom: 'Boʻgʻiz va chuqur til orqa', q: ['qa qe qi qo qu', 'gʻa gʻe gʻi gʻo gʻu', 'xa xe xi xo xu', 'ha he hi ho hu'] }, { nom: '«R» uchun', q: ['tra tre tri tro tru', 'dra dre dri dro dru', 'ar er ir or ur', 'bra bre bri bro bru'] }, { nom: 'Shitirlovchilar', q: ['sha she shi sho shu', 'cha che chi cho chu', 'ja je ji jo ju', 'sa sha sa sha sa'] },
];
export default function (el) {
  let raf = 0; const TAK = 3;
  const ayt = i => {
    cancelAnimationFrame(raf); const a = AYT[i], eng = X.ayt[i]; let bosh = 0; const vq = h('b', { class: 'ta-vaqt' }, '0,0'), hol = h('p', { 'aria-live': 'polite' }, eng ? `Eng tez: ${String(eng).replace('.', ',')} soniya` : `${TAK} marta ketma-ket ayting, xatosiz`);
    const bt = tugma('Boshlash', () => { if (!bosh) { bosh = performance.now(); bt.lastChild.textContent = 'Aytib boʻldim'; hol.textContent = `${TAK} marta ayting`; tebran(); const k = () => { vq.textContent = ((performance.now() - bosh) / 1000).toFixed(1).replace('.', ','); raf = requestAnimationFrame(k); }; k(); } else { cancelAnimationFrame(raf); const s = +((performance.now() - bosh) / 1000).toFixed(1); bosh = 0; if (s < 2) { hol.textContent = 'Juda tez bosdingiz. Uch marta toʻliq ayting.'; bt.lastChild.textContent = 'Boshlash'; return; } const rek = !X.ayt[i] || s < X.ayt[i]; if (rek) X.ayt[i] = s; saqla(); tebran(25); if (i === AYT.length - 1) { el.toz = tugadi(el, 'talaffuz', { sarlavha: 'Til chiniqdi', matn: 'Endi bitta qoʻshiq matnini shu aniqlikda, kuysiz oʻqib chiqing.', yana: () => ayt(0) }); return; } hol.textContent = rek ? `Yangi natija: ${String(s).replace('.', ',')} soniya` : `${String(s).replace('.', ',')} soniya. Eng tezi ${String(X.ayt[i]).replace('.', ',')}`; bt.lastChild.textContent = 'Yana bir marta'; } }, { tur: 'oltin keng' });
    bosqich(el, h('div', { class: 'ta' }, h('p', { class: 'ta-son' }, `${i + 1} / ${AYT.length}`), h('h2', {}, a.m), h('p', { class: 'ta-t' }, `Mashq qiladigan tovushlar: ${a.t}`), vq, hol, bt, tugma(i < AYT.length - 1 ? 'Keyingisi' : 'Boshiga', () => ayt((i + 1) % AYT.length), { tur: 'oq keng' })));
  };
  const boʻgʻin = i => { const b = BOʻG[i]; bosqich(el, h('div', { class: 'ta' }, h('p', { class: 'ta-son' }, `${i + 1} / ${BOʻG.length}`), h('h2', {}, b.nom), h('ul', { class: 'ta-b' }, b.q.map(q => h('li', {}, q))), h('p', {}, 'Avval sekin va boʻrttirib, keyin tezroq. Undosh qisqa, unli uzun boʻlsin.'), tugma(i < BOʻG.length - 1 ? 'Keyingisi' : 'Tez aytishlarga oʻtish', () => i < BOʻG.length - 1 ? boʻgʻin(i + 1) : ayt(0), { tur: 'oltin keng' }))); };
  bosqich(el, h('div', { class: 'menyu' }, h('h2', {}, 'Soʻz zalning oxirigacha yetsin'), h('div', { class: 'tanlovlar' }, h('button', { type: 'button', onclick: () => ayt(0) }, h('b', {}, 'Tez aytishlar'), h('span', {}, `Xalq ogʻzaki ijodidan ${AYT.length} ta, vaqtni oʻlchab`)), h('button', { type: 'button', onclick: () => boʻgʻin(0) }, h('b', {}, 'Boʻgʻin mashqlari'), h('span', {}, 'Lab, til va boʻgʻiz undoshlari')))));
  return () => { cancelAnimationFrame(raf); el.toz?.(); };
}
