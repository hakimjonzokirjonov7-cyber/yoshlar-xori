// Ulashish rasmi (1200x630): sayt sahnasidan
import { createRequire } from 'module'; import { server } from './server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'); await new Promise(r => server.listen(0, r)); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } }); await p.goto(`http://localhost:${server.address().port}/`);
await p.addStyleTag({ content: '.tepa nav,.supa{visibility:hidden}.supa{height:0;padding:0!important}.tepa .gajim{height:52px!important}.sahna h1{font-size:178px!important;padding-top:78px!important}.xg>span{width:84px!important}.xor{width:880px!important}' }); await p.waitForTimeout(3800); await p.screenshot({ path: 'web/rasm/ulashish.png' }); await b.close(); server.close();
