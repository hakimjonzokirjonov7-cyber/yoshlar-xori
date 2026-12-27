// 3D sahnadan suratlar: node sinov/suratlar.mjs <chiqish papkasi>. Keyin python3 sinov/suratlar.py ularni WebP qiladi
import { createRequire } from 'module'; import fs from 'fs'; import { server } from './server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), D = process.argv[2]; fs.mkdirSync(D, { recursive: true }); await new Promise(r => server.listen(0, r));
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
async function ol(ishlar) {
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } }); p.on('pageerror', e => console.log('XATO', e.message)); await p.goto(`http://localhost:${server.address().port}/maxfiylik.html`);
  for (const i of ishlar) {
    const u = await p.evaluate(async ({ kim, w, h, kuy, zich, orqa, soya, baland }) => {
      document.body.innerHTML = `<div id="j" style="position:fixed;left:0;top:0;width:${w}px;height:${h}px"></div>`; const m = await import('./sahna3d.js'), X = m.XORCHILAR.map((x, i) => ({ ...x, n: i })).filter(x => Array.isArray(kim) ? kim.includes(x.n) : kim === 'hammasi' || x.ovoz === kim);
      const tartib = xor => { const P = .56, n = xor.length; xor.forEach((x, i) => { x.x = (i - (n - 1) / 2) * P; x.y = 0; x.z = n > 1 ? (i % 2 ? -.22 : .1) : 0; x.r = n > 1 ? -x.x * .14 : (x.n % 2 ? .1 : -.1); }); return []; };
      const s = await m.sahna3d({ joy: document.querySelector('#j'), majbur: true, xorchilar: X, ...(orqa ? {} : { tartib }), hudud: () => ({ x: w * (baland ? .01 : soya ? .09 : .04), y: h * .03, w: w * (baland ? .98 : soya ? .82 : .92), h: h * .94 }) }); s.tinch(true); s.och(true); s.ichki.pol.visible = !!soya; s.ichki.xor.forEach(x => { x.iz.visible = !!soya; }); await new Promise(r => setTimeout(r, 120)); s.ichki.R.setPixelRatio(zich); s.ichki.R.setSize(w, h);
      if (kuy) s.kuylasin(['soprano', 'alt', 'tenor', 'bas']); for (let i = 0; i < 40 + kuy; i++) s.kadr(1 / 20, false); s.kadr(1 / 60); const u = document.querySelector('#j canvas').toDataURL('image/png'); s.yech(); return u; }, i);
    fs.writeFileSync(`${D}/${i.nom}.png`, Buffer.from(u.split(',')[1], 'base64'));
  } await p.close();
}
const yakka = Array.from({ length: 17 }, (_, n) => [{ nom: `x${n}`, kim: [n], w: 244, h: 440, kuy: 0, zich: 3 }, { nom: `k${n}`, kim: [n], w: 244, h: 440, kuy: 22 + n * 3, zich: 3 }]).flat();
const guruh = ['soprano', 'alt', 'tenor', 'bas'].map((o, i) => ({ nom: o, kim: o, w: 1100, h: 560, soya: true, baland: true, kuy: 34 + i * 5, zich: 3 }));
async function naqsh() { // takrorlanadigan atlas parchalari
  const p = await b.newPage(); p.on('pageerror', e => console.log('XATO', e.message)); await p.goto(`http://localhost:${server.address().port}/maxfiylik.html?kadr`);
  for (const o of ['soprano', 'alt', 'tenor', 'bas', 'tun']) { const u = await p.evaluate(async o => { const { atlasYassi, MATO } = await import('./atlas.js'), c = document.createElement('canvas'), a = atlasYassi(c), k = 120; a.olcham(k * 6, k * 2.3, 2); a.chiz({ dan: o, ga: o, kat: k / MATO[o].kat, tak: 1 }); return c.toDataURL('image/png'); }, o); fs.writeFileSync(`${D}/mato-${o}.png`, Buffer.from(u.split(',')[1], 'base64')); } await p.close();
}
const F = process.argv[3]; await Promise.all(F === 'guruh' ? [ol(guruh)] : F === 'mato' ? [naqsh()] : [naqsh(), ol(yakka.slice(0, 12)), ol(yakka.slice(12, 24)), ol(yakka.slice(24)), ol([...guruh, { nom: 'jamoa', kim: 'hammasi', w: 1200, h: 620, kuy: 0, zich: 2, orqa: true, soya: true }])]); await b.close(); server.close(); console.log('tayyor');
