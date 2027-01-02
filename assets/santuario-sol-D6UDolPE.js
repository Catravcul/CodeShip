import{n as e}from"./three.module-JIjGzcTs.js";import{_ as t,n,t as r,u as i}from"./acciones-BbF_HbvQ.js";import{$t as a,Cr as o,Fr as s,Ft as c,Ir as l,It as u,J as d,Lr as f,Pt as p,S as m,T as h,Zt as g,a as _,ar as v,at as ee,ct as te,f as ne,g as re,it as ie,j as ae,lt as oe,m as se,mr as ce,nt as y,on as le,or as b,st as ue,tn as de,x as fe,xr as pe,y as me,z as he,zt as ge}from"./looks-CiFppes8.js";import{t as _e}from"./resolucion-dinamica-CGUtZIxT.js";import{i as ve,n as ye,t as be}from"./gear-pad-BgRnCqlR.js";import{t as xe}from"./areas-window-COadKMF7.js";import{t as Se}from"./settings-store-ClT06Wyg.js";import{n as Ce}from"./corner-hud-C5WuTfjZ.js";import{t as we}from"./loading-screen-B7_3_eJJ.js";import{r as Te,t as Ee}from"./gears-Dbm4XsVn.js";import{a as De,r as Oe}from"./seguir-qvu3CQCd.js";import{a as ke,n as Ae,o as je,r as Me,t as Ne}from"./mission-guide-3etuMBx9.js";import{t as Pe}from"./guide-beacon-3tAIVrC_.js";import{t as Fe}from"./jugadora-BcNFBewQ.js";import{t as Ie}from"./cinematica-CHncovi7.js";/* empty css               */var Le=[{id:`nucleo`,radio:.4,absorbe:1},{id:`iris`,radio:.72,absorbe:.6},{id:`blanca`,radio:1,absorbe:.12}],Re=e=>{let t=Math.hypot(e.x,e.y,e.z)||1;return{x:e.x/t,y:e.y/t,z:e.z/t}},ze=(e,t,n=1)=>({x:e.x+t.x*n,y:e.y+t.y*n,z:e.z+t.z*n}),Be=(e,t)=>({x:e.x*t,y:e.y*t,z:e.z*t}),Ve=(e,t)=>({x:e.y*t.z-e.z*t.y,y:e.z*t.x-e.x*t.z,z:e.x*t.y-e.y*t.x}),He={ojoCentral:.32,cuenca:{ancho:.84,alto:.36},anillos:[{a:.856,b:.449,inc:.554,dz:.18,ojos:14},{a:.768,b:.638,inc:-.625,dz:-.017,ojos:13},{a:.699,b:.516,inc:-.22,dz:-.02,ojos:12},{a:.859,b:.576,inc:.645,dz:-.128,ojos:14}],anchoBanda:.08,aro:{ancho:.12,ojos:28},alas:[[74,1.1],[106,1.1],[22,1.25],[158,1.25],[-26,1.2],[-154,1.2],[-74,1.05],[-106,1.05]]};function Ue(e,t,n={}){let r=n.talla??1.7,i=Math.PI/180;return{id:e,iris:t,ojoCentral:{radio:He.ojoCentral*r,parpado:!1,cuenca:{ancho:He.cuenca.ancho*r,alto:He.cuenca.alto*r}},anillos:He.anillos.map((e,t)=>({semiMayor:e.a*r,semiMenor:e.b*r,ancho:He.anchoBanda*r,angulo:t*45*i,inclinacion:e.inc,desplazZ:e.dz*r,ojos:e.ojos})),aro:{radio:r,ancho:He.aro.ancho*r,ojos:He.aro.ojos},alas:He.alas.map(([e,t])=>({angulo:e*i,raiz:.72*r,largo:t*1.12*r,abre:44*i,plumas:9,ojos:2})),giro:0}}function We(e){let t={x:Math.cos(e.angulo),y:Math.sin(e.angulo),z:0},n=ze(Be({x:-Math.sin(e.angulo),y:Math.cos(e.angulo),z:0},Math.cos(e.inclinacion)),{x:0,y:0,z:1},Math.sin(e.inclinacion));return{u:t,v:n,n:Re(Ve(t,n))}}function Ge(e,t){let{u:n,v:r}=We(e),i=ze(ze(Be(n,e.semiMayor*Math.cos(t)),r,e.semiMenor*Math.sin(t)),{x:0,y:0,z:e.desplazZ}),a=e.semiMenor*Math.cos(t),o=e.semiMayor*Math.sin(t);return{p:i,ancho:Re(ze(Be(n,a),r,o))}}var Ke=e=>e*.42;function qe(e){let{n:t}=We(e),n=t.z<0?Be(t,-1):t;return Array.from({length:e.ojos},(t,r)=>({centro:Ge(e,(r+.5)/e.ojos*Math.PI*2).p,radio:Ke(e.ancho),mira:n,donde:`anillo`,doble:!0,capas:Le,parpado:!1,nervios:0}))}function Je(e){return Array.from({length:e.ojos},(t,n)=>{let r=(n+.5)/e.ojos*Math.PI*2;return{centro:{x:Math.cos(r)*e.radio,y:Math.sin(r)*e.radio,z:0},radio:Ke(e.ancho),mira:{x:0,y:0,z:1},donde:`aro`,doble:!0,capas:Le,parpado:!1,nervios:0}})}function Ye(e,t,n){let r=-.16*e.aro.radio,i={x:Math.cos(t.angulo)*t.raiz,y:Math.sin(t.angulo)*t.raiz,z:r},a=t.plumas>1?n/(t.plumas-1)-.5:0,o=t.angulo+a*t.abre;return{raiz:i,dir:{x:Math.cos(o),y:Math.sin(o),z:0},largo:t.largo*(1-.55*Math.abs(a))}}function Xe(e,t){let n=Ke(e.anillos[0]?.ancho??e.aro.ancho)*1.05;return Array.from({length:t.ojos},(r,i)=>{let a=Ye(e,t,Math.floor(t.plumas/2)),o=.42+.3*i;return{centro:ze(ze(a.raiz,a.dir,a.largo*o),{x:0,y:0,z:1},.02*e.aro.radio),radio:n,mira:{x:0,y:0,z:1},donde:`ala`,doble:!0,capas:Le,parpado:!1,nervios:0}})}function Ze(e){return[{centro:{x:0,y:0,z:0},radio:e.ojoCentral.radio,mira:{x:0,y:0,z:1},donde:`central`,doble:!0,capas:Le,parpado:!1,nervios:0},...e.anillos.flatMap(qe),...Je(e.aro),...e.alas.flatMap(t=>Xe(e,t))]}function Qe(e){let t=e.aro.radio+e.aro.ancho/2,n=t;for(let r of e.alas)for(let i=0;i<r.plumas;i++){let a=Ye(e,r,i),o=ze(a.raiz,a.dir,a.largo);t=Math.max(t,Math.abs(o.x)),n=Math.max(n,Math.abs(o.y))}return{ancho:2*t,alto:2*n}}var $e=new l(.25,-1,.35).normalize(),et=`
attribute float aTipo;
attribute float aOjos;
attribute float aVel;
attribute float aMedio;
varying float vMedio;
varying vec2 vUv;
varying float vTipo;
varying float vOjos;
varying float vVel;
varying vec3 vN;
varying vec3 vV;
void main() {
  vUv = uv;
  vTipo = aTipo;
  vOjos = aOjos;
  vVel = aVel;
  vMedio = aMedio;
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,tt=`
uniform vec3 uLuz;
uniform float uOjo;
varying float vMedio;
varying vec2 vUv;
varying float vTipo;
varying float vOjos;
varying float vVel;
varying vec3 vN;
varying vec3 vV;
float h1(float p) { return fract(sin(p * 91.7) * 43758.5); }
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  float luz = 0.78 + 0.4 * max(dot(n, uLuz), 0.0) + 0.12 * max(dot(n, -uLuz), 0.0);
  vec3 c;
  if (vTipo > 1.5) {
    // The central eye's socket: pale skin with the folds of its lids round the opening.
    float t = vUv.y;
    float pliegue = 0.5 + 0.5 * sin(t * 26.0 + sin(vUv.x * 18.0) * 0.6);
    c = mix(vec3(0.86, 0.72, 0.6), vec3(0.62, 0.46, 0.36), 0.35 * pliegue * smoothstep(0.05, 0.5, t));
    // The dark line of the opening, as drawn.
    c *= mix(0.35, 1.0, smoothstep(0.0, 0.07, t));
    c *= mix(1.0, 0.7, smoothstep(0.8, 1.0, t));
  } else {
    // A band: the eyes sit in its middle line, every 1/N of its length; each one shows through an almond opening.
    float s = vUv.x * vOjos;
    float du = (fract(s) - 0.5) * vVel * 6.2831853 / vOjos;
    float dv = vUv.y * vMedio;
    float lh = vMedio * 1.35, hh = vMedio * 0.72;
    float alm = abs(dv) / max(1e-4, hh * (1.0 - (du / lh) * (du / lh)));
    // Inside the almond the eyeball shows (the band goes through its middle); past the ball, the opening's dark corners.
    float re = vMedio * uOjo * 0.97;
    bool enAlm = abs(du) < lh && alm < 1.0;
    if (enAlm && du * du + dv * dv < re * re) discard;
    vec3 oro = vec3(0.77, 0.63, 0.4) * (0.92 + 0.08 * h1(floor(s)));
    // The lid round each eye: lighter, then the opening's dark line.
    float cerca = abs(du) < lh * 1.25 ? 1.0 - smoothstep(1.0, 1.5, abs(dv) / max(1e-4, hh * 1.3 * (1.0 - min(1.0, (du / (lh * 1.25)) * (du / (lh * 1.25)))))) : 0.0;
    c = mix(oro, vec3(0.9, 0.8, 0.6), 0.6 * cerca);
    c = mix(c, vec3(0.25, 0.17, 0.08), (abs(du) < lh ? 1.0 - smoothstep(1.0, 1.18, alm) : 0.0));
    if (enAlm) c = vec3(0.66, 0.46, 0.36);
    // The band's dark edges and a fine inner line, as in the drawing.
    float borde = abs(vUv.y);
    c = mix(c, vec3(0.3, 0.2, 0.1), smoothstep(0.84, 0.97, borde));
    c *= 1.0 - 0.12 * smoothstep(0.7, 0.78, borde) * (1.0 - smoothstep(0.78, 0.86, borde));
  }
  // A little sheen of old gold where it turns from the light.
  float f = pow(1.0 - abs(dot(n, normalize(vV))), 3.0);
  gl_FragColor = vec4(c * luz + vec3(1.0, 0.85, 0.6) * f * 0.12, 1.0);
}`,nt=`
varying vec3 vP;
varying vec3 vV;
varying vec3 vNW;
varying vec3 vVW;
varying vec3 vC;
void main() {
  mat4 mi = modelMatrix * instanceMatrix;
  vec4 w = mi * vec4(position, 1.0);
  mat3 r = mat3(mi);
  float s = max(1e-6, length(r[0]));
  r /= s;
  vP = position;
  // The ray from the camera to this point, in the eye's own frame (for the iris's parallax under the cornea).
  vV = transpose(r) * normalize(w.xyz - cameraPosition);
  vNW = r * normal;
  vVW = normalize(cameraPosition - w.xyz);
  #ifdef USE_INSTANCING_COLOR
  vC = instanceColor;
  #else
  vC = vec3(0.5);
  #endif
  gl_Position = projectionMatrix * viewMatrix * w;
}`,rt=`
uniform vec3 uLuz;
uniform float uDetalle;
varying vec3 vP;
varying vec3 vV;
varying vec3 vNW;
varying vec3 vVW;
varying vec3 vC;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec3 p = normalize(vP);
  vec3 v = normalize(vV);
  // One iris at each pole: mirror the back one onto the front.
  float lado = p.z < 0.0 ? -1.0 : 1.0;
  p.z *= lado;
  v.z *= lado;
  const float ZI = 0.82;            // the iris plane, under the cornea
  const float RI = 0.5724;          // the iris's radius there: sqrt(1 - ZI²)
  // The white: ivory, a little pink towards the edge of the iris, with fine veins.
  float ang = atan(p.y, p.x);
  float venas = smoothstep(0.86, 0.99, ruido(vec2(ang * 9.0, p.z * 14.0)) ) * smoothstep(0.2, 0.75, p.z) * uDetalle;
  vec3 c = mix(vec3(0.96, 0.94, 0.9), vec3(0.93, 0.8, 0.76), smoothstep(0.35, 0.8, p.z) * 0.5);
  c = mix(c, vec3(0.75, 0.25, 0.22), venas * 0.5);
  // Its shadow ring round the cornea (the limbus seen on the white).
  c *= 1.0 - 0.35 * smoothstep(ZI - 0.12, ZI - 0.01, p.z);
  float esp = 0.0;
  if (p.z > ZI - 0.015) {
    // Through the cornea: where the ray meets the iris plane, a little deeper than the surface.
    float t = (ZI - 0.06 - p.z) / min(-0.08, v.z);
    vec3 q = p + v * t;
    float r = length(q.xy) / RI;
    float a = atan(q.y, q.x);
    vec3 iris = vC;
    // Fibres from the pupil out, the ruff (collarette) and the darker outer ring.
    float fib = ruido(vec2(a * 22.0, r * 3.0)) * 0.6 + ruido(vec2(a * 61.0, r * 9.0)) * 0.4;
    vec3 ic = iris * (0.55 + 0.75 * fib * uDetalle + 0.3 * (1.0 - uDetalle));
    float coll = smoothstep(0.08, 0.0, abs(r - 0.56 - 0.03 * sin(a * 14.0)));
    ic = mix(ic, mix(iris, vec3(1.0, 0.95, 0.8), 0.45), coll * 0.6);
    float crip = smoothstep(0.72, 0.9, ruido(vec2(a * 9.0, r * 6.0))) * step(0.45, r) * uDetalle;
    ic *= 1.0 - 0.45 * crip;
    ic = mix(ic, iris * 0.18, smoothstep(0.8, 1.0, r));
    // The pupil: the black core; only a thread of the iris's light bends round its edge.
    float pup = 0.42;
    vec3 nucleo = iris * 1.6 * smoothstep(0.05, 0.0, abs(r - pup)) * 0.55;
    ic = r < pup ? nucleo : ic;
    c = mix(c, ic, smoothstep(1.06, 0.98, r));
    esp = 1.0;
  }
  vec3 nw = normalize(vNW);
  float luz = 0.55 + 0.45 * max(dot(nw, uLuz), 0.0) + 0.15;
  c *= luz;
  // The cornea's wet shine: the light's highlight and a thin bright rim.
  vec3 refl = reflect(-normalize(vVW), nw);
  float brillo = pow(max(dot(refl, uLuz), 0.0), 60.0) * (0.4 + 0.6 * esp);
  c += vec3(1.0) * brillo * 0.9;
  gl_FragColor = vec4(c, 1.0);
}`,it=`
attribute float aSemilla;
varying vec2 vUv;
varying float vS;
void main() {
  vUv = uv;
  vS = aSemilla;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0);
}`,at=`
uniform float uT;
varying vec2 vUv;
varying float vS;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  float u = vUv.x, v = vUv.y;
  // The flame runs from the root to the tip: its noise scrolls outwards and flickers.
  float n1 = ruido(vec2(u * 7.0 - uT * 2.6 + vS * 13.0, v * 2.5 + vS));
  float n2 = ruido(vec2(u * 17.0 - uT * 4.1 + vS * 7.0, v * 6.0 - vS));
  float n = n1 * 0.65 + n2 * 0.35;
  // A feather's outline: round at the root, widest past the middle, tapering to a flickering tip.
  float ancho = sin(3.14159 * pow(clamp(u, 0.0, 1.0), 0.6)) * (0.7 + 0.3 * (1.0 - u)) * (0.8 + 0.35 * n);
  float d = abs(v) / max(1e-3, ancho);
  float punta = smoothstep(1.0, 0.72, u + 0.28 * (n - 0.5));
  float m = smoothstep(1.0, 0.55, d) * punta;
  if (m < 0.02) discard;
  // Hot in its heart (white, yellow), cooler at its edges and its tip (orange, red).
  float calor = clamp((1.0 - d) * 1.25 * (1.1 - 0.75 * u) + 0.2 * n, 0.0, 1.0);
  vec3 c = mix(vec3(0.75, 0.08, 0.02), vec3(1.0, 0.45, 0.05), smoothstep(0.1, 0.45, calor));
  c = mix(c, vec3(1.0, 0.85, 0.3), smoothstep(0.45, 0.75, calor));
  c = mix(c, vec3(1.0, 0.98, 0.85), smoothstep(0.78, 0.98, calor));
  // The feather's quill: a brighter line down its middle.
  c += vec3(1.0, 0.8, 0.4) * smoothstep(0.08, 0.0, abs(v)) * (1.0 - u) * 0.35;
  gl_FragColor = vec4(c * 1.15, m * (0.75 + 0.25 * calor));
}`;function ot(e,t,n,r,i,a){let o=[],s=[],c=[],u=[],f=[],p=[],m=[],h=[];for(let d=0;d<=r;d++){let g=d/r,_=e(g),v=t(g),ee=e(g+.001).sub(e(g-.001)).multiplyScalar(500),te=new l().crossVectors(ee,v).normalize(),ne=ee.length()/(Math.PI*2);for(let e of[-1,1])o.push(_.x+v.x*e*n*.5,_.y+v.y*e*n*.5,_.z+v.z*e*n*.5),s.push(te.x,te.y,te.z),c.push(g,e),u.push(i),f.push(a),p.push(ne),m.push(n/2);d<r&&h.push(2*d,2*d+1,2*d+2,2*d+1,2*d+3,2*d+2)}let g=new re;return g.setAttribute(`position`,new d(o,3)),g.setAttribute(`normal`,new d(s,3)),g.setAttribute(`uv`,new d(c,2)),g.setAttribute(`aTipo`,new d(u,1)),g.setAttribute(`aOjos`,new d(f,1)),g.setAttribute(`aVel`,new d(p,1)),g.setAttribute(`aMedio`,new d(m,1)),g.setIndex(h),g}function st(e,t){let{ancho:n}=e.ojoCentral.cuenca,r=e.ojoCentral.radio*1.07,i=r*.92,a=r*.4,o=n/2,s=r*1.08,c=[],u=[],f=[],p=[],m=[],h=[];for(let e=0;e<=8;e++){let n=e/8;for(let e=0;e<=64;e++){let d=e/64*Math.PI*2,h=Math.sin(d),g=Math.cos(d)*(i+(o-i)*n),_=h*(.55+.45*Math.abs(h)+.45*n*(1-Math.abs(h)))*(a+(s-a)*n),v=Math.sqrt(Math.max(0,r*r-g*g-_*_));c.push(g,_,v*t);let ee=new l(g,_,Math.max(v,r*.4)*t).normalize();u.push(ee.x,ee.y,ee.z),f.push(e/64,n),p.push(2),m.push(1)}}for(let e=0;e<8;e++)for(let n=0;n<64;n++){let r=e*65+n,i=r+64+1;t>0?h.push(r,i,r+1,i,i+1,r+1):h.push(r,r+1,i,i,r+1,i+1)}let g=new re;return g.setAttribute(`position`,new d(c,3)),g.setAttribute(`normal`,new d(u,3)),g.setAttribute(`uv`,new d(f,2)),g.setAttribute(`aTipo`,new d(p,1)),g.setAttribute(`aOjos`,new d(m,1)),g.setAttribute(`aVel`,new d(m,1)),g.setAttribute(`aMedio`,new d(m,1)),g.setIndex(h),g}function ct(e){let t=e.anillos.map(e=>ot(t=>{let{p:n}=Ge(e,t*Math.PI*2);return new l(n.x,n.y,n.z)},t=>{let{ancho:n}=Ge(e,t*Math.PI*2);return new l(n.x,n.y,n.z)},e.ancho,160,0,e.ojos)),n=e.aro.radio;t.push(ot(e=>new l(Math.cos(e*Math.PI*2)*n,Math.sin(e*Math.PI*2)*n,0),e=>new l(Math.cos(e*Math.PI*2),Math.sin(e*Math.PI*2),0),e.aro.ancho,200,1,e.aro.ojos)),t.push(st(e,1),st(e,-1));let r=_(t);for(let e of t)e.dispose();return r}function lt(e){let t=[],n=[],r=[],i=[],a=0;e.alas.forEach((o,s)=>{for(let c=0;c<o.plumas;c++){let l=Ye(e,o,c),u=.22*e.aro.radio*(.75+.5*(l.largo/o.largo)),d=-l.dir.y,f=l.dir.x,p=l.raiz.z+.004*c;for(let e=0;e<=8;e++){let o=e/8,m=l.raiz.x+l.dir.x*l.largo*o,h=l.raiz.y+l.dir.y*l.largo*o;for(let e of[-1,1])t.push(m+d*e*u*.5,h+f*e*u*.5,p),n.push(o,e),r.push((s*7.31+c*1.618)%10);e<8&&i.push(a+2*e,a+2*e+1,a+2*e+2,a+2*e+1,a+2*e+3,a+2*e+2)}a+=18}});let o=new re;return o.setAttribute(`position`,new d(t,3)),o.setAttribute(`uv`,new d(n,2)),o.setAttribute(`aSemilla`,new d(r,1)),o.setIndex(i),o}var ut=class{ofanim;root=new y;bandas;alas;centrales;ojos;locales;tiempo={value:0};ocultos=new Set;m=new p;w=new p;constructor(e){this.ofanim=e;let t=Ue(`tipo`,0,{talla:1}),n={value:$e},r=e.length;this.bandas=new oe(ct(t),new b({vertexShader:et,fragmentShader:tt,uniforms:{uLuz:n,uOjo:{value:2*Ke(1)}},side:2}),r);let i=(e,t,r)=>new oe(new ee(1,e),new b({vertexShader:nt,fragmentShader:rt,uniforms:{uLuz:n,uDetalle:{value:t}}}),r),a=Ze(t).slice(1);this.centrales=i(5,1,r),this.ojos=i(2,.7,r*a.length),this.alas=new oe(lt(t),new b({vertexShader:it,fragmentShader:at,uniforms:{uT:this.tiempo},transparent:!0,depthWrite:!1,side:2}),r),this.alas.renderOrder=4;let o=new l(0,0,1);this.locales=a.map(e=>{let t=new le().setFromUnitVectors(o,new l(e.mira.x,e.mira.y,e.mira.z).normalize());return new p().compose(new l(e.centro.x,e.centro.y,e.centro.z),t,new l(e.radio,e.radio,e.radio))});let s=new h;e.forEach((e,t)=>{s.setHex(e.iris),this.centrales.setColorAt(t,s);for(let e=0;e<a.length;e++)this.ojos.setColorAt(t*a.length+e,s)});for(let e of[this.bandas,this.alas,this.centrales,this.ojos])e.frustumCulled=!1;this.root.add(this.alas,this.bandas,this.centrales,this.ojos)}ocultar(e,t){t?this.ocultos.add(e):this.ocultos.delete(e)}update(e,t){this.tiempo.value=e;let{m:n,w:r}=this,i=this.locales.length;this.ofanim.forEach((e,a)=>{let o=t[a];if(!o)return;let s=this.ocultos.has(a)?0:e.aro.radio*(o.escala??1);r.makeRotationY(o.rumbo).setPosition(o.x,o.y,o.z),r.multiply(n.makeScale(s,s,s)),this.bandas.setMatrixAt(a,r),this.alas.setMatrixAt(a,r);let c=e.ojoCentral.radio/e.aro.radio;this.centrales.setMatrixAt(a,n.copy(r).multiply(new p().makeScale(c,c,c)));for(let e=0;e<i;e++)this.ojos.setMatrixAt(a*i+e,n.multiplyMatrices(r,this.locales[e]))});for(let e of[this.bandas,this.alas,this.centrales,this.ojos])e.instanceMatrix.needsUpdate=!0}dispose(){for(let e of[this.bandas,this.alas,this.centrales,this.ojos])e.geometry.dispose(),e.material.dispose()}},x={factSheet:`NASA Goddard, Sun Fact Sheet (D. R. Williams), https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html`,nasaFacts:`NASA, Sun facts, https://science.nasa.gov/sun/facts`,interior:`NASA MSFC, The Solar Interior, https://solarscience.msfc.nasa.gov/interior.shtml`,superficie:`NASA MSFC, The Photosphere, https://solarscience.msfc.nasa.gov/surface.shtml`,granulos:`NASA MSFC, Surface Features (granules, supergranules, sunspots), https://solarscience.msfc.nasa.gov/feature1.shtml`,cromosfera:`NASA MSFC, The Chromosphere, https://solarscience.msfc.nasa.gov/chromos.shtml`,protuberanciasPlasma:`Labrosse et al. 2010, «Physics of Solar Prominences: I», Space Sci. Rev. 151, 243–332`,protuberanciasCampo:`Mackay et al. 2010, «Physics of Solar Prominences: II», Space Sci. Rev. 151, 333–399`,fisica:`Constantes CODATA 2018 (σ de Stefan–Boltzmann, k de Boltzmann, μ0)`,ofanim:`Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167)`,ar13664:`Kontogiannis et al. 2024, Astronomy & Astrophysics (AR 13664 seguida 94 días con Solar Orbiter: hasta 15 veces el ancho de la Tierra, 969 fulguraciones, 38 de clase X y 146 de clase M), resumido en Live Science, https://www.livescience.com/space/the-sun/giant-sunspot-that-triggered-recent-solar-superstorm-shot-out-nearly-1-000-flares-and-a-secret-x-rated-explosion-record-breaking-study-reveals`,x58:`NASA Scientific Visualization Studio, «An X5.8 flare from Active Region 13664 - May 11, 2024» (SDO/AIA 131, 171 y 304 Å), https://science.nasa.gov/svs/an-x58-flare-from-active-region-13664-may-11-2024/`,swpc:`NOAA SWPC, «Evolution and Impact of Active Region 13664», https://www.spaceweather.gov/news/evolution-and-impact-active-region-13664`,oscurecimientoBorde:`Eddington 1926 / Neckel & Labs 1994, «Solar limb darkening», Sol. Phys. 153, 91: I(μ) ≈ I₀ (0,4 + 0,6 μ) en el visible; el borde se ve más oscuro y rojizo`,relieveGranulos:`Nordlund, Stein y Asplund 2009, «Solar Surface Convection», Living Rev. Sol. Phys. 6, 2: los gránulos suben en el centro (1–2 km/s) y bajan por las calles, con un relieve de la superficie τ=1 de ~100–200 km`,fibrillas:`Rutten 2007, «Observing the Solar Chromosphere», ASP Conf. Ser. 368, 27: fibrillas H-alfa oscuras sobre el disco, peinadas por el campo desde las manchas, a ~1 500–3 000 km`,espiculas:`De Pontieu et al. 2007, «A Tale of Two Spicules», PASJ 59, S655 (arXiv:0710.2934): tipo II de ≤200 km de ancho, 1 000–7 000 km de alto (1–2 Mm en regiones activas), 50–150 km/s, 10–60 s`,bucles:`Reale 2014, «Coronal Loops: Observations and Modeling of Confined Plasma», Living Rev. Solar Phys. 11, 4: bucles de región activa de 10 000–100 000 km, de 1 a 3 MK`,lluvia:`Antolin & Rouppe van der Voort 2012, ApJ 745, 152 (arXiv:1112.0656): gotas de lluvia coronal de ~310 km de ancho y ~710 km de largo, < 7 000 K, caen a ~70 km/s`,color:`Scientific American, «What color is the Sun?»: blanco visto desde el espacio; el aire lo amarillea y al atardecer lo enrojece, https://www.scientificamerican.com/article/what-color-is-the-sun`,codeship:`CastLove, D167 (Berón 2026-12-15), docs/plan-2026-12-15.md`,mision:`CastLove, D168 (Berón 2026-12-15: «Doménica era un ser del Sol… va hasta el núcleo… un pozo que parece el universo… aparece en la Tierra transformada en humana»), docs/plan-2026-12-15.md`},S=(e,t,n,r)=>({valor:e,realidad:t,fuente:n,...r?{nota:r}:{}}),dt=S(695700,`real`,x.factSheet,`radio volumétrico medio`),C=dt.valor,ft=e=>e+273,pt=[{id:`nucleo`,nombre:`El núcleo`,desdeKm:S(0,`real`,x.interior),hastaKm:S(.25*C,`real`,x.interior,`el 25 % interior, unos 175 000 km`),temperaturaK:S([1571e4,7855e3],`real`,`${x.factSheet}; ${x.interior}`,`en el borde, la mitad que en el centro`),densidadKgM3:S([162200,2e4],`real`,`${x.factSheet}; ${x.interior}`,`150 g/cm³ en el centro, 20 g/cm³ en el borde`),presionBar:S(2477e8,`real`,x.factSheet,`presión central`),que:`La gravedad aprieta el hidrógeno hasta fundirlo en helio (cadena protón-protón): el motor del Sol. Calor y presión se crean el uno al otro.`,enEscena:`No se ve desde la fotosfera: es el destino de la primera misión (T126).`},{id:`radiativa`,nombre:`La zona radiativa`,desdeKm:S(.25*C,`real`,x.interior),hastaKm:S(.7*C,`real`,x.interior),temperaturaK:S([ft(7e6),ft(2e6)],`real`,x.interior),densidadKgM3:S([2e4,200],`real`,x.interior,`de 20 a 0,2 g/cm³`),que:`La energía sale como luz que rebota de átomo en átomo: tarda unos 170 000 años en cruzarla. En su techo, la tacoclina, nace el campo magnético (dínamo).`,enEscena:`No se ve desde la fotosfera.`},{id:`convectiva`,nombre:`La zona convectiva`,desdeKm:S(.7*C,`real`,x.interior,`desde unos 200 000 km de profundidad`),hastaKm:S(C,`real`,x.interior),temperaturaK:S([ft(2e6),5772],`real`,`${x.interior}; ${x.factSheet}`),densidadKgM3:S([200,2e-4],`real`,x.interior,`0,0000002 g/cm³ en la superficie`),que:`El plasma hierve: sube caliente, se enfría y baja. Sus burbujas asoman arriba como gránulos (~1 000 km, ~20 min, más de 7 km/s) y supergránulos (~35 000 km).`,enEscena:`Su techo es la granulación del suelo, que se mueve.`},{id:`fotosfera`,nombre:`La fotosfera`,desdeKm:S(C,`real`,x.superficie),hastaKm:S(C+100,`real`,x.superficie,`unos 100 km según MSFC; NASA dice unos 400 km (250 millas)`),temperaturaK:S([5772,5772],`real`,x.factSheet,`temperatura efectiva; las manchas, ~3 700 K en su centro`),densidadKgM3:S([2e-4,2e-4],`real`,x.interior),que:`La superficie visible: plasma sin suelo. Gránulos brillantes con calles oscuras entre ellos y manchas más frías donde el campo magnético frena la convección.`,enEscena:`El «suelo» de la escena: gránulos animados, manchas con umbra y penumbra.`},{id:`cromosfera`,nombre:`La cromosfera`,desdeKm:S(C+100,`real`,x.superficie),hastaKm:S(C+2100,`licencia`,x.cromosfera,`MSFC la llama capa irregular sin dar su grosor; ~2 000 km es el valor de manual`),temperaturaK:S([ft(6e3),ft(2e4)],`real`,x.cromosfera,`la temperatura SUBE al alejarse`),que:`Una capa fina y rojiza (la luz H-alfa del hidrógeno) donde la temperatura vuelve a subir.`,enEscena:`El velo rojo del horizonte.`},{id:`transicion`,nombre:`La región de transición`,desdeKm:S(C+2100,`licencia`,x.nasaFacts),hastaKm:S(C+2200,`licencia`,x.nasaFacts,`NASA: «la capa fina donde la cromosfera se calienta deprisa y se vuelve corona»`),temperaturaK:S([ft(2e4),ft(2e6)],`real`,x.nasaFacts),que:`La capa fina donde la cromosfera se calienta de golpe y se vuelve corona.`,enEscena:`Entre el velo rojo y el cielo blanco.`},{id:`corona`,nombre:`La corona`,desdeKm:S(C+2200,`licencia`,x.nasaFacts),hastaKm:S(C+5*C,`licencia`,x.nasaFacts,`se extiende millones de km y se vuelve viento solar`),temperaturaK:S([ft(2e6),ft(2e6)],`real`,x.nasaFacts,`hasta 2 millones de °C`),que:`La atmósfera exterior, tenue y a millones de grados; de ella sale el viento solar.`,enEscena:`El cielo nacarado sobre la escena.`}],mt={que:`Plasma más frío y denso que la corona, suspendido sobre la superficie por un campo magnético local fuerte, en arcos de decenas de miles de km que duran días o meses.`,sostenidaPor:S(`campo magnético local`,`real`,x.nasaFacts),temperaturaK:S([5e3,1e4],`real`,x.protuberanciasPlasma),densidadM3:S([0x38d7ea4c68000,0x16345785d8a0000],`real`,x.protuberanciasPlasma),campoG:S([3,30],`real`,x.protuberanciasCampo),alturaKm:S([1e4,1e5],`real`,x.protuberanciasCampo,`decenas de miles de km`)};function ht(e){return pt.find(t=>e>=t.desdeKm.valor&&e<t.hastaKm.valor)??pt[pt.length-1]}S(1,`real`,x.codeship,`1 m de la escena = 1 m: nada se encoge`),S(`blanco`,`real`,x.color);var gt={nombre:`La región activa 13664`,anchoKm:S(191130,`real`,x.ar13664,`hasta 15 veces el diámetro de la Tierra`),fulguraciones:S({total:969,claseX:38,claseM:146},`real`,x.ar13664,`en 94 días (16 de abril a 18 de julio de 2024)`),mayorVista:S(`X5,8 el 11 de mayo de 2024`,`real`,x.x58),tormenta:S(`G5 (extrema) el 10–11 de mayo de 2024, la mayor en 21 años`,`real`,x.ar13664)},_t=1e3,w=(e,t,n,r,i,a,o)=>({id:e,nombre:t,x:n*_t,z:r*_t,umbra:i*_t,penumbra:a*_t,polaridad:o}),T=[w(`cabeza`,`La mancha de cabeza`,62e3,-4e3,6500,15e3,1),w(`cabeza-2`,`La segunda umbra de cabeza`,7e4,7e3,3500,9e3,1),w(`delta-n`,`El delta, umbra norte`,-4e3,5e3,4500,11e3,1),w(`delta-s`,`El delta, umbra sur`,6e3,-4500,4e3,1e4,-1),w(`grande`,`La mancha grande`,-52e3,9e3,6e3,15e3,-1),w(`cola`,`La mancha de cola`,-72e3,-7e3,3500,8500,-1),w(`poro-1`,`Un poro del oeste`,32e3,16e3,1500,3800,1),w(`poro-2`,`Un poro del centro`,-26e3,-15e3,2e3,5e3,-1),w(`poro-3`,`Un poro de cabeza`,88e3,-12e3,1300,3200,1),w(`poro-4`,`Un poro de cola`,-92e3,12e3,1800,4500,-1)],vt=(()=>{let e=T.find(e=>e.id===`delta-n`),t=T.find(e=>e.id===`delta-s`),n=t.x-e.x,r=t.z-e.z,i=Math.hypot(n,r);return{x:(e.x+t.x)/2,z:(e.z+t.z)/2,dir:{x:-r/i,z:n/i},medioLargo:14e3*_t}})(),yt={periodoS:S(240,`licencia`,x.ar13664,`real: ~1 cada 2 horas de media; aquí, cada 4 minutos para verla`),separacionM:9e3*_t},bt={anchoKm:S([120,200],`real`,x.espiculas),altoKm:S([1e3,7e3],`real`,x.espiculas),altoRegionActivaKm:S([1e3,2e3],`real`,x.espiculas),velocidadKmS:S([50,150],`real`,x.espiculas),vidaS:S([10,60],`real`,x.espiculas)},xt={largoKm:S([1e4,1e5],`real`,x.bucles),temperaturaMK:S([1,3],`real`,x.bucles)},St={anchoKm:S(310,`real`,x.lluvia),largoKm:S(710,`real`,x.lluvia),velocidadKmS:S(70,`real`,x.lluvia),aceleracionDibujo:20},Ct={1:30,3:3e3,6:6e4,9:6e5},wt={anchoKm:S(1e3,`real`,x.granulos),vidaS:S(1200,`real`,x.granulos,`unos 20 minutos`),velocidadKmS:S(7,`real`,x.granulos,`más de 7 km/s dentro`),anchoM:13e5,vidaDibujoS:120},Tt=12e7,Et=S(dt.valor*1e3,`real`,dt.fuente),Dt=e=>e*e/(Et.valor+Math.sqrt(Math.max(0,Et.valor**2-e*e))),Ot={tamanoKm:S([1600,160900],`real`,x.nasaFacts),umbraK:S(3700,`real`,x.granulos),vida:S(`de días a semanas`,`real`,x.granulos)},kt=T.find(e=>e.id===`grande`),E={id:`descenso`,nombre:`El punto de descenso`,x:kt.x,h:3e5,z:kt.z};S([90,380],`licencia`,mt.alturaKm.fuente,`del dibujo anterior, a 25 km/m`);var At=[{id:`constructores`,nombre:`Los constructores`,centro:{x:14e6,h:25e5,z:13e6},radio:16,temas:[`edificio`,`razonamiento`,`paciencia`,`amistad`,`constancia`],miembros:[{id:`Zohar`,iris:16756794,oficio:`levanta arcos`},{id:`Ardén`,iris:16738874,oficio:`levanta arcos`},{id:`Selá`,iris:4640960,oficio:`calcula campos`},{id:`Corel`,iris:15258186,oficio:`funde quarks`}]},{id:`memoria`,nombre:`Los guardianes de la memoria`,centro:{x:-2e7,h:15e5,z:-26e6},radio:14,temas:[`memoria`,`constancia`,`compasion`,`paciencia`,`amistad`],miembros:[{id:`Nogah`,iris:6990079,oficio:`guarda lo visto`},{id:`Ilún`,iris:10216298,oficio:`guarda lo visto`},{id:`Radía`,iris:16743088,oficio:`cuenta historias`}]},{id:`escuela`,nombre:`La clase de quarks`,centro:{x:4e7,h:2e6,z:-21e6},radio:18,temas:[`razonamiento`,`valor`,`paciencia`,`memoria`,`edificio`],miembros:[{id:`Helia`,iris:16765562,oficio:`maestra de quarks`},{id:`Fotia`,iris:5955839,oficio:`aprende`},{id:`Lumen`,iris:13208319,oficio:`aprende`},{id:`Ignea`,iris:16734810,oficio:`aprende`},{id:`Talía`,iris:8060868,oficio:`aprende`}]},{id:`acogida`,nombre:`Los de la acogida`,centro:{x:-34e6,h:12e5,z:26e6},radio:13,temas:[`amistad`,`compasion`,`autocuidado`,`memoria`,`valor`],miembros:[{id:`Amarí`,iris:16752848,oficio:`recibe a los que llegan`},{id:`Orén`,iris:16773226,oficio:`recibe a los que llegan`},{id:`Sirel`,iris:9097471,oficio:`cuida a los cansados`}]},{id:`mancha`,nombre:`Los que descansan en la mancha`,centro:{x:-52e6,h:9e5,z:9e6},radio:12,temas:[`autocuidado`,`valor`,`constancia`,`razonamiento`,`compasion`],miembros:[{id:`Eloén`,iris:11599738,oficio:`vigila la mancha grande`},{id:`Kaelo`,iris:16751194,oficio:`sueña con el núcleo`},{id:`Ninar`,iris:8042751,oficio:`vigila la mancha grande`}]}],jt=`Doménica`,Mt=11836671,Nt=Ue(jt,Mt,{talla:1.7}),Pt={x:-34e6+40,h:12e5,z:26e6+12,rumbo:Math.atan2(40,12)},Ft={radio:Tt,alturaMin:3e5,alturaMax:15e7,cuerpo:Math.max(Qe(Nt).ancho,Qe(Nt).alto)/2};function It(e,t){let n=e.miembros[t],r=((t+1)*.618+e.id.length*.13)%1;return Ue(n.id,n.iris,{talla:1.6+.3*r})}function Lt(e,t,n){let r=t/e.miembros.length*Math.PI*2+n*.05;return{x:e.centro.x+Math.cos(r)*e.radio,y:e.centro.h+Math.sin(n*.6+t*1.7)*1.5,z:e.centro.z+Math.sin(r)*e.radio}}function Rt(e,t){let n=5772;for(let r of T){let i=Math.hypot(e-r.x,t-r.z);if(i<r.umbra)return Ot.umbraK.valor;i<r.penumbra&&(n=Math.min(n,Ot.umbraK.valor+(5772-Ot.umbraK.valor)*(i-r.umbra)/(r.penumbra-r.umbra)))}return n}var zt=Et.valor,Bt=`
vec2 h2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
float h1(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 13758.37); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y);
}
// Worley: F1, F2 and the nearest cell's id, its point drifting.
vec3 worley(vec2 p, float t) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float d1 = 9.0, d2 = 9.0, id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y));
    vec2 o = h2(i + g);
    o = 0.5 + 0.38 * sin(t * 0.35 + 6.2831 * o);
    float d = length(g + o - f);
    if (d < d1) { d2 = d1; d1 = d; id = h1(i + g); } else if (d < d2) d2 = d;
  }
  return vec3(d1, d2, id);
}
// The same Worley, also giving the vector from the nearest cell's point to p (for the domes' slope).
vec3 worleyV(vec2 p, float t, out vec2 nv) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float d1 = 9.0, d2 = 9.0, id = 0.0;
  nv = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y));
    vec2 o = h2(i + g);
    o = 0.5 + 0.38 * sin(t * 0.35 + 6.2831 * o);
    vec2 r = f - g - o;
    float d = length(r);
    if (d < d1) { d2 = d1; d1 = d; id = h1(i + g); nv = r; } else if (d < d2) d2 = d;
  }
  return vec3(d1, d2, id);
}
float fbm(vec2 p) {
  float a = 0.5, v = 0.0;
  for (int i = 0; i < 4; i++) { v += a * ruido(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}
uniform float uR;
float caida(float d) { return d * d / (uR + sqrt(max(0.0, uR * uR - d * d))); }
`,Vt=T.length,Ht=`
${Bt}
uniform vec2 uCamXZ;
uniform vec2 uOff;
uniform float uOy;
uniform float uRadio;
varying vec2 vXZ;
varying vec3 vR;
void main() {
  vec2 local = position.xz * uRadio;
  vec2 w = uCamXZ + local;
  vXZ = w;
  vec3 r = vec3(uOff.x + local.x, -caida(length(w)) - uOy, uOff.y + local.y);
  vR = r;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(r, 1.0);
}`,Ut=`
${Bt}
uniform float uT;
uniform float uCell;
uniform float uLife;
uniform vec4 uSpots[${Vt}];
uniform vec4 uRib;
uniform vec3 uFl;
uniform float uRelieve;
varying vec2 vXZ;
varying vec3 vR;
void main() {
  vec2 p = vXZ / uCell;
  // How many granules one pixel covers: far away the detail fades to its mean (no shimmer, no moiré).
  float px = length(fwidth(p));
  float detail = 1.0 - smoothstep(0.06, 0.45, px);
  vec2 q = p + 0.22 * vec2(sin(p.y * 2.3 + uT * 0.035), cos(p.x * 2.1 - uT * 0.03));
  // Curved, wobbling edges (real granules are not polygons).
  q += 0.3 * detail * (vec2(fbm(p * 1.7 + uT * 0.01), fbm(p * 1.7 + 7.3 - uT * 0.012)) - 0.5);
  vec2 nv;
  vec3 w = worleyV(q, uT * 0.5, nv);
  float age = fract(uT / uLife + w.z);
  float b = 0.93 + 0.07 * sin(age * 3.14159) * (0.7 + 0.3 * w.z);
  float centre = mix(1.0, 0.92, smoothstep(0.0, 0.9, w.x));
  float lw = 0.2 + 0.12 * h1(floor(q * 0.7)) + px;
  float lane = pow(smoothstep(-0.04, lw * 1.4, w.y - w.x + 0.05 * (ruido(q * 9.0 + uT * 0.05) - 0.5)), 0.6);
  vec3 w2 = worley(q * 3.3, uT * 0.8);
  float fine = 0.95 + 0.05 * smoothstep(0.0, 0.3, w2.y - w2.x);
  // The active region's plage: round the spots the lanes carry bright magnetic points.
  float plage = 0.0;
  for (int k = 0; k < ${Vt}; k++) plage = max(plage, 1.0 - smoothstep(uSpots[k].w * 1.2, uSpots[k].w * 3.0, length(vXZ - uSpots[k].xy)));
  float bp = (1.0 - lane) * step(0.86, h1(floor(q * 5.0))) * plage * detail;
  float I = mix(0.78, b * centre, lane) * mix(1.0, fine, detail) + 0.15 * bp;
  // Inside each granule the plasma flows out from its centre to its edges (real, ~1–2 km/s): a stirred texture carried
  // outwards. Two phases half a cycle apart, crossfaded, so it flows without ever jumping back (a flow map).
  // Only where it can be seen (the branch spares the far pixels; no derivatives inside it).
  float px2 = 13.0 * px;
  float cercaF = 1.0 - smoothstep(0.05, 0.3, px2);
  if (detail > 0.01) {
    float ph = uT * 0.05 + w.z;
    float fa = fract(ph), fb = fract(ph + 0.5);
    float wa = 1.0 - abs(1.0 - 2.0 * fa);
    vec2 la = q * 4.0 - nv * 2.0 * fa, lb = q * 4.0 - nv * 2.0 * fb + 3.7;
    float ta = fbm(la + 0.8 * vec2(ruido(la * 0.7 + uT * 0.08), ruido(la * 0.7 - uT * 0.06)));
    float tb = fbm(lb + 0.8 * vec2(ruido(lb * 0.7 + uT * 0.08), ruido(lb * 0.7 - uT * 0.06)));
    float tur = mix(tb, ta, wa);
    I *= mix(1.0, 0.88 + 0.22 * tur, detail);
    // Close up, the turbulence of the plasma (licencia: the scale of the eddies is below what telescopes resolve): bright
    // twisting threads that break and re-form, fading as they get smaller than a pixel.
    if (cercaF > 0.01) {
      vec2 fq = q * 13.0 + 1.5 * vec2(tur, ruido(q * 7.0 + uT * 0.1)) + uT * vec2(0.05, -0.04);
      float hilo = pow(1.0 - abs(2.0 * fbm(fq + uT * 0.12) - 1.0), 6.0) * cercaF;
      I += 0.22 * hilo * lane;
      I *= 1.0 - 0.18 * cercaF * smoothstep(0.35, 0.65, ruido(fq * 0.5 - uT * 0.05));
    }
  }
  // RELIEF (licencia in its height): the granules are domes of rising plasma, the lanes sink between them. The plasma
  // shines by itself, so there is no light to cast shade: what shapes it is the real limb darkening, I(mu) = I0 (0.4 +
  // 0.6 mu) (Eddington): a slope seen edge-on shows higher, cooler gas and looks darker and redder.
  // A round dome, h = 1 - (F1 / 0.9)^2: its slope, exactly, from the vector to the granule's centre (no screen
  // derivatives, which come out blocky on some GPUs); flat on top, steepest where it sinks into the lane.
  float x1 = clamp(w.x / 0.9, 0.0, 1.0);
  float dh = 2.0 * x1 / 0.9;
  vec2 grad = -dh * nv / max(w.x, 1e-4) / uCell * uRelieve * detail;
  vec3 nrm = normalize(vec3(-grad.x, 1.0, -grad.y));
  vec3 vista = normalize(cameraPosition - vR);
  float mu = clamp(dot(nrm, vista), 0.0, 1.0);
  float limbo = 0.4 + 0.6 * mu;
  I *= mix(1.0, limbo / (0.4 + 0.6 * clamp(vista.y, 0.0, 1.0)), detail) ;
  // White: the hot granules a touch bluer-white, the cooler lanes a touch warmer (5 772 K is white).
  vec3 c = mix(vec3(1.0, 0.9, 0.78), vec3(1.0, 0.995, 0.985), lane) * I * 0.96;
  // It shines: 5 772 K is blinding white (the screen cannot show more; the lanes keep the warmth).
  c = min(c * 1.12, vec3(1.0));
  c = mix(vec3(0.93, 0.91, 0.88), c, detail);
  // Far off, the whole surface is seen edge-on: the same law darkens and warms it toward the horizon.
  float muG = clamp(vista.y, 0.0, 1.0);
  c *= mix(vec3(1.0, 0.78, 0.55), vec3(1.0), 0.4 + 0.6 * pow(muG, 0.6));
  // Its own glow: the hottest granule tops burn past white.
  c += vec3(0.1, 0.09, 0.07) * lane * (1.0 - smoothstep(0.0, 0.5, w.x)) * detail;
  // The spots: the darkest of them wins.
  float dark = 1.0;
  vec3 spot = c;
  for (int k = 0; k < ${Vt}; k++) {
    vec2 d = vXZ - uSpots[k].xy;
    float r = length(d);
    float um = uSpots[k].z, pe = uSpots[k].w;
    if (r < pe * 1.2) {
      float a = atan(d.y, d.x);
      // Ragged edges, as real spots have.
      float edge = pe * (0.92 + 0.08 * ruido(vec2(a * 6.0, float(k))));
      float nf = floor(pe * 6.2831 / 250000.0);
      float fa = 1.0 - smoothstep(0.3, 1.2, fwidth(a * nf));
      float fil = 0.5 + 0.5 * sin(a * nf + sin(a * 23.0) * 2.0 + r / pe * 4.0) * fa;
      float inP = smoothstep(edge, edge * 0.94, r);
      vec3 pen = mix(vec3(0.62, 0.53, 0.43), vec3(0.86, 0.78, 0.66), fil) * 0.9;
      vec3 w3 = worley(vXZ / 400000.0, uT * 0.3);
      vec3 umbra = vec3(0.24, 0.15, 0.08) + vec3(0.3, 0.2, 0.1) * (1.0 - smoothstep(0.0, 0.2, w3.x)) * step(0.85, w3.z);
      float inU = smoothstep(um * (1.05 + 0.08 * ruido(vec2(a * 5.0, 3.0 + float(k)))), um * 0.85, r);
      vec3 cs = mix(mix(c, pen, inP), umbra, inU);
      float dk = 1.0 - 0.35 * inP - 0.5 * inU;
      if (dk < dark) { dark = dk; spot = cs; }
    }
  }
  c = spot;
  // The flare's ribbons: two white bands either side of the delta's neutral line, drawing apart.
  vec2 rel = vXZ - uRib.xy;
  float along = dot(rel, uRib.zw);
  float perp = dot(rel, vec2(-uRib.w, uRib.z));
  float lm = 1.0 - smoothstep(uFl.z * 0.6, uFl.z, abs(along));
  float wR = 350000.0 + 0.08 * uFl.y;
  float kR = (abs(perp) - uFl.y - 200000.0 * sin(along / 2.0e6)) / wR;
  float rib = exp(-kR * kR) * lm * (0.55 + 0.45 * ruido(vec2(along / 9.0e5 + uT * 0.4, sign(perp))));
  c = mix(c, vec3(1.15, 1.15, 1.2), clamp(rib * uFl.x, 0.0, 1.0));
  gl_FragColor = vec4(c, 1.0);
}`,Wt=`
${Bt}
uniform vec2 uCamXZ;
uniform vec2 uOff;
uniform float uOy;
uniform float uRadio;
uniform float uH;
varying vec2 vXZ;
varying vec3 vR;
varying float vRim;
void main() {
  vRim = length(position.xz);
  vec2 local = position.xz * uRadio;
  vec2 w = uCamXZ + local;
  vXZ = w;
  vec3 r = vec3(uOff.x + local.x, uH - caida(length(w)) - uOy, uOff.y + local.y);
  vR = r;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(r, 1.0);
}`,Gt=`
${Bt}
uniform float uT;
uniform float uEsc;
uniform float uVel;
uniform float uAlfa;
uniform float uFibras;
uniform vec3 uColA;
uniform vec3 uColB;
uniform float uCerca;
uniform vec4 uSpots[${Vt}];
varying vec2 vXZ;
varying vec3 vR;
varying float vRim;
void main() {
  vec2 p = vXZ / uEsc;
  float px = length(fwidth(p));
  float detail = 1.0 - smoothstep(0.08, 0.6, px);
  // The field's direction: radial from the nearest spot (the fibrils comb out of the penumbra), swirled elsewhere.
  vec2 dir = vec2(cos(ruido(p * 0.15) * 6.2831), sin(ruido(p * 0.15) * 6.2831));
  float pull = 0.0;
  for (int k = 0; k < ${Vt}; k++) {
    vec2 d = vXZ - uSpots[k].xy;
    float g = 1.0 - smoothstep(uSpots[k].w, uSpots[k].w * 4.0, length(d));
    if (g > pull) {
      pull = g;
      vec2 m = mix(dir, d / max(length(d), 1.0), g);
      float lm = length(m);
      if (lm > 1e-4) dir = m / lm;
    }
  }
  vec2 perp = vec2(-dir.y, dir.x);
  // Stretched along the field when it is a veil of fibrils.
  vec2 q = mix(p, vec2(dot(p, dir) * 0.25, dot(p, perp) * 2.2), uFibras);
  vec2 warp = vec2(fbm(q + uT * uVel * vec2(0.7, -0.4)), fbm(q * 1.3 - uT * uVel * vec2(-0.5, 0.8)));
  float f = fbm(q * 1.7 + 2.5 * warp + uT * uVel * 0.3);
  float m = smoothstep(0.42, 0.78, f);
  // Never a sheet in front of the eyes: it fades when the camera is within its height, and with the distance of a
  // pixel's footprint (the far veils merge into an even glow).
  float a = uAlfa * mix(0.45, m, detail) * uCerca * (1.0 - smoothstep(0.75, 1.0, vRim));
  vec3 c = mix(uColA, uColB, smoothstep(0.5, 0.9, f + 0.15 * warp.x));
  gl_FragColor = vec4(c, a);
}`,Kt=`
varying vec3 vD;
void main() {
  vD = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,qt=`
uniform float uT;
uniform float uDip;
varying vec3 vD;
void main() {
  vec3 d = normalize(vD);
  float e = d.y + uDip;
  // Black, with the corona's pearly glow over the horizon and the chromosphere's pink rim right on it.
  vec3 c = vec3(0.012, 0.01, 0.016);
  float a = atan(d.z, d.x);
  float s = pow(0.5 + 0.5 * sin(a * 9.0 + sin(a * 3.0 + uT * 0.01) * 2.0), 5.0);
  c += vec3(0.95, 0.9, 0.85) * (0.32 * exp(-max(e, 0.0) * 7.0) + 0.06 * s * exp(-max(e, 0.0) * 3.0));
  c += vec3(1.0, 0.32, 0.42) * 0.55 * exp(-abs(e) * 140.0);
  if (e < 0.0) c = vec3(0.93, 0.91, 0.88);
  gl_FragColor = vec4(c, 1.0);
}`,Jt=`
${Bt}
attribute vec2 aIdx;
uniform float uT;
uniform vec2 uCell0;
uniform vec2 uOffC;
uniform float uOy;
uniform float uS;
uniform float uMitad;
uniform vec4 uSpots[${Vt}];
varying float vA;
varying float vY;
void main() {
  vec2 g = aIdx - uMitad;
  vec2 ij = floor(uCell0 / uS + 0.5) + g;
  float r1 = h1(ij), r2 = h1(ij + 17.3), r3 = h1(ij + 41.7), r4 = h1(ij + 73.1), r5 = h1(ij + 5.9);
  vec2 jit = (h2(ij) - 0.5) * uS;
  vec2 w = uCell0 + g * uS + jit;
  // Only on the supergranules' network (their edges), and not over the spots.
  vec3 ws = worley(w / 3.0e7, 0.0);
  float net = 1.0 - smoothstep(0.0, 0.14, ws.y - ws.x);
  float keep = step(r1, net * 0.95);
  float cerca = 0.0;
  for (int k = 0; k < ${Vt}; k++) {
    float d = length(w - uSpots[k].xy);
    if (d < uSpots[k].w * 1.1) keep = 0.0;
    cerca = max(cerca, 1.0 - smoothstep(uSpots[k].w * 1.5, uSpots[k].w * 4.0, d));
  }
  // Each one lives its cycle: shoots up (50–150 km/s), stands, fades.
  float P = mix(40.0, 110.0, r2);
  float ph = fract(uT / P + r3);
  float H = mix(mix(${bt.altoKm.valor[0]*1e3}.0, ${bt.altoKm.valor[1]*1e3}.0, r4), mix(${bt.altoRegionActivaKm.valor[0]*1e3}.0, ${bt.altoRegionActivaKm.valor[1]*1e3}.0, r4), cerca);
  float up = smoothstep(0.0, 0.45, ph);
  float fade = 1.0 - smoothstep(0.55, 1.0, ph);
  // Their real width (120–200 km), a little thicker to be seen from far (licencia).
  float ancho = mix(${bt.anchoKm.valor[0]*1e3}.0, ${bt.anchoKm.valor[1]*1e3}.0, r5) * 1.6;
  vec3 l = position * vec3(ancho, H * up * keep, ancho);
  // Tilted a little, each its own way.
  vec2 tilt = (h2(ij + 3.3) - 0.5) * 0.5;
  l.xz += tilt * l.y;
  vec3 rp = vec3(uOffC.x + g.x * uS + jit.x + l.x, -caida(length(w)) - uOy + l.y, uOffC.y + g.y * uS + jit.y + l.z);
  vA = keep * fade * up;
  vY = position.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(rp, 1.0);
}`,Yt=`
varying float vA;
varying float vY;
void main() {
  if (vA < 0.01) discard;
  float a = vA * (1.0 - 0.7 * vY) * 0.55;
  gl_FragColor = vec4(mix(vec3(1.0, 0.42, 0.5), vec3(1.0, 0.75, 0.78), 1.0 - vY), a);
}`,Xt=`
attribute float aFase;
attribute float aArcada;
varying vec2 vUv;
varying float vF;
varying float vArc;
varying vec3 vN;
varying vec3 vV;
varying float vDist;
void main() {
  vUv = uv;
  vF = aFase;
  vArc = aArcada;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDist = length(mv.xyz);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`,Zt=`
uniform float uT;
uniform float uArcada;
varying vec2 vUv;
varying float vF;
varying float vArc;
varying vec3 vN;
varying vec3 vV;
varying float vDist;
void main() {
  // Plasma flowing along the field line, brightest in the middle of the strand and at its feet.
  float flow = 0.65 + 0.2 * sin(vUv.x * 19.0 - uT * 0.5 + vF * 6.28) + 0.15 * sin(vUv.x * 53.0 + uT * 0.9 + vF * 3.0);
  float core = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
  float foot = 1.0 - smoothstep(0.0, 0.1, min(vUv.x, 1.0 - vUv.x));
  // Faint (a human eye would need ultraviolet; an ofan's eyes see them), and gone when she is inside one.
  float b = mix(0.09, 0.9 * uArcada, vArc) * smoothstep(4.0e6, 2.5e7, vDist);
  vec3 c = mix(vec3(1.0, 0.86, 0.55), vec3(1.0, 0.97, 0.9), vArc + 0.4 * foot);
  gl_FragColor = vec4(c * flow * core * b * (1.0 + foot), 1.0);
}`;function Qt(e,t,n,r){let i=t.x-e.x,a=t.z-e.z,o=Math.hypot(i,a)||1,s=-a/o,c=i/o;return Array.from({length:49},(t,o)=>{let u=o/48,d=Math.sin(Math.PI*u),f=e.x+i*u+s*r*d,p=e.z+a*u+c*r*d;return new l(f,n*d-Dt(Math.hypot(f,p)),p)})}var D=e=>{let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)},$t=(e,t)=>{let n=D(t)*Math.PI*2,r=Math.sqrt(D(t+1))*(e.umbra+(e.penumbra-e.umbra)*.6);return{x:e.x+Math.cos(n)*r,z:e.z+Math.sin(n)*r}},en=[{h:12e4,grosor:1e5,escala:26e5,velocidad:.05,alfa:.4,fibras:0,suma:!0,colA:[.55,.42,.25],colB:[1,.92,.75]},{h:18e5,grosor:9e5,escala:7e6,velocidad:.015,alfa:.38,fibras:1,suma:!1,colA:[.32,.1,.08],colB:[1,.5,.55]},{h:35e5,grosor:15e5,escala:16e6,velocidad:.008,alfa:.18,fibras:.6,suma:!0,colA:[.4,.12,.16],colB:[1,.55,.6]}],tn=class{root=new y;t={value:0};foto;fotoU;velos=[];cielo;cieloU;espiculas;espiU;bucles;bucleU;lluvia;curvasLluvia=[];ESPI_N=80;ESPI_S=12e5;fulguracion=0;tmp=new l;mtx=new p;q=new le;constructor(){let e={value:zt},t={value:T.map(e=>new f(e.x,e.z,e.umbra,e.penumbra))},n=new re,r=[0,0,0],i=[];for(let e=1;e<=110;e++){let t=(e/110)**2.2;for(let e=0;e<160;e++)r.push(Math.cos(e/160*Math.PI*2)*t,0,Math.sin(e/160*Math.PI*2)*t)}for(let e=0;e<160;e++)i.push(0,1+(e+1)%160,1+e);for(let e=1;e<110;e++)for(let t=0;t<160;t++){let n=1+(e-1)*160+t,r=1+(e-1)*160+(t+1)%160,a=1+e*160+t,o=1+e*160+(t+1)%160;i.push(n,r,a,r,o,a)}n.setAttribute(`position`,new d(r,3)),n.setIndex(i),this.fotoU={uR:e,uT:this.t,uCell:{value:wt.anchoM},uLife:{value:wt.vidaDibujoS},uSpots:t,uCamXZ:{value:new s},uOff:{value:new s},uOy:{value:0},uRadio:{value:1e7},uRib:{value:new f(vt.x,vt.z,vt.dir.x,vt.dir.z)},uFl:{value:new l(0,0,vt.medioLargo)},uRelieve:{value:12e4}},this.foto=new c(n,new b({vertexShader:Ht,fragmentShader:Ut,uniforms:this.fotoU})),this.foto.frustumCulled=!1;for(let r of en){let i={uR:e,uT:this.t,uSpots:t,uCamXZ:this.fotoU.uCamXZ,uOff:this.fotoU.uOff,uOy:this.fotoU.uOy,uRadio:{value:1e7},uH:{value:r.h},uEsc:{value:r.escala},uVel:{value:r.velocidad},uAlfa:{value:r.alfa},uFibras:{value:r.fibras},uColA:{value:new h(...r.colA)},uColB:{value:new h(...r.colB)},uCerca:{value:1}},a=new c(n,new b({vertexShader:Wt,fragmentShader:Gt,uniforms:i,transparent:!0,depthWrite:!1,side:2,blending:r.suma?2:1}));a.frustumCulled=!1,a.renderOrder=1,this.velos.push({mesh:a,u:i,h:r.h,grosor:r.grosor})}this.cieloU={uT:this.t,uDip:{value:0}},this.cielo=new c(new ce(1,48,24),new b({vertexShader:Kt,fragmentShader:qt,uniforms:this.cieloU,side:1,depthWrite:!1})),this.cielo.renderOrder=-10,this.cielo.frustumCulled=!1;let a=this.ESPI_N,p=new ae(.35,1,1,6,4,!0).translate(0,.5,0),m=new te().copy(p),g=new Float32Array(a*a*2);for(let e=0;e<a;e++)for(let t=0;t<a;t++)g.set([e,t],(e*a+t)*2);m.setAttribute(`aIdx`,new ue(g,2)),m.instanceCount=a*a,this.espiU={uR:e,uT:this.t,uSpots:t,uCell0:{value:new s},uOffC:{value:new s},uOy:{value:0},uS:{value:this.ESPI_S},uMitad:{value:a/2}},this.espiculas=new oe(m,new b({vertexShader:Jt,fragmentShader:Yt,uniforms:this.espiU,transparent:!0,depthWrite:!1,side:2}),a*a),this.espiculas.frustumCulled=!1,this.espiculas.renderOrder=3;let v=T.filter(e=>e.polaridad>0),ee=T.filter(e=>e.polaridad<0),ne=[],ie=xt.largoKm.valor[1]*1e3*1.6,se=0;for(let e of v)for(let t of[...ee].sort((t,n)=>Math.hypot(t.x-e.x,t.z-e.z)-Math.hypot(n.x-e.x,n.z-e.z)).slice(0,3)){if(Math.hypot(t.x-e.x,t.z-e.z)>ie)continue;let n=Math.max(2,Math.round(Math.min(e.penumbra,t.penumbra)/25e5));for(let r=0;r<n;r++){se++;let n=$t(e,se*3.1),i=$t(t,se*5.7),a=Math.hypot(i.x-n.x,i.z-n.z),s=Qt(n,i,a*(.35+.25*D(se*1.9)),a*.12*(D(se*2.3)-.5)),c=3e5+5e5*D(se*7.7),l=new o(new fe(s),64,c,6,!1),u=l.attributes.position.count;l.setAttribute(`aFase`,new d(Array(u).fill(D(se)),1)),l.setAttribute(`aArcada`,new d(Array(u).fill(0),1)),ne.push(l),this.curvasLluvia.length<10&&r===0&&this.curvasLluvia.push(new fe(s))}}let y=vt;for(let e=0;e<16;e++){let t=(e/15-.5)*2*y.medioLargo*.7,n=yt.separacionM*(.75+.25*D(e*4.4)),r=y.x+y.dir.x*t,i=y.z+y.dir.z*t,a=-y.dir.z,s=y.dir.x,c=Qt({x:r-a*n,z:i-s*n},{x:r+a*n,z:i+s*n},n*1.1,0),l=new o(new fe(c),32,38e4,6,!1),u=l.attributes.position.count;l.setAttribute(`aFase`,new d(Array(u).fill(D(e+90)),1)),l.setAttribute(`aArcada`,new d(Array(u).fill(1),1)),ne.push(l)}let le=_(ne);for(let e of ne)e.dispose();this.bucleU={uT:this.t,uArcada:{value:0}},this.bucles=new c(le,new b({vertexShader:Xt,fragmentShader:Zt,uniforms:this.bucleU,transparent:!0,depthWrite:!1,blending:2,side:2})),this.bucles.frustumCulled=!1,this.bucles.renderOrder=5,this.lluvia=new oe(new ce(1,10,8),new u({color:16743058,transparent:!0,opacity:.9,depthWrite:!1}),this.curvasLluvia.length*6),this.lluvia.frustumCulled=!1,this.lluvia.renderOrder=6,this.root.add(this.cielo,this.foto,...this.velos.map(e=>e.mesh),this.espiculas,this.bucles,this.lluvia)}update(e,t,n,r){this.t.value=e;let i=yt.periodoS.valor,a=e%i/i;this.fulguracion=a;let o=Math.min(1,a/.04),s=Math.max(0,1-(a-.04)/.3),c=a<.04?o:s;this.fotoU.uFl.value.set(c,yt.separacionM*Math.min(1,a/.35)*.9+4e5,vt.medioLargo),this.bucleU.uArcada.value=Math.max(0,Math.min(1,(a-.05)/.08))*Math.max(0,1-(a-.2)/.5);let u=Math.max(1e3,n.h),d=Math.sqrt(2*zt*u+u*u);this.fotoU.uRadio.value=Math.min(3e9,d*1.15+5e6),this.fotoU.uCamXZ.value.set(n.x,n.z),this.fotoU.uOff.value.set(n.x-t.x,n.z-t.z),this.fotoU.uOy.value=t.y;let f=1-.7*Math.min(1,Math.max(0,(n.h-1e7)/4e7));for(let e of this.velos){e.mesh.visible=n.h>e.h;let t=Math.max(1e3,n.h-e.h);e.u.uRadio.value=Math.min(3e9,Math.sqrt(2*zt*t+t*t)*1.15+5e6),e.u.uCerca.value=Math.min(1,(n.h-e.h)/e.grosor)*f}this.cielo.position.copy(r),this.cielo.scale.setScalar(2e9),this.cieloU.uDip.value=Math.acos(zt/(zt+u));let p=this.ESPI_S,m=Math.round(n.x/p)*p,h=Math.round(n.z/p)*p;this.espiU.uCell0.value.set(m,h),this.espiU.uOffC.value.set(m-t.x,h-t.z),this.espiU.uOy.value=t.y,this.espiculas.visible=n.h<4e7,this.bucles.position.set(-t.x,-t.y,-t.z);let g=St.velocidadKmS.valor*1e3*St.aceleracionDibujo,_=new l;this.curvasLluvia.forEach((n,i)=>{let a=n.getLength();for(let o=0;o<6;o++){let s=(e*g/(a/2)+o/6+D(i))%1,c=o%2?.5+s*.48:.5-s*.48;n.getPointAt(c,this.tmp),n.getTangentAt(c,_),this.q.setFromUnitVectors(new l(0,0,1),_);let u=St.anchoKm.valor*1e3,d=St.largoKm.valor*1e3;this.tmp.sub(t);let f=this.tmp.distanceTo(r)<5e6?0:1;this.mtx.compose(this.tmp,this.q,new l(u*f,u*f,d*f)),this.lluvia.setMatrixAt(i*6+o,this.mtx)}}),this.lluvia.instanceMatrix.needsUpdate=!0}dispose(){for(let e of this.velos)e.mesh.material.dispose();for(let e of[this.foto,this.cielo,this.espiculas,this.bucles,this.lluvia])e.geometry.dispose(),e.material.dispose()}},nn=(e,t,n,r,i=new l)=>i.set(e-r.x,t-Dt(Math.hypot(e,n))-r.y,n-r.z),rn=(e,t,n,r=new l)=>r.set(e,t-Dt(Math.hypot(e,n)),n);function an(e){let t=Math.min(on,Math.max(70,e.length*5.8+16));return{w:t,h:22+Math.ceil(e.length*5.8/(t-16))*13}}var on=132;function sn(e,t,n,r,i=80){let a=[],o=(e,i,o,s)=>e-o/2>=4&&e+o/2<=t-4&&i-s/2>=n&&i+s/2<=r&&a.every(t=>Math.abs(t.x-e)>=(t.w+o)/2+3||Math.abs(t.y-i)>=(t.h+s)/2+3);return e.map(e=>{let s=an(e.texto),c=e.en.x-e.desde.x,l=e.en.y-e.desde.y,u=Math.hypot(c,l);[c,l]=u<1?[0,-1]:[c/u,l/u];let d=Math.max(s.w/2+4,Math.min(t-s.w/2-4,e.desde.x+c*i)),f=Math.max(n+s.h/2,Math.min(r-s.h/2,e.desde.y+l*i*.7-20)),p;busca:for(let e=0;e<=600;e+=10){let t=e===0?1:Math.max(8,Math.round(e/6));for(let n=0;n<t;n++){let r=Math.atan2(l,c)+(n%2?1:-1)*Math.ceil(n/2)*(2*Math.PI/t),i=d+Math.cos(r)*e,a=f+Math.sin(r)*e*.6;if(o(i,a,s.w,s.h)){p={x:i,y:a};break busca}}}return p&&a.push({...p,w:s.w,h:s.h}),p})}var cn=class{el;pool=[];constructor(e){this.el=document.createElement(`div`),this.el.className=`sol-burbujas`,this.el.setAttribute(`aria-live`,`off`),e.appendChild(this.el)}antes=new Map;ultima=0;mostrar(e){let t=performance.now(),n=this.ultima?1-Math.exp(-(t-this.ultima)/90):1;for(this.ultima=t;this.pool.length<e.length;){let e=document.createElement(`div`);e.className=`sol-hilo`;let t=document.createElement(`div`);t.className=`sol-burbuja`;let n=document.createElement(`b`),r=document.createElement(`span`);t.append(n,r),this.el.append(e,t),this.pool.push({b:t,linea:e,nombre:n,texto:r})}e.length||this.antes.clear(),this.pool.forEach((t,r)=>{let i=e[r];if(t.b.hidden=t.linea.hidden=!i,!i)return;let a=`#${i.color.toString(16).padStart(6,`0`)}`,o=`${i.voz}/${i.hilo}`,s=this.antes.get(o),c=s?{x:s.x+(i.en.x-s.x)*n,y:s.y+(i.en.y-s.y)*n}:{...i.en};this.antes.set(o,c),t.b.style.transform=`translate(${Math.round(c.x)}px, ${Math.round(c.y)}px) translate(-50%, -50%)`,t.b.style.width=`${an(i.texto).w}px`,t.b.style.borderColor=a,t.b.style.opacity=String(i.opacidad);let l=`${i.voz} · hilo ${i.hilo+1}`;t.nombre.textContent!==l&&(t.nombre.textContent=l),t.nombre.style.color=a,t.texto.textContent!==i.texto&&(t.texto.textContent=i.texto);let u=c.x-i.desde.x,d=c.y-i.desde.y;t.linea.style.width=`${Math.round(Math.hypot(u,d))}px`,t.linea.style.transform=`translate(${Math.round(i.desde.x)}px, ${Math.round(i.desde.y)}px) rotate(${Math.atan2(d,u)}rad)`,t.linea.style.background=a,t.linea.style.opacity=String(i.opacidad*.7)})}set visible(e){this.el.hidden=!e}},ln=(e,t,n,r,i)=>({centre:{x:e,y:t,z:n},half:{x:r,y:i/2,z:r}}),un=1e3,dn=[...T.map(e=>({id:e.id,label:e.nombre,desc:`Una mancha de ${gt.nombre}: el campo magnético frena la convección y la superficie se enfría (~3 700 K en la umbra). Umbra de ${Math.round(2*e.umbra/un).toLocaleString(`es`)} km.`,goal:e.id,fixture:e.id,...ln(e.x,1,e.z,e.penumbra,2),category:`Manchas`,llegar:{x:e.x,h:e.penumbra*.8,z:e.z+e.penumbra*1.2}})),{id:E.id,label:E.nombre,desc:`En el centro de la umbra de la mancha grande: por aquí se baja hacia el núcleo (la primera misión: abre «Misiones»).`,goal:E.id,fixture:E.id,...ln(E.x,10,E.z,3e3*un,20),category:`Misión`,llegar:{x:E.x,h:E.h+100*un,z:E.z+3e3*un}},...At.map(e=>({id:`grupo:${e.id}`,label:e.nombre,desc:`${e.miembros.map(e=>e.id).join(`, `)}: charlan de ${e.temas.join(`, `)}. A ${Math.round(e.centro.h/un).toLocaleString(`es`)} km sobre la fotosfera.`,goal:e.id,fixture:e.id,...ln(e.centro.x,e.centro.h,e.centro.z,2500*un,8),category:`Grupos`,llegar:{x:e.centro.x,h:e.centro.h+4,z:e.centro.z+e.radio+14}}))],fn={edificio:[`Sube el campo en el pie norte: el arco se vence.`,`Este arco ya lleva tres semanas en pie.`,`Guía el plasma despacio, que no se rompa la línea.`,`La sala nueva necesita dos pies más, uno de cada polo.`,`Con un poco de fusión moví todo el techo.`],memoria:[`Recuerdo cada gránulo que he visto nacer.`,`Aquel duró veinte minutos; lo guardo entero.`,`Mi anillo de fuera aún ve la mancha de ayer.`,`Lo que olvida un ojo lo recuerda otro.`],compasion:[`Ese gránulo se apaga: acompáñalo hasta el final.`,`Si te duele un ojo, mira con los otros y descansa.`,`Nadie brilla solo: la luz que das te vuelve.`,`Ayuda primero, pregunta después.`],paciencia:[`La luz tardó ciento setenta mil años en llegar aquí.`,`Un edificio de plasma se hace en días, no en un instante.`,`Espera a que el campo se calme.`,`Sin prisa: el Sol tiene miles de millones de años.`],amistad:[`Te escucho con este anillo y te miro con el otro.`,`Ven a mi arco esta noche, hay sitio.`,`Contigo pienso mejor: se me encienden más hilos.`,`¿Volamos juntos hasta la mancha grande?`],autocuidado:[`Me bajo a la mancha a descansar los ojos.`,`Hoy absorbo menos: también hay que parar.`,`Gira más despacio, que te mareas.`],constancia:[`Cada día un arco más.`,`El núcleo no para nunca, y nosotros tampoco.`,`Otra vuelta, y otra: así se aprende.`],valor:[`Algún día bajaré al núcleo.`,`La presión de abajo no me da miedo.`,`Si el arco cae, lo levantamos otra vez.`],razonamiento:[`Si sube la presión, sube el calor: se crean el uno al otro.`,`El campo aguanta: su presión gana a la del plasma.`,`Cuatro hidrógenos, un helio y algo de masa hecha luz.`,`El 99 % de mi masa es la energía que une mis quarks.`],acogida:[`¡Doménica! Ven, siéntate en el arco.`,`Hola, Doménica: te veo con todos mis ojos.`,`Doménica, ¿qué piensan tus hilos hoy?`,`Bienvenida al grupo, Doménica.`]};function pn(e,t,n=0){let r=e.anillos.length+1;return{hilos:Array.from({length:r},(e,r)=>({indice:r,de:r===0?`central`:r-1,tema:t[(r+n)%t.length],periodo:4.5+(r*1.7+n*.9)%3,fase:(r*2.3+n*1.1)%5}))}}var mn=(e,t)=>Math.floor((t+e.fase)/e.periodo),hn=(e,t)=>{let n={x:t.x-e.x,y:t.y-e.y,z:t.z-e.z},r=Math.hypot(n.x,n.y,n.z)||1;return{x:n.x/r,y:n.y/r,z:n.z/r}};function gn(e,t,n,r,i=3){let a=e.reduce((t,n)=>({x:t.x+n.pos.x/e.length,y:t.y+n.pos.y/e.length,z:t.z+n.pos.z/e.length}),{x:0,y:0,z:0}),o=[],s=new Set;return e.forEach((c,l)=>{let u=e.filter(e=>e.id!==c.id),d=[...u.slice(l%Math.max(1,u.length)),...u.slice(0,l%Math.max(1,u.length))];r&&d.unshift(r),c.mente.hilos.slice(0,Math.min(d.length+1,Math.max(2,Math.min(c.hilos??c.mente.hilos.length,i)))).forEach((e,i)=>{let u=d[i],f=!u,p=u?hn(c.pos,u.pos):hn(a,c.pos),m=u&&r&&u.id===r.id?`acogida`:e.tema,h=n[m],g=mn(e,t)+l;for(let e=0;e<h.length&&s.has(h[g%h.length]);e++)g++;let _=h[g%h.length]??``;s.add(_),o.push({voz:c.id,hilo:e.indice,hacia:f?`fuera`:u.id,dir:p,texto:_,tema:m})})}),o}var _n=5.670374419e-8,vn=5e7;function yn(e){let t=0,n=0;for(let r of e)n+=(r.radio*r.radio-t*t)*r.absorbe,t=r.radio;return n}function bn(e,t){let n=_n*t.temperaturaK**4,r=(t.presionBar??0)*1e6,i=Ze(e).reduce((e,t)=>e+Math.PI*t.radio*t.radio*yn(t.capas)*n,0)+r,a=Math.min(1,i/vn),o=e.anillos.length+1;return{potenciaW:i,vision:a,hilos:Math.max(1,Math.round(a*o))}}function xn(e){let t=Math.max(1,e.arcos),n=e.rumbo??0,r=Math.max(1.2,e.radio*.05),i=(t,n,r)=>({x:e.centro.x+t,z:e.centro.z+n,polo:r}),a=(e,t,n)=>[e*Math.cos(n)-t*Math.sin(n),e*Math.sin(n)+t*Math.cos(n)];return Array.from({length:t},(o,s)=>{if(e.forma===`cupula`){let o=n+s*Math.PI/t,[c,l]=a(e.radio,0,o);return{a:i(c,l,1),b:i(-c,-l,-1),altura:e.altura,tubo:r}}if(e.forma===`nave`){let o=e.radio*2.4,c=t===1?0:-o/2+s*o/(t-1),[l,u]=a(c,e.radio,n),[d,f]=a(c,-e.radio,n);return{a:i(l,u,1),b:i(d,f,-1),altura:e.altura*(.85+.15*Math.sin(Math.PI*(s+.5)/t)),tubo:r}}let c=1-s/(t+1),[l,u]=a(e.radio*c,0,n);return{a:i(l,u,1),b:i(-l,-u,-1),altura:e.altura*(.45+.55*(s+1)/t),tubo:r*(.7+.3*c)}})}function Sn(e,t){return{x:e.a.x+(e.b.x-e.a.x)*t,y:e.altura*Math.sin(Math.PI*t),z:e.a.z+(e.b.z-e.a.z)*t}}function Cn(e){let t=xn(e).flatMap(e=>[e.a,e.b]),n=Math.max(...t.map(t=>Math.hypot(t.x-e.centro.x,t.z-e.centro.z)))+Math.max(...xn(e).map(e=>e.tubo));return{x:e.centro.x,z:e.centro.z,r:n}}var wn=e=>Math.min(400,Math.max(24,Math.ceil((Math.hypot(e.b.x-e.a.x,e.b.z-e.a.z)+2*e.altura)/(e.tubo*.5))));function Tn(e,t){let n=wn(t),r=1/0,i=e,a=Sn(t,0);for(let o=1;o<=n;o++){let s=Sn(t,o/n),c=s.x-a.x,l=s.y-a.y,u=s.z-a.z,d=c*c+l*l+u*u||1,f=Math.max(0,Math.min(1,((e.x-a.x)*c+(e.y-a.y)*l+(e.z-a.z)*u)/d)),p={x:a.x+c*f,y:a.y+l*f,z:a.z+u*f},m=Math.hypot(e.x-p.x,e.y-p.y,e.z-p.z);m<r&&(r=m,i=p),a=s}return{d:r,c:i}}function En(e,t,n){let r=e;for(let e=0;e<3;e++){let e=r;if(r=Dn(r,t,n),e===r)break}return r}function Dn(e,t,n){let r=e;for(let e of t){let t=e.tubo+n,i=Math.min(e.a.x,e.b.x)-t,a=Math.max(e.a.x,e.b.x)+t,o=Math.min(e.a.z,e.b.z)-t,s=Math.max(e.a.z,e.b.z)+t;if(r.x<i||r.x>a||r.z<o||r.z>s||r.y>e.altura+t)continue;let{d:c,c:l}=Tn(r,e);if(c>=t)continue;let u=e.b.x-e.a.x,d=e.b.z-e.a.z,f=Math.hypot(u,d)||1,p=c,m=c>1e-6?{x:(r.x-l.x)/p,y:(r.y-l.y)/p,z:(r.z-l.z)/p}:{x:-d/f,y:0,z:u/f};r={x:l.x+m.x*t,y:l.y+m.y*t,z:l.z+m.z*t}}return r}var On={planta:9,vertical:6};function kn(e,t,n,r,i=[]){let a=(t.velocidad??On.planta*t.marcha)*n,o=-Math.sin(t.rumbo),s=-Math.cos(t.rumbo),c=Math.cos(t.rumbo),l=-Math.sin(t.rumbo),u=e.x+(o*t.avance+c*t.lado)*a,d=e.z+(s*t.avance+l*t.lado)*a,f=e.h+t.subir*(t.velocidad===void 0?On.vertical*Math.max(1,t.marcha/2):t.velocidad*.6)*n,p=Math.hypot(u,d);p>r.radio&&(u*=r.radio/p,d*=r.radio/p),f=Math.max(r.alturaMin,Math.min(r.alturaMax,f));let m=En({x:u,y:f,z:d},i,r.cuerpo);return{x:m.x,h:Math.max(r.alturaMin,Math.min(r.alturaMax,m.y)),z:m.z}}function An(e,t,n){let r=Math.max(e.h,t.h,n),i=[e,{x:e.x,h:r,z:e.z},{x:t.x,h:r,z:t.z},t],a=0;for(let e=1;e<i.length;e++)a+=jn(i[e-1],i[e]);return{puntos:i,largo:a}}var jn=(e,t)=>Math.hypot(e.x-t.x,e.h-t.h,e.z-t.z);function Mn(e,t){let n=Math.max(0,t);for(let t=1;t<e.puntos.length;t++){let r=e.puntos[t-1],i=e.puntos[t],a=jn(r,i);if(n<=a&&a>0){let e=n/a;return{p:{x:r.x+(i.x-r.x)*e,h:r.h+(i.h-r.h)*e,z:r.z+(i.z-r.z)*e},fin:!1}}n-=a}return{p:e.puntos[e.puntos.length-1],fin:!0}}function Nn(e,t,n,r=30){let i=t.x-e.x,a=t.z-e.z,o=i*i+a*a||1,s=Math.max(e.h,t.h);for(let t of n){let n=Cn(t),c=Math.max(0,Math.min(1,((n.x-e.x)*i+(n.z-e.z)*a)/o));Math.hypot(e.x+i*c-n.x,e.z+a*c-n.z)<n.r+10&&(s=Math.max(s,t.altura+r))}return s}var Pn=()=>({etapa:0,profMaxKm:0});function Fn(e,t,n){switch(e.tipo){case`lugar`:return!!t.enDescenso;case`profundidad`:return Math.max(n,t.profKm??0)>=e.hastaKm;case`pozo`:return!!t.enPozo;case`tierra`:return!!t.enTierra}}function In(e,t,n){let r=Math.max(e.profMaxKm,e.etapa>=1?t.profKm??0:0),i=e.etapa;for(;i<n.length&&Fn(n[i].condicion,t,r);)i++;return i===e.etapa&&r===e.profMaxKm?e:{etapa:i,profMaxKm:r}}var Ln=(e,t)=>e.etapa>=t.length,Rn=(e,t)=>t[e.etapa],zn=(e,t)=>e.findIndex(e=>e.condicion.tipo===t),Bn=(e,t)=>e.etapa>zn(t,`lugar`),Vn=(e,t)=>Math.max(0,Math.min(t.totalM,e))*t.radioKm/t.totalM,Hn=(e,t)=>Math.max(0,Math.min(t.radioKm,e))*t.totalM/t.radioKm;function Un(e,t,n){return Bn(e,t)?n.totalM-2:0}function Wn(e,t,n,r,i){return Rn(e,t)?.condicion.tipo===`pozo`&&Math.hypot(n.x-r.x,n.z-r.z)<=r.radioM&&n.profM>=i.totalM-2-.5}var Gn=(e,t)=>Math.max(0,Math.min(1,e/t.radioKm)),Kn=dt.valor,qn=e=>pt.find(t=>t.id===e),O={totalM:720,radioKm:Kn,dato:S(Kn/720,`licencia`,x.mision,`km reales por metro de escena al bajar: el Sol entero no cabe a la escala de la fotosfera`)},Jn=e=>Kn-qn(e).desdeKm.valor,k=[{id:`descenso`,icono:`🌑`,texto:`Vuela al punto de descenso, en la umbra de la mancha grande`,detalle:`la parte más fría de la superficie (~3 700 K): por ahí se abre el plasma`,condicion:{tipo:`lugar`}},{id:`convectiva`,icono:`🔥`,texto:`Baja (X) por la zona convectiva hasta la tacoclina`,detalle:`el plasma hierve en columnas; ${Math.round(Jn(`convectiva`)/1e3).toLocaleString(`es`)} 000 km de hondo`,capa:`convectiva`,condicion:{tipo:`profundidad`,hastaKm:Jn(`convectiva`)}},{id:`radiativa`,icono:`✨`,texto:`Cruza la zona radiativa hasta el núcleo`,detalle:`la luz rebota de átomo en átomo: tarda ~170 000 años en cruzarla`,capa:`radiativa`,condicion:{tipo:`profundidad`,hastaKm:Jn(`radiativa`)}},{id:`nucleo`,icono:`☀️`,texto:`Baja por el núcleo hasta el centro del Sol`,detalle:`15,7 millones de K y 247 700 millones de bar: la fusión`,capa:`nucleo`,condicion:{tipo:`profundidad`,hastaKm:Kn*.97}},{id:`pozo`,icono:`🌌`,texto:`Entra en el pozo que parece el universo`,detalle:`en el centro mismo, un lago de estrellas y galaxias (ficción)`,condicion:{tipo:`pozo`}},{id:`tierra`,icono:`🌍`,texto:`Aparece en la Tierra, ya humana`,detalle:`el lugar, por definir (Berón)`,condicion:{tipo:`tierra`}}],A={x:0,z:0,radioM:22,nombre:`El pozo que parece el universo`,que:S(`Un lago en el centro del Sol cuya superficie deja ver estrellas y galaxias; quien entra sale en la Tierra`,`ficcion`,x.mision)},Yn={id:`llegada-tierra`,nombre:`El ring: despierta del sueño`,etiqueta:`el lago estelar era un sueño recurrente; despierta en el ring (Berón 2026-12-17)`,que:S(`Doménica aparece en la Tierra convertida en humana; el lugar exacto y el camino al santuario 1 quedan por definir`,`ficcion`,x.mision),siguiente:`ring`};function Xn(e){let t=Math.max(0,Kn-e),n=e<=0?qn(`fotosfera`):ht(Math.min(t,Kn-1e-6)),[r,i]=n.temperaturaK.valor,a=(t-n.desdeKm.valor)/(n.hastaKm.valor-n.desdeKm.valor);return{capa:n,temperaturaK:r+(i-r)*Math.max(0,Math.min(1,a)),...n.presionBar?{presionBar:n.presionBar.valor*(1-a)}:{}}}var Zn=`
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * n3(p); p *= 2.03; a *= 0.5; } return s; }
`,Qn=`
vec3 capaColor(float f) {
  vec3 conv = vec3(1.0, 0.42, 0.12), rad = vec3(1.0, 0.86, 0.55), nuc = vec3(0.92, 0.95, 1.0);
  vec3 c = mix(conv, rad, smoothstep(0.26, 0.34, f));
  return mix(c, nuc, smoothstep(0.71, 0.79, f));
}
`,$n=`
varying vec3 vDir;
void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`,er=`
uniform float uT, uF;
varying vec3 vDir;
${Zn}
${Qn}
void main() {
  vec3 d = normalize(vDir);
  vec3 base = capaColor(uF);
  float conv = 1.0 - smoothstep(0.26, 0.34, uF);
  float nuc = smoothstep(0.71, 0.79, uF);
  // Convective zone: columns of plasma that rise (bright) and sink (dark), stretched up and down.
  float cel = fbm(vec3(d.x * 5.0, d.y * 1.6 - uT * 0.25, d.z * 5.0));
  float colum = fbm(vec3(d.x * 9.0, d.y * 2.5 + uT * 0.4, d.z * 9.0));
  float boil = mix(cel, colum, 0.5);
  // Radiative zone: a fine, even glow that shimmers.
  float brillo = 0.75 + 0.25 * fbm(d * 14.0 + uT * 0.6);
  // Core: white heat that throbs (fusion).
  float late = 0.85 + 0.15 * sin(uT * 3.0 + fbm(d * 4.0) * 6.0);
  float k = mix(brillo, 0.45 + 1.1 * boil, conv);
  k = mix(k, late * 1.15, nuc);
  // Darker below her feet in the convective zone (the plasma sinks there), brighter downwards deeper (the core glows).
  k *= mix(1.0, 0.75 + 0.35 * (-d.y * 0.5 + 0.5), conv) * mix(1.0, 0.9 + 0.25 * (-d.y), smoothstep(0.3, 1.0, uF));
  gl_FragColor = vec4(base * k, 1.0);
}
`,tr=`
uniform float uT, uCamY, uTotal, uPx;
attribute vec3 aSeed;
varying vec3 vCol;
varying float vA;
${Qn}
float h1(float n) { return fract(sin(n) * 43758.5453); }
void main() {
  float H = 260.0;
  vec2 xz = (aSeed.xz * 2.0 - 1.0) * 170.0;
  float y0 = uCamY + (aSeed.y - 0.5) * H;
  float f = clamp(-y0 / uTotal, 0.0, 1.0);
  float conv = 1.0 - smoothstep(0.26, 0.34, f);
  float nuc = smoothstep(0.71, 0.79, f);
  // Convection: each column rises or sinks (a checkerboard of cells), wrapped round her.
  float lado = sign(sin(xz.x * 0.045) * sin(xz.y * 0.045) + 0.001);
  float y = uCamY + mod((aSeed.y * H) + lado * uT * 14.0 * conv, H) - H * 0.5;
  // Radiation: photons that jump from atom to atom (a zigzag, a new direction a few times a second).
  float paso = floor(uT * 3.0 + aSeed.x * 7.0);
  vec3 zig = vec3(h1(paso + aSeed.z * 91.0), h1(paso * 1.7 + aSeed.x * 37.0), h1(paso * 2.3 + aSeed.y * 53.0)) - 0.5;
  vec3 p = vec3(xz.x, y, xz.y) + zig * 6.0 * (1.0 - conv);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  // Fusion: a flash now and then.
  float fl = pow(max(0.0, sin(uT * 1.3 + aSeed.x * 40.0)), 24.0);
  float tam = mix(mix(1.4, 0.8, 1.0 - conv), 0.6 + 4.0 * fl, nuc);
  gl_PointSize = tam * uPx * 90.0 / max(4.0, -mv.z);
  vCol = mix(capaColor(f) * 1.25, vec3(1.0), 0.35 + 0.5 * nuc * fl);
  vA = mix(0.75, 0.5, 1.0 - conv) * (1.0 - smoothstep(110.0, 160.0, length(mv.xyz)));
}
`,nr=`
varying vec3 vCol;
varying float vA;
void main() { float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(vCol, vA * (1.0 - r * 2.0)); }
`,rr=`
varying vec2 vP;
void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`,ir=`
uniform float uT;
uniform vec3 uC;
varying vec2 vP;
${Zn}
void main() {
  float r = length(vP);
  float ondas = 0.5 + 0.5 * sin(r * 0.12 - uT * 1.5 + fbm(vec3(vP * 0.02, uT * 0.2)) * 6.0);
  float a = (0.18 + 0.25 * ondas) * (1.0 - smoothstep(150.0, 420.0, r));
  gl_FragColor = vec4(uC, a);
}
`,ar=`
varying vec3 vW;
varying vec2 vP;
void main() { vP = position.xy; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`,or=`
uniform float uT, uR;
varying vec3 vW;
varying vec2 vP;
${Zn}
vec3 estrellas(vec3 d, float s, float umbral) {
  vec3 p = d * s; vec3 c = floor(p); vec3 f = fract(p) - 0.5;
  float h = h3(c);
  vec3 o = vec3(h3(c + 7.1), h3(c + 3.3), h3(c + 9.7)) - 0.5;
  float k = smoothstep(0.14, 0.0, length(f - o * 0.6)) * step(umbral, h);
  vec3 col = mix(vec3(0.7, 0.8, 1.0), vec3(1.0, 0.85, 0.65), h3(c + 1.9));
  return col * k * (0.6 + 0.4 * sin(uT * 2.0 + h * 50.0));
}
float galaxia(vec3 d, vec3 g, float tam, float giro) {
  vec3 u = normalize(cross(g, vec3(0.0, 0.0, 1.0) + g.yzx * 0.3));
  vec3 v = cross(g, u);
  vec2 q = vec2(dot(d, u), dot(d, v)) / tam;
  q = mat2(cos(giro), -sin(giro), sin(giro), cos(giro)) * q;
  q.y *= 1.8;
  float r = length(q);
  if (dot(d, g) < 0.0 || r > 1.4) return 0.0;
  float th = atan(q.y, q.x);
  float brazos = pow(0.5 + 0.5 * cos(2.0 * th - log(r + 0.02) * 4.0 + uT * 0.05), 3.0);
  return exp(-r * 3.0) * (0.35 + brazos) + exp(-r * 22.0) * 1.5;
}
void main() {
  vec3 d = normalize(vW - cameraPosition);
  vec3 col = vec3(0.01, 0.012, 0.04);
  // Nebulae: violet, blue and rose clouds.
  float nb = fbm(d * 3.0 + vec3(0.0, uT * 0.01, 0.0));
  col += vec3(0.45, 0.15, 0.7) * pow(nb, 2.5) * 2.6 + vec3(0.08, 0.3, 0.75) * pow(fbm(d * 5.0 + 4.0), 3.0) * 2.8 + vec3(0.8, 0.25, 0.4) * pow(fbm(d * 2.2 + 9.0), 4.0) * 2.0;
  col += (estrellas(d, 60.0, 0.82) * 1.6 + estrellas(d, 140.0, 0.88) * 1.3 + estrellas(d, 320.0, 0.92)) * 1.4;
  // Galaxies: spirals of all sizes, wherever she looks into the lake.
  col += vec3(1.0, 0.9, 0.75) * galaxia(d, normalize(vec3(0.3, -0.5, 0.8)), 0.26, 0.4) * 1.6;
  col += vec3(0.7, 0.8, 1.0) * galaxia(d, normalize(vec3(-0.7, -0.4, -0.3)), 0.2, 1.9) * 1.4;
  col += vec3(1.0, 0.75, 0.9) * galaxia(d, normalize(vec3(0.6, -0.7, -0.4)), 0.14, 2.7) * 1.3;
  col += vec3(0.9, 0.9, 1.0) * galaxia(d, vec3(0.0, -1.0, 0.0), 0.3, 0.9) * 1.5;
  col += vec3(1.0, 0.85, 0.7) * galaxia(d, normalize(vec3(-0.4, -0.35, 0.85)), 0.1, 2.2) * 1.2;
  col += vec3(0.75, 0.85, 1.0) * galaxia(d, normalize(vec3(0.9, -0.3, 0.2)), 0.12, 0.2) * 1.2;
  // The rim glows: the core's white light where the lake meets the plasma.
  float r = length(vP) / uR;
  col = mix(col, vec3(1.0, 0.95, 0.85), smoothstep(0.86, 1.0, r) * 0.9);
  gl_FragColor = vec4(col, 1.0);
}
`,sr=class{totalM;pozo;root=new y;fondo;t={value:0};f={value:0};camY={value:0};px={value:1};luz;constructor(e,t,n){this.totalM=e,this.pozo=t,this.fondo=new c(new ce(400,48,24),new b({vertexShader:$n,fragmentShader:er,uniforms:{uT:this.t,uF:this.f},side:1,depthWrite:!1})),this.fondo.renderOrder=-10;let r=2200,i=new Float32Array(r*3);for(let e=0;e<i.length;e++)i[e]=Math.random();let a=new re;a.setAttribute(`position`,new d(new Float32Array(r*3),3)),a.setAttribute(`aSeed`,new d(i,3));let o=new de(a,new b({vertexShader:tr,fragmentShader:nr,uniforms:{uT:this.t,uCamY:this.camY,uTotal:{value:e},uPx:this.px},transparent:!0,depthWrite:!1,blending:2}));o.frustumCulled=!1;let s=n.map(t=>{let n=new c(new m(420,64),new b({vertexShader:rr,fragmentShader:ir,uniforms:{uT:this.t,uC:{value:new h(t.color)}},transparent:!0,depthWrite:!1,side:2,blending:2}));return n.rotation.x=-Math.PI/2,n.position.y=-t.f*e,n.renderOrder=2,n}),l=new c(new m(t.radioM,96),new b({vertexShader:ar,fragmentShader:or,uniforms:{uT:this.t,uR:{value:t.radioM}}}));l.rotation.x=-Math.PI/2,l.position.set(t.x,-e,t.z),l.name=`pozo`;let f=new c(new pe(t.radioM+.8,1.4,12,96),new u({color:16773846}));f.rotation.x=-Math.PI/2,f.position.copy(l.position),this.luz=new c(new ce(1,32,16),new u({color:16777215,transparent:!0,opacity:0,depthWrite:!1,blending:2})),this.luz.visible=!1,this.root.add(this.fondo,o,...s,l,f,this.luz),this.root.visible=!1}update(e,t,n,r){this.t.value=e,this.f.value=Math.max(0,Math.min(1,t/this.totalM)),this.camY.value=n.y,this.px.value=r,this.fondo.position.copy(n)}},cr=class{root=new y;constructor(e,t){let n=new c(new ce(900,32,16),new b({vertexShader:$n,fragmentShader:`varying vec3 vDir; void main() { float y = normalize(vDir).y; vec3 c = mix(vec3(0.78, 0.86, 0.95), vec3(0.28, 0.52, 0.86), smoothstep(0.0, 0.6, y)); c = mix(c, vec3(0.55, 0.6, 0.5), smoothstep(0.0, -0.05, y)); float s = smoothstep(0.995, 0.999, dot(normalize(vDir), normalize(vec3(0.5, 0.35, -0.8)))); gl_FragColor = vec4(c + vec3(1.0, 0.95, 0.8) * s, 1.0); }`,side:1,depthWrite:!1}));n.renderOrder=-10;let r=new c(new m(800,48),new ge({color:7313994}));r.rotation.x=-Math.PI/2;let i=new y;for(let e=0;e<14;e++){let t=e/14*Math.PI*2+.3,n=260+e*53%90,r=new c(new ce(60+e*37%50,16,8,0,Math.PI*2,0,Math.PI/2),new ge({color:e%2?6130240:5405242}));r.scale.y=.45,r.position.set(Math.cos(t)*n,0,Math.sin(t)*n),i.add(r)}let o=new c(new se(.12,2.2,.12),new ge({color:6965802}));o.position.set(0,1.1,-.05);let s=document.createElement(`canvas`);s.width=512,s.height=200;let l=s.getContext(`2d`);if(l){l.fillStyle=`#f6edd8`,l.fillRect(0,0,512,200),l.strokeStyle=`#6a4a2a`,l.lineWidth=10,l.strokeRect(5,5,502,190),l.fillStyle=`#3a2a1a`,l.textAlign=`center`,l.font=`bold 32px sans-serif`;let[t,n]=e.split(` · `);l.fillText(t??e,256,85),l.font=`34px sans-serif`,l.fillText(n??``,256,145)}let d=new c(new a(1.9,.75),new u({map:new me(s)}));d.position.set(0,2.1,.02);let f=new y;f.add(o,d),f.position.set(t.x,0,t.z),f.rotation.y=t.rumbo;let p=new ie(13624319,4872752,1.6),h=new he(16773592,2.2);h.position.set(50,35,-80),this.root.add(n,r,i,f,p,h),this.root.visible=!1}update(e){this.root.children[0].position.copy(e)}},j=document.getElementById(`app`);document.body.classList.add(`in-s3`);var M=new e({antialias:!0});M.setPixelRatio(Math.min(2,window.devicePixelRatio)),M.setSize(window.innerWidth,window.innerHeight),j.appendChild(M.domElement);var lr=new _e(M),N=new v,P=new g(70,window.innerWidth/window.innerHeight,.1,9e3);P.rotation.order=`YXZ`,N.add(new ie(6956052,16758880,1.5));var ur=new he(16761466,2.2);ur.position.set(.2,-1,.3),N.add(ur);var dr=new he(16770768,.5);dr.position.set(-.3,1,-.2),N.add(dr);var fr=new v,pr=new tn;fr.add(pr.root);var F=new g(70,window.innerWidth/window.innerHeight,500,4e9);F.rotation.order=`YXZ`,M.autoClear=!1,M.info.autoReset=!1;var I=new l,mr=new sr(O.totalM,A,[{f:.3,color:16756848},{f:.75,color:16774368}]);N.add(mr.root);var hr=Math.PI*.85,gr=new cr(`Punto de llegada provisional · ${Yn.etiqueta}`,{x:-Math.sin(hr)*6+Math.cos(hr)*1.8,z:-Math.cos(hr)*6-Math.sin(hr)*1.8,rumbo:hr});N.add(gr.root);var _r=Fe(),L=new y;L.add(_r.root),L.visible=!1,N.add(L);var vr=[N.children[0],ur,dr],R=At.flatMap(e=>e.miembros.map((t,n)=>({g:e,i:n,f:It(e,n),mente:pn(It(e,n),e.temas,n)}))),yr=new ut([...R.map(e=>e.f),Nt]),br=R.length;N.add(yr.root);var xr=new Map([...R.map(e=>[e.f.id,e.f.iris]),[jt,Mt]]),z={x:Pt.x,h:Pt.h,z:Pt.z},B=Pt.rumbo,V=-.1,Sr=!0,Cr=14,H=1,U=0,W,G=`fotosfera`,K={x:0,h:0,z:0},q,J=Pn(),Y,X={x:0,z:0,rumbo:0,paso:0},wr=()=>G===`interior`?Vn(-K.h,O):0,Tr=new i(j,{move:`s3-move room-move`,look:`s3-look room-look`,moveLabel:`Volar`},t(`santuario-sol`));Tr.camera=P,Tr.enabled=!0;var Er=document.createElement(`div`);Er.className=`cab-ui s3-ui`,Er.innerHTML=`<div class="cab-where"></div><div class="cab-toast" role="status"></div>`,j.appendChild(Er);var Dr=Er.querySelector(`.cab-where`);Ce(Dr);var Or=Er.querySelector(`.cab-toast`),kr=0;function Z(e,t=4){Or.textContent=e,Or.classList.add(`on`),kr=t}var Ar=new cn(j),jr=dn,Mr={vehicle:`santuario-8`,nodes:jr,links:[]},Nr=new xe(j,{here:()=>`santuario-8`,map:()=>Mr,whole:`Toda la región activa`,view:{yaw:.6,elevation:.5,zoom:1},at:()=>jr.find(e=>Math.hypot(e.centre.x-z.x,e.centre.z-z.z)<e.half.x)?.id,go:e=>Ir(e.id),people:()=>Fr(),goPerson:e=>zr(e),guia:()=>({titulo:`El Sol por capas`,html:`<ul>${pt.map(e=>`<li><b>${e.nombre}</b> (${Math.round(e.temperaturaK.valor[0]).toLocaleString(`es`)} K): ${e.que}</li>`).join(``)}</ul>`})}),Pr=(e,t)=>Lt(e.g,e.i,t);function Fr(){return[{id:jt,name:jt,desc:`Ofanim · tú, volando`,at:{x:z.x,y:z.h,z:z.z},category:`Personajes`},...R.map(e=>{let t=Pr(e,Q);return{id:e.f.id,name:e.f.id,desc:`Ofanim · ${e.g.miembros[e.i].oficio} · ${e.g.nombre}`,at:{x:t.x,y:t.y,z:t.z},category:`Personajes`}})]}function Ir(e){let t=jr.find(t=>t.id===e);t&&Br(t.llegar,t.label)}var Lr=new Oe;function Rr(e){let t=De({x:e.x,y:e.y,z:e.z})[0],n={x:t.x-e.x,z:t.z-e.z},r=(Ft.cuerpo*2+4)/Math.hypot(n.x,n.z);z=kn({x:e.x+n.x*r,h:e.y,z:e.z+n.z*r},{avance:0,lado:0,subir:0,rumbo:B,marcha:1},0,Ft),B=Math.atan2(-(e.x-z.x),-(e.z-z.z))}function zr(e){let t=R.find(t=>t.f.id===e);if(t){if(G===`tierra`)return Z(`Ya estás en la Tierra: el Sol queda lejos.`,3);G===`interior`&&ni(),Rr(Pr(t,Q)),Lr.empezar(e,()=>Pr(t,Q),{x:z.x,y:z.h,z:z.z}),Z(`Junto a ${e}: vas con él hasta que muevas el joystick`,3)}}function Br(e,t){if(G===`tierra`)return Z(`Ya estás en la Tierra: el Sol queda lejos.`,3);G===`interior`&&ni(),Se.value.taskTravel===`teletransporte`?(z=kn(e,{avance:0,lado:0,subir:0,rumbo:B,marcha:1},0,Ft),Z(`En ${t}`,2)):(W={r:An(z,e,Nn(z,e,[])),s:0,que:t},Z(`Volando a ${t}`,2))}var Vr=new r(j);Vr.addRow({id:`s8-inicio`,label:`Pantalla de inicio`,help:`Vuelve a la pantalla de inicio para elegir otro santuario o partida`,value:()=>`Ir`,next:()=>location.reload()});var Hr=e=>e<1e3?`${e} m/s`:`${(e/1e3).toLocaleString(`es`)} km/s`;function Ur(e){H=Te(H,e),ye(Gr,e=>Tr.moveTag(e),H),Z(`Marcha x${H}: ${Hr(Ct[H]??30)} volando`,2)}var Wr=new n(new y,{say:Z,estrecho:()=>!1,libre:()=>!(Vr.visible||Nr.visible||Kr.visible||Ie.activa()),sinVuelo:`en el Sol ya vuelas como ofan: aquí no hace falta «Volar»`,sinEco:`en el Sol el eco se dice, no se dibuja: la luz del plasma lo borra`,magnate:()=>Se.value.grimorioMagnate}),Gr=ve.use(j,`santuario-8`,{grimorio:Wr.pad(),zoom:e=>Tr.holdZoom(e),areas:()=>Nr.open(),plus:{label:`Misiones`,open:()=>Kr.visible?Kr.close():$r()},view:()=>{Sr=!Sr,Z(`Vista: ${Sr?`3.ª`:`1.ª`} persona`,2)},home:()=>Vr.visible?Vr.close():Vr.open(`Santuario 8, botón de inicio del mando`),moves:[{letter:`A`,label:`Subir`,hold:!0,key:`Space`,run:e=>void(U=e?1:U===1?0:U)},{letter:`X`,label:`Bajar`,hold:!0,key:`KeyC`,run:e=>void(U=e?-1:U===-1?0:U)},...be(Ur)]});ye(Gr,e=>Tr.moveTag(e),H);var Kr=new Ae(j,{window:`misiones`,bodyClass:`in-missions`}),qr=new Ne(j),Jr=new Pe(12e5);fr.add(Jr.root);var Yr={x:92,z:-92},Xr=(()=>{let e=je([{x0:-108,x1:108,z0:-112,z1:108}]),t=ke(e),n=(e,t)=>`<circle cx="0" cy="0" r="${e}" fill="${t}"/>`;return{box:e,ground:`#1a1030`,svg:[n(100,`#e8612a`),n(70,`#f5c45c`),n(25,`#fff6dc`),`<circle cx="0" cy="0" r="3.2" fill="#140c3a" stroke="#fff" stroke-width="${(.8*t).toFixed(2)}"/>`,Me(0,-84,`Zona convectiva`,t,`#fff`),Me(0,-46,`Zona radiativa`,t,`#5a3410`),Me(0,15,`Núcleo · el pozo`,t,`#5a3410`),Me(-62,-96,`Fotosfera`,t,`#fff`),`<circle cx="${Yr.x}" cy="${Yr.z}" r="${(9*t).toFixed(1)}" fill="#3a7bd5" stroke="#9fd18a" stroke-width="${(2*t).toFixed(1)}"/>`,Me(Yr.x-4,Yr.z+14*t,`Tierra (por definir)`,t,`#fff`)].join(``)}})(),Zr=k.map(e=>e.condicion.tipo===`lugar`?{x:0,z:-100}:e.condicion.tipo===`profundidad`?{x:0,z:-100+Math.min(88,e.condicion.hastaKm/O.radioKm*100)}:e.condicion.tipo===`pozo`?{x:0,z:0}:Yr);function Qr(){return G===`tierra`?Yr:G===`interior`?{x:K.x/12,z:-100+Gn(wr(),O)*100}:{x:Math.max(-40,Math.min(40,(z.x-E.x)/12)),z:-104}}function $r(){let e=J.etapa,t=k.map((t,n)=>({icon:t.icono,text:t.texto,detail:t.detalle,at:Zr[n],state:n<e?`done`:n===e?`now`:`next`,go:n===e&&t.condicion.tipo!==`tierra`?`Ir`:``}));Ln(J,k)&&t.push({icon:`🥊`,text:`Despierta en el ring`,detail:Yn.etiqueta,state:`now`,go:`Ir`}),Kr.open({title:Ln(J,k)?`Misiones · Del Sol a la Tierra · hecha`:`Misiones · Del Sol a la Tierra · ${e}/${k.length}`,plan:Xr,steps:t,me:Qr(),onGo:e=>ei(e)})}function ei(e){if(e>=k.length)return ui();let t=k[e];if((t.condicion.tipo===`lugar`||G===`fotosfera`)&&G===`fotosfera`)return Br({x:E.x,h:E.h,z:E.z},E.nombre);if(G!==`interior`)return;let n=t.condicion.tipo===`profundidad`?Math.min(Un(J,k,O),Hn(t.condicion.hastaKm,O)+4):Un(J,k,O),r=t.condicion.tipo===`pozo`?A.nombre:pt.find(e=>e.id===t.capa)?.nombre??t.texto,i=t.condicion.tipo===`pozo`?A.x:K.x,a=t.condicion.tipo===`pozo`?A.z:K.z;if(Se.value.taskTravel===`teletransporte`)return K={x:i,h:-n,z:a},Z(`En ${r.toLowerCase().startsWith(`el `)||r.toLowerCase().startsWith(`la `)?r.charAt(0).toLowerCase()+r.slice(1):r}`,2);q={prof:n,x:i,z:a,que:r},Z(`Bajando a ${r.charAt(0).toLowerCase()+r.slice(1)}`,2)}function ti(){G=`interior`,K={x:Math.max(-20,Math.min(20,z.x-E.x)),h:-1,z:Math.max(-20,Math.min(20,z.z-E.z))},W=void 0,Z(`Entras en la zona convectiva: el plasma hierve en columnas que suben y bajan. Sigue bajando con X.`,5)}function ni(){G=`fotosfera`,q=void 0,z={x:E.x+K.x*.2,h:Ft.alturaMin+4,z:E.z+K.z*.2}}var ri=``;function ii(){let e=Xn(wr()).capa;if(e.id===ri)return;let t=ri;if(ri=e.id,!t||G!==`interior`)return;let n={radiativa:`La tacoclina: aquí nace el campo magnético del Sol. Entras en la zona radiativa: la luz rebota de átomo en átomo.`,nucleo:`Entras en el núcleo: el hidrógeno se funde en helio. Abajo del todo, en el centro, brilla algo que no es plasma.`,convectiva:`Vuelves a la zona convectiva.`}[e.id];n&&Z(n,6)}var ai=(T.find(e=>e.id===`grande`)?.umbra??5e6)*.6;function oi(){let e=G===`fotosfera`&&Math.hypot(z.x-E.x,z.z-E.z)<ai&&z.h<E.h+2e5,t=J.etapa;if(J=In(J,{enDescenso:e,profKm:wr()},k),J.etapa===t)return;let n=Rn(J,k);t===0?Z(`En el punto de descenso: la umbra se abre. Baja con X (más rápido con R, Marcha +) para entrar en el Sol.`,5):n?.condicion.tipo===`pozo`?Z(`El centro del Sol. Bajo ti, un lago que parece el universo: entra en él.`,6):n&&Z(`Misión: ${n.texto}.`,4)}function si(){J=In(J,{enPozo:!0},k),q=void 0,Y={t:0},K={x:A.x,h:K.h,z:A.z};let e=-O.totalM;Ie.reproducir({id:`domenica-humana`,foco:()=>({x:A.x,y:e+1.2,z:A.z}),radioM:9,alAcabar:()=>ci()})}function ci(){Y=void 0,G=`tierra`,J=In(J,{enTierra:!0},k),X={x:0,z:0,rumbo:hr,paso:0},B=X.rumbo,V=-.15,Sr=!0,mr.luz.visible=!1,ui()}var li=`codeship.desde-sol`;function ui(){try{sessionStorage.setItem(li,Yn.siguiente)}catch{}location.reload()}function di(e){if(!Y)return;Y.t+=e;let t=Y.t,n=-O.totalM,r=Math.min(1,t/4.5),i=Math.max(0,Math.min(1,(t-4.5)/4));K={x:A.x,h:n+4*(1-r)-3.5*i*i,z:A.z};let a=Math.max(0,1-Math.abs(t-9.5)/2.5);mr.luz.visible=a>0,mr.luz.position.set(A.x,n+.5,A.z),mr.luz.scale.setScalar(.5+6*a),mr.luz.material.opacity=a,L.visible=!1}var fi=()=>Y?Math.max(0,1-Math.max(0,Y.t-4.5)/4):1,Q=0,pi=performance.now(),mi=!0,hi=[],gi=new l,$=new l,_i=16,vi=0;function yi(e){requestAnimationFrame(yi);let t=Math.min(.1,(e-pi)/1e3);_i=_i*.95+(e-pi)*.05,pi=e,Q+=t,lr.frame(e),Wr.frame(t,{x:0,y:0,z:0});let n=Vr.visible||Nr.visible||Kr.visible||Ie.activa(),r=Tr.look(t);B+=r.yaw,V=Math.max(-1.3,Math.min(1.2,V+r.pitch));let i=Tr.move();W&&(i.forward||i.right||U)&&(W=void 0),q&&(i.forward||i.right||U)&&(q=void 0);let a=G===`fotosfera`?Lr.frame(t,!!(i.forward||i.right||U),{x:z.x,y:z.h,z:z.z}):void 0;if(a?.en&&!a.lejos?z={...z,x:a.en.x,h:a.en.y,z:a.en.z}:a?.lejos&&(Rr(a.q),Lr.fijar({x:z.x,y:z.h,z:z.z})),Tr.sigue(Lr.activo),G===`tierra`){let e=1.4*Math.min(2,H)*t,r=Math.min(1,Math.hypot(i.forward,i.right));if(!n&&r>.05){let n=-Math.sin(B),a=-Math.cos(B),o=Math.cos(B),s=-Math.sin(B),c=(n*i.forward+o*i.right)*e,l=(a*i.forward+s*i.right)*e,u=X.x+c,d=X.z+l,f=Math.hypot(u,d);f>200&&(u*=200/f,d*=200/f),X={x:u,z:d,rumbo:Math.atan2(-c,-l),paso:X.paso+t*2.2*r*Math.min(2,H)}}_r.walk(X.paso,n?0:r),_r.update(t)}else if(G===`interior`){if(Y)di(t);else if(q){let e=-q.prof-K.h,n=Math.sign(e)*Math.min(Math.abs(e),27*t),r=Math.min(1,t*1.5);K={x:K.x+(q.x-K.x)*r,h:K.h+n,z:K.z+(q.z-K.z)*r},Math.abs(e)<.5&&Math.hypot(q.x-K.x,q.z-K.z)<.5&&(Z(`En ${q.que.charAt(0).toLowerCase()+q.que.slice(1)}`,2),q=void 0)}else n||(K=kn(K,{avance:i.forward,lado:i.right,subir:U,rumbo:B,marcha:H},t,{radio:120,alturaMin:-Un(J,k,O),alturaMax:.5,cuerpo:Ft.cuerpo}),K.h>=.5&&U===1&&(ni(),Z(`Sales a la fotosfera por la umbra.`,3)));G===`interior`&&!Y&&Wn(J,k,{x:K.x,z:K.z,profM:-K.h},A,O)&&si()}else if(W){W.s+=Math.max(45,W.r.largo/8)*t;let e=Mn(W.r,W.s);z=e.p,e.fin&&(Z(`En ${W.que}`,2),W=void 0)}else n||(z=kn(z,{avance:i.forward,lado:i.right,subir:U,rumbo:B,marcha:H,velocidad:Ct[H]??30},t,Ft),U===-1&&z.h<=Ft.alturaMin+1&&Bn(J,k)&&Math.hypot(z.x-E.x,z.z-E.z)<ai&&ti());oi(),G===`interior`&&ii(),G===`fotosfera`?rn(z.x,z.h,z.z,I):I.set(0,0,0),R.forEach((e,t)=>{let n=Pr(e,Q);nn(n.x,n.y,n.z,I,gi),hi[t]={x:gi.x,y:gi.y,z:gi.z,rumbo:Math.atan2(e.g.centro.x-n.x,e.g.centro.z-n.z)}}),G===`fotosfera`?$.set(0,0,0):G===`interior`?$.set(K.x,K.h,K.z):$.set(X.x,1.25,X.z);let o=fi();hi[br]={x:$.x,y:$.y,z:$.z,rumbo:B+Math.PI+(Y?Y.t*Y.t*.12:0),escala:o},yr.ocultar(br,!Sr&&!Ie.activa()||G===`tierra`||o<=.01);for(let e=0;e<br;e++)yr.ocultar(e,G!==`fotosfera`);yr.update(Q,hi),mr.root.visible=G===`interior`,gr.root.visible=G===`tierra`;for(let e of vr)e.visible=G!==`tierra`;G===`tierra`?(L.visible=!0,L.scale.setScalar(1),L.position.set(X.x,0,X.z),L.rotation.y=X.rumbo+Math.PI):Y||(L.visible=!1);let s=G===`tierra`?4.5:Cr;if(Sr||G===`tierra`){let e=Tr.libre(t,V,-1.3,1.2,!!W||!!q),n=B+e.yaw,r=V+e.pitch,i=-Math.sin(n)*Math.cos(r),a=Math.sin(r),o=-Math.cos(n)*Math.cos(r);P.rotation.set(r,n,0),P.position.set($.x-i*s,Math.max(G===`tierra`?.4:-1e9,$.y-a*s+(G===`tierra`?.5:2.2)),$.z-o*s)}else P.position.copy($),P.rotation.set(V,B,0);Ie.camara(P,t),G===`fotosfera`&&pr.update(Q,I,{x:P.position.x+I.x,h:z.h+P.position.y,z:P.position.z+I.z},P.position),mr.update(Q,-K.h,P.position,M.getPixelRatio()),gr.update(P.position);let c=Rn(J,k)?.condicion.tipo;Jr.update(t,G===`fotosfera`&&!Ln(J,k)?nn(E.x,0,E.z,I,new l):void 0),G===`fotosfera`&&!Ln(J,k)&&Math.hypot(z.x-E.x,z.z-E.z)>ai?qr.point({x:z.x,z:z.z},{x:E.x,z:E.z},B,k[0].icono):G===`interior`&&c===`pozo`&&!Y&&Math.hypot(K.x-A.x,K.z-A.z)>A.radioM?qr.point({x:K.x,z:K.z},{x:A.x,z:A.z},B,`🌌`,1/25e3):qr.point({x:0,z:0},void 0,B),vi=0;let u=[],d=At.map(e=>({g:e,d:Math.hypot(e.centro.x-z.x,e.centro.z-z.z,e.centro.h-z.h)})).sort((e,t)=>e.d-t.d)[0];if(!n&&G===`fotosfera`&&d&&d.d<140){let{g:e,d:t}=d,n=window.innerWidth,r=window.innerHeight,i=R.filter(t=>t.g===e).map(e=>{let t=Pr(e,Q);return{id:e.f.id,pos:t,mente:e.mente,hilos:bn(e.f,{temperaturaK:Rt(t.x,t.z)}).hilos,r:e.f.aro.radio}}),a=t<45?{id:jt,pos:{x:z.x,y:z.h,z:z.z}}:void 0,o=e=>({x:(e.x*.5+.5)*n,y:(-e.y*.5+.5)*r}),s=[];for(let e of gn(i,Q,fn,a)){let t=i.find(t=>t.id===e.voz),n=nn(t.pos.x,t.pos.y,t.pos.z,I).project(P),r=nn(t.pos.x+e.dir.x*6,t.pos.y+e.dir.y*6,t.pos.z+e.dir.z*6,I).project(P);r.z>1||n.z>1||Math.abs(n.x)>1||Math.abs(n.y)>1||s.push({desde:o(n),en:o(r),voz:e.voz,hilo:e.hilo,texto:e.texto,color:xr.get(e.voz)??16777215})}s.sort((e,t)=>e.hilo-t.hilo);let c=sn(s,n,r*.16,r*.6);s.forEach((e,n)=>{let r=c[n];r&&u.push({...e,en:r,opacidad:Math.max(.75,1-t/300)})}),vi=u.length}if(Ar.mostrar(u),G===`fotosfera`){let e=Rt(z.x,z.z),t=bn(Nt,{temperaturaK:e}).vision,n=z.h<2e6?`en la cromosfera`:`en la corona`;Dr.textContent=`Santuario 8 · El Sol · ${gt.nombre} · ${n}, a ${Math.round(z.h/1e3).toLocaleString(`es`)} km de la fotosfera (${Math.round(e).toLocaleString(`es`)} K) · ves ${t>=1?`en todas direcciones`:`el ${Math.round(t*100)} % de tu entorno`}`}else if(G===`interior`){let e=wr(),t=Xn(e),n=bn(Nt,{temperaturaK:t.temperaturaK,...t.presionBar?{presionBar:t.presionBar}:{}}).vision,r=t.temperaturaK>=1e6?`${(t.temperaturaK/1e6).toFixed(1).replace(`.`,`,`)} millones de K`:`${Math.round(t.temperaturaK).toLocaleString(`es`)} K`;Dr.textContent=`Santuario 8 · Dentro del Sol · ${t.capa.nombre.replace(/^(El|La) /,e=>e.toLowerCase())} · ${Math.round(e).toLocaleString(`es`)} km bajo la fotosfera (${Math.round(Gn(e,O)*100)} %) · ${r} · ves ${n>=1?`en todas direcciones`:`el ${Math.round(n*100)} %`}`}else Dr.textContent=`La Tierra · ${Yn.nombre}: ${Yn.etiqueta} · Doménica, ya humana`;kr>0&&(kr-=t)<=0&&Or.classList.remove(`on`),M.info.reset(),M.clear(),G===`fotosfera`&&(F.position.copy(P.position),F.quaternion.copy(P.quaternion),F.fov=P.fov,F.aspect=P.aspect,F.near=Math.max(500,Math.min(2e4,z.h*.02)),F.updateProjectionMatrix(),M.render(fr,F),M.clearDepth()),M.render(N,P),mi&&(mi=!1,requestAnimationFrame(()=>we()),Z(`Eres Doménica, una ofanim. Tu primera misión: bajar al centro del Sol (abre «Misiones»). Vuela con «Volar»; A sube, X baja.`,7))}requestAnimationFrame(yi),window.addEventListener(`resize`,()=>{M.setSize(window.innerWidth,window.innerHeight),P.aspect=window.innerWidth/window.innerHeight,P.updateProjectionMatrix(),F.aspect=P.aspect}),new URLSearchParams(location.search).has(`prueba`)&&(window.codeshipSol={get pos(){return{...z,yaw:B,pitch:V,gear:H,terceraPersona:Sr}},poner(e,t,n,r=B,i=V,a=Cr){W=void 0,z={x:e,h:t,z:n},B=r,V=i,Cr=a},vista(e){Sr=e},get ms(){return _i},get burbujas(){return vi},get pixelRatio(){return M.getPixelRatio()},get info(){return{calls:M.info.render.calls,triangulos:M.info.render.triangles,ofanim:R.length+1}},ir:Ir,irA:zr,get mision(){return{...J,etapaId:Rn(J,k)?.id??`hecha`,modo:G,prof:-K.h,km:wr(),dentro:{...K},cine:Ie.activa()}},etapa(e){J={etapa:e,profMaxKm:J.profMaxKm}},entrar:ti,bajar(e,t=K.x,n=K.z){G!==`interior`&&ti(),K={x:t,h:-e,z:n}},abrirMisiones:$r,irEtapa:ei,saltar:()=>Ie.saltar(),get humana(){let e=new ne().setFromObject(L);return{visible:L.visible,pos:L.position.toArray(),escala:L.scale.x,caja:[e.min.toArray(),e.max.toArray()],cam:P.position.toArray()}},get trans(){return Y?.t??-1},grupos:At.map(e=>({id:e.id,...e.centro})),get miembros(){return R.map(e=>({id:e.f.id,...Pr(e,Q),centro:e.g.centro}))},marchas:Ee});