// Bosh sahifadagi 3D sahna. Sayt uni faqat kuchi yetadigan qurilmada, matn chiqqandan keyin yuklaydi.
import { BoxGeometry, CanvasTexture, Color, DirectionalLight, DynamicDrawUsage, Euler, Group, HemisphereLight, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Quaternion, RepeatWrapping, Scene, SpotLight, SRGBColorSpace, Vector3, WebGLRenderer } from 'three';
import { boshShakli, notaShakli, OGʻIZ, ogʻizShakli, sirt, tanaShakli } from './xorchi.js';
import { chang, nur, parda } from './parda.js';

const ara = MathUtils.lerp, yur = MathUtils.damp, chek = MathUtils.clamp, silliq = MathUtils.smoothstep;
const EGRI = .042, ZINA = .44, NAVBAT = { soprano: 0, alt: 1.4, tenor: 2.6, bas: 3.9 };

/** Kim qayerda turadi. Keng ekranda ikki qator, tik ekranda har ovoz oʻz zinasida */
function joylash(xor, keng) {
  const R = keng ? [[['soprano', 'alt'], 0, 0], [['tenor', 'bas'], .92, ZINA]] : [[['soprano'], 0, 0], [['alt'], .8, ZINA], [['tenor'], 1.6, ZINA * 2], [['bas'], 2.4, ZINA * 3]], P = keng ? .69 : .72, oraliq = keng ? .3 : 0, zina = [];
  for (const [ovozlar, orqa, y] of R) {
    const q = ovozlar.flatMap(o => xor.filter(x => x.ovoz === o)), n = q.length, ch = ovozlar.length > 1 ? xor.filter(x => x.ovoz === ovozlar[0]).length : n, eni = (n - 1) * P + (ch < n ? oraliq : 0);
    q.forEach((x, i) => { x.x = i * P + (i >= ch ? oraliq : 0) - eni / 2; x.y = y; x.z = EGRI * x.x ** 2 - orqa; x.r = -Math.atan(2 * EGRI * x.x) * 1.25; }); if (y) zina.push([eni / 2 + .55, y, -orqa]);
  }
  return zina;
}
function zinapoya([X, y, z0], yogʻoch, oltin) {
  const g = new Group(), z = x => EGRI * x * x + z0, x = u => ara(-X, X, u), q = (f, m) => { const o = new Mesh(f, m); o.receiveShadow = o.castShadow = m === yogʻoch; g.add(o); };
  q(sirt(28, 1, (u, v) => [x(u), y, z(x(u)) + ara(.4, -.7, v)]), yogʻoch); q(sirt(28, 1, (u, v) => [x(u), ara(0, y, v), z(x(u)) + .4]), yogʻoch); q(sirt(28, 1, (u, v) => [x(u), ara(y - .05, y + .004, v), z(x(u)) + .408]), oltin);
  for (const s of [-1, 1]) q(sirt(1, 1, (u, v) => [s * X, ara(0, y, v), z(X) + ara(s * .55, -s * .55, u) - .15]), yogʻoch);
  return g;
}
function taxta() {
  const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = c.height = 512;
  for (let i = 0; i < 8; i++) { const t = 26 + (i * 37 % 11); k.fillStyle = `hsl(${344 + i % 3 * 5} 58% ${t * .72}%)`; k.fillRect(i * 64, 0, 64, 512); for (let j = 0; j < 26; j++) { k.fillStyle = `rgba(${j % 2 ? '255,190,170' : '20,0,6'},${.02 + Math.random() * .05})`; k.fillRect(i * 64 + Math.random() * 62, 0, 1 + Math.random() * 2, 512); } k.fillStyle = 'rgba(12,0,4,.85)'; k.fillRect(i * 64, 0, 2.500, 512); k.fillRect(i * 64, (i * 197) % 512, 64, 2.500); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.repeat.set(5, 3); t.anisotropy = 8; return t;
}

/**
 * joy — kanvas qoʻyiladigan element; xor — [{ ovoz, tur }]; hudud() — xor sigʻishi kerak boʻlgan toʻrtburchak (joy ichida, px)
 * majbur — dasturiy WebGLʼda ham ishlasin (sinov uchun); voz() — qurilma eplay olmasa chaqiriladi
 */
export async function sahna3d({ joy, xor, hudud, joylandi = () => {}, voz = () => {}, majbur = false }) {
  const telefon = matchMedia('(pointer:coarse)').matches, kanvas = document.createElement('canvas'), gl = kanvas.getContext('webgl2', { antialias: true, alpha: true, depth: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !majbur });
  if (!gl) throw new Error('WebGL2 yoʻq'); const R = new WebGLRenderer({ canvas: kanvas, context: gl });
  R.toneMapping = NeutralToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = PCFShadowMap; R.setClearColor('#2c0510'); let zich = Math.min(devicePixelRatio || 1, telefon ? 1.5 : 1.75); R.setPixelRatio(zich);
  const S = new Scene(), K = new PerspectiveCamera(24, 1, .5, 60), saf = new Group(), aks = new Group(); aks.scale.y = -1; S.add(saf, aks);

  // Yorugʻlik
  const bosh = new SpotLight('#fff1e2', 0, 0, .5, .75, 0); bosh.position.set(-3.4, 7.5, 9); bosh.target.position.set(0, .7, -.6); bosh.castShadow = true; bosh.shadow.mapSize.setScalar(telefon ? 1024 : 2048); bosh.shadow.camera.near = 4; bosh.shadow.camera.far = 20; bosh.shadow.bias = -.0004; bosh.shadow.normalBias = .02; bosh.shadow.radius = 2.2;
  const osmon = new HemisphereLight('#fff1ee', '#a3485c', 0), chet = new DirectionalLight('#ff9fb0', 0); chet.position.set(2.500, 4, -6); S.add(bosh, bosh.target, osmon, chet);

  // Xor
  const mt = new MeshStandardMaterial({ vertexColors: true, roughness: .72 }), mo = new MeshStandardMaterial({ color: '#6b1020', roughness: .5 }), ma = new MeshBasicMaterial({ vertexColors: true, color: '#8a5a62' }), N = xor.length;
  // instanceColor — yorugʻlik ulushi: kuylamayotganlar rangi bilan emas, bir tekis toʻq qizil soya boʻlib turadi
  for (const m of [mt, mo]) m.onBeforeCompile = g => {
    g.vertexShader = g.vertexShader.replace('#include <common>', '#include <common>\nvarying float vYor;').replace('#include <color_vertex>', '#include <color_vertex>\nvYor = instanceColor.r; vColor.rgb /= instanceColor.r;');
    g.fragmentShader = g.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vYor;').replace('#include <opaque_fragment>', 'float yl = dot(outgoingLight, vec3(.3, .6, .1)); outgoingLight = mix(vec3(.34, .02, .066) * (.2 + yl * .62), outgoingLight, min(vYor, 1.)) * max(1., vYor);\n#include <opaque_fragment>');
  };
  const mesh = (g, m, n, soya) => { const o = new InstancedMesh(g, m, n); o.instanceMatrix.setUsage(DynamicDrawUsage); o.setColorAt(0, new Color(1, 1, 1)); o.frustumCulled = false; o.castShadow = o.receiveShadow = soya; saf.add(o); return o; };
  const aksL = [], aksi = o => { const a = new InstancedMesh(o.geometry, ma, o.count); a.instanceMatrix = o.instanceMatrix; a.instanceColor = o.instanceColor; a.frustumCulled = false; aks.add(a); aksL.push(a); };
  const tana = mesh(tanaShakli(), mt, N, true), boshlar = [0, 1, 2, 3].map(t => { const n = xor.filter(x => x.tur === t).length; return n ? mesh(boshShakli(t), mt, n, true) : null; }), ogʻiz = mesh(ogʻizShakli(), mo, N, false), sanoq = [0, 0, 0, 0]; aksi(tana);
  xor = xor.map((x, i) => ({ ...x, i, h: sanoq[x.tur]++, boʻy: 1 + ((i * 37) % 11 - 5) * .009, f: i * 1.7, yor: .1, kuy: 0, yaw: 0, pit: 0, taʼzim: 0 }));

  // Pol, zinapoya, pardalar, nurlar
  const yogʻoch = new MeshStandardMaterial({ color: '#5a0c22', roughness: .55 }), oltin = new MeshStandardMaterial({ color: '#ffb84d', roughness: .4, emissive: '#7a4a10', emissiveIntensity: .8 });
  const pol = new Mesh(new PlaneGeometry(40, 24).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map: taxta(), roughness: .8, transparent: true, opacity: .8 })); pol.receiveShadow = true; pol.renderOrder = 1; S.add(pol); let zinalar = [];
  const PZ = 1.75, OZ = -4.6, chapP = parda({ en: 8, boʻy: 8, tomon: -1 }), ongP = parda({ en: 8, boʻy: 8, tomon: 1 }), orqa = parda({ en: 10, boʻy: 10, tomon: 0, burma: 26, rang: '#8a1034', zich: 420 }); chapP.position.z = PZ; ongP.position.z = PZ + .06; orqa.position.z = OZ; S.add(chapP, ongP, orqa);
  const OV = ['soprano', 'alt', 'tenor', 'bas'], nurlar = OV.map(o => { const n = nur(11, 1.15); n.ovoz = o; n.nishon = new Vector3(); S.add(n); return n; }), zarra = chang(telefon ? 70 : 150, [10, 6, 5], 60); zarra.position.z = -.5; S.add(zarra);

  // Notalar
  const notalar = new InstancedMesh(notaShakli(), new MeshStandardMaterial({ vertexColors: true, roughness: .35, emissive: '#a8620e', emissiveIntensity: .7 }), 28), nq = Array.from({ length: 28 }, () => ({ t: 9 })); notalar.frustumCulled = false; notalar.instanceMatrix.setUsage(DynamicDrawUsage); S.add(notalar); let nk = 0;

  // ── Kamera: xor aynan `hudud` ichiga sigʻadi ──
  let W = 1, H = 1, keng = null, uzoq = 10, qiya = .12; const C = new Vector3(), v = new Vector3(), quti = {};
  const px = p => { v.copy(p).project(K); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
  const chegara = (l, joyi) => { let a = [1e9, 1e9, -1e9, -1e9]; for (const x of l) for (const p of [[-.36, -.02, .3], [.36, -.02, .3], [-.2, 1.78 * x.boʻy, 0], [.2, 1.78 * x.boʻy, 0]]) { const [X, Y] = px(new Vector3(x.x + p[0], x.y + p[1] - (joyi && p[1] < 0 && !x.y ? .12 : 0), x.z + p[2])); a = [Math.min(a[0], X), Math.min(a[1], Y), Math.max(a[2], X), Math.max(a[3], Y)]; } return a; };
  const tekis = (nx, ny, z) => { v.set(nx, ny, .5).unproject(K).sub(K.position); const t = (z - K.position.z) / v.z; return new Vector3().copy(K.position).addScaledVector(v, t); };
  const qoʻy = (x = 0, y = 0, d = uzoq) => { K.position.set(C.x + x, C.y + Math.sin(qiya) * d + y, C.z + Math.cos(qiya) * d); K.lookAt(C); K.updateMatrixWorld(); };
  function moslash() {
    W = joy.clientWidth; H = joy.clientHeight; if (!W || !H) return; const h = hudud(), k = h.w / h.h > 1.55; R.setSize(W, H); K.aspect = W / H;
    if (k !== keng) { keng = k; zinalar.forEach(z => { saf.remove(z); z.children.forEach(c => c.geometry.dispose()); }); zinalar = joylash(xor, keng).map(z => { const a = zinapoya(z, yogʻoch, oltin); saf.add(a); return a; }); }
    aksL.forEach(a => { a.count = xor.filter(x => !x.y).length; }); // polda faqat oldingi qator aks etadi
    qiya = keng ? .115 : .15; C.set(0, keng ? 1.05 : 1.5, keng ? -.3 : -1); K.clearViewOffset(); K.updateProjectionMatrix(); uzoq = 12; let a;
    for (let i = 0; i < 8; i++) { qoʻy(); a = chegara(xor, true); uzoq *= Math.max((a[2] - a[0]) / h.w, (a[3] - a[1]) / h.h); } qoʻy(); a = chegara(xor, true);
    K.setViewOffset(W, H, (a[0] + a[2]) / 2 - (h.x + h.w / 2), a[3] - (h.y + h.h), W, H); qoʻy();
    for (const [p, z] of [[chapP, PZ], [ongP, PZ], [orqa, OZ]]) { const A = tekis(-1, 1, z), B = tekis(1, 1, z); p.material.uniforms.en.value = Math.max(-A.x, B.x) * (z === OZ ? 1.25 : 1.06); p.material.uniforms.boy.value = Math.max(A.y, 3) + .6; }
    const tepa = tekis(0, 1, -1).y; for (const n of nurlar) { const l = xor.filter(x => x.ovoz === n.ovoz); n.nishon.set(l.reduce((s, x) => s + x.x, 0) / l.length, l[0].y + .9, l.reduce((s, x) => s + x.z, 0) / l.length); n.position.set(keng ? n.nishon.x * (l[0].y ? .35 : 1.5) : (OV.indexOf(n.ovoz) - 1.5) * 1.5, tepa + 1, -2.6); const u = n.position.distanceTo(n.nishon) * 1.5; n.scale.set(1, u / 11, 1); n.scale.x = n.scale.z = keng ? 1.25 * u / 9 : 1.5; }
    zarra.material.uniforms.olcham.value = 26 * zich * H / 800 * (uzoq / 10); zarra.material.uniforms.boy.value = Math.max(4, tepa);
    for (const o of OV) { const q = chegara(xor.filter(x => x.ovoz === o)); quti[o] = { x: q[0], y: q[1], w: q[2] - q[0], h: q[3] - q[1] }; } joylandi(quti);
  }

  // ── Holat ──
  let yoniq = new Set(), ochiq = 0, ochM = 0, ustida = null, varaq = 0, varaqN = 0, urish = 0, vaqt = 0, tirik = false, tin = false, koʻr = true, oldin = 0, harakatda = 0, yopilgan = false; const sichq = { x: 0, y: .1, bor: 0 }, kam = { x: 0, y: 0 };
  const M = new Matrix4(), M2 = new Matrix4(), Q = new Quaternion(), E = new Euler(), P = new Vector3(), B = new Vector3(1, 1, 1), rang = new Color(), nigoh = new Vector3(), BOʻYIN = new Vector3(0, 1.3, 0);
  function kadr(dt, chiz = true) {
    vaqt += dt; ochiq = yur(ochiq, ochM, 1.55, dt); if (ochM && ochiq > .995) ochiq = 1; varaq = yur(varaq, varaqN, 6, dt); urish = Math.max(0, urish - dt * 1.6); const oq = silliq(ochiq, .12, .8), n = yoniq.size;
    kam.x = yur(kam.x, sichq.x * .55 + Math.sin(vaqt * .16) * .1, 2.2, dt); kam.y = yur(kam.y, sichq.y * .22, 2.2, dt); qoʻy(kam.x, kam.y + varaq * 1.5, uzoq * (1 + .1 * (1 - silliq(ochiq, 0, 1)) - varaq * .16));
    bosh.intensity = 3.9 * ara(.3, 1, oq); osmon.intensity = 1.75 * ara(.4, 1, oq); chet.intensity = 2.1 * oq;
    nigoh.set(kam.x * .6 + sichq.x * 3.2 * sichq.bor, 1.6 + sichq.y * 2 * sichq.bor, 5.5);
    for (const x of xor) {
      const s = yoniq.has(x.ovoz), f = NAVBAT[x.ovoz]; x.yor = yur(x.yor, (n ? (s ? 1.06 : .1) : ustida && ustida !== x.ovoz ? .55 : 1) * ara(.05, 1, oq), 5, dt); x.kuy = yur(x.kuy, s ? 1 : 0, s ? 7 : 5, dt); x.taʼzim = Math.max(0, x.taʼzim - dt / 1.7);
      const t = x.taʼzim ? Math.sin(Math.min(1, (1 - x.taʼzim) * 1.02) * Math.PI) ** .8 * .62 : 0, teb = Math.sin(vaqt * 1.65 + f * .3 + x.x * .25) * (.006 + .034 * x.kuy), naf = 1 + Math.sin(vaqt * 1.3 + x.f) * .004 + x.kuy * urish * .02;
      M.compose(P.set(x.x, x.y, x.z), Q.setFromEuler(E.set(t * .5, x.r, teb, 'YXZ')), B.set(x.boʻy, x.boʻy * naf, x.boʻy)); tana.setMatrixAt(x.i, M);
      const dx = nigoh.x - x.x, dy = nigoh.y - x.y - 1.5, dz = nigoh.z - x.z; x.yaw = yur(x.yaw, chek(Math.atan2(dx, dz) - x.r, -.65, .65) + Math.sin(vaqt * .37 + x.f) * .05, 4 + (x.i % 5) * .5, dt); x.pit = yur(x.pit, chek(-Math.atan2(dy, Math.hypot(dx, dz)), -.35, .35) - x.kuy * .07 + t * .6, 5, dt);
      M2.compose(BOʻYIN, Q.setFromEuler(E.set(x.pit, x.yaw, -teb * 1.4 + Math.sin(vaqt * .53 + x.f * 2) * .02, 'YXZ')), B.set(1, 1, 1)); M.multiply(M2); boshlar[x.tur].setMatrixAt(x.h, M);
      const o = x.kuy * (.62 + .3 * Math.sin(vaqt * 3.1 + x.f) + .35 * urish); M2.makeScale(1.05 - .35 * o, 1.1 * o + .001, 1).setPosition(OGʻIZ); M.multiply(M2); ogʻiz.setMatrixAt(x.i, M);
      rang.setScalar(chek(x.yor, .02, 1.06)); tana.setColorAt(x.i, rang); boshlar[x.tur].setColorAt(x.h, rang); ogʻiz.setColorAt(x.i, rang);
    }
    for (const o of [tana, ogʻiz, ...boshlar]) if (o) { o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; }
    for (const q of nurlar) { const u = q.material.uniforms, s = yoniq.has(q.ovoz); u.kuch.value = yur(u.kuch.value, (n ? (s ? (keng ? .95 : .62) + urish * .2 : .03) : ustida === q.ovoz ? .7 : keng ? .55 : .24) * oq, 4.5, dt); u.vaqt.value = vaqt; const e = n ? .12 : .4; q.qara(P.copy(q.nishon).add(v.set(Math.sin(vaqt * .4 + NAVBAT[q.ovoz]) * e, 0, 0))); }
    for (const p of [chapP, ongP]) { p.material.uniforms.ochiq.value = ochiq; p.material.uniforms.vaqt.value = vaqt; p.material.uniforms.nur.value = ara(1.15, .8, ochiq); } orqa.material.uniforms.vaqt.value = vaqt * .3; orqa.material.uniforms.nur.value = ara(.3, n ? .7 : .95, oq); zarra.material.uniforms.vaqt.value = vaqt; zarra.material.uniforms.kuch.value = oq * (1 + n * .2);
    nq.forEach((a, i) => { a.t += dt; const k = a.t / 2.9; if (k >= 1) return notalar.setMatrixAt(i, M.makeScale(0, 0, 0)); const s = silliq(k, 0, .14) * (1 - silliq(k, .68, 1)) * a.s; M.compose(P.set(a.x + a.dx * k + Math.sin(k * 5 + a.f) * .14, a.y + k * 2.5, a.z + k * .6), Q.setFromEuler(E.set(0, Math.sin(k * 6 + a.f) * .9, Math.sin(k * 4 + a.f) * .25)), B.setScalar(s)); notalar.setMatrixAt(i, M); }); notalar.instanceMatrix.needsUpdate = true;
    if (chiz) R.render(S, K);
  }

  // ── Kadrlar: koʻrinmaganda toʻxtaydi, sokin paytda 30 kadr; qurilma qiynalsa sifat pasayadi, eplay olmasa chizmaga qaytadi ──
  let daraja = 0, jami = 0, son = 0, avval = 0, boshi = Infinity; const TOʻLIQ = zich;
  const sifat = (z, soya) => { zich = z; bosh.castShadow = soya; R.setPixelRatio(z); R.setSize(W, H); };
  function oʻlcha(ms) {
    if (majbur || daraja < 0 || performance.now() - boshi < 1200) return; jami += Math.min(ms, 250); if (++son < 45 && (jami < 1500 || son < 6)) return; const oʻrta = jami / son; jami = son = 0; if (oʻrta < 24) return;
    if (daraja === 0) sifat(Math.min(TOʻLIQ, 1), true);
    else if (oʻrta > avval * .9 && oʻrta < 38) { daraja = -1; return sifat(TOʻLIQ, true); } // sifat yordam bermadi: telefon kam quvvat rejimida 30 kadr beryapti, bu yetarli
    else if (daraja === 1) sifat(Math.min(TOʻLIQ, .8), false); else if (oʻrta > 38) { voz(); return api.yech(); } else { daraja = -1; return; }
    avval = oʻrta; daraja++;
  }
  let avvalgi = false; const halqa = t => {
    if (!tirik) return; requestAnimationFrame(halqa); const faol = yoniq.size || t < harakatda || ochiq < .99 && ochM || nq.some(a => a.t < 2.9); if (!faol && t - oldin < 31) return;
    const ms = t - oldin; oldin = t; if (faol && avvalgi) oʻlcha(ms); avvalgi = faol; kadr(Math.min(.05, ms / 1000));
  };
  const yurgiz = () => { const k = koʻr && !document.hidden && !yopilgan && !tin; if (k && !tirik) { tirik = true; oldin = performance.now(); requestAnimationFrame(halqa); } else if (!k) tirik = false; };
  const kuz = new IntersectionObserver(([x]) => { koʻr = x.isIntersecting; yurgiz(); }), oʻl = new ResizeObserver(() => { if (!yopilgan) { moslash(); if (!tirik && koʻr) kadr(0); } });
  const uygʻot = () => { harakatda = performance.now() + 4000; }, qara = e => { const r = joy.getBoundingClientRect(); sichq.x = chek((e.clientX - r.left) / r.width * 2 - 1, -1, 1); sichq.y = chek(1 - (e.clientY - r.top) / r.height * 2, -1, 1); sichq.bor = 1; uygʻot(); };
  const yoʻqoldi = e => { e.preventDefault(); voz(); api.yech(); }; kanvas.addEventListener('webglcontextlost', yoʻqoldi); addEventListener('pointermove', qara, { passive: true }); addEventListener('pointerdown', qara, { passive: true }); document.addEventListener('visibilitychange', yurgiz);

  const api = {
    /** Pardani ochadi; darrov = true boʻlsa ochiq holatdan boshlanadi */
    och(darrov) { ochM = 1; boshi = performance.now(); if (darrov) ochiq = 1; uygʻot(); },
    kuylasin(oʻ) { const old = yoniq; yoniq = new Set(oʻ); if (old.size && !yoniq.size) xor.forEach(x => { if (old.has(x.ovoz)) x.taʼzim = 1; }); harakatda = performance.now() + 2600; },
    nota(o) { urish = 1; for (const w of o ? [o] : yoniq) { const l = xor.filter(x => x.ovoz === w); for (let i = 0; i < 2; i++) { const x = l[Math.random() * l.length | 0]; Object.assign(nq[nk++ % 28], { t: -i * .28, x: x.x, y: x.y + 1.75, z: x.z + .3, dx: (Math.random() - .5) * 1.3, f: Math.random() * 6, s: .8 + Math.random() * .45 }); } } },
    ustida(o) { ustida = o; uygʻot(); }, varaq(k) { varaqN = k; if (Math.abs(varaq - k) > .01) harakatda = Math.max(harakatda, performance.now() + 700); }, moslash,
    oʻlchov: () => ({ chaqiriq: R.info.render.calls, uchburchak: R.info.render.triangles, zich, daraja, ochiq, oʻrta: Math.round(avval) }), kadr, tinch(k) { tin = k; yurgiz(); }, // sinovda kadrlar qoʻlda yuritiladi
   
    yech() { if (yopilgan) return; yopilgan = true; tirik = false; kuz.disconnect(); oʻl.disconnect(); removeEventListener('pointermove', qara); removeEventListener('pointerdown', qara); document.removeEventListener('visibilitychange', yurgiz); S.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); }); R.dispose(); kanvas.remove(); },
  };
  joy.append(kanvas); moslash(); await R.compileAsync(S, K); kadr(0); kuz.observe(joy); oʻl.observe(joy); yurgiz(); return api;
}
