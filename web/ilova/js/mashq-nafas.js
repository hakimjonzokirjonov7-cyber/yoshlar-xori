import { h, tugma, ekranYoniq, kam, tebran, X, saqla } from './asos.js';
import { bosqich } from './bosqich.js';
import { tugadi } from './xorim.js';
import { audio, audioBormi } from '../../umumiy/tovush.js';

const TUR = [
  { nom: 'Tinch nafas', izoh: 'Boshlanish uchun. Kuylashdan oldin tinchlantiradi.', q: [['Nafas oling', 4], ['Ushlang', 2], ['Chiqaring', 6]], n: 8 },
  { nom: 'Xorchi nafasi', izoh: 'Tez va jim oling, «sss» deb bir tekis chiqaring.', q: [['Tez oling', 2], ['Ushlang', 2], ['«Sss» deb chiqaring', 12]], n: 7 },
  { nom: 'Uzun ibora', izoh: 'Uzun jumlani bitta nafasda aytishga tayyorlaydi.', q: [['Nafas oling', 4], ['Ushlang', 4], ['«Sss» deb chiqaring', 18]], n: 4 },
];
export default function (el) {
  let raf = 0, tirik = true;
  const boshla = t => {
    try { audio(); } catch {}
    const soz = h('p', { class: 'nf-soz', 'aria-live': 'polite' }), son = h('b', {}), doira = h('div', { class: 'nf-doira' }, h('i', {}), h('i', {}), h('i', {}), son), qol = h('p', { class: 'nf-qol' });
    const dav = t.q.reduce((a, x) => a + x[1], 0); let bosh = 0, eski = -1;
    bosqich(el, h('div', { class: 'nf' }, soz, doira, qol, tugma('Toʻxtatish', () => { cancelAnimationFrame(raf); menyu(); }, { tur: 'shaffof' }))); ekranYoniq(true);
    const aylan = now => {
      if (!tirik) return; bosh = bosh || now + 1500; const s = (now - bosh) / 1000;
      if (s < 0) { soz.textContent = 'Yelkangizni boʻshating'; doira.style.setProperty('--k', 0); raf = requestAnimationFrame(aylan); return; }
      const r = Math.floor(s / dav); if (r >= t.n) { ekranYoniq(false); el.toz = tugadi(el, 'nafas', { sarlavha: 'Yaxshi nafas oldingiz', matn: `${t.nom}: ${t.n} marta`, yana: () => boshla(t) }); return; }
      let x = s % dav, i = 0; while (x >= t.q[i][1]) x -= t.q[i++][1];
      const [nom, u] = t.q[i], id = r * 3 + i; if (id !== eski) { eski = id; soz.textContent = nom; tebran(i ? 12 : 25); qol.textContent = `${r + 1} / ${t.n}`; }
      son.textContent = Math.ceil(u - x); const p = x / u, e = .5 - Math.cos(p * Math.PI) / 2;
      doira.style.setProperty('--k', kam() ? .5 : i === 0 ? e : i === 1 ? 1 : 1 - p); raf = requestAnimationFrame(aylan);
    };
    raf = requestAnimationFrame(aylan);
  };
  const menyu = () => { ekranYoniq(false); bosqich(el, h('div', { class: 'menyu' }, h('h2', {}, 'Qaysi biridan boshlaymiz?'), h('div', { class: 'tanlovlar' }, TUR.map(t => h('button', { type: 'button', onclick: () => boshla(t) }, h('b', {}, t.nom), h('span', {}, t.izoh), h('small', {}, `${t.q.map(x => x[1]).join(' + ')} soniya, ${String(Math.round(t.q.reduce((a, x) => a + x[1], 0) * t.n / 60 * 2) / 2).replace('.', ',')} daqiqa`)))), h('p', { class: 'mayda' }, 'Qorin oldinga chiqsin, yelka koʻtarilmasin. Boshingiz aylansa, toʻxtab, oddiy nafas oling.'))); };
  menyu();
  return () => { tirik = false; cancelAnimationFrame(raf); ekranYoniq(false); el.toz?.(); };
}
