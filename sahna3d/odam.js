// Xonanda: haqiqiy surat sahnada turadi. Suratning oʻzi harakatlanadi: ogʻiz ochiladi (jagʻ, til va tishlar bilan), koʻz pirpiraydi, bosh buriladi, koʻkrak nafas oladi.
import { BufferGeometry, Color, Float32BufferAttribute, ImageBitmapLoader, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshDepthMaterial, PlaneGeometry, RGBADepthPacking, ShaderMaterial, SRGBColorSpace, Texture, TextureLoader, UniformsLib, UniformsUtils, Vector2, Vector3, Vector4 } from 'three';

/** Suratlar toʻplami: rang alfa bilan koʻpaytirilmagan holda oʻqiladi, shunda soch chetida qora hoshiya qolmaydi */
export async function toʻplam(url) {
  let t; try { const l = new ImageBitmapLoader(); l.setOptions({ premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); t = new Texture(await l.loadAsync(url)); } catch { t = await new TextureLoader().loadAsync(url); }
  t.flipY = false; t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}

const VS = `uniform float eg,naf; varying vec2 vP;
#include <common>
#include <shadowmap_pars_vertex>
void main(){ vP=position.xy; vec3 q=position; float t=uv2.x; q.x=position.x*olch.x+eg*t*t; q.y=(1.-position.y)*olch.x-past; q.x-=markaz*olch.x; q.y*=1.+naf*t; q.z=0.;
  vec4 worldPosition=modelMatrix*vec4(q,1.), mvPosition=viewMatrix*worldPosition; vec3 transformedNormal=normalize(normalMatrix*vec3(0.,0.,1.));
  #include <shadowmap_vertex>
  gl_Position=projectionMatrix*mvPosition; }`.replace('uniform float eg', 'attribute vec2 uv2; uniform vec2 olch; uniform float past,markaz; uniform float eg');

// Barcha surilishlar "qayerdan olinadi" koʻrinishida: chiqish nuqtasidan suratdagi nuqtaga qaytiladi.
const FS = `uniform sampler2D surat; uniform vec4 joy,ogiz,lab,yuz; uniform vec2 burun; uniform vec3 kozA1,kozA2,kozB1,kozB2; uniform float en,och,keng,pirp,yor,orqa,taq; uniform vec3 bosh; uniform vec3 nur; varying vec2 vP;
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
float ss(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
vec2 koz(vec2 p, vec3 a, vec3 b, float ca, float sa){ vec2 d=p-a.xy; d=vec2(d.x*ca+d.y*sa,-d.x*sa+d.y*ca); float e=max(0.,1.-pow(d.x/(a.z*1.12),2.)); if(e<=0.) return p; float tepa=b.z*.62, u=b.x*e, l=mix(u,b.y*.85*e,pirp); if(d.y<tepa||d.y>b.y*1.4) return p; float y=d.y<l? tepa+(d.y-tepa)/(l-tepa)*(u-tepa) : d.y; return p+vec2(-(y-d.y)*sa,(y-d.y)*ca); }
void main(){
  vec2 p=vP; vec3 ich=vec3(0.); float ichi=0.;
  float bw=1.-ss(yuz.w-.012,yuz.w+.075,p.y), K=yuz.z;                                                                  // bosh: boʻyin atrofida ogʻadi
  vec2 b0=vec2(yuz.x,yuz.w+.03), d0=p-b0; p+=bw*(vec2(-d0.y,d0.x)*bosh.z-vec2(bosh.x*.10,bosh.y*.05)*K);
  vec2 r0=(p-yuz.xy)/K, r2=max(vec2(0.),1.-r0*r0/vec2(.38,.80)), r4=max(vec2(0.),1.-pow(abs(r0)/vec2(.74,1.05),vec2(4.))); p-=bosh.xy*vec2(.115,.085)*K*r2*r2*r4.yx;    // yuz: burun va lablar chetdan koʻproq suriladi — bosh burilgandek
  float ca=cos(ogiz.w), sa=sin(ogiz.w); vec2 d=p-ogiz.xy; vec2 q=vec2(d.x*ca+d.y*sa,-d.x*sa+d.y*ca)/ogiz.z;
  if(och>.004&&abs(q.x)<3.4&&q.y>-1.6&&q.y<5.6){
    float k=1.+(keng-1.)*och*exp(-dot(q,q)*.35), u=q.x/k, v=q.y, J=och*.86, KENG=.84, q2=clamp(1.-u*u/(KENG*KENG),0.,1.), eg=lab.x+lab.y*u+lab.z*u*u, l=pow(q2,.58), yU=eg-J*.12*l, yL=eg+J*.88*l;
    float jag=exp(-pow(abs(u)/1.28,3.)), t1=ss(0.,.95,v-yL), dq=J*.88*(l*(1.-t1)+jag*t1*.92)*(1.-ss(lab.w+J*.5,lab.w+J*.5+1.7,v));
    float vv=v>(yU+yL)*.5? v-dq : v+J*.12*l*ss(burun.x,burun.y,v-yU+eg); p=ogiz.xy+vec2(u*ca-vv*sa,u*sa+vv*ca)*ogiz.z;
    float H=max(yL-yU,.001), t=clamp((v-yU)/H,0.,1.), w1=1.-abs(u)/KENG, e=max(.05,fwidth(q.y)); ichi=ss(-e*.4,e,v-yU)*ss(-e*.4,e,yL-v)*ss(0.,.1,q2)*min(1.,J*6.);
    ich=mix(vec3(.022,.0045,.006),vec3(.20,.05,.056),ss(.55,.95,t)*ss(.05,.6,w1)*min(1.,J*1.6));
    float tv=(v-yU)/(.24*(.35+.65*ss(0.,.5,w1))), ti=(1.-ss(.8,1.05,tv))*ss(.03,.22,w1)*min(1.,J*4.), or=1.-.2*ss(.36,.5,abs(fract(u*5.2)-.5))*ss(.1,.6,tv); ich=mix(ich,vec3(.66,.565,.42)*pow((.5+.5*ss(0.,.6,tv))*(.45+.55*ss(0.,.7,w1))*or,2.),ti);
  }
  if(pirp>.01){ p=koz(p,kozA1,kozA2,ca,sa); p=koz(p,kozB1,kozB2,ca,sa); }
  if(taq>.001){ vec2 h=(p-vec2(.236,.342))/vec2(.044,.036); p-=vec2(-.0050,-.0055)*taq*exp(-dot(h,h)); }                // doirachi barmoqlari zarbga tegadi
  vec2 m=joy.xy+vec2(p.x/en,p.y)*joy.zw, g=vP; g=vec2(vP.x/en,vP.y)*joy.zw; vec4 c=textureGrad(surat,m,dFdx(g)*.72,dFdy(g)*.72);
  if(p.x<0.||p.x>en||p.y<0.||p.y>1.) c.a=0.; c.rgb=mix(c.rgb,ich,ichi); if(c.a<.004) discard;
  float s=mix(.42,1.,getShadowMask()), y=vP.y; vec3 r=c.rgb*s*mix(1.05,.60,ss(.18,1.02,y))*mix(1.,.93-.16*ss(.25,.8,y),orqa);  // yorugʻlik yuzlarga tushadi, etak sokinroq
  float yl=dot(r,vec3(.3,.6,.1)); r=mix(vec3(.010,.085,.092)*(.10+yl*.95),r*nur,clamp(yor,0.,1.))*max(1.,yor);
  gl_FragColor=vec4(r,c.a);
  #include <colorspace_fragment>
  gl_FragColor.rgb*=gl_FragColor.a; }`;

/** x — XONANDALAR yozuvi, boʻy — metrda. Kartaning tagi poyabzal (etak) chizigʻida, oʻrtasi gavda oʻrtasida */
export function odam(x, tekstura, kichik) {
  const joy = kichik ? x.kichik : x.joy, B = x.boʻy * 1260 / 1240, past = x.boʻy * 10 / 1240, n = 10, p = [], uv = [], u2 = [], ix = [];
  for (let i = 0; i <= n; i++) for (const s of [0, 1]) { const y = i / n; p.push(s * x.en, y, 0); uv.push(joy[0] + s * joy[2], joy[1] + y * joy[3]); u2.push(1 - y, 0); } for (let i = 0; i < n; i++) { const a = i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('uv2', new Float32BufferAttribute(u2, 2)); g.setIndex(ix);
  const v3 = a => new Vector3(...a), u = UniformsUtils.merge([UniformsLib.lights, { olch: { value: new Vector2(B, 0) }, past: { value: past }, markaz: { value: x.en / 2 }, eg: { value: 0 }, naf: { value: 0 }, en: { value: x.en }, joy: { value: new Vector4(...joy) }, ogiz: { value: new Vector4(...x.ogʻiz) }, lab: { value: new Vector4(...x.lab) }, yuz: { value: new Vector4(...x.yuz) }, burun: { value: new Vector2(...x.burun) },
    kozA1: { value: v3(x.koʻz[0].slice(0, 3)) }, kozA2: { value: v3(x.koʻz[0].slice(3)) }, kozB1: { value: v3(x.koʻz[1].slice(0, 3)) }, kozB2: { value: v3(x.koʻz[1].slice(3)) }, och: { value: 0 }, keng: { value: 1 }, pirp: { value: 0 }, yor: { value: 0 }, orqa: { value: 0 }, taq: { value: 0 }, bosh: { value: new Vector3() }, nur: { value: new Color(1, 1, 1) } }]);
  u.surat = { value: tekstura }; const m = new ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, lights: true, transparent: true, premultipliedAlpha: true, depthWrite: false, toneMapped: false }), o = new Mesh(g, m); o.receiveShadow = true; o.frustumCulled = false;
  // soya: xuddi shu surat shaklida
  const sg = new BufferGeometry(); sg.setAttribute('position', new Float32BufferAttribute(p.map((k, i) => i % 3 === 0 ? (k - x.en / 2) * B : i % 3 === 1 ? (1 - k) * B - past : 0), 3)); sg.setAttribute('uv', g.attributes.uv); sg.setIndex(ix); const s = new Mesh(sg, new MeshDepthMaterial({ depthPacking: RGBADepthPacking, map: tekstura, alphaTest: .5, colorWrite: false, depthWrite: false })); s.customDepthMaterial = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, map: tekstura, alphaTest: .5, side: 2 }); s.castShadow = true; s.renderOrder = -1; o.add(s);
  return { o, u, soya: s };
}

/** Oyoq ostidagi yumshoq soya: odam polda turgani shundan bilinadi */
export function iz(en, ayol) {
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { kuch: { value: 1 } }, vertexShader: 'varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float kuch; varying vec2 vU; void main(){ float r=length(vU), a=${ayol ? '.9*pow(max(0.,1.-r),1.15)' : '.62*pow(max(0.,1.-r),1.4)+.5*(exp(-dot((vU-vec2(-.38,.04))*vec2(4.6,3.2),(vU-vec2(-.38,.04))*vec2(4.6,3.2)))+exp(-dot((vU-vec2(.38,.04))*vec2(4.6,3.2),(vU-vec2(.38,.04))*vec2(4.6,3.2))))'}; gl_FragColor=vec4(0.,.05,.055,min(a,.92)*kuch); }` }), o = new Mesh(new PlaneGeometry(en, ayol ? .52 : .4).rotateX(-Math.PI / 2), m); o.renderOrder = -1; return o;
}
