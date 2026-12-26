import { h, tugma, ikon, X, saqla, tebran, xabar, ekranYoniq, faylUlash } from './asos.js';
import { bosqich } from './bosqich.js';
import { audio, chal, nota, midi } from '../../umumiy/tovush.js';
import { klaviatura } from '../../umumiy/klaviatura.js';
import { Mikrofon, mikrofonXatosi } from '../../umumiy/eshit.js';
import { ovozTuri, TURLAR } from './ovoz-turi.js';

const PAST = 36, BALAND = 88;
const TAVSIF = { soprano: 'Xorda eng baland qatlam. Koʻpincha asosiy kuy sizda boʻladi.', alt: 'Akkordning iliq oʻrtasi. Yaxshi quloq talab qiladi, chunki kuyni emas, ohangdoshlikni ushlaysiz.', tenor: 'Erkaklar ovozining baland qatlami. Xorga yorqinlik beradi.', bas: 'Xorning poydevori. Hamma ovoz sizga tayanadi.' };
const belgilab = (kl, a, b, s) => kl.belgila(Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), s);
export default function (el) {
  let mik, kl, tirik = true; const tozala = () => { mik?.oʻchir(); mik = null; kl?.yechish(); kl = null; ekranYoniq(false); };
  const bosh = () => { tozala(); bosqich(el, h('div', { class: 'menyu' }, h('h2', {}, 'Ovozingizning ikki chetini topamiz'), h('p', {}, 'Avval eng past, keyin eng baland qulay notangizni kuylaysiz. Bir daqiqa ketadi.'), X.ovoz && h('p', { class: 'oldingi' }, 'Oldingi natija: ', h('b', {}, TURLAR[X.ovoz.tur].nom), `, ${nota(X.ovoz.past)} dan ${nota(X.ovoz.baland)} gacha`), tugma('Mikrofon bilan', () => mikli(), { belgi: 'mik', tur: 'oltin keng' }), tugma('Klavishda oʻzim belgilayman', () => qoʻlda(), { belgi: 'klavish', tur: 'shaffof keng' }), h('p', { class: 'mayda' }, 'Oldin ovozingizni qizdirib oling. Kuchanmang: faqat bemalol chiqadigan nota hisoblanadi. Ovoz yozilmaydi va yuborilmaydi.'))); };
  const mikli = async () => {
    tozala(); let fn = () => {}; mik = new Mikrofon(); const shu = mik;
    try { audio(); await mik.yoq(r => fn(r)); } catch (e) { shu.oʻchir(); if (!tirik) return; const [a, b] = mikrofonXatosi(e); bosqich(el, h('div', { class: 'menyu markaz' }, ikon('mik', 56), h('h2', {}, a), h('p', {}, b), tugma('Klavishda oʻzim belgilayman', () => qoʻlda(), { tur: 'oltin' }), tugma('Qayta urinish', () => mikli(), { tur: 'shaffof' }))); return; }
    if (!tirik) return shu.oʻchir(); ekranYoniq(true);
    const nat = {};
    const qism = past => {
      let topilgan = null, bar = [], ox = 0;
      const katta = h('b', { class: 'ov-nota', 'aria-live': 'off' }, '–'), saq = h('p', { class: 'ov-saq', 'aria-live': 'polite' }, 'Hali nota ushlanmadi'), kj = h('div', { class: 'ov-klav' });
      kl?.yechish(); kl = klaviatura({ past: PAST, baland: BALAND, nom: (m, t) => t ? nota(m) : (m % 12 === 0 ? nota(m) : ''), bos: m => chal(m, { kuch: .4 }) }); kj.append(kl.el);
      const ok = tugma(past ? 'Shu eng pasti' : 'Shu eng balandi', () => { nat[past ? 'p' : 'b'] = topilgan; if (past) qism(false); else if (nat.b - nat.p < 5) { bosqich(el, h('div', { class: 'menyu markaz' }, h('h2', {}, 'Ikki nota juda yaqin chiqdi'), h('p', {}, 'Past notada pastga, baland notada yuqoriga sekin siljib boring.'), tugma('Qayta oʻlchash', () => mikli(), { tur: 'oltin' }))); } else natija(nat.p, nat.b); }, { tur: 'oltin keng', disabled: true });
      bosqich(el, h('div', { class: 'ov' }, h('h2', {}, past ? 'Sekin pastga tushing' : 'Endi sekin yuqoriga chiqing'), h('p', {}, past ? '«A» deb qulay notadan boshlab, pastlayvering. Har notani bir soniya ushlang.' : '«A» deb qulay notadan boshlab, balandlayvering. Qisilib chiqadigan notada toʻxtang.'), katta, saq, kj, ok, tugma('Boshidan', () => mikli(), { tur: 'shaffof' })));
      const kun = m => { const k = kl?.kal.get(m); if (k) kj.scrollTo({ left: k.offsetLeft - kj.clientWidth / 2, behavior: 'smooth' }); };
      setTimeout(() => kun(past ? 52 : 67), 50);
      fn = r => {
        const now = performance.now(); if (!r.f || r.aniqlik < .88 || r.kuch < .008) { if (now - ox > 250) { bar = []; katta.textContent = '–'; kl?.belgila([], 'hozir'); } return; }
        ox = now; const m = midi(r.f), y = Math.round(m); if (y < PAST || y > BALAND) return; katta.textContent = nota(y); kl?.belgila([y], 'hozir');
        bar = bar.filter(x => now - x[0] < 700); bar.push([now, m]); const v = bar.map(x => x[1]).sort((a, b) => a - b), o = v[v.length >> 1];
        if (now - bar[0][0] > 520 && v[Math.floor(v.length * .9)] - v[Math.floor(v.length * .1)] < 1.1) { const q = Math.round(o); if (topilgan == null || (past ? q < topilgan : q > topilgan)) { topilgan = q; saq.replaceChildren(past ? 'Eng past: ' : 'Eng baland: ', h('b', {}, nota(q))); ok.disabled = false; tebran(); kun(q); } if (topilgan != null) past ? belgilab(kl, topilgan, topilgan) : belgilab(kl, nat.p, topilgan); }
      };
    };
    qism(true);
  };
  const qoʻlda = () => {
    tozala(); audio(); let p = null, b = null; const saq = h('p', { class: 'ov-saq', 'aria-live': 'polite' }), kj = h('div', { class: 'ov-klav' }), s = h('h2', {}), i = h('p', {}); let oxir = null;
    kl = klaviatura({ past: PAST, baland: BALAND, nom: (m, t) => t ? nota(m) : (m % 12 === 0 ? nota(m) : ''), bos: m => { chal(m, { kuch: .5 }); oxir = m; ok.disabled = false; saq.replaceChildren('Tanlandi: ', h('b', {}, nota(m))); p == null ? kl.belgila([m]) : belgilab(kl, Math.min(p, m), Math.max(p, m)); } }); kj.append(kl.el);
    const ok = tugma('Shu eng pasti', () => { if (p == null) { p = oxir; oxir = null; matn(); } else { b = oxir; if (b - p < 5) { saq.textContent = 'Baland nota pastidan kamida besh yarim ton yuqori boʻlsin'; return; } natija(p, b); } }, { tur: 'oltin keng', disabled: true });
    const matn = () => { s.textContent = p == null ? 'Eng past notangizni toping' : 'Endi eng balandini toping'; i.textContent = 'Klavishni bosing va shu notani kuylab koʻring. Bemalol chiqadigan oxirgi notani tanlang.'; ok.lastChild.textContent = p == null ? 'Shu eng pasti' : 'Shu eng balandi'; ok.disabled = true; saq.textContent = p == null ? 'Hali tanlanmadi' : `Eng past: ${nota(p)}`; setTimeout(() => { const k = kl?.kal.get(p == null ? 50 : 69); if (k) kj.scrollTo({ left: k.offsetLeft - kj.clientWidth / 2, behavior: 'smooth' }); }, 60); };
    bosqich(el, h('div', { class: 'ov' }, s, i, saq, kj, ok, tugma('Orqaga', bosh, { tur: 'shaffof' }))); matn();
  };
  const natija = (p, b) => {
    tozala(); const [t, t2] = ovozTuri(p, b); X.ovoz = { past: p, baland: b, tur: t.id, sana: new Date().toISOString().slice(0, 10) }; saqla(); tebran(30);
    kl = klaviatura({ past: PAST, baland: BALAND, nom: (m, u) => u ? nota(m) : (m % 12 === 0 ? nota(m) : ''), bos: m => chal(m, { kuch: .4 }) }); belgilab(kl, p, b); const kj = h('div', { class: 'ov-klav' }, kl.el), yaqin = t2.farq - t.farq < 5;
    const karta = tugma('Natijani ulashish', async () => { karta.disabled = true; try { const { ovozKartasi } = await import('./ovoz-kartasi.js'); await faylUlash(...await ovozKartasi(X.ovoz)); } catch (e) { console.warn(e); xabar('Rasm tayyorlanmadi, qayta urinib koʻring'); } karta.disabled = false; }, { belgi: 'ulash', tur: 'oltin' });
    bosqich(el, h('div', { class: 'ov natija' }, h('p', {}, 'Ovozingiz shunga yaqin:'), h('h2', { class: 'ov-tur' }, t.nom), h('p', { class: 'nm' }, TAVSIF[t.id]), h('p', { class: 'ov-saq' }, h('b', {}, nota(p)), ' dan ', h('b', {}, nota(b)), ' gacha', `, ${Math.floor((b - p) / 12)} oktava${(b - p) % 12 ? ` va ${(b - p) % 12} yarim ton` : ''}`), kj, yaqin && h('p', {}, `${t2.nom} ham boʻlishi mumkin: diapazoningiz ikkovining oʻrtasida.`), h('p', { class: 'mayda' }, 'Bu taxmin. Yakuniy turni ustoz ovoz rangi va qulay oʻrta notalarni eshitib aytadi. 16 yoshgacha ovoz hali oʻzgaradi.'),
      h('div', { class: 'qator markaz' }, karta, h('a', { class: 'tugma oq', href: '#/jamoa/qoshilish' }, 'Xorga qoʻshilish'), h('a', { class: 'tugma oq', href: '#/mashq/qizdirish' }, 'Shu ovozda mashq'), tugma('Qayta oʻlchash', bosh, { tur: 'shaffof' }))));
    setTimeout(() => { const k = kl?.kal.get(Math.round((p + b) / 2)); if (k) kj.scrollTo({ left: k.offsetLeft - kj.clientWidth / 2 }); }, 60);
  };
  bosh(); return () => { tirik = false; tozala(); };
}
