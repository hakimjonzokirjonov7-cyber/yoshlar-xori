// Ovoz natijasidan 1080x1920 rasm: Instagram va Telegram «hikoya»si uchun
import { h, kunKaliti } from './asos.js';
import { nota } from '../../umumiy/tovush.js';
import { xorchi, XOR } from '../../umumiy/xorchi.js';
import { oqmi } from '../../umumiy/klaviatura.js';
import { TURLAR } from './ovoz-turi.js';
const E = 1080, B = 1920;
const surat = async (tur, i, yoniq) => {
  const s = xorchi(tur, i).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="248" height="448" ').replace(`class="${yoniq ? 'soya' : 'yor'}"`, 'display="none"');
  const r = new Image(); r.src = 'data:image/svg+xml,' + encodeURIComponent(s); await r.decode(); return r;
};
export async function ovozKartasi({ tur, past, baland }) {
  await Promise.all(['800 300px "Yoshlar Sarlavha"', '700 44px "Yoshlar Matn"'].map(f => document.fonts.load(f, 'Bas ʻ♯')));
  const k = h('canvas', { width: E, height: B }), g = k.getContext('2d'), S = (o, v = 800) => { g.font = `${v} ${o}px "Yoshlar Sarlavha"`; }, M = (o, v = 600) => { g.font = `${v} ${o}px "Yoshlar Matn"`; };
  g.fillStyle = '#7c0f2d'; g.fillRect(0, 0, E, B); g.fillStyle = 'rgba(255,219,227,.12)';
  for (const [x, y1, y2] of [[150, 60, 640], [930, 440, 1020]]) { g.beginPath(); g.moveTo(x - 30, 0); g.lineTo(x + 30, 0); g.lineTo(y2, 1560); g.lineTo(y1, 1560); g.fill(); }
  g.beginPath(); g.moveTo(-9, -20); g.lineTo(-9, 70); const n = 9, w = E / n; for (let i = 0; i < n; i++) g.arcTo(i * w + w / 2, 175, (i + 1) * w, 70, 74), g.lineTo((i + 1) * w, 70); g.lineTo(E + 9, -20); g.closePath(); g.fillStyle = '#520a1e'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#ffc46b'; g.stroke();
  g.textAlign = 'center'; g.fillStyle = '#ffdbe3'; M(50); g.fillText('Mening ovozim', E / 2, 330);
  const nom = TURLAR[tur].nom; let o = 330; S(o); while (g.measureText(nom).width > 940) S(o -= 10); g.fillStyle = '#fff'; g.fillText(nom, E / 2, 330 + o * .95);
  g.fillStyle = '#ffc46b'; S(74, 700); g.fillText(`${nota(past)} dan ${nota(baland)} gacha`, E / 2, 780);
  // klaviatura: diapazon yoritilgan
  const P = 36, Q = 88, oq = []; for (let m = P; m <= Q; m++) if (oqmi(m)) oq.push(m); const kw = 940 / oq.length, x0 = 70, y0 = 850, kh = 190, ich = m => m >= past && m <= baland;
  oq.forEach((m, i) => { g.fillStyle = ich(m) ? '#ffc46b' : '#fff'; g.fillRect(x0 + i * kw + 1, y0, kw - 2, kh); });
  for (let m = P; m <= Q; m++) if (!oqmi(m)) { g.fillStyle = ich(m) ? '#a86f1c' : '#241017'; g.fillRect(x0 + (oq.indexOf(m - 1) + 1) * kw - kw * .31, y0, kw * .62, kh * .6); }
  // xor: faqat shu ovoz guruhi yoritilgan
  const im = await Promise.all(XOR.map((x, i) => surat(x.tur, i, x.ovoz === tur))), q = (a, y, kat) => { const sh = kat * 1.807, j = (E - 40) / a.length; a.forEach((r, i) => g.drawImage(r, 20 + j * i + (j - kat) / 2, y, kat, sh)); };
  q(im.slice(9), 1130, 128); q(im.slice(0, 9), 1310, 138);
  g.fillStyle = '#ffc46b'; g.fillRect(0, 1558, E, 12); g.fillStyle = '#520a1e'; g.fillRect(0, 1570, E, B - 1570);
  g.fillStyle = '#fff'; S(76); g.fillText('Sizniki-chi?', E / 2, 1690); g.fillStyle = '#ffdbe3'; M(40); g.fillText('Yoshlar Xori ilovasida bir daqiqada bilib oling', E / 2, 1756); g.fillStyle = '#ffc46b'; M(38, 700); g.fillText('@yoshlar_xori', E / 2, 1826);
  const b = await new Promise((ok, x) => k.toBlob(r => r ? ok(r) : x(new Error('rasm')), 'image/png')); return [b, `ovozim-${kunKaliti()}.png`];
}
