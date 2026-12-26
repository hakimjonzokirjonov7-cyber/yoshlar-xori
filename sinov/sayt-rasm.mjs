// Saytni sekin aylantirib, suratga olish: node sinov/sayt-rasm.mjs chiqish.png kenglik balandlik til
import { createRequire } from 'module'; import { server } from './server.mjs'; import { execFileSync } from 'child_process'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright'); const [, , chiq, w, bal, til = 'uz'] = process.argv;
await new Promise(r => server.listen(0, r)); const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const c = await b.newContext({ viewport: { width: +w, height: +bal }, deviceScaleFactor: 1, isMobile: +w < 760, hasTouch: +w < 760, reducedMotion: process.env.KAM ? 'reduce' : 'no-preference' }), p = await c.newPage();
p.on('pageerror', e => console.log('XATO', e.message)); p.on('console', m => m.type() === 'error' && console.log('KONSOL', m.text())); p.on('requestfailed', r => console.log('YUKLANMADI', r.url())); p.on('response', r => r.status() >= 400 && console.log(r.status(), r.url()));
await p.goto(`http://localhost:${server.address().port}/index.html?til=${til}`); await p.waitForTimeout(3600); const D = chiq + '.d'; fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D); let i = 0; const ol = () => p.screenshot({ path: `${D}/${String(i++).padStart(2, '0')}.png` });
await ol(); const H = await p.evaluate(() => document.documentElement.scrollHeight); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) console.log('YONGA CHIQDI', o);
const tur = await p.evaluate(() => { const q = s => document.querySelector(s)?.getBoundingClientRect(), y = s => q(s).top + scrollY, h = innerHeight, ov = document.querySelector('#ovozlar'), t = y('#ovozlar'), u = ov.offsetHeight - h; return [t + u * .1, t + u * .4, t + u * .65, t + u * .95, y('#ilova'), y('#il-roʻy') + 100, y('.il-ol') - h * .5, y('#konsertlar'), y('.chorlov'), y('.savollar'), document.documentElement.scrollHeight]; });
for (const y of tur) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(y === tur.at(-1) ? 3200 : 1100); await ol(); } console.log('balandlik', H); await b.close(); server.close();
execFileSync('python3', ['-c', `
from PIL import Image
import glob
L=[Image.open(f).convert('RGB') for f in sorted(glob.glob('${D}/*.png'))]
c=int('${process.env.USTUN || 4}');w=L[0].width;H=L[0].height;r=-(-len(L)//c);k=float('${process.env.KICHIK || 1}')
o=Image.new('RGB',(c*(w+12),r*(H+12)),'#888')
for i,x in enumerate(L):o.paste(x,(i%c*(w+12),i//c*(H+12)))
o.resize((int(o.width*k),int(o.height*k))).save('${chiq}')`]); fs.rmSync(D, { recursive: true });
