import { h, tebran, kam } from './asos.js';
import { audio, Xor, OVOZLAR } from '../../umumiy/tovush.js';
import { xorchi, XOR } from '../../umumiy/xorchi.js';
import { bosqich } from './bosqich.js';
const NOM = { bas: 'Bas', tenor: 'Tenor', alt: 'Alt', soprano: 'Soprano' }, AKK = ['Fa major', 'Re minor', 'Si-bemol major', 'Do major', 'Fa major', 'Si-bemol major', 'Do major', 'Fa major'];
/** mad — madhiyaning ovozlarga ajratilgan yozuvi boʻlsa, xor oʻsha bilan kuylaydi; boʻlmasa ovozlar sintez qilinadi */
export default function (el, mad) {
  const asl = mad && mad.qism ? mad : null, YOʻQ = 'Ovozlardan birini bosing', jim = { nota() {}, kuch() {}, toʻxta() {} };
  const xor = new Xor(q => { if (!asl) { ak.textContent = AKK[q]; tebran(8); } }), ak = h('p', { class: 'xb-ak', 'aria-live': 'off' }, YOʻQ), gr = {}, yangrat = () => { if (asl) asl.sahna(xor.yoniq); }; if (asl) xor.yasa = () => jim;
  const yangila = o => { const s = xor.on.has(o); gr[o].classList.toggle('yoniq', s); gr[o].classList.toggle('kuylayapti', s); gr[o].setAttribute('aria-pressed', s); const n = xor.on.size; ham.lastChild.textContent = n === 4 ? 'Hammasini toʻxtatish' : 'Hammasi birga'; if (!n) ak.textContent = YOʻQ; else if (asl) ak.textContent = 'Yoshlar xori madhiyasi'; else if (!xor.q) ak.textContent = AKK[0]; };
  const bos = o => { audio(); xor.almashtir(o); tebran(15); yangila(o); yangrat(); };
  for (const o of ['soprano', 'alt', 'tenor', 'bas']) gr[o] = h('button', { type: 'button', class: 'xb-g', 'data-o': o, 'aria-pressed': 'false', onclick: () => bos(o) }, h('span', { class: 'xb-k' }, XOR.filter(x => x.ovoz === o).slice(0, 4).map(x => h('span', { html: xorchi(x.n) }))), h('b', {}, NOM[o]));
  const ham = h('button', { type: 'button', class: 'tugma oltin keng', onclick: () => { audio(); const h4 = xor.on.size === 4; OVOZLAR.forEach(o => { xor.almashtir(o, !h4); yangila(o); }); yangrat(); } }, h('span', {}, 'Hammasi birga'));
  const kuch = h('input', { type: 'range', min: 15, max: 130, value: 100, id: 'xb-kuch', 'aria-label': 'Balandlik: piano dan forte gacha', oninput: e => asl ? asl.kuchQoʻy(e.target.value / 100) : xor.kuch(e.target.value / 100) });
  bosqich(el, h('div', { class: 'xb' }, h('h2', {}, 'Dirijyor sizsiz'), ak, h('div', { class: 'xb-s' }, Object.values(gr)), h('div', { class: 'xb-kuch' }, h('span', { 'aria-hidden': 'true' }, 'p'), kuch, h('span', { 'aria-hidden': 'true' }, 'f')), ham, h('p', { class: 'mayda' }, 'Har ovoz oʻz yoʻlini aytadi. Bittasini oʻchirib koʻring: xor nima yoʻqotganini eshitasiz. ' + (asl ? 'Ovozlar jamoaning madhiya yozuvidan ajratib olingan; erkaklar bir ohangda kuylagan joyda tenor va bas oʻxshash eshitiladi.' : 'Ovozlar ilovada sintez qilingan.'))));
  return () => { xor.toʻxta(); if (asl) { asl.sahna([]); asl.kuch = 1; } };
}
