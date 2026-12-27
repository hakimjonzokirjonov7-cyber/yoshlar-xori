// Bosh sahifadagi 3D sahna: oʻzbek xori va ulkan atlas. Sayt uni faqat kuchi yetadigan qurilmada, matn chiqqandan keyin yuklaydi.
import { BufferGeometry, DirectionalLight, Float32BufferAttribute, Group, HemisphereLight, MathUtils, Matrix4, Mesh, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial, SpotLight, Vector3, WebGLRenderer } from 'three';
import { iz, odam, toʻplam } from './odam.js';
import { XONANDALAR } from './xonandalar.js';

const yur = MathUtils.damp, chek = MathUtils.clamp, silliq = MathUtils.smoothstep, ara = MathUtils.lerp;
const OV = ['soprano', 'alt', 'tenor', 'bas'], ZARB = .475, EGRI = .03;

/** 17 xonanda: 5 soprano, 4 alt, 4 tenor (birinchisi doirachi), 4 bas. boʻy — metrda, poyabzal (etak) tagidan bosh kiyim tepasigacha: baland qalpoq va patli saukele ham kiradi */
const BOʻY = [1.704, 1.674, 1.728, 1.695, 1.899, 1.669, 1.666, 1.693, 1.686, 1.815, 1.835, 1.864, 1.837, 1.837, 1.864, 1.834, 1.84];
export const XORCHILAR = XONANDALAR.map((x, i) => ({ ...x, boʻy: BOʻY[i], ayol: i < 9, doira: i === 9 }));

/** Keng ekranda ikki qator, tik ekranda toʻrt qator; qatorlar ozgina egri, oraliqlar har xil: saf emas, davra */
function joylash(xor, keng, tik = 0) { // tik: 0–1, choʻzinchoq ekranda qatorlar zinasi balandroq
  const Q = keng ? [[['soprano', 'alt'], 0, 0], [['tenor', 'bas'], .95, .4]] : [[['soprano'], 0, 0], [['alt'], .82, .42 + tik * .13], [['tenor'], 1.62, .82 + tik * .26], [['bas'], 2.42, 1.24 + tik * .40]], P = keng ? .63 : .64 - tik * .02, tosh = keng ? .26 : 0, zina = [];
  Q.forEach(([o, orqa, y], k) => {
    const q = o.flatMap(w => xor.filter(x => x.ovoz === w)), ch = o.length > 1 ? xor.filter(x => x.ovoz === o[0]).length : q.length, en = (q.length - 1) * P + (ch < q.length ? tosh : 0);
    q.forEach((x, i) => { const t = Math.sin(i * 2.4 + k * 1.7); x.x = i * P + (i >= ch ? tosh : 0) - en / 2 + t * .035; x.y = y; x.z = EGRI * x.x ** 2 * (keng ? 1.6 : 1) - orqa + (y ? 0 : Math.cos(i * 1.9) * .09); x.r = -x.x * .075 + t * .07; });
    if (y) zina.push([en / 2 + .5, y, -orqa]);
  }); return zina;
}
function supa([X, y, z0], tosh, zar) {
  const g = new Group(), n = 40, qir = m => { const p = [], ix = []; for (let i = 0; i <= n; i++) { const x = ara(-X, X, i / n), e = 1 - ((Math.abs(x) / X) ** 10) * .5, z = EGRI * x * x + z0; p.push(...m(x, z, e)); } const k = p.length / 3 / (n + 1); for (let i = 0; i < n; i++) for (let j = 0; j < k - 1; j++) { const a = i * k + j; ix.push(a, a + k, a + 1, a + 1, a + k, a + k + 1); } const f = new BufferGeometry(); f.setAttribute('position', new Float32BufferAttribute(p, 3)); f.setIndex(ix); f.computeVertexNormals(); return f; };
  const a = new Mesh(qir((x, z, e) => [x, 0, z + .42 * e, x, y - .02, z + .42 * e, x, y, z + .4 * e, x, y, z - .6]), tosh), b = new Mesh(qir((x, z, e) => [x, y - .034, z + .424 * e, x, y - .014, z + .424 * e]), zar); a.castShadow = a.receiveShadow = true; g.add(a, b); return g;
}

/** Supa oldi — taxlangan ogʻir mato (haqiqiy sahnalardagidek), usti — toʻq gilam */
function supaMato(m) {
  m.onBeforeCompile = g => {
    g.vertexShader = g.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vJ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvJ=position;');
    g.fragmentShader = g.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vJ; float sh1(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }').replace('#include <opaque_fragment>', `{ float old=smoothstep(.35,.75,normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))).z); float f=vJ.x*34.+1.3*sin(vJ.x*3.1), h=sin(f+.5*sin(f)), yo=.5-.5*cos(f+.6);
      outgoingLight*=mix(.80+.10*sh1(floor(vJ.xz*170.)),(.22+.55*yo)*mix(.62,1.,smoothstep(-1.,.4,h))*mix(.42,1.,smoothstep(0.,.34,vJ.y)),old); }\n#include <opaque_fragment>`);
  }; return m;
}

/**
 * joy — 3D kanvas joyi (sarlavha ustida), fon — uning ortidagi atlas (web/atlas.js); hudud() — xor sigʻadigan toʻrtburchak (px)
 * majbur — dasturiy WebGLʼda ham ishlasin (sinov); voz() — qurilma eplay olmasa chaqiriladi
 */
export async function sahna3d({ joy, fon, hudud, joylandi = () => {}, voz = () => {}, majbur = false, xorchilar = XORCHILAR, tartib = joylash }) {
  const telefon = matchMedia('(pointer:coarse)').matches, kanvas = document.createElement('canvas'), gl = kanvas.getContext('webgl2', { antialias: true, alpha: true, depth: true, premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !majbur });
  if (!gl) throw new Error('WebGL2 yoʻq'); const R = new WebGLRenderer({ canvas: kanvas, context: gl, alpha: true });
  R.toneMapping = NeutralToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = PCFShadowMap; R.setClearColor(0, 0); let zich = Math.min(devicePixelRatio || 1, telefon ? 1.6 : 1.75); R.setPixelRatio(zich);
  const S = new Scene(), C = new PerspectiveCamera(20, 1, .5, 60), saf = new Group(); S.add(saf);

  // Yorugʻlik: old-chapdan katta iliq, orqadan ikki rangli chet yorugʻlik
  const bosh = new SpotLight('#fff0de', 0, 0, .5, .8, 0); bosh.position.set(-4, 6.5, 9); bosh.target.position.set(0, .8, -.6); bosh.castShadow = true; bosh.shadow.mapSize.setScalar(telefon ? 1024 : 2048); bosh.shadow.camera.near = 4; bosh.shadow.camera.far = 20; bosh.shadow.bias = -.0004; bosh.shadow.normalBias = .012; bosh.shadow.radius = 3;
  const osmon = new HemisphereLight('#e9fbff', '#2a6b6c', 0), ch1 = new DirectionalLight('#ffc46a', 0), ch2 = new DirectionalLight('#54f0e0', 0); ch1.position.set(5, 3.4, -5); ch2.position.set(-5, 3, -5); S.add(bosh, bosh.target, osmon, ch1, ch2);

  // Xonandalar
  const kichik = telefon || Math.max(screen.width, screen.height) * Math.min(devicePixelRatio || 1, 2) < 1500, surat = await toʻplam(new URL(kichik ? './rasm/xonandalar-kichik.webp' : './rasm/xonandalar.webp', import.meta.url).href), xor = xorchilar.map((x, i) => ({ ...x, i, f: i * 1.7, yor: 0, kuy: 0, yaw: 0, pit: 0, salom: 0, och: 0, pirpK: 1 + i * .83 % 4.1, ...odam(x, surat, kichik), iz: iz(x.ayol ? .86 : .92, x.ayol) }));
  for (const x of xor) saf.add(x.o, x.iz);

  // Supa va soya
  const tosh = supaMato(new MeshStandardMaterial({ color: '#0a4d52', roughness: .82 })), zar = new MeshStandardMaterial({ color: '#a9762a', roughness: .42, metalness: .35, emissive: '#3a2404', emissiveIntensity: .5 }), pol = new Mesh(new PlaneGeometry(40, 24).rotateX(-Math.PI / 2), new ShadowMaterial({ color: '#00181b', opacity: .55 })); pol.receiveShadow = true; S.add(pol); let zinalar = [];

  // ── Kamera: xor aynan `hudud` ichiga sigʻadi ──
  let W = 1, H = 1, keng = null, tik = 0, uzoq = 10, qiya = .1; const nq = new Vector3(), v = new Vector3(), quti = {};
  const chegara = l => { let a = [1e9, 1e9, -1e9, -1e9]; for (const x of l) for (const p of [[-.5 * x.en * x.boʻy, 0, 0], [.5 * x.en * x.boʻy, 0, 0], [-.13, x.boʻy, 0], [.13, x.boʻy, 0]]) { v.set(x.x + p[0], x.y + p[1], x.z + p[2]).project(C); const X = (v.x + 1) / 2 * W, Y = (1 - v.y) / 2 * H; a = [Math.min(a[0], X), Math.min(a[1], Y), Math.max(a[2], X), Math.max(a[3], Y)]; } return a; };
  const qoʻy = (x = 0, y = 0, d = uzoq) => { C.position.set(nq.x + x, nq.y + Math.sin(qiya) * d + y, nq.z + Math.cos(qiya) * d); C.lookAt(nq); C.updateMatrixWorld(); };
  function moslash() {
    W = joy.clientWidth; H = joy.clientHeight; if (!W || !H) return; const h = hudud(), k = h.w / h.h > 1.35, t = k ? 0 : Math.round(chek((.94 - h.w / h.h) / .12, 0, 1) * 4) / 4; R.setSize(W, H); C.aspect = W / H; fon?.olcham(W, H, Math.min(zich, .8));
    if (k !== keng || t !== tik) { keng = k; tik = t; zinalar.forEach(z => { saf.remove(z); z.children.forEach(c => c.geometry.dispose()); }); zinalar = tartib(xor, keng, tik).map(z => { const a = supa(z, tosh, zar); saf.add(a); return a; }); for (const x of xor) { x.o.position.set(x.x, x.y, x.z); x.o.rotation.y = x.r * .5; x.iz.position.set(x.x, x.y + .006, x.z + .01); x.u.orqa.value = x.y ? 1 : 0; } }
    qiya = keng ? .085 : .11; nq.set(0, keng ? 1.0 : 1.45, keng ? -.4 : -1.1); C.clearViewOffset(); C.updateProjectionMatrix(); uzoq = 12; let a;
    for (let i = 0; i < 9; i++) { qoʻy(); a = chegara(xor); uzoq *= Math.max((a[2] - a[0]) / h.w, (a[3] - a[1]) / h.h); } qoʻy(); a = chegara(xor);
    C.setViewOffset(W, H, (a[0] + a[2]) / 2 - (h.x + h.w / 2), a[3] - (h.y + h.h), W, H); qoʻy();
    for (const o of OV) { const kim = xor.filter(x => x.ovoz === o); if (!kim.length) continue; const q = chegara(kim); quti[o] = { x: q[0], y: q[1], w: q[2] - q[0], h: q[3] - q[1] }; } joylandi(quti);
  }

  // ── Holat ──
  let yoniq = new Set(), och = 0, ochM = 0, matoOch = 0, ustida = null, varaq = 0, varaqN = 0, urgʻu = 0, zarbB = 0, vaqt = 0, tirik = false, tin = false, koʻr = true, oldin = 0, harakatda = 0, yopilgan = false; const sich = { x: 0, y: .1, bor: 0 }, kam = { x: 0, y: 0 }, ovK = [0, 0, 0, 0];
  const im = new Matrix4();
  function kadr(dt, chiz = true) {
    vaqt += dt; if (ochM) { och = Math.min(1, och + dt / 2.2); matoOch = Math.min(1, matoOch + dt / 2.6); } varaq = yur(varaq, varaqN, 6, dt); urgʻu = Math.max(0, urgʻu - dt * 1.6); const o1 = silliq(och, .3, .85), n = yoniq.size, zb = (vaqt - zarbB) / ZARB, qars = Math.abs(Math.sin(zb * Math.PI)) ** .75;
    kam.x = yur(kam.x, sich.x * .5 + Math.sin(vaqt * .16) * .08, 2.2, dt); kam.y = yur(kam.y, sich.y * .16, 2.2, dt); qoʻy(kam.x, kam.y + varaq * 1.1, uzoq * (1 + .07 * (1 - silliq(och, 0, 1)) - varaq * .14));
    bosh.intensity = 3.5 * ara(.12, 1, o1); osmon.intensity = 1.45 * ara(.15, 1, o1); ch1.intensity = 2.6 * ara(.5, 1, o1); ch2.intensity = 2.2 * ara(.5, 1, o1);
    const nx = kam.x * .5 + sich.x * 3 * sich.bor, ny = 1.75 + sich.y * 1.6 * sich.bor;
    for (const x of xor) {
      const s = yoniq.has(x.ovoz), u = x.u; x.yor = yur(x.yor, (n ? (s ? 1.05 : .2) : ustida && ustida !== x.ovoz ? .55 : 1) * ara(.02, 1, silliq(och, .25 + (x.i % 7) * .05, .7 + (x.i % 7) * .04)), 5, dt); x.kuy = yur(x.kuy, s ? 1 : 0, s ? 5 : 4, dt); x.salom = Math.max(0, x.salom - dt / 2.4);
      const sal = x.salom ? silliq(Math.sin(Math.min(1, (1 - x.salom) * 1.05) * Math.PI), 0, .75) : 0, k = x.kuy, teb = Math.sin(vaqt * Math.PI / ZARB / 4 + (x.ayol ? 0 : .5) + (x.i % 3) * .16);
      // gavda: nafas va kuy ohangida yengil tebranish (oyoq joyida qoladi)
      u.eg.value = teb * (.004 + .017 * k) + Math.sin(vaqt * .41 + x.f) * .003; u.naf.value = Math.sin(vaqt * 1.25 + x.f) * .0013 + k * .0018 * Math.sin(vaqt * 2.1 + x.f) - sal * .014;
      // bosh: sichqonga (barmoqqa) qaraydi, kuylaganda biroz koʻtariladi, salomda egiladi
      const dz = 6 - x.z, dx = nx - x.x * .35, dy = ny - x.y - x.boʻy * .93; x.yaw = yur(x.yaw, chek(Math.atan2(dx, dz) * 1.9, -1, 1) + Math.sin(vaqt * .37 + x.f) * .16, 2.6 + (x.i % 5) * .35, dt); x.pit = yur(x.pit, chek(-Math.atan2(dy, dz) * 1.6, -.6, .6) - k * .35 + sal * 1.3 + Math.sin(vaqt * .29 + x.f * 1.3) * .1, 3.6, dt);
      u.bosh.value.set(x.yaw, x.pit, teb * .02 * k + x.yaw * .018 + Math.sin(vaqt * .47 + x.f * 2) * .008);
      // ogʻiz: boʻgʻinlar har kimda oz-ozdan boshqa, nota almashganda kattaroq ochiladi
      const boʻgʻin = .5 + .5 * Math.sin(vaqt * 3.3 + x.f * .35), och1 = k * (.40 + .30 * boʻgʻin + .24 * urgʻu + .06 * Math.sin(vaqt * 7.1 + x.f)); x.och = yur(x.och, och1, 14, dt); u.och.value = x.och < .02 ? 0 : x.och; u.keng.value = .86 + .1 * Math.sin(vaqt * 1.13 + x.f * .5);
      // koʻz pirpirashi
      x.pirpK -= dt; if (x.pirpK < -.16) x.pirpK = 2.2 + ((x.i * 7.31 + vaqt * 3.7) % 1) * 3.6; u.pirp.value = x.pirpK < 0 ? Math.sin(Math.min(1, -x.pirpK / .16) * Math.PI) : 0;
      u.yor.value = x.yor; u.nur.value.setRGB(1 + .03 * k, 1 + .012 * k, 1); x.iz.material.uniforms.kuch.value = ara(.35, 1, Math.min(1, x.yor)); if (x.doira) u.taq.value = k * Math.max(0, 1 - qars * 1.6);
    }
    tosh.color.setScalar(1).set('#0a4d52').multiplyScalar(ara(.25, 1, o1) * (n ? .8 : 1));
    OV.forEach((o, i) => { ovK[i] = yur(ovK[i], (n ? (yoniq.has(o) ? 1 : 0) : ustida === o ? .75 : .42 + .1 * Math.sin(vaqt * .5 + i * 1.57)) * (n && yoniq.has(o) ? .86 + .14 * urgʻu : 1), 3.2, dt); });
    if (chiz) { if (fon) { im.multiplyMatrices(C.matrixWorld, C.projectionMatrixInverse); fon.chiz({ im: im.elements, kam: C.position.toArray(), vaqt, och: silliq(matoOch, 0, 1), ov: ovK }); } R.render(S, C); }
  }

  // ── Kadrlar: koʻrinmaganda toʻxtaydi, sokin paytda 30 kadr; qurilma qiynalsa sifat pasayadi, eplay olmasa rasmga qaytadi ──
  let daraja = 0, jami = 0, son = 0, avval = 0, boshi = Infinity; const TOʻLIQ = zich;
  const sifat = (z, soya) => { zich = z; bosh.castShadow = soya; R.setPixelRatio(z); R.setSize(W, H); fon?.olcham(W, H, Math.min(z, .8)); };
  function oʻlcha(ms) {
    if (majbur || daraja < 0 || performance.now() - boshi < 1200) return; jami += Math.min(ms, 250); if (++son < 45 && (jami < 1500 || son < 6)) return; const oʻrta = jami / son; jami = son = 0; if (oʻrta < 24) return;
    if (daraja === 0) sifat(Math.min(TOʻLIQ, 1), true);
    else if (oʻrta > avval * .9 && oʻrta < 38) { daraja = -1; return sifat(TOʻLIQ, true); } // sifat yordam bermadi: telefon kam quvvat rejimida 30 kadr beryapti, bu yetarli
    else if (daraja === 1) sifat(Math.min(TOʻLIQ, .8), false); else if (oʻrta > 38) { voz(); return api.yech(); } else { daraja = -1; return; }
    avval = oʻrta; daraja++;
  }
  let avvalgi = false; const halqa = t => {
    if (!tirik) return; requestAnimationFrame(halqa); const faol = yoniq.size || t < harakatda || matoOch < 1 && ochM; if (!faol && t - oldin < 31) return;
    const ms = t - oldin; oldin = t; if (faol && avvalgi) oʻlcha(ms); avvalgi = faol; if (!yopilgan) kadr(Math.min(.05, ms / 1000));
  };
  const yurgiz = () => { const k = koʻr && !document.hidden && !yopilgan && !tin; if (k && !tirik) { tirik = true; oldin = performance.now(); requestAnimationFrame(halqa); } else if (!k) tirik = false; };
  const kuz = new IntersectionObserver(([x]) => { koʻr = x.isIntersecting; yurgiz(); }), oʻl = new ResizeObserver(() => { if (!yopilgan) { moslash(); if (!tirik && koʻr) kadr(0); } });
  const uygʻot = () => { harakatda = performance.now() + 4000; }, qara = e => { const r = joy.getBoundingClientRect(); sich.x = chek((e.clientX - r.left) / r.width * 2 - 1, -1, 1); sich.y = chek(1 - (e.clientY - r.top) / r.height * 2, -1, 1); sich.bor = 1; uygʻot(); };
  kanvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!yopilgan) { voz(); api.yech(); } }); addEventListener('pointermove', qara, { passive: true }); addEventListener('pointerdown', qara, { passive: true }); document.addEventListener('visibilitychange', yurgiz);

  const api = {
    /** Xor yorishib salom beradi; darrov = true boʻlsa tayyor holatdan boshlanadi, mato — atlasning qancha qismi toʻqilib boʻlgani */
    och(darrov, mato = 0) { ochM = 1; boshi = performance.now(); matoOch = mato; if (darrov) och = matoOch = 1; xor.forEach(x => { x.salom = darrov ? 0 : 1.75 + (x.i % 5) * .05; }); uygʻot(); },
    kuylasin(oʻ) { const old = yoniq; yoniq = new Set(oʻ); if (!old.size && yoniq.size) zarbB = vaqt; if (old.size && !yoniq.size) xor.forEach(x => { if (old.has(x.ovoz)) x.salom = 1.1 + (x.i % 4) * .04; }); harakatda = performance.now() + 3200; },
    nota() { urgʻu = 1; zarbB = vaqt; }, ustida(o) { ustida = o; uygʻot(); }, varaq(k) { varaqN = k; if (Math.abs(varaq - k) > .01) harakatda = Math.max(harakatda, performance.now() + 700); }, moslash,
    oʻlchov: () => ({ chaqiriq: R.info.render.calls, uchburchak: R.info.render.triangles, zich, daraja, ochiq: och, oʻrta: Math.round(avval) }), kadr, tinch(k) { tin = k; yurgiz(); }, // sinovda kadrlar qoʻlda yuritiladi
    ichki: { S, C, R, xor, qoʻy, saf, pol },
    yech() { if (yopilgan) return; yopilgan = true; tirik = false; kuz.disconnect(); oʻl.disconnect(); removeEventListener('pointermove', qara); removeEventListener('pointerdown', qara); document.removeEventListener('visibilitychange', yurgiz); S.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); o.customDepthMaterial?.dispose(); }); surat.dispose(); surat.image?.close?.(); R.dispose(); kanvas.remove(); },
  };
  joy.append(kanvas); moslash(); await R.compileAsync(S, C); kadr(0); kuz.observe(joy); oʻl.observe(joy); yurgiz(); return api;
}
