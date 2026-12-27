// Yoʻnaltirgich va umumiy koʻrinish
import { h, ikon, X, saqla, xabar, ilovami, doʻkon, kopirik, kam } from './asos.js';
import { notaTili, a4, uxlat } from '../../umumiy/tovush.js';
import { yukla, faylYoʻli } from '../../umumiy/malumot.js';
import { Madhiya } from '../../umumiy/madhiya.js';
import * as sahifa from './sahifalar.js';
import { MASHQLAR } from './mashqlar.js';

export const BOʻLIM = [['uy', 'Bosh sahifa', 'uy'], ['konsert', 'Konsertlar', 'konsert'], ['mashq', 'Mashqlar', 'mashq'], ['jamoa', 'Jamoa', 'jamoa'], ['sozlama', 'Sozlamalar', 'soz']];
const joy = document.getElementById('joy'), pastki = document.getElementById('pastki');

/** Telefon holat satri va pastki yoʻl rangi ochiq ekranga moslashadi */
function rangla() {
  if (!joy.firstElementChild) return; // hali ekran yoʻq: parda toʻq rangda
  const f = e => { const m = e && getComputedStyle(e).backgroundColor.match(/[\d.]+/g); return m && +(m[3] ?? 1) ? '#' + m.slice(0, 3).map(x => Math.round(x).toString(16).padStart(2, '0')).join('') : null; };
  const ichki = joy.querySelector('.ichki'), tag = f(document.body) || '#ffffff', ust = joy.querySelector('.sahna') ? '#053b40' : f(ichki || joy.querySelector('.bosh.qizil')) || tag, past = f(ichki) || tag;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', ust); try { kopirik?.rang?.(ust, past); } catch {}
}
export function sozlamaQoʻlla() {
  const m = X.soz.mavzu, e = document.documentElement;
  if (m === 'tizim') delete e.dataset.mavzu; else e.dataset.mavzu = m;
  rangla();
  notaTili(X.soz.nota); a4(+X.soz.a4 || 440);
}
sozlamaQoʻlla(); matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change', sozlamaQoʻlla);

pastki.append(...BOʻLIM.map(([id, nom, b]) => h('a', { href: '#/' + id, 'data-id': id }, ikon(b, 26), h('span', {}, nom))));

const yangiroq = (a, b) => { const [x, y] = [a, b].map(s => String(s || '0').split('.').map(Number)); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return false; };
export const holat = { m: null };
export const malumot = (async () => {
  const ichki = yukla('../kontent/malumot.json');
  if (ilovami) { // avval ichidagi nusxa, keyin saytdagi yangisi
    const m = await ichki; holat.m = m;
    if (m.sayt) yukla(m.sayt.replace(/\/$/, '') + '/kontent/malumot.json').then(y => { if (y.yangilangan && y.yangilangan >= m.yangilangan) { holat.m = y; if (doʻkon === 'apk' && y.apk?.fayl && yangiroq(y.apk.versiya, kopirik.versiya())) y.yangi = m.sayt.replace(/\/?$/, '/') + y.apk.fayl; if (['uy', 'konsert', 'jamoa'].includes(yoʻl()[0])) chiz(true); } });
    return m;
  }
  return holat.m = await ichki;
})();

// ── Xor madhiyasi fonda: faqat asosiy sahifalarda, mashq ochilsa jim boʻladi ──
let mad = null; const fonT = h('button', { type: 'button', class: 'fon-t', hidden: true, onclick: () => { X.soz.fon = mad.almashtir(); saqla(); } }, ikon('karnay', 26), h('i', {}));
const fonHolat = () => { fonT.setAttribute('aria-pressed', mad.ochiq); fonT.setAttribute('aria-label', mad.ochiq ? 'Madhiyani oʻchirish' : 'Madhiyani yoqish'); };
malumot.then(m => { const q = new Madhiya(m, f => faylYoʻli(m, 'ovoz', f), { yoqiq: X.soz.fon !== false, oʻzgardi: fonHolat, blob: ilovami }); if (!q.bor) return; mad = q; fonT.hidden = false; document.body.append(fonT); fonHolat(); mad.tut(document.body.classList.contains('ichkarida')); for (const t of ['pointerup', 'keydown']) addEventListener(t, e => { if (!fonT.contains(e.target)) mad.birinchiBosish(); }); });

const yoʻl = () => (location.hash.replace(/^#\/?/, '') || 'uy').split('/').map(decodeURIComponent);
let tozala = null, navbat = 0, oldingi = '';
async function chiz(qayta) {
  const n = ++navbat, [a, b] = yoʻl(), id = BOʻLIM.some(x => x[0] === a) ? a : 'uy';
  await malumot; if (n !== navbat) return;
  try { tozala?.(); } catch (e) { console.error(e); } tozala = null; if (!qayta) uxlat();
  const mashq = a === 'mashq' && b ? MASHQLAR.find(x => x.id === b) : null;
  const ekran = h('section', { class: 'ekran' + (mashq ? ' ichki ' + (mashq.rang || '') : ' s-' + id) });
  document.body.classList.toggle('ichkarida', !!mashq || !!b); mad?.tut(!!mashq);
  pastki.querySelectorAll('a').forEach(l => { const s = l.dataset.id === id; l.classList.toggle('shu', s); s ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'); });
  try {
    if (mashq) {
      const ichi = h('div', { class: 'ichi' });
      ekran.append(h('header', { class: 'ustki' }, h('a', { class: 'orqaga', href: '#/mashq', 'aria-label': 'Mashqlarga qaytish' }, ikon('orqaga', 26)), h('h1', {}, mashq.nom)), ichi);
      joy.replaceChildren(ekran); document.title = mashq.nom + ' | Yoshlar Xori';
      const mod = await mashq.yukla(); if (n !== navbat) return;
      tozala = mod.default(ichi, mad) || null;
    } else {
      tozala = sahifa[id](ekran, holat.m, b) || null; joy.replaceChildren(ekran);
      document.title = (BOʻLIM.find(x => x[0] === id)[1]) + ' | Yoshlar Xori';
    }
  } catch (e) {
    console.error(e);
    ekran.replaceChildren(h('div', { class: 'boʻsh' }, h('h2', {}, 'Bu boʻlim ochilmadi'), h('p', {}, 'Ilovani yopib qayta oching. Takrorlansa, bizga yozing.'), h('a', { class: 'tugma', href: '#/uy' }, 'Bosh sahifa')));
    if (!ekran.isConnected) joy.replaceChildren(ekran);
  }
  rangla(); if (!qayta) { scrollTo(0, 0); if (oldingi) joy.focus({ preventScroll: true }); }
  oldingi = location.hash;
}
addEventListener('hashchange', () => chiz());
addEventListener('pagehide', saqla);
// Android «orqaga» tugmasi: true — ilova oʻzi hal qildi
window.yxOrqaga = () => { const [a, b] = yoʻl(); if (b) { location.hash = '#/' + a; return true; } if (a !== 'uy') { location.hash = '#/uy'; return true; } return false; };
// Birinchi ekran tayyor boʻlgach parda ochiladi
chiz().finally(() => { const p = document.getElementById('parda'); if (!p) return; if (kam()) return p.remove(); requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add('och'))); setTimeout(() => p.remove(), 1500); });

if ('serviceWorker' in navigator && !ilovami && isSecureContext) {
  navigator.serviceWorker.register('sw.js').then(r => {
    r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) xabar('Ilova yangilandi. Qayta ochsangiz, yangisi chiqadi.'); }); });
  }).catch(() => {});
  // sw yangi konsertlar roʻyxatini orqa fonda olib keldi
  navigator.serviceWorker.addEventListener('message', async e => { if (e.data !== 'malumot') return; holat.m = await yukla('../kontent/malumot.json'); if (['uy', 'konsert', 'jamoa'].includes(yoʻl()[0]) && !joy.querySelector('form,.tayyor')) chiz(true); });
}
// Brauzerdan oʻrnatish taklifi
addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.yxOʻrnat = e; dispatchEvent(new Event('yx-ornat')); });
