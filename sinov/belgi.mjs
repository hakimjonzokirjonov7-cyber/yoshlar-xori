// Ilova belgisi: jamoa logotipidagi nishon toʻq feruza zaminda. Barcha PNG lar shu yerdan chiqadi: node sinov/belgi.mjs && python3 -I sinov/belgi.py
import { createRequire } from 'module'; import fs from 'fs'; import { NISHON, NISHONCHA } from '../web/umumiy/nishon.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const ZAMIN = 'radial-gradient(circle at 50% 34%,#0f6a6e 0,#07474c 46%,#032e33 100%)', OLTIN = '#ffc23d';
/** k — nishonning belgiga nisbatan eni; kichik belgida soddasi chiqadi */
const nishon = (k, mayda) => `<div style="position:absolute;inset:0;display:grid;place-items:center;color:${OLTIN}"><div style="width:${k * 100}%;margin-top:${mayda ? 2 : 3}%;line-height:0">${mayda ? NISHONCHA : NISHON}</div></div>`;
const quti = (html, r = 0) => `<div style="position:absolute;inset:0;overflow:hidden;background:${ZAMIN};border-radius:${r}%">${html}</div>`;
const b = await chromium.launch(), p = await b.newPage();
const ol = async (html, o, f) => { await p.setViewportSize({ width: o, height: o }); await p.setContent(`<body style="margin:0;background:transparent"><div style="position:relative;width:${o}px;height:${o}px">${html}</div>`); await p.screenshot({ path: f, omitBackground: true }); };
const R = 'web/rasm/'; fs.mkdirSync(R, { recursive: true });
for (const o of [192, 512]) { await ol(quti(nishon(.74), 22), o, `${R}belgi-${o}.png`); await ol(quti(nishon(.56)), o, `${R}belgi-niqob-${o}.png`); }
await ol(quti(nishon(.74)), 180, R + 'belgi-180.png');
await ol(quti(nishon(.74)), 1024, 'ios/Ilova/Assets.xcassets/AppIcon.appiconset/belgi.png');
const A = 'android/res/';
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) { const q = `${A}mipmap-${d}/`, m = k < 2; fs.mkdirSync(q, { recursive: true }); await ol(quti(nishon(m ? .66 : .76, m), 22), 48 * k, q + 'belgi.png'); await ol(nishon(m ? .42 : .47, m), 108 * k, q + 'belgi_old.png'); await ol(quti(''), 108 * k, q + 'belgi_orqa.png'); }
await b.close();
