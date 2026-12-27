// Atlas (abr) mato: rasm emas, hisob. Har ip boʻyi oz-ozdan surilgani uchun chegaralar chinakam atlasdagidek toʻzgʻib turadi.
// atlasFon — bosh sahna ortidagi ulkan mato, atlasYassi — ovozlar boʻlimidagi tekis mato. Kutubxonasiz WebGL.
export const RANGLAR = { yer: '#053b40', soprano: '#f0285a', alt: '#ffb31a', tenor: '#16c7b0', bas: '#3f63ff', oq: '#fff6ea' };
export const ABR = `
float xh(float n){ return fract(sin(n*127.1+11.7)*43758.5453); }
float xn(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(xh(i),xh(i+1.),f); }
float sur(float x, float ip, float s){ float t=floor(x*ip); return (xh(t+s*37.)-.5)*.13+(xn(t*.23+s*9.)-.5)*.2; }
float sm(float a, float b, float w){ return smoothstep(a-w,a+w,b); }
// p.x — ustunlar, p.y — ip boʻyi. Natija: x — 1-rang, y — 2-rang, z — oq, w — 3-rang ulushi
vec4 abr(vec2 p, float ip, float s, float w){
  float c=floor(p.x), f=p.x-c-.5, a=abs(f)*2., L=2.3, tur=mod(c+floor(s*7.),3.);
  float y=p.y+sur(p.x,ip,s)+mod(c,2.)*L*.5, q=abs(fract(y/L)-.5)*2.; vec4 r=vec4(0.);
  if(tur<1.5){ float d=q*1.12+pow(a,1.7)*(tur<.5?.78:.52);
    r.x=1.-sm(.86,d,w); r.z=(1.-sm(.6,d,w)); r.y=1.-sm(.47,d,w); r.w=1.-sm(.2,d,w); r.z=max(r.z*(1.-r.y), 0.); r.x*=1.-max(r.z,r.y); r.y*=1.-r.w;
    float t=abs(fract(y/L*7.)-.5)*2., e=(1.-sm(.5,t,w*2.))*sm(.9,d,w)*sm(.55,a,.05); r.y=max(r.y,e); }
  else { float t=abs(fract(y/L*5.)-.5)*2., k=1.-q, d=a-k*.75; float tish=(1.-sm(.52,t,w*1.6))*(1.-sm(.16,d,w)); r.x=tish; float o=1.-sm(.13,a,.03); r.z=o*(1.-sm(.72,q,w)); r.w=o*sm(.72,q,w); r.x*=1.-o;
    r.y=(1.-sm(.2,q+a*.55,w))*(1.-o); r.x*=1.-r.y; }
  float chet=sm(.955,a,.012); r*=1.-chet; r.z+=chet*.55*step(.5,fract(y*1.7)); return r; }
`;

const rgb = r => { const n = parseInt(r.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(x => x / 255); }, KADR = /[?&]kadr/.test(globalThis.location?.search || '');
function dastur(kanvas, fs) {
  const g = kanvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: KADR }); if (!g) return null;
  const sh = (t, k) => { const s = g.createShader(t); g.shaderSource(s, k); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(s)); return s; }, P = g.createProgram();
  g.attachShader(P, sh(g.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }')); g.attachShader(P, sh(g.FRAGMENT_SHADER, 'precision highp float;' + ABR + fs)); g.bindAttribLocation(P, 0, 'a'); g.linkProgram(P); g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); const J = {}, u = n => J[n] ??= g.getUniformLocation(P, n);
  return { g, u, olcham(w, h, z) { const W = Math.round(w * z), H = Math.round(h * z); if (kanvas.width !== W || kanvas.height !== H) { kanvas.width = W; kanvas.height = H; } g.viewport(0, 0, W, H); g.uniform2f(u('olch'), W, H); }, rang(n, r) { g.uniform3fv(u(n), rgb(r)); }, chiz() { g.drawArrays(g.TRIANGLES, 0, 3); } };
}

/** Kamera: 3D boʻlmaganda ham mato xuddi shunday koʻrinsin. Natija — ekran nuqtasidan nurga oʻtkazuvchi matritsa */
export function qarash(nisbat, { fov = 20, kam = [0, 2, 14], nishon = [0, 1, -.4], sur = 0 } = {}) {
  const f = nishon.map((x, i) => x - kam[i]), L = Math.hypot(...f), F = f.map(x => x / L), Rl = Math.hypot(F[0], F[2]), R = [-F[2] / Rl, 0, F[0] / Rl], U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]], t = Math.tan(fov * Math.PI / 360), a = t * nisbat;
  return { im: [...R.map(x => x * a), 0, ...U.map(x => x * t), 0, 0, 0, 0, 0, ...kam.map((k, i) => k + F[i] + U[i] * t * sur), 1], kam };
}

const FON = `uniform mat4 im; uniform vec3 kam; uniform float vaqt,och,ip,yum,D,uK; uniform vec4 ov; uniform vec2 olch; uniform vec3 R0,R1,R2,R3,R4,R5;
float kuchi(float c){ float v=mod(c+200.,4.); return v<.5?ov.x:v<1.5?ov.z:v<2.5?ov.y:ov.w; }
// bitta ip rangi: sokin paytda toʻq, ovozi kuylaganda oʻz rangiga kiradi
vec3 ip1(vec2 p, vec3 yer){ float c=floor(p.x), v=mod(c+200.,4.), k=kuchi(c); vec3 A=v<.5?R1:v<1.5?R3:v<2.5?R2:R4, Q=v<.5?R2:v<1.5?R5*.8:v<2.5?R1:R3;
  vec4 r=abr(p+vec2(0.,-vaqt*.05*k),ip,.0,yum); vec3 l=yer*mix(1.,.8,k); l=mix(l,mix(yer*1.7+vec3(.0,.012,.012),A*.84,k),r.x); l=mix(l,mix(yer*2.6+.02,R5*.62,k*.92),r.z); l=mix(l,mix(yer*.7,Q*.84,k),r.y); return mix(l,mix(yer*1.2,R0*.5,k),r.w); }
void main(){
  vec2 u=gl_FragCoord.xy/olch*2.-1.; vec4 b=im*vec4(u,1.,1.); vec3 rd=normalize(b.xyz/b.w-kam), ro=kam; float R=1.6, t, s, pol=0.;
  float tw=(-D-ro.z)/rd.z, yw=ro.y+rd.y*tw, tf=-ro.y/min(rd.y,-1e-5), zf=ro.z+rd.z*tf;
  if(rd.y<0. && zf>-D+R){ t=tf; s=-(zf+D-R); pol=1.; }
  else if(yw>R){ t=tw; s=R*1.5708+yw-R; }
  else { vec2 o=vec2(ro.y-R,ro.z+D-R), d=vec2(rd.y,rd.z); float A=dot(d,d), B=dot(o,d), C=dot(o,o)-R*R; t=(-B+sqrt(max(B*B-A*C,0.)))/A; vec2 q=o+d*t; s=R*atan(-q.y,-q.x); pol=smoothstep(.9,0.,s); }
  float x=ro.x+rd.x*t, dev=1.-pol, yq=s*.35+vaqt*.18;
  // taxlamlar: osilgan ogʻir ipak. h — boʻrtiq, n — qiyalik; naqsh ham taxlam bilan birga buraladi
  float a1=x*4.1+.55*sin(yq*.9)+.35*sin(x*1.3+1.), a2=x*9.3+1.7*sin(x*.8)+.5*sin(yq*1.3+x), h=.62*sin(a1)+.27*sin(a2)+.11*sin(x*21.+sin(yq)*1.2), n=.62*cos(a1)*4.1/6.+.27*cos(a2)*9.3/9.+.11*cos(x*21.+sin(yq)*1.2);
  float k2=dev+.22*pol; vec2 p=vec2((x+(.055*n+.03*sin(s*1.7+vaqt*.5+x*.8))*k2)*uK,(s-.25*vaqt*.12+.03*h*k2)*uK);
  vec3 yer=R0*(.82+.3*smoothstep(6.,1.,s)), col=vec3(0.); float yoy=mix(.085,.05,pol); for(int i=0;i<6;i++){ float o=(float(i)-2.5)/5.; col+=ip1(p+vec2(o*yoy,abs(o)*yoy*.6-yoy*.15),yer); } col/=6.;
  // toʻqilish: iplar tepadan navbat bilan tushadi
  if(och<.999){ float ipn=floor(p.x*17.), tush=9.*(1.-och)*(.55+.9*xh(ipn*.71))-1.2*(1.-och), ipk=abs(fract(p.x*17.)-.5)*2.; col=mix(R0*.42*(.75+.5*smoothstep(1.,.2,ipk)),col,smoothstep(tush-.05,tush+.35,s)); col+=mix(R2,R5,.3)*(1.-smoothstep(.0,.22,abs(s-tush)))*.8*min(1.,(1.-och)*8.); }
  // yorugʻlik: chapdan iliq nur, taxlam ichida soya, ipak yaltirashi
  float nur=.5-.5*n, chuq=smoothstep(-1.,.35,h), sham=pow(clamp(1.-abs(n+.42)*1.35,0.,1.),5.); col*=mix(1.,(.30+.95*nur)*mix(.42,1.08,chuq),dev*.92); col*=mix(1.,.80+.28*nur,pol*.8);
  col+=(col*.75+vec3(.05,.052,.045)*dot(col,vec3(.5)))*sham*dev*.85; col*=.965+.05*xh(floor(gl_FragCoord.x))*dev;
  float d=length(vec2(x*.17,(s-(D*.55))*.2)); col*=mix(1.04,.24,smoothstep(.12,1.2,d))*mix(.62,1.,smoothstep(.0,1.,length(vec2(x*.24,(s-D*.62)*.62)))); col*=mix(1.,.70,pol);
  float l=dot(col,vec3(.3,.59,.11)); col=mix(vec3(l),col,.90); col=mix(col,col*vec3(.86,1.,1.05),smoothstep(.35,.0,l)*.6);   // ranglar odamlardan oʻtib ketmasin
  col+=vec3(.030,.034,.026)*exp(-pow(length(vec2(x*.22,(s-D*1.05)*.34)),2.));                                             // sahna havosi
  gl_FragColor=vec4(col,1.); }`;
/** Sahna orti: mato devordan polga silliq tushadi. Ustunlar navbat bilan toʻrt ovozga tegishli: ovoz kuylasa, oʻz ustunlari rangga kiradi */
export function atlasFon(kanvas, { D = 3.4, uK = 1.15 } = {}) {
  const d = dastur(kanvas, FON); if (!d) return null; const { g, u } = d; ['yer', 'soprano', 'alt', 'tenor', 'bas', 'oq'].forEach((k, i) => d.rang('R' + i, RANGLAR[k])); g.uniform1f(u('D'), D); g.uniform1f(u('uK'), uK); g.uniform1f(u('ip'), 54); g.uniform1f(u('yum'), .055);
  return { olcham: d.olcham, chiz({ im, kam, vaqt = 0, och = 1, ov = [0, 0, 0, 0] }) { g.uniformMatrix4fv(u('im'), false, im); g.uniform3fv(u('kam'), kam); g.uniform1f(u('vaqt'), vaqt); g.uniform1f(u('och'), och); g.uniform4fv(u('ov'), ov); d.chiz(); } };
}

/** Har ovozning oʻz atlasi. kat — ustun eni (px): past ovoz — yirik naqsh, baland ovoz — mayda, xuddi toʻlqin uzunligidek */
export const MATO = {
  tun: { kat: 235, s: .57, r: ['#053b40', '#0a4d52', '#032c30', '#115a5e', '#0a4d52'] },
  bas: { kat: 330, s: .29, r: ['#2a3fd6', '#ff4f78', '#0a1046', '#fff6ea', '#ffb31a'] },
  tenor: { kat: 235, s: .86, r: ['#0c9a8c', '#ffc93f', '#04353a', '#fff6ea', '#f0285a'] },
  alt: { kat: 165, s: .43, r: ['#ffae12', '#d3164a', '#0b5a55', '#fff9ee', '#23308f'] },
  soprano: { kat: 112, s: .15, r: ['#ec2456', '#ffb31a', '#5c0a33', '#fff6ea', '#16c7b0'] },
};
const YASSI = `uniform vec2 olch; uniform float vaqt,u,kA,kB,sA,sB,zich,tak; uniform vec3 A0,A1,A2,A3,A4,B0,B1,B2,B3,B4;
vec3 mato(vec2 q,float k,float s,vec3 a,vec3 b,vec3 c,vec3 o,vec3 e){ vec2 p=q/k; if(tak>.5) p.x=mod(p.x,6.); vec4 r=abr(p,46.,s,max(mix(.055,.036,tak),1.8/k)); vec3 z=mix(a,b,r.x); z=mix(z,o,r.z); z=mix(z,c,r.y); z=mix(z,e,r.w); float i=abs(fract(p.x*46.)-.5)*2.; return z*(.95+.06*smoothstep(1.,.3,i)*(.6+.4*xh(floor(p.x*46.)))); }
void main(){ vec2 q=vec2(gl_FragCoord.x,olch.y-gl_FragCoord.y)/zich; float H=olch.y/zich, ip=floor(q.x/9.), b=u*(H*1.75+30.)-xh(ip)*H*.75-15.;
  vec2 w=q+vec2(5.*sin(q.y*.006+vaqt*.6),0.)*(1.-tak); vec3 c=q.y<b? mato(w,kB,sB,B0,B1,B2,B3,B4) : mato(w,kA,sA,A0,A1,A2,A3,A4);
  c=mix(c,B3,(1.-smoothstep(0.,14.,abs(q.y-b)))*step(.001,u)*step(u,.999)); if(tak<.5){ float a=q.x*.021+.9*sin(q.y*.0035+vaqt*.35)+vaqt*.12, n=.65*cos(a)+.35*cos(q.x*.053+1.1*sin(q.y*.006)+a*.4), l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,.90)*(.70-.17*n)+c*pow(clamp(1.-abs(n+.45)*1.4,0.,1.),4.)*.16; c*=mix(1.,.80,smoothstep(.25,.75,gl_FragCoord.x/olch.x)); } gl_FragColor=vec4(c,1.); }`;
export function atlasYassi(kanvas) {
  const d = dastur(kanvas, YASSI); if (!d) return null; const { g, u } = d; let z = 1; const qoʻy = (h, o) => { const m = MATO[o]; m.r.forEach((r, i) => d.rang(h + i, r)); g.uniform1f(u('s' + h), m.s); return m.kat; };
  return { olcham(w, h, zich) { z = zich; d.olcham(w, h, zich); g.uniform1f(u('zich'), zich); }, chiz({ dan, ga, u: p = 1, vaqt = 0, kat = 1, tak = 0 }) { g.uniform1f(u('kA'), qoʻy('A', dan) * kat); g.uniform1f(u('kB'), qoʻy('B', ga) * kat); g.uniform1f(u('u'), p); g.uniform1f(u('vaqt'), vaqt); g.uniform1f(u('tak'), tak); d.chiz(); } };
}
