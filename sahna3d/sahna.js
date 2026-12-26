// Bosh sahifadagi 3D sahna: oʻzbek xori va ulkan atlas. Sayt uni faqat kuchi yetadigan qurilmada, matn chiqqandan keyin yuklaydi.
import { BufferGeometry, Color, DirectionalLight, DoubleSide, DynamicDrawUsage, Euler, Float32BufferAttribute, Group, HemisphereLight, InstancedBufferAttribute, InstancedMesh, MathUtils, Matrix4, Mesh, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, ShadowMaterial, SpotLight, Vector3, WebGLRenderer } from 'three';
import { ABR } from '../web/atlas.js';
import { ayolTana, boshShakli, doira, erkakTana, kaft, OGʻIZ, ogʻizShakli, yeng } from './xorchi.js';

const yur = MathUtils.damp, chek = MathUtils.clamp, silliq = MathUtils.smoothstep, ara = MathUtils.lerp;
const OV = ['soprano', 'alt', 'tenor', 'bas'], ZARB = .475, EGRI = .03;

/** 17 xorchi. tana: 0 atlas koʻylak, 1 koʻylak va nimcha, 2 toʻn, 3 beqasam toʻn. r: uch rang (koʻylakda atlas ranglari, toʻnda [toʻn, ikkinchi yoʻl, belbogʻ]) */
const K = (ovoz, tana, bosh, boʻy, ...r) => ({ ovoz, tana, bosh, boʻy, r });
export const XORCHILAR = [
  K('soprano', 0, 1, .985, '#d81e4c', '#ffb31a', '#143b8f'), K('soprano', 1, 0, .955, '#ffb31a', '#c8143f', '#0c5b52'), K('soprano', 0, 2, 1, '#0d8f86', '#ffd34d', '#c21a47'), K('soprano', 1, 1, .965, '#7a2fa0', '#ffc23d', '#8f1238'), K('soprano', 0, 0, .975, '#f0467a', '#16b8a6', '#28246e'),
  K('alt', 0, 2, .98, '#1f55c9', '#ffbe2e', '#c51c4a'), K('alt', 1, 0, .95, '#e8447c', '#ffd65c', '#1c2f7a'), K('alt', 0, 1, .99, '#e07a12', '#a3123c', '#0e6b63'), K('alt', 1, 2, .97, '#128f68', '#ffc93f', '#6b1540'),
  { ...K('tenor', 2, 3, 1.05, '#0f6b66', '#0f6b66', '#d81e4c'), doira: true }, K('tenor', 3, 4, 1.075, '#1b4f9c', '#d9a92e', '#c21a47'), K('tenor', 2, 5, 1.04, '#7d1535', '#7d1535', '#ffb31a'), K('tenor', 3, 3, 1.06, '#5a2a7d', '#1b9a7c', '#ffb31a'),
  K('bas', 3, 5, 1.08, '#8f1d3a', '#e0a52c', '#0d8f86'), K('bas', 2, 3, 1.06, '#1d2b6b', '#1d2b6b', '#ffb31a'), K('bas', 3, 3, 1.09, '#0f7560', '#c9932a', '#d81e4c'), K('bas', 2, 4, 1.07, '#20242c', '#20242c', '#16b8a6'),
];

/** Keng ekranda ikki qator, tik ekranda toʻrt qator; qatorlar ozgina egri, oraliqlar har xil: saf emas, davra */
function joylash(xor, keng) {
  const Q = keng ? [[['soprano', 'alt'], 0, 0], [['tenor', 'bas'], .95, .4]] : [[['soprano'], 0, 0], [['alt'], .82, .42], [['tenor'], 1.62, .82], [['bas'], 2.42, 1.24]], P = keng ? .63 : .64, tosh = keng ? .26 : 0, zina = [];
  Q.forEach(([o, orqa, y], k) => {
    const q = o.flatMap(w => xor.filter(x => x.ovoz === w)), ch = o.length > 1 ? xor.filter(x => x.ovoz === o[0]).length : q.length, en = (q.length - 1) * P + (ch < q.length ? tosh : 0);
    q.forEach((x, i) => { const t = Math.sin(i * 2.4 + k * 1.7); x.x = i * P + (i >= ch ? tosh : 0) - en / 2 + t * .035; x.y = y; x.z = EGRI * x.x ** 2 * (keng ? 1.6 : 1) - orqa + (y ? 0 : Math.cos(i * 1.9) * .09); x.r = -x.x * .075 + t * .07; });
    if (y) zina.push([en / 2 + .5, y, -orqa]);
  }); return zina;
}
function supa([X, y, z0], tosh, zar) {
  const g = new Group(), n = 40, qir = m => { const p = [], ix = []; for (let i = 0; i <= n; i++) { const x = ara(-X, X, i / n), e = 1 - ((Math.abs(x) / X) ** 10) * .5, z = EGRI * x * x + z0; p.push(...m(x, z, e)); } const k = p.length / 3 / (n + 1); for (let i = 0; i < n; i++) for (let j = 0; j < k - 1; j++) { const a = i * k + j; ix.push(a, a + k, a + 1, a + 1, a + k, a + k + 1); } const f = new BufferGeometry(); f.setAttribute('position', new Float32BufferAttribute(p, 3)); f.setIndex(ix); f.computeVertexNormals(); return f; };
  const a = new Mesh(qir((x, z, e) => [x, 0, z + .42 * e, x, y - .02, z + .42 * e, x, y, z + .4 * e, x, y, z - .6]), tosh), b = new Mesh(qir((x, z, e) => [x, y - .045, z + .424 * e, x, y - .012, z + .424 * e]), zar); a.castShadow = a.receiveShadow = true; g.add(a, b); return g;
}

/** Mato sheyderi: rang va naqsh har xorchining oʻz uch rangidan olinadi */
function matoli(m) {
  m.onBeforeCompile = g => {
    g.vertexShader = g.vertexShader.replace('#include <common>', '#include <common>\nattribute float mato; attribute vec2 pu; attribute vec3 iA,iB,iC; attribute vec2 iT; varying float vMato,vYor,vT; varying vec2 vPu; varying vec3 vA,vB,vC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMato=mato; vPu=pu; vA=iA; vB=iB; vC=iC; vT=iT.x; vYor=iT.y;');
    g.fragmentShader = g.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vMato,vYor,vT; varying vec2 vPu; varying vec3 vA,vB,vC; float zarm=0.; ${ABR}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float t=floor(vMato+.5); vec3 c=diffuseColor.rgb; const vec3 OQ=vec3(.95,.9,.82);
          if(t==1.){ vec2 p=vPu*vec2(1.,1.15)+vec2(vT*3.,vT*5.); vec4 r=abr(p,13.,vT,max(.03,fwidth(p.y)*.9)); c=mix(vC,vA,r.x); c=mix(c,OQ,r.z); c=mix(c,vB,r.y); c=mix(c,vC*.35,r.w); }
          else if(t==2.){ c=vA*(.94+.08*sin(vPu.x*60.)); }
          else if(t==3.){ float x=fract(vPu.x*1.5+vT), w=max(.012,fwidth(vPu.x*1.5)); c=vA; c=mix(c,vB,smoothstep(.0,w,x-.42)*smoothstep(.0,w,.62-x)); c=mix(c,vec3(.03,.02,.05),smoothstep(.0,w,x-.7)*smoothstep(.0,w,.8-x)); c=mix(c,OQ,smoothstep(.0,w,x-.88)*smoothstep(.0,w,.93-x)); }
          else if(t==4.){ zarm=1.; }
          else if(t==5.){ float erk=step(.5,vC.r+vC.g+vC.b); vec3 yer=mix(vec3(.012,.013,.018),vA*.55,1.-erk), naq=mix(vec3(.96),vec3(1.,.72,.2),1.-erk); c=yer; vec2 f=vec2(fract(vPu.x)-.5,vPu.y);
            if(f.y>1.){ c=mix(c,naq,smoothstep(.03,.0,abs(abs(f.x)-.5))*.5*step(f.y,1.9)); }
            else { float x=abs(fract(vPu.x*4.)-.5)*2., d=length(vec2(x*.55,(f.y-.18)*1.1)); c=mix(c,naq,smoothstep(.5,.46,d)*smoothstep(.3,.34,d)); c=mix(c,naq,step(f.y,.09)); } }
          else if(t==6.){ c=vC*.8; zarm=.0; }
          diffuseColor.rgb=c; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(vMato>.5&&vMato<1.5) roughnessFactor=.42; else if(vMato>5.5) roughnessFactor=.95; if(zarm>.5) roughnessFactor=.34;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif(zarm>.5) metalnessFactor=.35;')
      .replace('#include <opaque_fragment>', `{ vec3 vv=normalize(vViewPosition); float chet=pow(1.-max(dot(normal,vv),0.),3.); if(vMato>5.5) outgoingLight+=vC*chet*.9; if(vMato>.5&&vMato<1.5) outgoingLight+=diffuseColor.rgb*chet*.35;
        float yl=dot(outgoingLight,vec3(.3,.6,.1)); outgoingLight=mix(vec3(.012,.125,.135)*(.25+yl*.75),outgoingLight,clamp(vYor,0.,1.))*max(1.,vYor); }\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'mato'; return m;
}

/**
 * joy — 3D kanvas joyi (sarlavha ustida), fon — uning ortidagi atlas (web/atlas.js); hudud() — xor sigʻadigan toʻrtburchak (px)
 * majbur — dasturiy WebGL’da ham ishlasin (sinov); voz() — qurilma eplay olmasa chaqiriladi
 */
export async function sahna3d({ joy, fon, hudud, joylandi = () => {}, voz = () => {}, majbur = false, xorchilar = XORCHILAR, tartib = joylash }) {
  const telefon = matchMedia('(pointer:coarse)').matches, kanvas = document.createElement('canvas'), gl = kanvas.getContext('webgl2', { antialias: true, alpha: true, depth: true, premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !majbur });
  if (!gl) throw new Error('WebGL2 yoʻq'); const R = new WebGLRenderer({ canvas: kanvas, context: gl, alpha: true });
  R.toneMapping = NeutralToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = PCFShadowMap; R.setClearColor(0, 0); let zich = Math.min(devicePixelRatio || 1, telefon ? 1.6 : 1.75); R.setPixelRatio(zich);
  const S = new Scene(), C = new PerspectiveCamera(20, 1, .5, 60), saf = new Group(); S.add(saf);

  // Yorugʻlik: old-chapdan katta iliq, orqadan ikki rangli chet yorugʻlik
  const bosh = new SpotLight('#fff0de', 0, 0, .5, .8, 0); bosh.position.set(-4, 6.5, 9); bosh.target.position.set(0, .8, -.6); bosh.castShadow = true; bosh.shadow.mapSize.setScalar(telefon ? 1024 : 2048); bosh.shadow.camera.near = 4; bosh.shadow.camera.far = 20; bosh.shadow.bias = -.0004; bosh.shadow.normalBias = .012; bosh.shadow.radius = 3;
  const osmon = new HemisphereLight('#e9fbff', '#2a6b6c', 0), ch1 = new DirectionalLight('#ffc46a', 0), ch2 = new DirectionalLight('#54f0e0', 0); ch1.position.set(5, 3.4, -5); ch2.position.set(-5, 3, -5); S.add(bosh, bosh.target, osmon, ch1, ch2);

  // Xorchilar
  const mt = matoli(new MeshStandardMaterial({ vertexColors: true, roughness: .68, side: DoubleSide })), xor = xorchilar.map((x, i) => ({ ...x, i, f: i * 1.7, yor: 0, kuy: 0, yaw: 0, pit: 0, salom: 0, r3: x.r.map(c => new Color(c)), T: [(i * .37) % 1, 1] })), N = xor.length, meshlar = [];
  const mesh = (g, kim, nech = 1) => { const n = kim.length * nech, o = new InstancedMesh(g, mt, n), T = new InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(DynamicDrawUsage); ['iA', 'iB', 'iC'].forEach((k, j) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) kim[i / nech | 0].r3[j].toArray(a, i * 3); g.setAttribute(k, new InstancedBufferAttribute(a, 3)); }); g.setAttribute('iT', T); for (let i = 0; i < n; i++) T.setXY(i, kim[i / nech | 0].T[0], 1); o.instanceMatrix.setUsage(DynamicDrawUsage); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; saf.add(o); const q = { o, T, kim, nech }; meshlar.push(q); return q; };
  const boʻl = (k, qiy) => xor.filter(x => (Array.isArray(qiy) ? qiy : [qiy]).includes(x[k]));
  const tana = [ayolTana(false), ayolTana(true), erkakTana(false), erkakTana(true)].map((g, t) => { const k = boʻl('tana', t); k.forEach((x, i) => { x.ti = i; }); return k.length ? mesh(g, k) : null; });
  const boshlar = [0, 1, 2, 3, 4, 5].map(t => { const k = boʻl('bosh', t); k.forEach((x, i) => { x.bi = i; }); return k.length ? mesh(boshShakli(t), k) : null; }), ogʻiz = mesh(ogʻizShakli(), xor); ogʻiz.o.castShadow = false;
  const erMato = g => { const m = g.attributes.mato; for (let i = 0; i < m.count; i++) if (m.getX(i) === 1) m.setX(i, 2); return g; }, ayollar = xor.filter(x => x.tana < 2), erkaklar = xor.filter(x => x.tana > 1); ayollar.forEach((x, i) => { x.qi = i; }); erkaklar.forEach((x, i) => { x.qi = i; });
  const yengA = ayollar.length && [mesh(yeng(.052, .043), ayollar, 2), mesh(yeng(.045, .036, .016, true), ayollar, 2)], yengE = erkaklar.length && [mesh(erMato(yeng(.069, .056)), erkaklar, 2), mesh(erMato(yeng(.058, .049, .01, true)), erkaklar, 2)], qoʻl = mesh(kaft(), xor, 2);
  const chalgʻuvchi = xor.find(x => x.doira), dr = chalgʻuvchi && mesh(doira(), [chalgʻuvchi]);

  // Supa va soya
  const tosh = new MeshStandardMaterial({ color: '#0a4d52', roughness: .7 }), zar = new MeshStandardMaterial({ color: '#f2b645', roughness: .35, metalness: .3, emissive: '#6b4408', emissiveIntensity: .7 }), pol = new Mesh(new PlaneGeometry(40, 24).rotateX(-Math.PI / 2), new ShadowMaterial({ color: '#00181b', opacity: .55 })); pol.receiveShadow = true; S.add(pol); let zinalar = [];

  // ── Kamera: xor aynan `hudud` ichiga sigʻadi ──
  let W = 1, H = 1, keng = null, uzoq = 10, qiya = .1; const nq = new Vector3(), v = new Vector3(), quti = {};
  const chegara = l => { let a = [1e9, 1e9, -1e9, -1e9]; for (const x of l) for (const p of [[-.3, 0, .28], [.3, 0, .28], [-.13, 1.74 * x.boʻy, 0], [.13, 1.74 * x.boʻy, 0]]) { v.set(x.x + p[0], x.y + p[1], x.z + p[2]).project(C); const X = (v.x + 1) / 2 * W, Y = (1 - v.y) / 2 * H; a = [Math.min(a[0], X), Math.min(a[1], Y), Math.max(a[2], X), Math.max(a[3], Y)]; } return a; };
  const qoʻy = (x = 0, y = 0, d = uzoq) => { C.position.set(nq.x + x, nq.y + Math.sin(qiya) * d + y, nq.z + Math.cos(qiya) * d); C.lookAt(nq); C.updateMatrixWorld(); };
  function moslash() {
    W = joy.clientWidth; H = joy.clientHeight; if (!W || !H) return; const h = hudud(), k = h.w / h.h > 1.35; R.setSize(W, H); C.aspect = W / H; fon?.olcham(W, H, Math.min(zich, 1.25));
    if (k !== keng) { keng = k; zinalar.forEach(z => { saf.remove(z); z.children.forEach(c => c.geometry.dispose()); }); zinalar = tartib(xor, keng).map(z => { const a = supa(z, tosh, zar); saf.add(a); return a; }); }
    qiya = keng ? .085 : .11; nq.set(0, keng ? 1.0 : 1.45, keng ? -.4 : -1.1); C.clearViewOffset(); C.updateProjectionMatrix(); uzoq = 12; let a;
    for (let i = 0; i < 9; i++) { qoʻy(); a = chegara(xor); uzoq *= Math.max((a[2] - a[0]) / h.w, (a[3] - a[1]) / h.h); } qoʻy(); a = chegara(xor);
    C.setViewOffset(W, H, (a[0] + a[2]) / 2 - (h.x + h.w / 2), a[3] - (h.y + h.h), W, H); qoʻy();
    for (const o of OV) { const kim = xor.filter(x => x.ovoz === o); if (!kim.length) continue; const q = chegara(kim); quti[o] = { x: q[0], y: q[1], w: q[2] - q[0], h: q[3] - q[1] }; } joylandi(quti);
  }

  // ── Holat ──
  let yoniq = new Set(), och = 0, ochM = 0, matoOch = 0, ustida = null, varaq = 0, varaqN = 0, urgʻu = 0, zarbB = 0, vaqt = 0, tirik = false, tin = false, koʻr = true, oldin = 0, harakatda = 0, yopilgan = false; const sich = { x: 0, y: .1, bor: 0 }, kam = { x: 0, y: 0 }, ovK = [0, 0, 0, 0];
  const m1 = new Matrix4(), m2 = new Matrix4(), mt3 = new Matrix4(), Q = new Quaternion(), E = new Euler(), P = new Vector3(), B = new Vector3(1, 1, 1), nigoh = new Vector3(), BOʻYIN = new Vector3(), PAST = new Vector3(0, -1, 0), Sh = new Vector3(), Tg = new Vector3(), El = new Vector3(), Yo = new Vector3(), Qt = new Vector3(), im = new Matrix4();
  const boʻlak = (q, i, a, b, tana, kengl = 1) => { Yo.copy(b).sub(a); const L = Yo.length(); Q.setFromUnitVectors(PAST, Yo.divideScalar(L)); m2.compose(a, Q, P.set(kengl, L, kengl)); q.o.setMatrixAt(i, m2.premultiply(tana)); };
  function kadr(dt, chiz = true) {
    vaqt += dt; if (ochM) { och = Math.min(1, och + dt / 2.2); matoOch = Math.min(1, matoOch + dt / 2.6); } varaq = yur(varaq, varaqN, 6, dt); urgʻu = Math.max(0, urgʻu - dt * 1.6); const o1 = silliq(och, .3, .85), n = yoniq.size, zb = (vaqt - zarbB) / ZARB, qars = Math.abs(Math.sin(zb * Math.PI)) ** .75;
    kam.x = yur(kam.x, sich.x * .5 + Math.sin(vaqt * .16) * .08, 2.2, dt); kam.y = yur(kam.y, sich.y * .16, 2.2, dt); qoʻy(kam.x, kam.y + varaq * 1.1, uzoq * (1 + .07 * (1 - silliq(och, 0, 1)) - varaq * .14));
    bosh.intensity = 3.5 * ara(.12, 1, o1); osmon.intensity = 1.45 * ara(.15, 1, o1); ch1.intensity = 2.6 * ara(.5, 1, o1); ch2.intensity = 2.2 * ara(.5, 1, o1); nigoh.set(kam.x * .6 + sich.x * 3 * sich.bor, 1.7 + sich.y * 1.8 * sich.bor, 6);
    for (const x of xor) {
      const s = yoniq.has(x.ovoz), ayol = x.tana < 2, dv = x === chalgʻuvchi; x.yor = yur(x.yor, (n ? (s ? 1.04 : .16) : ustida && ustida !== x.ovoz ? .6 : 1) * ara(.03, 1, silliq(och, .25 + (x.i % 7) * .05, .7 + (x.i % 7) * .04)), 5, dt); x.kuy = yur(x.kuy, s ? 1 : 0, s ? 5 : 4, dt); x.salom = Math.max(0, x.salom - dt / 2.4);
      const sal = x.salom ? silliq(Math.sin(Math.min(1, (1 - x.salom) * 1.05) * Math.PI), 0, .75) : 0, k = x.kuy, teb = Math.sin(vaqt * Math.PI / ZARB / 4 + (ayol ? 0 : .6)) * (.004 + .038 * k), sil = Math.sin(vaqt * Math.PI / ZARB / 4 + .4) * .035 * k, naf = 1 + Math.sin(vaqt * 1.3 + x.f) * .003;
      m1.compose(P.set(x.x + sil, x.y, x.z), Q.setFromEuler(E.set(sal * .2, x.r * (1 - k * .3), -teb, 'YXZ')), B.set(x.boʻy, x.boʻy * naf, x.boʻy)); tana[x.tana].o.setMatrixAt(x.ti, m1);
      // bosh
      const dx = nigoh.x - x.x, dy = nigoh.y - x.y - 1.6, dz = nigoh.z - x.z; x.yaw = yur(x.yaw, chek(Math.atan2(dx, dz) - x.r, -.55, .55) + Math.sin(vaqt * .37 + x.f) * .05, 3.5 + (x.i % 5) * .5, dt); x.pit = yur(x.pit, chek(-Math.atan2(dy, Math.hypot(dx, dz)), -.28, .28) - k * .06 + sal * .3, 4.5, dt);
      m2.compose(BOʻYIN.set(0, 1.445, .004), Q.setFromEuler(E.set(x.pit, x.yaw, teb * 1.3 + Math.sin(vaqt * .53 + x.f * 2) * .015, 'YXZ')), B.set(1, 1, 1)); mt3.multiplyMatrices(m1, m2); boshlar[x.bosh].o.setMatrixAt(x.bi, mt3);
      const oq = k * (.5 + .22 * Math.sin(vaqt * 3.1 + x.f) + .3 * urgʻu); m2.makeScale(1.02 - .3 * oq, .24 + .95 * oq, 1).setPosition(OGʻIZ.x, OGʻIZ.y - oq * .008, OGʻIZ.z); ogʻiz.o.setMatrixAt(x.i, m2.premultiply(mt3));
      // qoʻllar: tinch — qarsak — salom (oʻng qoʻl koʻksida)
      for (const t of [-1, 1]) {
        const j = x.qi * 2 + (t > 0 ? 1 : 0), ey = ayol ? 1.292 : 1.287, ex = ayol ? .145 : .176; Sh.set(t * ex, ey, 0);
        if (ayol) Tg.set(t * .03, .965, .2 + (t > 0 ? .012 : 0)); else Tg.set(t * .225, .83, .075);
        const kq = x.i % 3 === 0 && ayol; if (kq) Qt.set(t * .3, 1.36 + .05 * Math.sin(vaqt * Math.PI / ZARB / 2 + t), .2); else Qt.set(t * (.022 + .125 * qars), 1.17 + .02 * qars, .315); Tg.lerp(Qt, silliq(k, 0, 1));
        if (dv) { if (t > 0) Tg.set(.17, 1.2, .27); else Tg.set(-.02 - .05 * qars * k, 1.17, .33 + .1 * qars * k); } if (sal && t < 0 && !dv) Tg.lerp(Qt.set(.035, 1.215, .168), sal); if (sal && t > 0 && !dv) Tg.lerp(Qt.set(.215, .85, .07), sal);
        const a = .262, b = .238, Dn = El.copy(Tg).sub(Sh), L = Math.min(Dn.length(), a + b - .003); Dn.normalize(); Tg.copy(Sh).addScaledVector(Dn, L); const c = (a * a + L * L - b * b) / (2 * a * L), h = a * Math.sqrt(Math.max(0, 1 - c * c)); Yo.set(t * .75, -.62, -.35); Yo.addScaledVector(Dn, -Yo.dot(Dn)).normalize(); Qt.copy(Sh).addScaledVector(Dn, a * c).addScaledVector(Yo, h); El.copy(Qt);
        const Y = ayol ? yengA : yengE; boʻlak(Y[0], j, Sh, El, m1); boʻlak(Y[1], j, El, Tg, m1); Yo.copy(Tg).sub(El).normalize(); if (!kq && k > .3 && !dv) Yo.lerp(P.set(-t * .15, .75, .55), .55 * k).normalize(); Q.setFromUnitVectors(PAST, Yo); m2.compose(Tg, Q, B.setScalar(ayol ? .92 : 1.08)); qoʻl.o.setMatrixAt(x.i * 2 + (t > 0 ? 1 : 0), m2.premultiply(m1));
      }
      if (dv) { m2.compose(P.set(.05, 1.23, .275), Q.setFromEuler(E.set(-.18, -.32, 0)), B.setScalar(1)); dr.o.setMatrixAt(0, m2.premultiply(m1)); }
    }
    for (const q of meshlar) { q.o.instanceMatrix.needsUpdate = true; for (let i = 0; i < q.T.count; i++) q.T.setY(i, q.kim[i / q.nech | 0].yor); q.T.needsUpdate = true; }
    tosh.color.setScalar(1).set('#0a4d52').multiplyScalar(ara(.25, 1, o1) * (n ? .8 : 1));
    OV.forEach((o, i) => { ovK[i] = yur(ovK[i], (n ? (yoniq.has(o) ? 1 : 0) : ustida === o ? .75 : .2 + .1 * Math.sin(vaqt * .5 + i * 1.57)) * (n && yoniq.has(o) ? .86 + .14 * urgʻu : 1), 3.2, dt); });
    if (chiz) { if (fon) { im.multiplyMatrices(C.matrixWorld, C.projectionMatrixInverse); fon.chiz({ im: im.elements, kam: C.position.toArray(), vaqt, och: silliq(matoOch, 0, 1), ov: ovK }); } R.render(S, C); }
  }

  // ── Kadrlar: koʻrinmaganda toʻxtaydi, sokin paytda 30 kadr; qurilma qiynalsa sifat pasayadi, eplay olmasa rasmga qaytadi ──
  let daraja = 0, jami = 0, son = 0, avval = 0, boshi = Infinity; const TOʻLIQ = zich;
  const sifat = (z, soya) => { zich = z; bosh.castShadow = soya; R.setPixelRatio(z); R.setSize(W, H); fon?.olcham(W, H, Math.min(z, 1.25)); };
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
    yech() { if (yopilgan) return; yopilgan = true; tirik = false; kuz.disconnect(); oʻl.disconnect(); removeEventListener('pointermove', qara); removeEventListener('pointerdown', qara); document.removeEventListener('visibilitychange', yurgiz); S.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); R.dispose(); kanvas.remove(); },
  };
  joy.append(kanvas); moslash(); await R.compileAsync(S, C); kadr(0); kuz.observe(joy); oʻl.observe(joy); yurgiz(); return api;
}
