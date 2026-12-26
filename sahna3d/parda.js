// Duxoba parda, yorugʻlik nurlari va changlar: hammasi oʻz sheyderida, rasm yuklanmaydi
import { AdditiveBlending, BufferGeometry, Color, ConeGeometry, DoubleSide, Float32BufferAttribute, Mesh, PlaneGeometry, Points, Quaternion, ShaderMaterial, Vector3 } from 'three';

/** tomon: -1 chap, 1 oʻng, 0 orqa parda. ochiq: 0 yopiq, 1 yigʻilgan */
export function parda({ en, boʻy, tomon, burma = 7, rang = '#8f1236', yorugʻ = 1, past = 0, zich = 90 }) {
  const m = new ShaderMaterial({
    side: DoubleSide,
    uniforms: { ochiq: { value: 0 }, vaqt: { value: 0 }, en: { value: en }, boy: { value: boʻy }, tomon: { value: tomon }, burma: { value: burma }, rang: { value: new Color(rang) }, yorug: { value: yorugʻ }, nur: { value: 1 } },
    vertexShader: `uniform float ochiq,vaqt,en,boy,tomon,burma; varying vec3 vN,vK; varying vec2 vU; varying float vC;
    void main(){ float u=uv.x, v=uv.y, k=clamp(ochiq*1.35-(1.-v)*.35,0.,1.); k=k*k*(3.-2.*k);
      float w=tomon==0.?2.:mix(1.04,.135-.03*sin(v*3.1),k), A=tomon==0.?.1:mix(.13,.2,k), f=u*burma*6.2832+.5*sin(v*2.6+u*5.)+.25*sin(vaqt*.7+u*9.);
      float s=sin(f)+.28*sin(f*2.+1.3), d=(cos(f)+.56*cos(f*2.+1.3))*burma*6.2832;
      float x=tomon==0.?(u-.5)*2.*en:tomon*(en-u*en*w), dx=tomon==0.?2.*en:-tomon*en*w;
      vec3 p=vec3(x,v*boy,A*s*mix(.75,1.,1.-v)+.03*sin(vaqt*.9+v*4.+u*3.)*(1.-v));
      vec3 n=normalize(vec3(-A*d/dx,0.,1.)); vC=s*.39+.5; vU=vec2(u,v); vN=normalize(normalMatrix*n); vec4 q=modelViewMatrix*vec4(p,1.); vK=-q.xyz; gl_Position=projectionMatrix*q; }`,
    fragmentShader: `uniform vec3 rang; uniform float yorug,tomon,nur; varying vec3 vN,vK; varying vec2 vU; varying float vC;
    void main(){ vec3 n=normalize(vN), k=normalize(vK); float l=max(0.,dot(n,normalize(vec3(-.35*(tomon==0.?0.:tomon),.45,.9)))), r=pow(1.-abs(dot(n,k)),2.2);
      float soya=mix(.22,1.,smoothstep(0.,.75,vC)); vec3 c=rang*(.1+.95*l*l)*soya+vec3(1.,.36,.5)*r*.16*soya;
      float jiyak=tomon==0.?0.:smoothstep(.052,.048,vU.y); c=mix(c,vec3(1.,.5,.12)*(.35+.75*l)*mix(.6,1.,soya)*(.82+.18*sin(vU.x*620.)),jiyak*.96);
      c*=mix(1.,.42,smoothstep(.55,1.,vU.y)); if(tomon==0.){ float d=length((vU-vec2(.5,.26))*vec2(1.5,1.15)); c*=mix(1.35,.2,smoothstep(.02,.62,d)); }
      gl_FragColor=vec4(c*yorug*nur,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const o = new Mesh(new PlaneGeometry(1, 1, tomon ? zich : 160, tomon ? 14 : 1), m); o.frustumCulled = false; o.position.y = past; return o;
}

const PAST = new Vector3(0, -1, 0), yoʻn = new Vector3();
/** Projektor nuri: chekkasi yumshoq konus */
export function nur(uzun, keng) {
  const m = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
    uniforms: { kuch: { value: .4 }, vaqt: { value: 0 }, rang: { value: new Color('#ffd3c4') }, uzun: { value: uzun } },
    vertexShader: `uniform float uzun; varying vec3 vN,vK,vP; varying float vY; void main(){ vP=position; vY=-position.y/uzun; vN=normalize(normalMatrix*normal); vec4 q=modelViewMatrix*vec4(position,1.); vK=normalize(-q.xyz); gl_Position=projectionMatrix*q; }`,
    fragmentShader: `uniform float kuch,vaqt; uniform vec3 rang; varying vec3 vN,vK,vP; varying float vY;
    void main(){ float a=pow(abs(dot(normalize(vN),vK)),2.6)*(1.-smoothstep(.34,.74,vY))*mix(1.,.35,vY);
      float t=sin(vP.x*2.1+vaqt*.35+vP.y*1.3)*sin(vP.y*1.7-vaqt*.28)*sin(vP.z*2.3+vaqt*.2); gl_FragColor=vec4(rang,1.)*a*kuch*(.86+.3*t);
      #include <colorspace_fragment>
    }`,
  });
  const o = new Mesh(new ConeGeometry(keng, uzun, 40, 6, true).translate(0, -uzun / 2, 0), m); o.renderOrder = 5; o.frustumCulled = false;
  o.qara = n => o.quaternion.copy(new Quaternion().setFromUnitVectors(PAST, yoʻn.copy(n).sub(o.position).normalize())); return o;
}

/** Nur ichida suzadigan changlar */
export function chang(soni, [x, y, z], piksel) {
  const p = [], s = [], g = new BufferGeometry(); for (let i = 0; i < soni; i++) { p.push((Math.random() - .5) * x, Math.random() * y, (Math.random() - .5) * z); s.push(Math.random()); }
  g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('s', new Float32BufferAttribute(s, 1));
  const m = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { vaqt: { value: 0 }, olcham: { value: piksel }, boy: { value: y }, kuch: { value: 1 } },
    vertexShader: `attribute float s; uniform float vaqt,olcham,boy; varying float vA; void main(){ vec3 p=position; p.y=mod(p.y+vaqt*(.03+.05*s),boy); p.x+=sin(vaqt*.2+s*40.)*.25; p.z+=cos(vaqt*.17+s*31.)*.25; vA=(.25+.75*s)*(.6+.4*sin(vaqt*(.6+s)+s*60.))*smoothstep(0.,.6,p.y)*smoothstep(boy,boy*.6,p.y); vec4 q=modelViewMatrix*vec4(p,1.); gl_PointSize=olcham*(.5+s)/-q.z; gl_Position=projectionMatrix*q; }`,
    fragmentShader: `varying float vA; uniform float kuch; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(1.,.8,.62,1.)*smoothstep(.5,0.,d)*vA*.5*kuch; }`,
  });
  const o = new Points(g, m); o.frustumCulled = false; o.renderOrder = 6; return o;
}
