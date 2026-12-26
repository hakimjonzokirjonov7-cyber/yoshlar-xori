import { h, tugma, ikon, X, saqla, tebran, ekranYoniq, aralash } from './asos.js';
import { bosqich } from './bosqich.js';
import { tugadi } from './xorim.js';
import { audio, chal, nota, midi, belgi as ohang } from '../../umumiy/tovush.js';
import { Mikrofon, mikrofonXatosi } from '../../umumiy/eshit.js';

const DIAP = { bas: [45, 57], tenor: [50, 62], alt: [57, 69], soprano: [62, 74] }, NOM = { bas: 'Bas', tenor: 'Tenor', alt: 'Alt', soprano: 'Soprano' }, JAMI = 8, ANIQ = 45, USHLA = 900, KUTISH = 9000;
export const farq = (f, m) => { let d = midi(f) - m; d -= 12 * Math.round(d / 12); return d * 100; }; // oktava farqi hisobga olinmaydi
export default function (el) {
  let mik, tirik = true, soat = 0, ovoz = X.ovoz?.tur || X.kuyla.ovoz || 'alt';
  const xato = e => { const [a, b] = mikrofonXatosi(e); bosqich(el, h('div', { class: 'menyu markaz' }, ikon('mik', 56), h('h2', {}, a), h('p', {}, b), tugma('Qayta urinish', boshla, { tur: 'oltin' }), h('a', { class: 'tugma shaffof', href: '#/mashq/quloq' }, 'Mikrofonsiz mashq: quloq'))); };
  const boshla = async () => {
    let fn = () => {}; mik?.oʻchir(); mik = new Mikrofon(); try { audio(); await mik.yoq(r => fn(r)); } catch (e) { mik.oʻchir(); if (tirik) xato(e); return; } if (!tirik) return mik.oʻchir();
    ekranYoniq(true); const [a, b] = DIAP[ovoz], hav = aralash(Array.from({ length: b - a + 1 }, (_, i) => a + i)).slice(0, JAMI), nat = []; let i = 0;
    const nuq = h('ol', { class: 'nuqta', 'aria-hidden': 'true' }, hav.map(() => h('li', {}))), katta = h('b', { class: 'ky-nota' }), hol = h('p', { class: 'ky-hol', 'aria-live': 'polite' }), shar = h('i', { class: 'ky-shar' }), halqa = h('div', { class: 'ky-halqa' }, h('div', { class: 'ky-yoʻl' }, h('u', {}), shar), katta);
    const yana = tugma('Notani qayta eshitish', () => soʻra(true), { belgi: 'karnay', tur: 'oq' }), oʻt = tugma('Oʻtkazib yuborish', () => keyin(null), { tur: 'shaffof' });
    bosqich(el, h('div', { class: 'ky' }, nuq, hol, halqa, h('div', { class: 'qator markaz' }, yana, oʻt)));
    const keyin = o => { clearTimeout(soat); fn = () => {}; nat.push(o); nuq.children[i].className = o == null ? 'yoʻq' : 'ha'; i++; soat = setTimeout(() => { if (!tirik) return; i < JAMI ? soʻra() : tamom(); }, o == null ? 300 : 900); };
    const soʻra = qayta => {
      clearTimeout(soat); fn = () => {}; const m = hav[i]; nuq.children[i].className = 'hoz'; katta.textContent = nota(m); hol.textContent = 'Eshiting'; halqa.style.setProperty('--p', 0); halqa.classList.remove("topdi", "shuyer"); shar.style.opacity = 0; chal(m, { uz: 1.3, kuch: .6 });
      soat = setTimeout(() => {
        if (!tirik) return; hol.textContent = 'Endi siz kuylang: «a»'; let ush = 0, ox = 0, yig = [], jim = performance.now(), aytdi = 0, sil = null;
        fn = r => {
          const now = performance.now(), dt = ox ? Math.min(120, now - ox) : 0; ox = now;
          if (!r.f || r.aniqlik < .82) { ush = Math.max(0, ush - dt * 1.5); shar.style.opacity = .25; if (now - jim > KUTISH) { hol.textContent = aytdi ? 'Yana bir eshitib koʻring' : 'Ovozingiz eshitilmadi. Balandroq kuylang yoki yaqinroq turing'; } }
          else { jim = now; aytdi = 1; const d = farq(r.f, m); sil = sil == null || Math.abs(d - sil) > 300 ? d : sil * .6 + d * .4; shar.style.opacity = 1; shar.style.transform = `translate(-50%,-50%) translateY(${Math.max(-110, Math.min(110, -sil * .55))}px)`;
            const ich = Math.abs(sil) < ANIQ; halqa.classList.toggle("shuyer", ich); hol.textContent = ich ? 'Shu nota, ushlab turing' : sil > 0 ? 'Biroz pastroq' : 'Biroz balandroq'; if (ich) { ush += dt; yig.push(sil); } else ush = Math.max(0, ush - dt); }
          halqa.style.setProperty('--p', Math.min(1, ush / USHLA));
          if (ush >= USHLA) { halqa.classList.add('topdi'); hol.textContent = 'Topdingiz!'; tebran(25); ohang(true); keyin(yig.slice(-15).reduce((s, x) => s + x, 0) / Math.min(15, yig.length)); }
        };
      }, 1250);
    };
    const tamom = () => {
      mik.oʻchir(); ekranYoniq(false); const top = nat.filter(x => x != null), oʻr = top.length ? top.reduce((s, x) => s + Math.abs(x), 0) / top.length : 0, moy = top.length ? top.reduce((s, x) => s + x, 0) / top.length : 0;
      X.kuyla.ovoz = ovoz; X.kuyla.eng = Math.max(X.kuyla.eng || 0, top.length); saqla();
      if (!top.length) return bosqich(el, h('div', { class: 'menyu markaz' }, h('h2', {}, 'Birorta nota topilmadi'), h('p', {}, 'Tinchroq xonada, telefonni ogʻzingizga yaqin tutib qayta urinib koʻring. Quloq mashqi ham yordam beradi.'), tugma('Qayta urinish', boshla, { tur: 'oltin' }), h('a', { class: 'tugma shaffof', href: '#/mashq/quloq' }, 'Quloq mashqi')));
      el.toz = tugadi(el, 'kuyla', { sarlavha: `${top.length} / ${JAMI} nota topildi`, matn: `Oʻrtacha farq ${Math.round(oʻr)} sent (100 sent = yarim ton). ` + (Math.abs(moy) < 8 ? 'Ovozingiz aniq oʻrtada.' : moy > 0 ? 'Odatda biroz balandroq olasiz.' : 'Odatda biroz pastroq olasiz: nafasni faolroq bering.'), yana: boshla });
    };
    soat = setTimeout(() => tirik && soʻra(), 500);
  };
  bosqich(el, h('div', { class: 'menyu' }, h('h2', {}, 'Ilova chaladi, siz qaytarasiz'), h('p', {}, `${JAMI} ta nota. Har birini «a» deb bir soniya aniq ushlab tursangiz, hisoblanadi. Oktava muhim emas.`), h('div', { class: 'seg katta' }, Object.entries(NOM).map(([o, n]) => [h('input', { type: 'radio', name: 'ko', id: 'ko-' + o, checked: o === ovoz, onchange: () => { ovoz = o; X.kuyla.ovoz = o; saqla(); } }), h('label', { for: 'ko-' + o }, n)])), tugma('Boshlash', boshla, { belgi: 'mik', tur: 'oltin keng' }), h('p', { class: 'mayda' }, 'Mikrofon faqat notani aniqlaydi. Ovozingiz yozilmaydi va hech qayerga yuborilmaydi.')));
  return () => { tirik = false; clearTimeout(soat); mik?.oʻchir(); ekranYoniq(false); el.toz?.(); };
}
