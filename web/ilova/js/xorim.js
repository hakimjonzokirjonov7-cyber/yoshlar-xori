// «Mening xorim»: har tugagan mashq bitta xorchini yoritadi
import { h, X, XORSONI, bajardi, tebran, kam } from './asos.js';
import { xorchi, XOR } from '../../umumiy/xorchi.js';
import { Xor, OVOZLAR, KUY, audio } from '../../umumiy/tovush.js';
import { bosqich } from './bosqich.js';

/** 17 xorchi ikki qatorda; son — nechtasi yoritilgan */
export function xorSahnasi(son) {
  const kat = XOR.map((x, i) => h('span', { class: 'xk' + (i < son ? ' yoniq' : ''), html: xorchi(x.tur, i) }));
  return h('div', { class: 'xorim', role: 'img', 'aria-label': `Xoringizda ${son} xorchi bor, jami ${XORSONI}` },
    h('div', { class: 'xq orqa' }, kat.slice(9)), h('div', { class: 'xq' }, kat.slice(0, 9)));
}

/** Mashq oxirida natija oynasi */
export function tugadi(el, id, { sarlavha, matn, yana, davom }) {
  const yangi = bajardi(id), son = X.xor.son; tebran(30);
  const sahna = xorSahnasi(yangi ? son - 1 : son), toʻla = yangi === XORSONI;
  const xulosa = toʻla ? 'Xoringiz toʻliq yigʻildi! Endi uni kuylating.' : yangi ? `Xoringizga yangi xorchi qoʻshildi: ${son} / ${XORSONI}` : `Bu mashq bugun hisoblangan. Xoringizda ${son} / ${XORSONI} xorchi.`;
  let xor;
  const kuylat = h('button', { type: 'button', class: 'tugma oltin', onclick: () => {
    if (xor) { xor.toʻxta(); xor = null; sahna.classList.remove('kuylayapti'); kuylat.lastChild.textContent = 'Xorni kuylatish'; return; }
    audio(); xor = new Xor(q => { if (q === KUY.length - 1) setTimeout(() => xor && kuylat.click(), 2400); }); OVOZLAR.forEach(o => xor.almashtir(o, true)); sahna.classList.add('kuylayapti'); kuylat.lastChild.textContent = 'Toʻxtatish';
  } }, h('span', {}, 'Xorni kuylatish'));
  const q = bosqich(el, h('div', { class: 'natija' }, h('h2', {}, sarlavha), matn && h('p', { class: 'nm' }, matn), sahna, h('p', { class: 'nx' }, xulosa),
    h('div', { class: 'qator markaz' }, toʻla && kuylat, yana && h('button', { type: 'button', class: 'tugma oq', onclick: yana }, 'Yana bir marta'), h('a', { class: 'tugma shaffof', href: davom || '#/mashq' }, 'Boshqa mashqlar'))));
  if (yangi) setTimeout(() => { const k = [...sahna.querySelectorAll('.xq:not(.orqa) .xk'), ...sahna.querySelectorAll('.orqa .xk')][son - 1]; k?.classList.add('yoniq'); if (!kam()) k?.classList.add('sakra'); }, 450);
  return () => { xor?.toʻxta(); q?.(); };
}
