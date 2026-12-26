// Ilova belgisi: bitta atlas guli. PNG lar shu yerdan chiqadi
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
// Atlas guli: fon va uch halqa — toʻrt ovoz rangi (anor soprano, zaʼfaron alt, feruza tenor, nil bas)
const FON = '#ec2456', TOQ = '#4a0a30', OQ = '#fff6ea', GUL = [[47, 40, '#ffb31a'], [37, 31, OQ], [31.500, 26, TOQ], [21, 17, '#16c7b0'], [10.500, 8.500, '#2a3fd6']];
/** naqsh(k, chet): k — gul kattaligi, chet — yonidagi tishlar chizilsinmi. Har ip alohida, uchi bir oz tarqalgan (abr) */
export function naqsh(k = 1, chet = true, n = 48) {
  let u = 29, s = ''; const q = () => (u = u * 16807 % 2147483647) / 2147483647 - .5, e = 100 / n, r = (x, y, h, c) => { s += `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${(e + .1).toFixed(2)}" height="${h.toFixed(2)}" fill="${c}"/>`; };
  for (let i = 0; i < n; i++) {
    const x = i * e, d = Math.abs(x + e / 2 - 50), sil = q() * 2.6;
    if (chet) for (const y of [4, 21, 38, 55, 72, 89]) { const a = d - 40; if (a > 0 && a < 8.500 && Math.abs(y + 3 - 50) > 13) r(x, y + (a / 4 | 0) * 2.4 + sil, 9, TOQ); }
    for (const [h, w, c] of GUL) { const a = 1 - d / (w * k); if (a <= 0) continue; const y = h * k * a ** .74 + q() * 1.5; if (y > .6) r(x, 50 - y + sil, y * 2, c); }
  }
  let ip = ''; for (let i = 0; i < n; i++) ip += `<rect x="${(i * e).toFixed(2)}" width="${(e * .28).toFixed(2)}" height="100" fill="#000" opacity=".07"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%"><filter id="t" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation="0 .55"/></filter><g filter="url(#t)">${s}</g>${chet ? ip : ''}</svg>`;
}
const quti = (html, r = 0) => `<div style="position:absolute;inset:0;overflow:hidden;background:${FON};border-radius:${r}%">${html}</div>`;
const xil = { oddiy: r => quti(naqsh(), r), niqob: () => quti(naqsh(.74, false)), old: () => naqsh(.6, false), orqa: () => quti('') };
const b = await chromium.launch(), p = await b.newPage();
const ol = async (html, o, f) => { await p.setViewportSize({ width: o, height: o }); await p.setContent(`<body style="margin:0;background:transparent"><div style="position:relative;width:${o}px;height:${o}px">${html}</div>`); await p.screenshot({ path: f, omitBackground: true }); };
const R = 'web/rasm/'; fs.mkdirSync(R, { recursive: true });
for (const o of [192, 512]) { await ol(xil.oddiy(22), o, `${R}belgi-${o}.png`); await ol(xil.niqob(), o, `${R}belgi-niqob-${o}.png`); }
await ol(xil.oddiy(0), 180, R + 'belgi-180.png');
await ol(xil.oddiy(0), 1024, 'ios/Ilova/Assets.xcassets/AppIcon.appiconset/belgi.png');
const A = 'android/res/';
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) { const q = `${A}mipmap-${d}/`; fs.mkdirSync(q, { recursive: true }); await ol(xil.oddiy(22), 48 * k, q + 'belgi.png'); await ol(xil.old(), 108 * k, q + 'belgi_old.png'); await ol(xil.orqa(), 108 * k, q + 'belgi_orqa.png'); }
await b.close();
