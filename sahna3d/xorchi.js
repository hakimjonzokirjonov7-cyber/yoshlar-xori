// Xorchi: qoʻgʻirchoqqa oʻxshash 3D shakl. Sayt chizmasidagi ranglar, haqiqiy odamlar emas.
import { BoxGeometry, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Matrix4, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TERI = '#f2bd9f', OQ = '#fffafa', QIZIL = '#a3133a', OLTIN = '#ffbf5e', SOCH = ['#2b0f0c', '#1d0d10', '#3a1a12', '#24100f'];
const silliq = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, ara = (a, b, t) => a + (b - a) * t;

/** Hamma nuqtaga bitta rang. Kerak boʻlsa f(nuqta) rangni oʻzgartiradi */
function boʻya(g, rang, f) {
  const p = g.attributes.position, a = new Float32Array(p.count * 3), c = new Color(rang), k = new Color(), v = new Vector3();
  for (let i = 0; i < p.count; i++) { k.copy(c); if (f) f(k, v.fromBufferAttribute(p, i)); k.toArray(a, i * 3); }
  g.setAttribute('color', new Float32BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g;
}
/** Parametrli sirt: f(u, v) → [x, y, z] */
export function sirt(nu, nv, f, teskari) {
  const p = [], ix = [], g = new BufferGeometry();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(...f(i / nu, j / nv));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(...(teskari ? [a, c, b, b, c, d] : [a, b, c, b, d, c])); }
  g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

// Libos: pastga kengayadi, etagida taxlamalar
const KESIM = [[0, .335], [.05, .335], [.3, .285], [.6, .238], [.9, .212], [1.06, .208], [1.15, .185], [1.22, .13], [1.27, .075], [1.32, .062]];
const radius = y => { let i = 1; while (i < KESIM.length - 1 && KESIM[i][0] < y) i++; const [a, b] = [KESIM[i - 1], KESIM[i]]; return ara(a[1], b[1], silliq(a[0], b[0], y)); };
/** burchak 0 — old tomon */
const tana = (b, y, ust = 0) => { const r = radius(y) * (1 + (.085 * Math.cos(b * 9) + .03 * Math.cos(b * 18 + 1)) * (1 - silliq(.1, .95, y))) + ust; return [Math.sin(b) * r * 1.1, y, Math.cos(b) * r * .84]; };

export function tanaShakli() {
  const q = [boʻya(sirt(54, 16, (u, v) => tana((u * 2 - 1) * Math.PI, v * 1.32)), OQ, (c, p) => c.multiplyScalar(ara(.86, 1, silliq(0, .5, p.y))))];
  for (const s of [-1, 1]) {
    // yoqa: yelkadan koʻkrakka tushadigan lenta
    q.push(boʻya(sirt(3, 14, (u, v) => { const y = ara(1.268, .985, v), b = s * ara(1.05, .03, v ** .85); return tana(b + s * (u - .5) * ara(.75, .3, v), y - (u - .5) * .05, .014); }, s > 0), QIZIL));
    // yeng: yelkadan qoʻlga, uchi keng
    const A = [s * .185, 1.13, 0], B = [s * .37, .86, .07], C = [s * .12, .83, .25], mk = t => A.map((a, i) => (1 - t) ** 2 * a + 2 * t * (1 - t) * B[i] + t * t * C[i]);
    q.push(boʻya(sirt(12, 9, (u, v) => {
      const o = new Vector3(...mk(v)), t = new Vector3(...mk(Math.min(1, v + .02))).sub(new Vector3(...mk(Math.max(0, v - .02)))).normalize(), n = new Vector3(0, 0, 1).cross(t).normalize(), m = t.clone().cross(n), b = u * Math.PI * 2, r = v > .97 ? .035 : ara(.088, .092, v) - .016 * Math.sin(v * Math.PI);
      return o.addScaledVector(n, Math.cos(b) * r).addScaledVector(m, Math.sin(b) * r).toArray();
    }), OQ, (c, p) => c.multiplyScalar(.965)));
    q.push(boʻya(new SphereGeometry(.043, 10, 8).translate(s * .12, .85, .285), TERI));
    // oltin jild: ochiq kitob
    q.push(boʻya(new BoxGeometry(.165, .235, .014).translate(s * .0825, 0, 0).rotateY(-s * .2).rotateX(.16).translate(0, .885, .33), OLTIN, c => c.multiplyScalar(s < 0 ? 1.12 : 1.25)));
    q.push(boʻya(new BoxGeometry(.15, .215, .01).translate(s * .078, .004, -.012).rotateY(-s * .2).rotateX(.16).translate(0, .885, .33), '#fff4e0'));
  }
  q.push(boʻya(new BoxGeometry(.014, .238, .016).rotateX(.16).translate(0, .885, .333), '#a86f1c'));
  return mergeGeometries(q);
}

const BY = .215, BR = .172; // bosh markazi (boʻyin tagidan) va radiusi
/** Soch: shar, yuz tomoni bosh ichiga yashirinadi */
function soch(tur) {
  const chegara = { 0: [.5, .18, -.12, -.6], 1: [.42, .02, -.5, -.95], 2: [.44, .16, -.12, -.6], 3: [.46, .14, -.1, -.62] }[tur], g = new SphereGeometry(1, 38, 26), p = g.attributes.position, v = new Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const a = Math.abs(Math.atan2(v.x, v.z)) / Math.PI, k = a * 3, j = Math.min(2, Math.floor(k));
    let ch = ara(chegara[j], chegara[j + 1], silliq(0, 1, k - j)); if (tur === 2) ch -= .1 * silliq(-.2, .5, v.x) * (1 - a); if (tur === 1 && a < .2) ch += .1 * (1 - Math.abs(v.x) * 3);
    let r = BR * ara(.88, 1.1, silliq(ch - .06, ch + .06, v.y)); if (v.y > .3 && (tur === 0 || tur === 2)) r += BR * .1 * silliq(.3, .9, v.y); if (tur === 2) r += BR * .07 * silliq(0, .7, v.y) * v.x;
    p.setXYZ(i, v.x * r, v.y * r * 1.08 + BY, v.z * r);
  }
  g.computeVertexNormals(); const q = [boʻya(g, SOCH[tur])];
  if (tur === 1) q.push(boʻya(sirt(20, 10, (u, w) => { const b = ara(.36, 1.64, u) * Math.PI, y = ara(.3, -.12, w), r = ara(.186, .2, Math.sin(w * 2.6)) - .05 * silliq(.8, 1, w); return [Math.sin(b) * r * .98, y, Math.cos(b) * r * .8 - .012]; }, false), SOCH[1]), boʻya(new SphereGeometry(.15, 14, 8).scale(1, .5, .6).translate(0, -.05, -.075), SOCH[1]));
  if (tur === 3) q.push(boʻya(new SphereGeometry(.085, 14, 10).scale(1, .9, 1).translate(0, BY + BR * 1.08 + .05, -.02), SOCH[3]));
  return q;
}
/** Bosh: markaz — boʻyin tagi, shuning uchun u oʻz oʻqida buriladi */
export function boshShakli(tur) {
  const z = (x, y) => Math.sqrt(Math.max(0, 1 - (x / BR) ** 2 - ((y - BY) / BR / 1.06) ** 2)) * BR, q = [boʻya(new CylinderGeometry(.056, .062, .14, 12, 1, true).translate(0, .03, 0), '#dc9d80'), boʻya(new SphereGeometry(BR, 24, 18).scale(1, 1.06, 1).translate(0, BY, 0), TERI)];
  for (const s of [-1, 1]) {
    q.push(boʻya(new SphereGeometry(.0185, 10, 8).scale(1, 1.25, .5).translate(s * .062, .232, z(.062, .232) - .001), '#2b0f0c'), boʻya(new SphereGeometry(.0058, 6, 5).translate(s * .062 + .006, .241, z(.062, .241) + .008), '#ffffff'),
      boʻya(new BoxGeometry(.046, .009, .012).rotateZ(-s * .12).translate(s * .062, .278, z(.062, .278) - .002), SOCH[tur]), boʻya(new SphereGeometry(.03, 10, 6).scale(1, .72, .22).translate(s * .1, .178, z(.1, .178) - .004), '#f0a792'));
    if (tur !== 1) q.push(boʻya(new SphereGeometry(.032, 10, 8).scale(.5, 1, .8).translate(s * BR * .985, .208, -.004), '#e6a88a'));
  }
  q.push(boʻya(new TorusGeometry(.046, .0052, 5, 12, 1.5).rotateZ(-Math.PI / 2 - .75).translate(0, .178, 0).rotateX(.05).translate(0, 0, z(0, .137) - .004), '#8a2a34'));
  q.push(boʻya(new SphereGeometry(.019, 10, 8).scale(1, .85, .9).translate(0, .196, BR + .003), '#e6a88a'), ...soch(tur));
  return mergeGeometries(q);
}
export const OGʻIZ = new Vector3(0, .137, Math.sqrt(1 - ((.137 - BY) / BR / 1.06) ** 2) * BR - .002);
export const ogʻizShakli = () => new SphereGeometry(.034, 14, 10).scale(1, 1, .3);

/** Oltin nota: xorchilar ustidan uchadi */
export function notaShakli() {
  const o = [new SphereGeometry(.07, 12, 8).applyMatrix4(new Matrix4().makeScale(1.25, .85, .5)).rotateZ(.35), new BoxGeometry(.022, .36, .022).translate(.074, .19, 0), new BoxGeometry(.13, .05, .02).rotateZ(-.5).translate(.125, .335, 0)];
  o.forEach(g => boʻya(g, OLTIN)); return mergeGeometries(o);
}
