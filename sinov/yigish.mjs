// Nashrdan oldin bir marta: node sinov/yigish.mjs
// 1) internetsiz ishlash uchun sw.js roʻyxati, 2) sayt manzili boʻlsa ulashish rasmi va sitemap, 3) Android uchun fayllar
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import { fileURLToPath } from 'url';
const I = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), W = path.join(I, 'web');
const kez = d => fs.readdirSync(path.join(W, d), { withFileTypes: true }).flatMap(x => x.isDirectory() ? kez(`${d}/${x.name}`) : [`${d}/${x.name}`]);
// Eski WebView (84 dan past) flex ichidagi «gap» ni bilmaydi: oʻrniga chet masofalar. Faylni faqat oʻsha telefonlar yuklaydi
const uslub = fs.readFileSync(path.join(W, 'ilova/ilova.css'), 'utf8').replace(/\/\*[^]*?\*\//g, ''), eski = [], flex = new Map();
for (const [, tanlov, q] of uslub.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
  const g = q.match(/(?:^|;)gap:([^;]+)/)?.[1].trim().split(/\s+/), t = tanlov.trim(); if (/display:(inline-)?flex/.test(q)) flex.set(t, q); if (!g || !/display:(inline-)?flex/.test(q)) continue;
  const [qator, ustun] = [g[0], g[1] || g[0]], x = t.split(',').map(s => `.gapsiz ${s.trim()}>*`);
  eski.push(/flex-direction:column/.test(q) ? `${x.map(s => s + '+*').join()}{margin-top:${qator}}` : /flex-wrap:wrap/.test(q) ? `${x.join()}{margin:0 ${ustun} ${qator} 0}` : `${x.map(s => s + '+*').join()}{margin-left:${ustun}}`);
}
fs.writeFileSync(path.join(W, 'ilova/eski.css'), '/* Bu fayl oʻzi yaratiladi: node sinov/yigish.mjs */\n' + eski.join('\n') + '\n');
const oflayn = [...kez('ilova').filter(f => f !== 'ilova/sw.js'), ...kez('umumiy').filter(f => !/gsap|OFL/.test(f)), 'kontent/malumot.json', 'maxfiylik.html', ...kez('rasm').filter(f => /belgi-|ijro-/.test(f))].sort();
for (const f of oflayn) if (f.endsWith('.js') && /\|\|=|\?\?=|&&=/.test(fs.readFileSync(path.join(W, f), 'utf8'))) throw new Error(f + ': eski telefonlar tushunmaydigan yozuv (||=, ??=, &&=)');
const versiya = crypto.createHash('sha256').update(oflayn.map(f => f + crypto.createHash('sha256').update(fs.readFileSync(path.join(W, f))).digest('hex')).join()).digest('hex').slice(0, 10);
const royxat = ['./', ...oflayn.map(f => f.startsWith('ilova/') ? f.slice(6) : '../' + f)];
fs.writeFileSync(path.join(W, 'ilova/sw.js'), `// Bu fayl oʻzi yaratiladi: node sinov/yigish.mjs
const NOM = 'yx-${versiya}', ROʻYXAT = ${JSON.stringify(royxat)};
self.addEventListener('install', e => e.waitUntil(caches.open(NOM).then(c => c.addAll(ROʻYXAT.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('yx-') && x !== NOM).map(x => caches.delete(x)))).then(() => self.clients.claim())));
const bor = q => caches.match(q, { ignoreSearch: true });
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('/kontent/malumot.json')) { // darrov xotiradagisi, yangisi orqa fonda olinadi va sahifaga aytiladi
    const eski = bor(q), yangi = fetch(q, { cache: 'no-cache' }).then(async r => {
      if (!r.ok) return r; const a = await eski, x = await r.clone().text(), y = a && await a.clone().text();
      if (x !== y) { await (await caches.open(NOM)).put(u.origin + u.pathname, r.clone()); if (a) for (const c of await self.clients.matchAll()) c.postMessage('malumot'); } return r;
    });
    e.waitUntil(yangi.catch(() => {})); e.respondWith(eski.then(a => a ? a.clone() : yangi)); return;
  }
  if (q.headers.has('range')) return;
  e.respondWith((async () => (await bor(q)) || (q.mode === 'navigate' && u.pathname.includes('/ilova') && await bor(new URL('./', self.registration.scope))) || fetch(q))());
});
`);
const m = JSON.parse(fs.readFileSync(path.join(W, 'kontent/malumot.json'), 'utf8')), sayt = (m.sayt || '').replace(/\/*$/, '/'), h = path.join(W, 'index.html'); let s = fs.readFileSync(h, 'utf8');
s = s.replace(/(property="og:image" content=")[^"]*/, `$1${sayt.length > 1 ? sayt : ''}rasm/ulashish.png`).replace(/<link rel="canonical"[^>]*>\n/, ''); if (sayt.length > 1) s = s.replace('<link rel="icon"', `<link rel="canonical" href="${sayt}">\n<link rel="icon"`); fs.writeFileSync(h, s);
if (sayt.length > 1) { fs.writeFileSync(path.join(W, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'ilova/', 'maxfiylik.html'].map(x => `<url><loc>${sayt}${x}</loc></url>`).join('')}</urlset>\n`); fs.writeFileSync(path.join(W, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${sayt}sitemap.xml\n`); }
const A = path.join(I, 'android/assets'), ovoz = fs.existsSync(path.join(W, 'ovoz')) ? kez('ovoz') : []; fs.rmSync(A, { recursive: true, force: true }); for (const f of [...oflayn, ...ovoz]) if (!/sw\.js|webmanifest|belgi-(180|niqob)/.test(f)) { fs.mkdirSync(path.dirname(path.join(A, f)), { recursive: true }); fs.copyFileSync(path.join(W, f), path.join(A, f)); }
console.log(versiya, oflayn.length + ' fayl', (oflayn.reduce((a, f) => a + fs.statSync(path.join(W, f)).size, 0) / 1024 | 0) + ' KB', sayt.length > 1 ? sayt : '(sayt manzili hali yoʻq)');
