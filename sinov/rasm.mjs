// Ekranlarni suratga olish: node sinov/rasm.mjs chiqish.png kenglik balandlik mavzu manzil...
import { createRequire } from 'module'; import { server } from './server.mjs'; import { execFileSync } from 'child_process'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright'); const [, , chiq, w, bal, mavzu, ...yo] = process.argv;
await new Promise(r => server.listen(0, r)); const U = `http://localhost:${server.address().port}/`;
const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
const c = await b.newContext({ viewport: { width: +w, height: +bal }, deviceScaleFactor: 1, hasTouch: +w < 900, isMobile: +w < 900, colorScheme: mavzu === 'tun' ? 'dark' : 'light', permissions: ['microphone'] });
if (process.env.XOTIRA) await c.addInitScript(x => localStorage.setItem('yoshlar-xori', x), process.env.XOTIRA);
const D = chiq + '.d'; fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D);
await Promise.all(yo.map(async (y, i) => { const p = await c.newPage(); p.on('pageerror', e => console.log('XATO', y, e.message)); p.on('console', m => m.type() === 'error' && console.log('KONSOL', y, m.text()));
  const [manzil, ...bos] = y.split('>'); await p.goto(U + manzil); await p.waitForTimeout(700); for (const s of bos) { if (/^\d+$/.test(s)) await p.waitForTimeout(+s); else await p.locator(s).first().click({ timeout: 4000 }); await p.waitForTimeout(350); }
  const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) console.log('YONGA CHIQDI', y, o); await p.screenshot({ path: `${D}/${String(i).padStart(2, '0')}.png`, fullPage: !!process.env.TOʻLIQ }); }));
await b.close(); server.close();
execFileSync('python3', ['-c', `
from PIL import Image
import glob
L=[Image.open(f).convert('RGB') for f in sorted(glob.glob('${D}/*.png'))]
c=int('${process.env.USTUN || 6}');w=L[0].width;H=max(i.height for i in L);r=-(-len(L)//c)
o=Image.new('RGB',(min(c,len(L))*(w+10),r*(H+10)),'#888')
for i,x in enumerate(L):o.paste(x,(i%c*(w+10),i//c*(H+10)))
o.save('${chiq}')`]); fs.rmSync(D, { recursive: true });
