// Bu fayl oʻzi yaratiladi: node sinov/yigish.mjs
const NOM = 'yx-9d2ddae641', ROʻYXAT = ["./","eski.css","ilova.css","index.html","js/asos.js","js/asosiy.js","js/bosqich.js","js/mashq-asrash.js","js/mashq-kuyla.js","js/mashq-lugat.js","js/mashq-metronom.js","js/mashq-nafas.js","js/mashq-nota.js","js/mashq-ovoz.js","js/mashq-pianino.js","js/mashq-qatlam.js","js/mashq-qizdirish.js","js/mashq-quloq.js","js/mashq-sozlagich.js","js/mashq-talaffuz.js","js/mashq-xor.js","js/mashq-yozuv.js","js/mashqlar.js","js/ovoz-kartasi.js","js/ovoz-turi.js","js/qatlam-audio.js","js/sahifalar.js","js/xorim.js","manifest.webmanifest","../kontent/malumot.json","../maxfiylik.html","../rasm/belgi-180.png","../rasm/belgi-192.png","../rasm/belgi-512.png","../rasm/belgi-niqob-192.png","../rasm/belgi-niqob-512.png","../rasm/ijro-bahor.webp","../rasm/ijro-estrada.webp","../rasm/ijro-fleshmob.webp","../rasm/ijro-nozanin.webp","../rasm/ijro-samaltau.webp","../rasm/ijro-sher.webp","../rasm/ijro-surxoncha-popuri.webp","../rasm/ijro-surxoncha.webp","../rasm/ijro-talaba.webp","../rasm/ijro-vodiy.webp","../rasm/ijro-yulduzlar.webp","../umumiy/asos.css","../umumiy/belgi.js","../umumiy/eshit.js","../umumiy/glif.js","../umumiy/klaviatura.js","../umumiy/madhiya.js","../umumiy/malumot.js","../umumiy/mato-alt.webp","../umumiy/mato-bas.webp","../umumiy/mato-soprano.webp","../umumiy/mato-tenor.webp","../umumiy/mato-tun.webp","../umumiy/nishon.js","../umumiy/shrift/YoshlarMatn.woff2","../umumiy/shrift/YoshlarSarlavha.woff2","../umumiy/tovush.js","../umumiy/xorchi.js","../umumiy/xorchilar.webp","../umumiy/yozgich.js"];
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
