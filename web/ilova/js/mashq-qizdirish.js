import { h, tugma, ikon, ekranYoniq, X, saqla } from './asos.js';
import { bosqich } from './bosqich.js';
import { tugadi } from './xorim.js';
import { audio, chal, nota } from '../../umumiy/tovush.js';

// n: [yarim ton, choʻzimi (ulush)], b: boʻgʻinlar
const MASHQ = [
  { nom: 'Yopiq ogʻiz', yoʻl: '«Mmm» deb, lablar yengil tegib tursin. Burun va lablarda titroqni sezing.', n: [[0, 1], [2, 1], [4, 1], [2, 1], [0, 2]], b: ['m', 'm', 'm', 'm', 'm'], bpm: 88 },
  { nom: 'Lab titratish', yoʻl: 'Lablarni «brrr» deb titratib kuylang. Chiqmasa, yonoqlarni barmoq bilan yengil ushlang.', n: [[0, 1], [2, 1], [4, 1], [5, 1], [7, 1], [5, 1], [4, 1], [2, 1], [0, 2]], b: ['br', '', '', '', '', '', '', '', ''], bpm: 132 },
  { nom: 'Beshta unli', yoʻl: 'Bitta notada unlilarni ulab ayting, ogʻiz shakli silliq almashsin.', n: [[0, 1], [0, 1], [0, 1], [0, 1], [0, 2]], b: ['mi', 'me', 'ma', 'mo', 'mu'], bpm: 84 },
  { nom: 'Uchtovush', yoʻl: '«Ma» deb, sakrashda iyakni koʻtarmang.', n: [[0, 1], [4, 1], [7, 1], [4, 1], [0, 2]], b: ['ma', 'a', 'a', 'a', 'a'], bpm: 96 },
  { nom: 'Pastga tushish', yoʻl: '«No» deb, har nota alohida va yengil boʻlsin.', n: [[7, 1], [5, 1], [4, 1], [2, 1], [0, 2]], b: ['no', 'no', 'no', 'no', 'no'], bpm: 108 },
  { nom: 'Oktava', yoʻl: '«Vi» deb, yuqori notaga yengil chiqing. Qiyin boʻlsa, pastroqdan qayta boshlang.', n: [[0, 1], [4, 1], [7, 1], [12, 2], [7, 1], [4, 1], [0, 2]], b: ['vi', 'i', 'i', 'i', 'i', 'i', 'i'], bpm: 112, kam: 3 },
];
const ASOS = { bas: 43, tenor: 48, alt: 55, soprano: 60 }, NOM = { soprano: 'Soprano', alt: 'Alt', tenor: 'Tenor', bas: 'Bas' }, QADAM = 5;
export default function (el) {
  let ovoz = X.ovoz?.tur || X.qizdirish.ovoz || 'alt', tirik = true, soat = 0, raf = 0, tovushlar = [], pauza = false;
  const jim = () => { clearTimeout(soat); cancelAnimationFrame(raf); tovushlar.forEach(t => t.toʻxta()); tovushlar = []; };
  const mashq = i => {
    jim(); pauza = false; if (i >= MASHQ.length) { ekranYoniq(false); el.toz = tugadi(el, 'qizdirish', { sarlavha: 'Ovozingiz tayyor', matn: `${MASHQ.length} ta mashq, ${NOM[ovoz]} ovozi uchun`, yana: () => mashq(0) }); return; }
    const m = MASHQ[i], n = m.kam || QADAM, jami = m.n.reduce((a, x) => a + x[1], 0), eng = Math.max(...m.n.map(x => x[0]));
    let q = 0, sil = 0; const W = 340, H = 190, px = t => 24 + t / jami * (W - 48), py = s => H - 46 - (eng ? s / eng : .5) * (H - 92);
    let t = 0; const joy = m.n.map(([s, d]) => { const x = px(t + d / 2 - .1); t += d; return [x, py(s), d]; });
    const top = h('i', { class: 'qz-top' });
    const chiz = h('div', { class: 'qz-chiz' }, h('div', { html: `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${joy.map(([x, y, d], k) => `<g class="qz-n"><rect x="${x - d * (W - 48) / jami / 2 + 3}" y="${y - 9}" width="${d * (W - 48) / jami - 6}" height="18" rx="9"/><text x="${x}" y="${y + 34}">${m.b[k]}</text></g>`).join('')}</svg>` }), top);
    const ton = h('b', {}), hol = h('span', {}), pz = tugma('Pauza', () => { pauza = !pauza; if (pauza) { jim(); pz.lastChild.textContent = 'Davom etish'; hol.textContent = 'Pauza'; } else { pz.lastChild.textContent = 'Pauza'; oʻyna(); } }, { tur: 'oq' });
    const sur = d => { sil += d; jim(); if (!pauza) oʻyna(); else yangila(); };
    const yangila = () => { ton.textContent = nota(ASOS[ovoz] + q + sil); hol.textContent = `${q + 1} / ${n}`; };
    const oʻyna = () => {
      if (!tirik) return; yangila(); const c = audio(), u = 60 / m.bpm, b0 = ASOS[ovoz] + q + sil, bosh = c.currentTime + .12; tovushlar = [];
      for (const s of [0, 4, 7]) tovushlar.push(chal(b0 + s, { t: bosh, uz: u * 1.8, kuch: .28 }));
      let v = bosh + u * 2; const s0 = v; const nt = m.n.map(([s, d]) => { tovushlar.push(chal(b0 + s, { t: v, uz: Math.max(.5, u * d * 1.25), kuch: .42 })); const r = [v, v + u * d]; v += u * d; return r; });
      const g = chiz.querySelectorAll('.qz-n');
      const kad = () => { const now = c.currentTime; let k = nt.findIndex(([a, z]) => now >= a && now < z); g.forEach((e, j) => e.classList.toggle('hoz', j === k)); chiz.classList.toggle('tayyor', now < s0);
        if (k >= 0) { const [a, z] = nt[k], x = 24 + (nt.slice(0, k).reduce((p, [q1, q2]) => p + (q2 - q1), 0) + (now - a)) / (u * jami) * (W - 48); top.style.transform = `translate(${x / W * chiz.clientWidth}px,${joy[k][1] / W * chiz.clientWidth}px)`; } top.style.opacity = k >= 0 ? 1 : 0; raf = requestAnimationFrame(kad); };
      cancelAnimationFrame(raf); raf = requestAnimationFrame(kad);
      soat = setTimeout(() => { cancelAnimationFrame(raf); if (++q >= n) mashq(i + 1); else oʻyna(); }, (v - c.currentTime + u * .8) * 1000);
    };
    bosqich(el, h('div', { class: 'qz' }, h('div', { class: 'qz-bosh' }, h('ol', { class: 'nuqta', 'aria-label': `${i + 1}-mashq, jami ${MASHQ.length}` }, MASHQ.map((_, j) => h('li', { class: j < i ? 'ot' : j === i ? 'hoz' : '' }))), h('h2', {}, m.nom), h('p', {}, m.yoʻl)), chiz,
      h('div', { class: 'qz-ton' }, h('button', { type: 'button', class: 'dumaloq', 'aria-label': 'Yarim ton pastga', onclick: () => sur(-1) }, ikon('minus')), h('p', {}, h('small', {}, 'Boshlangʻich nota'), ton, hol), h('button', { type: 'button', class: 'dumaloq', 'aria-label': 'Yarim ton yuqoriga', onclick: () => sur(1) }, ikon('plus'))),
      h('div', { class: 'qator markaz' }, pz, tugma('Keyingisi', () => mashq(i + 1), { tur: 'shaffof' })))); ekranYoniq(true); oʻyna();
  };
  bosqich(el, h('div', { class: 'menyu' }, h('h2', {}, 'Qaysi ovozda kuylaysiz?'), h('div', { class: 'seg katta' }, Object.entries(NOM).reverse().map(([o, n]) => [h('input', { type: 'radio', name: 'qo', id: 'qo-' + o, checked: o === ovoz, onchange: () => { ovoz = o; X.qizdirish.ovoz = o; saqla(); } }), h('label', { for: 'qo-' + o }, n)])),
    h('ol', { class: 'royxat' }, MASHQ.map(m => h('li', {}, h('b', {}, m.nom), h('span', {}, m.b.filter(Boolean).slice(0, 5).join('-'))))), tugma('Boshlash', () => mashq(0), { belgi: 'oyna', tur: 'oltin keng' }), h('p', { class: 'mayda' }, 'Avval akkord, keyin kuy yangraydi: kuy bilan birga kuylang. Har safar yarim ton koʻtariladi. Tomoq ogʻrisa, toʻxtang.')));
  return () => { tirik = false; jim(); ekranYoniq(false); el.toz?.(); };
}
