// Ilova belgisi: bitta xorchi, qizil sahna, oltin gajim. PNG lar shu yerdan chiqadi
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const { xorchi } = await import('../web/umumiy/xorchi.js');
const s = xorchi(1, 0).replace('class="soya"', 'style="display:none"').replace('class="yor"', '');
const kir = (o, k, y) => `<div style="position:absolute;left:50%;bottom:${y}%;width:${k}%;transform:translateX(-50%)">${s.replace('<svg ', '<svg style="display:block;width:100%;overflow:visible" ')}</div>`;
const gaj = `<svg viewBox="0 0 100 16" style="position:absolute;left:0;top:0;width:100%"><path d="M0 0H100V6a10 10 0 0 1-20 0a10 10 0 0 1-20 0a10 10 0 0 1-20 0a10 10 0 0 1-20 0a10 10 0 0 1-20 0Z" fill="#520a1e" stroke="#ffc46b" stroke-width="1.800"/></svg>`;
const nur = 'background:#7c0f2d;background-image:conic-gradient(from 160deg at 50% -20%,transparent 0 3deg,rgba(255,219,227,.2) 3deg 37deg,transparent 37deg)';
const xil = {
  oddiy: (r) => `<div style="position:absolute;inset:0;overflow:hidden;border-radius:${r}%;${nur}">${gaj}${kir(0, 64, -36)}</div>`,
  niqob: () => `<div style="position:absolute;inset:0;overflow:hidden;${nur}">${kir(0, 46, -4)}</div>`,
  old: () => `<div style="position:absolute;inset:0;overflow:hidden">${kir(0, 40, -2)}</div>`,
  orqa: () => `<div style="position:absolute;inset:0;${nur}"></div>`,
};
const b = await chromium.launch(), p = await b.newPage();
const ol = async (html, o, f) => { await p.setViewportSize({ width: o, height: o }); await p.setContent(`<body style="margin:0;background:transparent"><div style="position:relative;width:${o}px;height:${o}px">${html}</div>`); await p.screenshot({ path: f, omitBackground: true }); };
const R = 'web/rasm/'; fs.mkdirSync(R, { recursive: true });
for (const o of [192, 512]) { await ol(xil.oddiy(22), o, `${R}belgi-${o}.png`); await ol(xil.niqob(), o, `${R}belgi-niqob-${o}.png`); }
await ol(xil.oddiy(0), 180, R + 'belgi-180.png');
await ol(xil.oddiy(0), 1024, 'ios/Ilova/Assets.xcassets/AppIcon.appiconset/belgi.png');
const A = 'android/res/';
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) { const q = `${A}mipmap-${d}/`; fs.mkdirSync(q, { recursive: true }); await ol(xil.oddiy(22), 48 * k, q + 'belgi.png'); await ol(xil.old(), 108 * k, q + 'belgi_old.png'); await ol(xil.orqa(), 108 * k, q + 'belgi_orqa.png'); }
await b.close();
