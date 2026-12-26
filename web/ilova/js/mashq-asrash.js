import { h } from './asos.js';
import { bosqich } from './bosqich.js';
const M = [
  ['Har kuni', ['Suvni kun davomida oz-ozdan iching. Kuylash oldidan bir stakan suv kechikkan boʻladi.', 'Uyqu yetishmasa, ovoz birinchi boʻlib charchaydi.', 'Kuylashdan oldin 10 daqiqa qizdiring, keyin 2–3 daqiqa past «mmm» bilan tinchlantiring.', 'Quruq xonada havoni namlang, ayniqsa isitish mavsumida.']],
  ['Kuylash oldidan', ['Ogʻir va achchiq ovqatni kamida ikki soat oldin tugating.', 'Shoʻr yongʻoq, pista va juda sovuq ichimlikdan saqlaning.', 'Tomoqni qattiq qirmang: oʻrniga yuting yoki bir qultum suv iching.']],
  ['Repetitsiyada', ['Baland notada baqirmang. Chiqmasa, past ovozda yoki falsetda belgilab keting.', 'Yoningizdagini eshitib turing: oʻzingizni eshitish uchun kuchaytirsangiz, ovoz tez charchaydi.', 'Har 45–50 daqiqada qisqa tanaffus qiling, tanaffusda shovqinda gaplashmang.']],
  ['Shamollaganda', ['Tomoq ogʻrib, ovoz boʻgʻilsa, kuylamang. Repetitsiyaga kelib, notani koʻz bilan kuzating.', 'Shivirlab gapirish ovozni asramaydi, uni zoʻriqtirishi mumkin. Kam va yumshoq gapiring.', 'Ogʻriq qoldiruvchi ichib kuylamang: ogʻriq yoʻqoladi, zoʻriqish qoladi.']],
];
export default function (el) {
  bosqich(el, h('div', { class: 'as' }, h('p', { class: 'as-k' }, 'Ovoz paylari ham mushak kabi charchaydi. Uni asraydigan narsa kichik odatlar.'), M.map(([s, a]) => h('section', {}, h('h2', {}, s), h('ul', {}, a.map(x => h('li', {}, x))))),
    h('section', { class: 'as-sh' }, h('h2', {}, 'Qachon shifokorga borish kerak'), h('ul', {}, ['Ovoz ikki-uch haftadan koʻp boʻgʻiq tursa.', 'Kuylaganda yoki yutganda ogʻriq boʻlsa.', 'Ovoz birdan yoʻqolsa, ayniqsa qattiq kuylagandan keyin.', 'Nafas olish qiyinlashsa yoki qon koʻrinsa, kutmang, darhol murojaat qiling.'].map(x => h('li', {}, x))), h('p', {}, 'Kimga: LOR shifokoriga, imkon boʻlsa foniatrga (ovoz shifokori).')), h('p', { class: 'mayda' }, 'Bu umumiy maslahat, shifokor koʻrigi oʻrnini bosmaydi.')));
}
