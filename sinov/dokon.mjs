// Doʻkon rasmlari: node sinov/dokon.mjs <papka>. App Store 1320x2868, Google Play 1080x1920, belgi 512 va muqova 1024x500
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { server } from './server.mjs'; import { poster, mato, qirra } from './poster.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const O = process.argv[2] || 'dokon-rasm'; await new Promise(r => server.listen(0, r)); const U = `http://localhost:${server.address().port}/`;
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader'] });
// Mikrofon oʻrniga mayin ohang: ekranlarda haqiqiy ish holati koʻrinsin
const MIK = () => { let v; navigator.mediaDevices.getUserMedia = async () => { const a = new AudioContext(), d = a.createMediaStreamDestination(), o = a.createOscillator(), g = a.createGain(); g.gain.value = .15; o.frequency.value = v || 220; o.connect(g); g.connect(d); o.start(); window.__hz = f => { v = f; o.frequency.setTargetAtTime(f, a.currentTime, .02); }; return d.stream; }; };
const kun = d => { const x = new Date(Date.now() - d * 864e5); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const X = { xor: { son: 11, toʻliq: 0 }, ovoz: { past: 45, baland: 67, tur: 'tenor', sana: kun(3) }, kun: { [kun(0)]: ['nafas', 'qizdirish'], [kun(1)]: ['nafas', 'quloq'], [kun(2)]: ['kuyla'], [kun(3)]: ['nafas'], [kun(4)]: ['nafas'] } };
const EKRAN = {
  qatlam: async p => { await p.locator('.ql-q', { hasText: 'Tenor' }).locator('.ql-yoz').click(); await p.waitForTimeout(10900); },
  uy: async () => {},
  ovoz: async p => { await p.locator('.tugma.shaffof').first().click(); await p.waitForTimeout(400); for (const m of [45, 67]) { await p.evaluate(m => { const k = document.querySelector(`[data-m="${m}"]`); k.scrollIntoView({ inline: 'center' }); }, m); await p.waitForTimeout(150); const q = await p.locator(`[data-m="${m}"]`).boundingBox(); await p.mouse.click(q.x + q.width / 2, q.y + q.height - 12); await p.waitForTimeout(200); await p.locator('.tugma.oltin').click(); await p.waitForTimeout(700); } },
  quloq: async p => { await p.locator('.tanlovlar button').nth(3).click(); await p.waitForTimeout(900); },
  sozlagich: async p => { await p.locator('.tugma.oltin').first().click(); await p.waitForTimeout(400); for (const f of [217, 221, 219.6, 220.3, 220]) { await p.evaluate(f => window.__hz?.(f), f); await p.waitForTimeout(600); } },
  pianino: async () => {},
};
const YOL = { uy: 'uy' }, SOZ = {
  uz: { qatlam: 'Toʻrt ovoz, bitta odam', uy: 'Mashq qiling, xoringiz oʻsadi', ovoz: 'Ovozingiz turini bilib oling', quloq: 'Qulogʻingizni charxlang', sozlagich: 'Notani aniq oling', pianino: 'Xorga ohang bering' },
  ru: { qatlam: 'Четыре голоса, один человек', uy: 'Занимайтесь, и хор растёт', ovoz: 'Узнайте свой тип голоса', quloq: 'Тренируйте слух', sozlagich: 'Попадайте точно в ноту', pianino: 'Дайте хору тон' },
  en: { qatlam: 'Four voices, one singer', uy: 'Practise and your choir grows', ovoz: 'Find your voice type', quloq: 'Sharpen your ear', sozlagich: 'Land right on the note', pianino: 'Give the choir its pitch' },
};
const MATO = { qatlam: 'soprano', uy: 'alt', ovoz: 'tenor', quloq: 'bas', sozlagich: 'soprano', pianino: 'alt' };
const s = {}; await Promise.all(Object.entries(EKRAN).map(async ([k, f]) => { const c = await b.newContext({ viewport: { width: 390, height: 810 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, timezoneId: 'Asia/Tashkent', permissions: ['microphone'], colorScheme: 'light' }), p = await c.newPage(); await p.addInitScript(MIK); await p.addInitScript(x => localStorage.setItem('yoshlar-xori', x), JSON.stringify(X)); await p.goto(`${U}ilova/#/${YOL[k] || 'mashq/' + k}`); await p.waitForSelector('#joy .ekran'); await p.waitForTimeout(1900); await f(p); s[k] = (await p.screenshot()).toString('base64'); await c.close(); }));
const chiz = poster(b, U);
const ish = [];
for (const til of ['uz', 'ru', 'en']) Object.keys(EKRAN).forEach((k, i) => { for (const [joy, w, h] of [['app-store', 1320, 2868], ['google-play', 1080, 1920]]) { const u = w / 100, uzun = h > 2500, t = uzun ? 40 : 30, tw = uzun ? 78 : 66; ish.push([w, h, `${mato(MATO[k], w / 700, `left:0;top:${(t + (uzun ? 14 : 9)) * u}px;width:${w}px;height:${h}px;clip-path:${qirra(110, 9 * u, 77 + i)}`)}<h1 lang="${til}" style="position:absolute;left:${7 * u}px;right:${7 * u}px;top:0;height:${t * u}px;display:grid;place-items:center;text-align:center;font-size:${(uzun ? 8.6 : 6.9) * u}px;line-height:1.08">${SOZ[til][k]}</h1><img src="data:image/png;base64,${s[k]}" style="position:absolute;left:${(100 - tw) / 2 * u}px;top:${t * u}px;width:${tw * u}px;border-radius:${5.5 * u}px;border:${.8 * u}px solid #fff;display:block">`, path.join(O, joy, til, `${i + 1}-${k}.jpg`)]); } });
while (ish.length) await Promise.all(ish.splice(0, 6).map(x => chiz(...x)));
await chiz(1024, 500, `${mato('tun', 1.3, 'left:0;top:0;width:1024px;height:500px')}<h1 style="position:absolute;left:0;right:0;top:44px;text-align:center;font-size:116px">Yoshlar Xori</h1><img src="${U}rasm/jamoa.webp" style="position:absolute;left:172px;top:138px;width:680px">`, path.join(O, 'google-play', 'muqova-1024x500.png'));
await chiz(512, 512, `<div style="width:512px;height:512px;position:relative;overflow:hidden"><img style="width:512px" src="data:image/png;base64,${fs.readFileSync('ios/Ilova/Assets.xcassets/AppIcon.appiconset/belgi.png').toString('base64')}"></div>`, path.join(O, 'google-play', 'belgi-512.png'));
await b.close(); server.close();
