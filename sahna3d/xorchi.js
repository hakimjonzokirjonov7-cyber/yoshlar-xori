// Xorchilar: oʻylab topilgan qahramonlar. Ayollar atlas koʻylakda, erkaklar toʻnda; soch turmagi, doʻppi va ranglar har xil.
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const TERI = '#efb691', SOCH = '#1c1012', ZAR = '#f2b645', OQ = '#fbf7f0', QORA = '#17181d';
/** Mato turi: 0 — tekis rang, 1 — atlas, 2 — toʻn (1-rang), 3 — beqasam yoʻli, 4 — zar, 5 — doʻppi, 6 — nimcha (3-rang) */
export const M = { tekis: 0, atlas: 1, ton: 2, beqasam: 3, zar: 4, doppi: 5, nimcha: 6 };
const silliq = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, ara = (a, b, t) => a + (b - a) * t;

/** Rang, mato turi va naqsh oʻrnini yozadi */
function jihoz(g, rang, mato = 0, pu) {
  const n = g.attributes.position.count, c = new Color(rang), a = new Float32Array(n * 3), m = new Float32Array(n).fill(mato), p = g.attributes.pu || new BufferAttribute(new Float32Array(n * 2), 2), v = new Vector3();
  for (let i = 0; i < n; i++) { c.toArray(a, i * 3); if (pu) { v.fromBufferAttribute(g.attributes.position, i); p.setXY(i, ...pu(v)); } }
  g.setAttribute('color', new Float32BufferAttribute(a, 3)); g.setAttribute('mato', new Float32BufferAttribute(m, 1)); g.setAttribute('pu', p); g.deleteAttribute('uv'); return g;
}
/** Parametrli sirt: f(u, v) → [x, y, z]; naqsh(u, v) → mato oʻrni */
function sirt(nu, nv, f, naqsh = (u, v) => [u, v]) {
  const p = [], q = [], ix = [], g = new BufferGeometry();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...f(i / nu, j / nv)); q.push(...naqsh(i / nu, j / nv)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, b, c, b, d, c); }
  g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('pu', new Float32BufferAttribute(q, 2)); g.setIndex(ix); g.computeVertexNormals();
  return g;
}
const shar = (r, x, y, z, sx = 1, sy = 1, sz = 1, n = 12) => new SphereGeometry(r, n, Math.round(n * .7)).scale(sx, sy, sz).translate(x, y, z);

// Gavda kesimlari: [y, eni, qalinligi]
const AYOL = [[0, .325, .3], [.12, .3, .275], [.4, .235, .21], [.7, .18, .158], [.88, .158, .132], [1.0, .122, .1], [1.05, .119, .098], [1.16, .14, .122], [1.24, .152, .118], [1.31, .165, .092], [1.36, .135, .075], [1.39, .075, .062], [1.425, .05, .052]];
const ERKAK = [[.42, .2, .165], [.5, .196, .162], [.75, .182, .148], [.92, .168, .132], [1.02, .162, .122], [1.12, .176, .128], [1.22, .192, .128], [1.3, .2, .104], [1.36, .16, .082], [1.395, .085, .066], [1.43, .058, .058]];
const kesim = (J, y) => { let i = 1; while (i < J.length - 1 && J[i][0] < y) i++; const [a, b] = [J[i - 1], J[i]], t = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))), s = t * t * (3 - 2 * t) * .5 + t * .5; return [ara(a[1], b[1], s), ara(a[2], b[2], s)]; };
/** b = 0 old tomon; ust — matodan balandligi */
const nuqta = (J, b, y, ust = 0, taxlam = 0) => { const [x, z] = kesim(J, y), k = 1 + taxlam * (.1 * Math.cos(b * 8 + .6) + .045 * Math.cos(b * 13)) * (1 - silliq(.05, .85, y)); return [Math.sin(b) * (x * k + ust), y, Math.cos(b) * (z * k + ust)]; };
const PI2 = Math.PI * 2;

function oyoq(q, s, past, rang) { q.push(jihoz(shar(.062, s * .085, .04, .05, .8, .62, 1.75), rang)); if (past) q.push(jihoz(new CylinderGeometry(.078, .066, past, 14, 1, true).translate(s * .088, past / 2 + .03, 0), QORA)); }

/** nimcha: ustidan zar jiyakli duxoba kamzul */
export function ayolTana(nimcha) {
  const q = [jihoz(sirt(48, 20, (u, v) => nuqta(AYOL, (u - .5) * PI2, v ** .9 * 1.4, 0, 1), (u, v) => [(u - .5) * 9, v ** .9 * 1.4 * 3.1]), '#ffffff', M.atlas)];
  q.push(jihoz(new CylinderGeometry(.045, .055, .1, 14, 1, true).translate(0, 1.42, 0), TERI));
  if (nimcha) {
    const y = v => ara(.95, 1.33, v), och = v => ara(.17, .42, silliq(.35, 1, v)), yon = t => { const r = t - Math.floor(t); return r; };
    q.push(jihoz(sirt(44, 12, (u, v) => { const b = ara(och(v), PI2 - och(v), u); const [x, yy, z] = nuqta(AYOL, b, y(v), .011 + .006 * (1 - v)); return [x, yy, z]; }, (u, v) => [yon(u) * 8, v * 2]), '#ffffff', M.nimcha));
    for (const s of [-1, 1]) q.push(jihoz(sirt(2, 14, (u, v) => nuqta(AYOL, s * (och(v) + (u - .5) * .15 * s), y(v), .0165 + .005 * (1 - v))), ZAR, M.zar));
    q.push(jihoz(sirt(44, 1, (u, v) => nuqta(AYOL, ara(och(0), PI2 - och(0), u), ara(.947, .975, v), .021)), ZAR, M.zar));
  }
  // marjon
  for (const [r, y] of nimcha ? [[.082, 1.352]] : [[.082, 1.352], [.1, 1.325]]) q.push(jihoz(new TorusGeometry(r, .0062, 6, 26, 2.5).rotateZ(-Math.PI / 2 - 1.25).rotateX(-.95).translate(0, y + .012, .035), ZAR, M.zar));
  oyoq(q, -1, 0, '#3a0f18'); oyoq(q, 1, 0, '#3a0f18'); return mergeGeometries(q);
}
/** Toʻn: oldi ochiq, zar jiyakli, belbogʻli; ichida oq koʻylak */
export function erkakTana(beqasam) {
  const q = [], och = y => ara(.34, .1, silliq(.42, .95, y)) + .3 * silliq(1.08, 1.37, y), T = beqasam ? M.beqasam : M.ton, y = v => ara(.42, 1.392, v);
  q.push(jihoz(sirt(42, 14, (u, v) => { const b = ara(och(y(v)), PI2 - och(y(v)), u); return nuqta(ERKAK, b, y(v), .012, .35); }, (u, v) => [u * 17, y(v) * 3]), '#ffffff', T));
  for (const s of [-1, 1]) q.push(jihoz(sirt(2, 24, (u, v) => { const yy = y(v), [x, a, z] = nuqta(ERKAK, s * (och(yy) + (u - .5) * .15 * s), yy, .0185, .35); return [x, a, z]; }), ZAR, M.zar));
  q.push(jihoz(sirt(42, 1, (u, v) => { const b = ara(och(.42), PI2 - och(.42), u); return nuqta(ERKAK, b, ara(.418, .452, v), .0185, .35); }), ZAR, M.zar));
  q.push(jihoz(sirt(16, 10, (u, v) => { const yy = ara(.8, 1.4, v); return nuqta(ERKAK, ara(-1.1, 1.1, u), yy, .002); }), OQ)); // koʻylak, yoqasida kashta
  q.push(jihoz(sirt(2, 10, (u, v) => { const yy = ara(1.1, 1.392, v); return nuqta(ERKAK, ara(-.055, .055, u), yy, .006); }), ZAR, M.zar));
  q.push(jihoz(sirt(40, 3, (u, v) => nuqta(ERKAK, (u - .5) * PI2, ara(.955, 1.03, v), .024 + .006 * Math.sin(v * Math.PI)), (u, v) => [u * 14, v * .9]), '#ffffff', M.atlas)); // belbogʻ
  q.push(jihoz(new CylinderGeometry(.054, .064, .05, 16, 1, true).translate(0, 1.405, 0), OQ), jihoz(new CylinderGeometry(.049, .055, .1, 14, 1, true).translate(0, 1.44, 0), TERI));
  oyoq(q, -1, .5, QORA); oyoq(q, 1, .5, QORA); return mergeGeometries(q);
}
/** Yeng boʻlagi: tepasi (0,0,0) da, pastga -y yoʻnalgan, uzunligi 1 ga teng (keyin choʻziladi) */
export function yeng(r1, r2, keng = 0, jiyak = false) {
  const q = [jihoz(sirt(14, 8, (u, v) => { const b = (u - .5) * PI2, k = Math.max(0, (v - .5) / .5), y = v < .5 ? ara(1, .06, v * 2) : .06 - .24 * Math.sin(k * Math.PI / 2), r = v < .5 ? ara(r2 + keng, r1, silliq(0, 1, v * 2)) : r1 * Math.cos(k * Math.PI / 2 * .98); return [Math.sin(b) * r, -y, Math.cos(b) * r]; }, (u, v) => [u * 3, v * 1.1]), '#ffffff', M.atlas)];
  if (jiyak) q.push(jihoz(sirt(12, 1, (u, v) => { const b = (u - .5) * PI2, r = r2 + keng + .004; return [Math.sin(b) * r, -ara(1.004, .9, v), Math.cos(b) * r]; }), ZAR, M.zar));
  return mergeGeometries(q);
}
export const kaft = () => { const q = [jihoz(shar(.034, 0, -.045, 0, .62, 1.5, 1, 12), TERI), jihoz(new CylinderGeometry(.021, .024, .06, 10, 1, true).translate(0, .008, 0), TERI), jihoz(shar(.012, 0, -.03, .034, .9, 2, .9, 8).rotateX(-.25), TERI)]; return mergeGeometries(q); };

// ── Bosh ── markazi (0, 0, 0) boʻyin ustida
const EX = .102, EY = .134, EZ = .116, MY = .118;
const yuz = (x, y) => Math.sqrt(Math.max(0, 1 - (x / EX) ** 2 - ((y - MY) / EY) ** 2)) * EZ;
function doppi(q, qiya) {
  const p = (b, k) => { const n = 3.4, c = Math.cos(b), s = Math.sin(b), r = (Math.abs(c) ** n + Math.abs(s) ** n) ** (-1 / n); return [s * r * k, c * r * k]; }, g = [];
  g.push(jihoz(sirt(36, 4, (u, v) => { const [x, z] = p((u - .5) * PI2 + Math.PI / 4, ara(.107, .094, v)); return [x, v * .064, z * 1.06]; }, (u, v) => [u * 4, v]), '#ffffff', M.doppi));
  g.push(jihoz(sirt(36, 4, (u, v) => { const k = ara(.094, 0, v), [x, z] = p((u - .5) * PI2 + Math.PI / 4, k), qir = Math.abs(Math.sin((u * 4 % 1) * Math.PI)); return [x, .064 + .03 * Math.sin(v * Math.PI / 2) - .01 * qir * Math.sin(v * Math.PI), z * 1.06]; }, (u, v) => [u * 4, 1 + v]), '#ffffff', M.doppi));
  g.forEach(o => q.push(o.rotateZ(qiya).rotateX(-.16).translate(0, .194, -.012)));
}
/** tur: 0 kokilli + doʻppi, 1 yoyilgan uzun soch, 2 orqaga turmaklangan; 3 erkak + doʻppi, 4 erkak doʻppisiz, 5 erkak, yon fariq */
export function boshShakli(tur) {
  const ayol = tur < 3, q = [], g = new SphereGeometry(1, 24, 18), p = g.attributes.position, v = new Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const past = silliq(0, -1, v.y), k = 1 - past * (ayol ? .27 : .19) * (1 - .25 * Math.max(0, v.z)); p.setXYZ(i, v.x * EX * k, v.y * EY + MY, v.z * EZ * (1 - past * .12)); } g.computeVertexNormals(); q.push(jihoz(g, TERI));
  // soch
  const chek = { 0: [.42, .3, -.35, -.75], 1: [.5, .1, -.9, -1.1], 2: [.5, .24, -.2, -.72], 3: [.4, .22, -.05, -.62], 4: [.56, .4, .02, -.62], 5: [.53, .42, .02, -.62] }[tur];
  q.push(jihoz(sirt(40, 11, (u, w) => {
    const b = (u - .5) * PI2, sx = Math.sin(b), cz = Math.cos(b), a = Math.abs(b) / Math.PI * 3, j = Math.min(2, Math.floor(a)); let ch = ara(chek[j], chek[j + 1], silliq(0, 1, a - j));
    if (tur < 2) ch += .2 * (1 - silliq(0, .32, Math.abs(sx))) * silliq(0, .4, cz); if (tur === 5) ch -= .1 * silliq(-.5, .5, sx) * silliq(0, .4, cz);
    const t = Math.acos(Math.max(-1, Math.min(.98, ch))) * (w < .85 ? w / .85 * .97 : ara(.97, 1, (w - .85) / .15)), y = Math.cos(t), h = Math.sin(t); let k = 1.07;
    if (tur >= 4) k += silliq(.18, .62, y) * (.07 + (tur === 5 ? .05 * sx + .03 * cz * h : .06 * silliq(-.1, .9, cz * h))); if (tur === 2) k += .02 * silliq(.2, 1, y); k = ara(k, .97, silliq(.86, 1, w));
    return [sx * h * EX * k * 1.02, y * EY * k + MY, cz * h * EZ * k - .004];
  }), SOCH));

  if (tur === 1) q.push(jihoz(sirt(26, 12, (u, w) => { const b = ara(.42, 1.58, u) * Math.PI, y = ara(.13, -.24, w), k = ara(.112, .118, w) + .008 * Math.sin(u * 30) * w; return [Math.sin(b) * k * ara(1, 1.12, w), y, Math.cos(b) * k * .92 - .012 - .02 * w]; }), SOCH), jihoz(shar(.1, 0, -.1, -.045, 1.05, 1.35, .72), SOCH));
  if (tur === 0) { for (const t of [-1, 1]) { for (let i = 0; i < 9; i++) q.push(jihoz(shar(.0235 - i * .0011, t * (.088 + .012 * Math.sin(i * .5)), .03 - i * .038, ara(-.01, .098, silliq(0, 5, i)), 1, 1.15, .9, 8), SOCH)); q.push(jihoz(shar(.013, t * .092, -.315, .1, 1, 1.5, 1, 8), ZAR, M.zar)); } }
  if (tur === 2) q.push(jihoz(shar(.062, 0, .1, -.135, 1.1, 1, .8, 14), SOCH), jihoz(new TorusGeometry(.05, .008, 6, 20).translate(0, .1, -.112), ZAR, M.zar));
  if (tur === 0) doppi(q, 0); if (tur === 3) doppi(q, .05);
  for (const t of [-1, 1]) {
    const x = .0395, y = .112, z = yuz(x, y); // koʻz
    q.push(jihoz(shar(.0142, t * x, y, z - .0035, 1.18, .74, .42, 10), '#fffaf4'), jihoz(shar(.0092, t * x, y, z + .0008, 1, 1, .4, 10), '#2a130d'));
    q.push(jihoz(sirt(8, 1, (u, w) => { const xx = ara(-.0185, .021, u) * t, b = .0085 * Math.sin(Math.min(1, u * 1.05) * Math.PI) + (u > .8 ? .002 : 0) + ara(-.0014, ayol ? .0032 : .0018, w) * (.4 + u); return [t * x + xx, y + b, yuz(x + Math.abs(xx) * (xx * t > 0 ? 1 : -1), y + b) + .0032]; }).toNonIndexed(), '#1a0c0a'));
    q.push(jihoz(sirt(8, 1, (u, w) => { const xx = ara(-.021, .026, u), b = .012 * Math.sin((u * .8 + .1) * Math.PI) + ara(-.0028, .0028, w) * (1.15 - u * .8); return [t * (x + xx), .134 + b, yuz(x + xx, .134 + b) + .0024]; }), SOCH));
    if (tur !== 1) { q.push(jihoz(shar(.019, t * EX * .985, .1, -.006, .42, 1.15, .72, 10), '#dc9b76')); if (ayol) q.push(jihoz(shar(.0085, t * EX * 1.02, .066, .004, 1, 1.9, 1, 8), ZAR, M.zar)); }
  }
  // burun
  q.push(jihoz(sirt(8, 8, (u, w) => { const b = (u - .5) * Math.PI, y = ara(.066, .118, w), h = .0215 * (1 - w) ** 1.15 * silliq(-.12, .12, w) + .003, e = ara(.0125, .005, w); return [Math.sin(b) * e, y, yuz(0, y) + Math.cos(b) * h - .002]; }), '#e4a37c'));
  return mergeGeometries(q.map(o => o.index ? o : tartib(o)));
}
const tartib = g => { g.setIndex([...Array(g.attributes.position.count).keys()]); return g; };
/** Lab: yopiq holatda ingichka, kuylaganda ochiladi */
export const OGʻIZ = new Vector3(0, .036, .0915);
const kul = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / .0225; p.setY(i, p.getY(i) + .0105 * x * x); } return g; };
export const ogʻizShakli = () => mergeGeometries([jihoz(kul(shar(.0235, 0, 0, 0, 1, .86, .3, 16)), '#bd4a52'), jihoz(kul(shar(.0165, 0, 0, .004, 1, .9, .24, 14)), '#4a0d18'), jihoz(kul(shar(.013, 0, .0075, .0056, 1, .42, .2, 10)), '#fff6ee')]);
/** Doira: bitta xorchining qoʻlida */
export const doira = () => mergeGeometries([jihoz(new CylinderGeometry(.19, .19, .008, 36).rotateX(Math.PI / 2), '#f0dcb8'), jihoz(new TorusGeometry(.19, .014, 8, 40), '#7a3a1a'), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => jihoz(new TorusGeometry(.011, .003, 5, 10).translate(Math.cos(i / 8 * PI2) * .168, Math.sin(i / 8 * PI2) * .168, -.02), ZAR, M.zar))]);
