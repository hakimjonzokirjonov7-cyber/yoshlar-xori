import { h, tugma, ikon, ekranYoniq } from './asos.js';
import { bosqich } from './bosqich.js';
import { audio, notaNomi, oktava, midi, a4 } from '../../umumiy/tovush.js';
import { Mikrofon, mikrofonXatosi } from '../../umumiy/eshit.js';
export default function (el) {
  let mik, tirik = true;
  const boshla = async () => {
    let fn = () => {}; mik?.oʻchir(); mik = new Mikrofon(); const shu = mik; try { audio(); await mik.yoq(r => fn(r)); } catch (e) { shu.oʻchir(); if (!tirik) return; const [a, b] = mikrofonXatosi(e); bosqich(el, h('div', { class: 'menyu markaz' }, ikon('mik', 56), h('h2', {}, a), h('p', {}, b), tugma('Qayta urinish', boshla, { tur: 'oltin' }), h('a', { class: 'tugma shaffof', href: '#/mashq/pianino' }, 'Kamertonni ochish'))); return; }
    if (!tirik) return shu.oʻchir(); ekranYoniq(true);
    const nm = h('b', {}), ok = h('sub', {}), hz = h('span', {}), hol = h('p', { class: 'sz-hol' }, 'Kuylang yoki asbob chaling'), nina = h('i', {}), kan = h('canvas', { class: 'sz-iz', 'aria-hidden': 'true' }), qut = h('div', { class: 'sz' }, h('h2', { class: 'koʻrinmas' }, 'Sozlagich'), h('div', { class: 'sz-nota' }, nm, ok), hol, h('div', { class: 'sz-shkala', 'aria-hidden': 'true' }, Array.from({ length: 21 }, (_, i) => h('u', { class: i === 10 ? 'oʻrta' : i % 5 ? '' : 'katta' })), nina), h('p', { class: 'sz-hz' }, hz, ` (Lya = ${a4()} Hz)`), kan);
    nm.textContent = '–'; hz.textContent = '0 Hz'; bosqich(el, qut); const c = kan.getContext('2d'); let sil = null, iz = [], ox = 0;
    const oʻl = () => { const d = Math.min(2, devicePixelRatio || 1), r = kan.getBoundingClientRect(); kan.width = Math.max(1, r.width * d); kan.height = Math.max(1, r.height * d); c.setTransform(d, 0, 0, d, 0, 0); return r; }; let R = oʻl(); const qayta = () => { R = oʻl(); }; addEventListener('resize', qayta); el.toz = () => removeEventListener('resize', qayta);
    let mark = 60;
    const chiz = now => {
      iz = iz.filter(p => now - p[0] < 6000); const y = m => R.height / 2 - (m - mark) * R.height / 14; c.clearRect(0, 0, R.width, R.height); c.font = '600 12px "Yoshlar Matn",sans-serif'; c.lineWidth = 1;
      for (let m = Math.ceil(mark - 7); m <= mark + 7; m++) { const q = [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12); if (q) continue; c.strokeStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(38, y(m)); c.lineTo(R.width, y(m)); c.stroke(); c.fillStyle = 'rgba(255,255,255,.66)'; c.fillText(notaNomi(m), 4, y(m) + 4); }
      c.strokeStyle = '#ffb31a'; c.lineWidth = 3.5; c.lineCap = c.lineJoin = 'round'; c.beginPath(); let old = null; for (const [t, m] of iz) { const x = R.width - (now - t) / 6000 * (R.width - 44); if (old && t - old[0] < 160 && Math.abs(m - old[1]) < 3) c.lineTo(x, y(m)); else c.moveTo(x, y(m)); old = [t, m]; } c.stroke();
    };
    fn = r => {
      const now = performance.now(); if (r.f && r.aniqlik > .84 && r.kuch > .006) { ox = now; const m = midi(r.f); sil = sil == null || Math.abs(m - sil) > .7 ? m : sil * .7 + m * .3; const n = Math.round(sil), s = Math.round((sil - n) * 100); nm.textContent = notaNomi(n); ok.textContent = oktava(n); hz.textContent = `${r.f.toFixed(1).replace('.', ',')} Hz`; nina.style.transform = `translateX(-50%) translateX(${s * .92}cqw)`; nina.style.opacity = 1; const toza = Math.abs(s) <= 8; qut.classList.toggle('toza', toza); hol.textContent = toza ? 'Aniq' : s > 0 ? `${s} sent baland` : `${-s} sent past`; iz.push([now, sil]); if (Math.abs(sil - mark) > 5) mark += (sil - mark) * .12; }
      else if (now - ox > 700) { sil = null; nina.style.opacity = .25; qut.classList.remove('toza'); if (now - ox > 2500) hol.textContent = 'Kuylang yoki asbob chaling'; }
      chiz(now);
    };
  };
  bosqich(el, h('div', { class: 'menyu markaz' }, ikon('sozlagich', 72), h('h2', {}, 'Kuylayotgan notangizni koʻring'), h('p', {}, 'Nota nomi, necha sent farq qilgani va oxirgi olti soniyadagi ovoz yoʻli koʻrinadi.'), tugma('Mikrofonni yoqish', boshla, { belgi: 'mik', tur: 'oltin' }), h('p', { class: 'mayda' }, 'Ovozingiz yozilmaydi va yuborilmaydi.')));
  return () => { tirik = false; mik?.oʻchir(); ekranYoniq(false); el.toz?.(); };
}
