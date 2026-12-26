// Ovoz natijasidan 1080x1920 rasm: Instagram va Telegram «hikoya»si uchun
import { h, kunKaliti } from './asos.js';
import { nota } from '../../umumiy/tovush.js';
import { SURAT, EN, BOʻY, XOR } from '../../umumiy/xorchi.js';
import { oqmi } from '../../umumiy/klaviatura.js';
import { TURLAR } from './ovoz-turi.js';
const E = 1080, B = 1920, MATO = Object.fromEntries(['soprano', 'alt', 'tenor', 'bas'].map(o => [o, new URL(`../../umumiy/mato-${o}.webp`, import.meta.url).href]));
const yukla = async u => { const r = new Image(); r.src = u; await r.decode(); return r; };
/** Bitta xorchi suratdan qirqib olinadi; boshqa ovozdagilar toʻq soya boʻlib turadi */
const surat = (r, n, yoniq) => { const k = h('canvas', { width: EN, height: BOʻY }), g = k.getContext('2d'); g.drawImage(r, n * EN, yoniq ? BOʻY : 0, EN, BOʻY, 0, 0, EN, BOʻY); if (!yoniq) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(2,38,42,.74)'; g.fillRect(0, 0, EN, BOʻY); } return k; };
export async function ovozKartasi({ tur, past, baland }) {
  await Promise.all(['800 300px "Yoshlar Sarlavha"', '700 44px "Yoshlar Matn"'].map(f => document.fonts.load(f, 'Bas ʻ♯')));
  const k = h('canvas', { width: E, height: B }), g = k.getContext('2d'), S = (o, v = 800) => { g.font = `${v} ${o}px "Yoshlar Sarlavha"`; }, M = (o, v = 600) => { g.font = `${v} ${o}px "Yoshlar Matn"`; };
  const [rasm, mato] = await Promise.all([yukla(SURAT), yukla(MATO[{ mezzo: 'alt', bariton: 'tenor' }[tur] || tur] || MATO.alt)]);
  g.fillStyle = '#053b40'; g.fillRect(0, 0, E, B); g.drawImage(mato, 0, 0, E, 414); let q0 = 7; const tas = () => (q0 = q0 * 16807 % 2147483647) / 2147483647; // atlas, pastki qirrasi ip-ip
  for (let x = 0; x < E; x += 12) { const y = 414 - tas() * tas() * 60; g.fillRect(x, y, 12, 420 - y); }
  g.textAlign = 'center'; g.fillStyle = '#b7dcd8'; M(50); g.fillText('Mening ovozim', E / 2, 505);
  const nom = TURLAR[tur].nom; let o = 268; S(o); while (g.measureText(nom).width > 940) S(o -= 10); g.fillStyle = '#fff'; g.fillText(nom, E / 2, 505 + o * .87);
  g.fillStyle = '#ffb31a'; S(74, 700); g.fillText(`${nota(past)} dan ${nota(baland)} gacha`, E / 2, 880);
  // klaviatura: diapazon yoritilgan
  const P = 36, Q = 88, oq = []; for (let m = P; m <= Q; m++) if (oqmi(m)) oq.push(m); const kw = 940 / oq.length, x0 = 70, y0 = 918, kh = 158, ich = m => m >= past && m <= baland;
  oq.forEach((m, i) => { g.fillStyle = ich(m) ? '#ffb31a' : '#fff'; g.fillRect(x0 + i * kw + 1, y0, kw - 2, kh); });
  for (let m = P; m <= Q; m++) if (!oqmi(m)) { g.fillStyle = ich(m) ? '#c07f00' : '#04272b'; g.fillRect(x0 + (oq.indexOf(m - 1) + 1) * kw - kw * .31, y0, kw * .62, kh * .6); }
  // xor: faqat shu ovoz guruhi yoritilgan
  const im = XOR.map(x => surat(rasm, x.n, x.ovoz === tur)), q = (a, y, kat) => { const sh = kat * 1.807, j = (E - 40) / a.length; a.forEach((r, i) => g.drawImage(r, 20 + j * i + (j - kat) / 2, y, kat, sh)); };
  q(im.slice(9), 1100, 168); q(im.slice(0, 9), 1262, 172);
  g.fillStyle = '#ffb31a'; g.fillRect(0, 1558, E, 12); g.fillStyle = '#02262a'; g.fillRect(0, 1570, E, B - 1570);
  g.fillStyle = '#fff'; S(76); g.fillText('Sizniki-chi?', E / 2, 1690); g.fillStyle = '#b7dcd8'; M(40); g.fillText('Yoshlar Xori ilovasida bir daqiqada bilib oling', E / 2, 1756); g.fillStyle = '#ffb31a'; M(38, 700); g.fillText('@yoshlar_xori', E / 2, 1826);
  const b = await new Promise((ok, x) => k.toBlob(r => r ? ok(r) : x(new Error('rasm')), 'image/png')); return [b, `ovozim-${kunKaliti()}.png`];
}
