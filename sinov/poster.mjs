// Doʻkon va ulashish rasmlari uchun umumiy: sahifa ichida haqiqiy atlas (web/atlas.js) toʻqiladi
import fs from 'fs'; import path from 'path';
/** Matoning ip-ip qirrasi (yuqoridan) */
export function qirra(n, bal, u) { const q = () => (u = u * 16807 % 2147483647) / 2147483647, t = []; for (let i = 0; i < n; i++) { const h = (q() * q() * bal).toFixed(1); t.push(`${(i / n * 100).toFixed(2)}% ${h}px`, `${((i + 1) / n * 100).toFixed(2)}% ${h}px`); } return `polygon(${[...t, '100% 100%', '0 100%'].join()})`; }
export const mato = (ovoz, kat, uslub) => `<canvas data-mato="${ovoz}" data-kat="${kat}" style="position:absolute;${uslub}"></canvas>`;
export function poster(b, U) {
  const bosh = `<link rel="stylesheet" href="${U}umumiy/asos.css"><style>@font-face{font-family:"Yoshlar Katta";src:url(${U}shrift/YoshlarKatta.woff2);font-weight:200 900}*{margin:0;box-sizing:border-box}body{overflow:hidden}h1{font:800 1px/1 "Yoshlar Katta";text-wrap:balance;letter-spacing:-.035em;color:#fff}.kv{position:relative;overflow:hidden;background:#02262a}</style>`;
  return async (w, h, html, f) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(U + 'maxfiylik.html'); await p.setContent(`${bosh}<div class="kv" style="width:${w}px;height:${h}px">${html}</div>`, { waitUntil: 'networkidle' });
    await p.evaluate(async U => { await document.fonts.load('800 90px "Yoshlar Katta"', 'Oʻ'); await document.fonts.ready; const { atlasYassi } = await import(U + 'atlas.js'); for (const k of document.querySelectorAll('[data-mato]')) { const w = k.clientWidth, h = k.clientHeight, a = atlasYassi(k), o = k.dataset.mato; if (!a) throw Error('WebGL yoʻq'); a.olcham(w, h, 1); a.chiz({ dan: o, ga: o, u: 1, kat: +k.dataset.kat }); const r = new Image(); r.src = k.toDataURL(); await r.decode(); r.style.cssText = k.style.cssText + `;width:${w}px;height:${h}px`; k.replaceWith(r); } }, U);
    await p.waitForTimeout(120); fs.mkdirSync(path.dirname(f), { recursive: true }); await p.screenshot(/jpg$/.test(f) ? { path: f, quality: 92 } : { path: f }); await p.close();
  };
}
