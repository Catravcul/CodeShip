import{i as e,n as t,p as n,t as r}from"./comandante-solar-aCaEFW7v.js";import{$t as i,Er as a,Ir as o,Pt as s,U as c,a as l,an as u,g as d,h as f,lt as p,mr as m,nt as h,on as g,or as _,st as v,x as y}from"./looks-CiFppes8.js";import{t as b}from"./three.module-JIjGzcTs.js";var x=Math.PI*2,S={petalo:0,estambre:1,sepalo:2,corazon:3,fresa:0,hoja:1,tallo:2,concha:0,ojo:1,pata:2,antena:3,cola:4};function C(e,t,n,r,i=0){let a=new Float32Array((e+1)*(t+1)*3),o=new Float32Array((e+1)*(t+1)*2),s=[];for(let n=0;n<=t;n++)for(let i=0;i<=e;i++){let c=n*(e+1)+i;a.set(r(i/e,n/t),c*3),o.set([i/e,n/t],c*2),i<e&&n<t&&s.push(c,c+e+1,c+1,c+1,c+e+1,c+e+2)}let c=new d;return c.setAttribute(`position`,new f(a,3)),c.setAttribute(`uv`,new f(o,2)),c.setIndex(s),c.computeVertexNormals(),w(c,n,i)}function w(e,t,n=0){let r=e.attributes.position.count,i=new Float32Array(r*2);for(let e=0;e<r;e++)i.set([t,n],e*2);return e.setAttribute(`aParte`,new f(i,2)),e}function T(e,t,n,r,i,a=0){let o=e.computeFrenetFrames(t,!1),s=Array.from({length:t+1},(n,r)=>e.getPointAt(r/t));return C(n,t,i,(e,n)=>{let i=Math.round(n*t),a=e*x,c=r(n),[l,u,d]=[o.normals[i],o.binormals[i],s[i]];return[d.x+(l.x*Math.cos(a)+u.x*Math.sin(a))*c,d.y+(l.y*Math.cos(a)+u.y*Math.sin(a))*c,d.z+(l.z*Math.cos(a)+u.z*Math.sin(a))*c]},a)}var E=(e,t,n)=>new o(e,t,n),D=e=>{let t=l([...e]);for(let t of e)t.dispose();return t},O=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function k(e=384,n=44){let i=r.cima-r.borde;return C(e,n,0,(e,n)=>{let a=e*x,o=t*n,s=Math.abs(Math.cos(a*8/2)),c=O(.72,1,n),l=1-.075*O(.2,1,n)*(1-s)**2.2,u=1+.006*Math.cos(a*40)*O(.1,.6,n),d=c*(.01*Math.sin(a*32)+.006*Math.sin(a*52+1.3)),f=O(.86,1,n),p=r.r*(Math.sin(o)/Math.sin(t))**.96*(1-.022*f)*l*u*(1+d),m=r.borde+i*((Math.cos(o)-Math.cos(t))/(1-Math.cos(t)))**.94-4.5*f-c*(5*s**.7-2)+c*(.6*Math.sin(a*32+1)+.3*Math.sin(a*52));return[Math.sin(a)*p,m,Math.cos(a)*p]})}function A(e=384,t=16){return C(e,t,0,(e,t)=>{let n=e*x,i=Math.abs(Math.sin(n*8/2+.2)),a=r.r*(.74+.18*Math.sin(t*2.1))*(1-.05*t*(1-i)**2)*(1+t*t*(.02*Math.sin(n*32)+.012*Math.sin(n*56+2))),o=r.borde+13-17*t**1.25-t*t*(6.5*i**.7)+t*t*(.8*Math.sin(n*32+1)+.5*Math.sin(n*56));return[Math.sin(n)*a,o,Math.cos(n)*a]})}function j(e,t,n,r,i,a,o,s=S.petalo){let c=t/60,l=[[.05,0]];for(let e=0;e<60;e++){let t=r+i*(e/60)**1.4;l.push([l[e][0]+Math.cos(t)*c,l[e][1]+Math.sin(t)*c])}let[u,d]=[Math.sin(e),Math.cos(e)],f=e=>1-(1-e)**1.8,p=C(a,o,s,(e,t)=>{let a=f(t),o=Math.round(a*60),s=e*2-1,c=n*(.28+.72*Math.sin(Math.min(1,a*1.08)*Math.PI*.62)**.9)*Math.sqrt(Math.max(4e-4,1-Math.max(0,(a-.55)/.45)**2.6)),[p,m]=l[o],h=r+i*a**1.4,g=c*.42*s*s,_=p-Math.sin(h)*g,v=s*c;return[u*_+d*v,m+Math.cos(h)*g,d*_-u*v]}),m=p.attributes.uv;for(let e=0;e<m.count;e++)m.setY(e,f(m.getY(e)));return p}function M(e=!0){let[t,n]=e?[10,17]:[2,3],r=[],i=(e,i,a,o,s,c)=>{for(let l=0;l<e;l++)r.push(j((l+i)/e*x,a*(1-l%2*.05),o,s+l%2*.05,c,t,n))};i(9,0,1.05,.27,.16,.42),i(8,.5,.94,.25,.44,.4),i(6,.2,.7,.2,.86,.3);for(let t=0;t<10;t++)r.push(j(t/10*x+.2,.5,.14,-.14,-.3,e?6:2,e?6:2,S.sepalo));let a=e?44:7;for(let t=0;t<a;t++){let n=t*2.39996,i=.05+.22*Math.sqrt(t/a),o=.8-t/a*.26+.05*Math.sin(t*5),s=new u(E(Math.sin(n)*i*.5,.03,Math.cos(n)*i*.5),E(Math.sin(n)*i,o*.6,Math.cos(n)*i),E(Math.sin(n)*i*1.35,o,Math.cos(n)*i*1.35));r.push(T(s,e?14:1,e?6:3,t=>e?.0055+.019*Math.sqrt(Math.max(0,1-((t-.93)/.07)**2))-.005*O(.98,1,t):.022,S.estambre))}let o=w(new m(.13,e?16:6,e?10:4).scale(1,.75,1).translate(0,.07,0),S.corazon);return r.push(o),D(r)}function N(t=!0){let[n,r]=t?[22,16]:[7,5],i=e=>{let t=e*Math.PI;return[Math.sin(t)**.82*(1+.24*Math.cos(t))*.99,.95*Math.cos(t)-.36*O(.35,1,e)+.1]},a=[C(n,r,S.fresa,(e,t)=>{let[n,r]=i(t),a=e*x,o=n*(1+.025*Math.cos(a*3+1));return[Math.sin(a)*o,r,Math.cos(a)*o]})];for(let e=0;e<9;e++){let n=e/9*x+.15*Math.sin(e*7),r=1.02+.2*Math.sin(e*11);a.push(C(t?4:1,t?7:2,S.hoja,(t,i)=>{let a=.27*Math.sin(Math.min(1,.2+i*.8)*Math.PI)**.75*(t*2-1),o=.06+r*i,s=1.07+.2*Math.sin(i*2.4)-.62*i*i+(.5+.3*Math.sin(e*5))*i**5-Math.abs(t*2-1)*.07;return[Math.sin(n)*o+Math.cos(n)*a,s,Math.cos(n)*o-Math.sin(n)*a]}))}let o=new y([E(0,1.02,0),E(0,1.5,0),E(0,1.95,-e*.35),E(0,2.35,-e*.85),E(0,2.95,-e),E(0,3.7,-e)]);return a.push(T(o,t?18:3,t?7:3,e=>(.085+.05*O(.2,.7,e))*(1-.95*O(.75,1,e)),S.tallo)),D(a)}function P(e,t=8,n=3){return D(e.map((e,r)=>{let i=e.arriba-e.abajo,a=C(t,Math.max(2,Math.round(i/n)),e.r,(t,n)=>{let r=t*x,a=e.arriba-i*n,o=e.r*(1+1.1*Math.exp(-(e.arriba-a)/4))*(e.a===`suelto`?1-.8*O(.7,1,n):1);return[e.x+Math.sin(r)*o,a,e.z+Math.cos(r)*o]},r*1.7),o=a.attributes.uv;for(let t=0;t<o.count;t++)o.setXY(t,i*o.getY(t),e.arriba-i*o.getY(t));return a}))}function F(e=5,t=2.7){return D(Array.from({length:e},(n,r)=>{let i=r/e*x+.4,[a,o]=[10,18];return C(a,o,0,(e,n)=>{let a=i+(e-.5)*1.5*(1-.35*n),o=.5+.26*Math.sin(n*3+r)-.12*n;return[Math.sin(a+n*.5)*o,.12+n*t*(.8+.2*Math.sin(r*3)),Math.cos(a+n*.5)*o]},r*1.3)}))}var I={x:0,y:.005,z:.17},L=[[.475,.022,.005,.005],[.44,.024,.017,.016],[.39,.024,.031,.028],[.33,.018,.05,.044],[.26,.01,.078,.06],[.18,.004,.097,.07],[.09,.002,.104,.073],[0,.004,.1,.07]],R=(e,t,n)=>e+(t-e)*n;function z(e=!0){let t=[],n=e?20:6,r=e?24:4;t.push(C(n,r,S.concha,(e,t)=>{let n=t*(L.length-1),r=Math.min(L.length-2,Math.floor(n)),i=e=>{let[t,i,a,o]=[L[Math.max(0,r-1)][e],L[r][e],L[r+1][e],L[Math.min(L.length-1,r+2)][e]],s=n-r;return .5*(2*i+(a-t)*s+(2*t-5*i+4*a-o)*s*s+(3*i-t-3*a+o)*s*s*s)},a=e*x,o=Math.cos(a);return[Math.sin(a)*i(3),i(1)+o*i(2)*(o<0?.9:1),i(0)+.018*O(.8,1,t)*(o*o-.7)]},0));let[i,a,o]=[.03,.004,.06];[.105,.09,.085,.08,.075,.09].forEach((r,s)=>{let c=.104*(1-s*.118),l=c*(s===5?.5:.93),[u,d,f]=[i,a,o];t.push(C(n,e?7:1,S.concha,(e,t)=>{let n=e*x,i=R(c*.94,l,t)+.014*Math.sin(t*Math.PI)*c*6,a=Math.cos(n)*i*(Math.cos(n)<0?.86:1),o=r*1.34*t-.03*t*(Math.cos(n)**2-.4)*(c/.1);return[Math.sin(n)*i*.72,d-Math.sin(f)*o+Math.cos(f)*a,u-Math.cos(f)*o-Math.sin(f)*a]},1+s)),i-=Math.cos(o)*r,a-=Math.sin(o)*r,o+=.085});let s=(n,r,s,c)=>{t.push(C(e?8:1,e?18:2,S.cola,(t,l)=>{let u=e?1-(1-l)**1.9:l,d=s*(.22+.78*O(0,.62,u))*Math.sqrt(Math.max(e?0:.2,1-Math.max(0,(u-.72)/.28)**2))*(t*2-1),f=r*u,p=o+c,m=Math.sign(n)*Math.min(.85,Math.abs(n)*2.4),h=Math.sin(n)*f+Math.cos(n)*Math.cos(m)*d,g=Math.cos(n)*f-Math.sin(n)*d;return[h,a-Math.sin(p)*g-Math.sin(m)*d+.008*(1-(t*2-1)**2),i-Math.cos(p)*g]},7))};s(0,.23,.042,.3);for(let e of[1,-1])s(e*.3,.29,.053,.02),s(e*.58,.28,.056,.62);for(let n=0;n<7;n++)for(let r of[1,-1]){let i=.262-n*.047,a=E(r*.03,-.072,i),o=.118+.014*Math.sin(n*1.3),s=E(r*o,-.128,i+.052-n*.02),c=E(r*(o+.05),-.3+.01*Math.abs(n-3),i+.07-n*.043),l=new y([a,s,s.clone().lerp(c,.5).add(E(r*.03,.006,.006)),c]);t.push(T(l,e?26:2,e?8:3,t=>(e?1:1.5)*(8e-4+.0145*(1-t)**.62+.0035*Math.exp(-(((t-.33)/.05)**2))-.004*Math.exp(-(((t-.42)/.05)**2))),S.pata,n+(r>0?0:.5)))}for(let n=0;n<4;n++)for(let r of[1,-1]){let i=-.075-n*.08,a=-.088-n*.008;t.push(T(new u(E(r*.03,a+.012,i),E(r*.045,a-.03,i-.005),E(r*.045,a-.065+n*.006,i-.05)),e?10:1,e?6:3,e=>6e-4+.0095*(1-e)**.7,S.pata,8+n))}for(let n of[1,-1]){let r=(r,i)=>t.push(T(new y([...r]),e?60:5,e?6:3,t=>(e?1:1.6)*i*(1-.9*t),S.antena,n));r([E(n*.01,.018,.45),E(n*.05,.09,.485),E(n*.15,.17,.41),E(n*.31,.2,.2),E(n*.44,.15,-.03),E(n*.52,.05,-.22)],.0068),r([E(n*.01,.02,.455),E(n*.03,.12,.49),E(n*.09,.215,.43),E(n*.2,.268,.24),E(n*.31,.255,.02),E(n*.4,.19,-.2)],.006)}t.push(C(e?14:4,e?10:2,S.concha,(e,t)=>{let n=e*x,r=Math.sqrt(Math.max(0,1-(1-t)**2))*.028*(1+.5*t);return[Math.sin(n)*r*1.1,-.036-.012*t+Math.cos(n)*r*.62,.392-.13*t]},8));for(let n of[1,-1])t.push(w(new m(.027,e?18:6,e?14:4).translate(n*.04,.05,.335),S.ojo,n));return D(t)}var B=[[1,.5,.78],[1,.68,.36],[1,.9,.42],[.42,.93,.55],[.3,.86,.95],[.4,.56,1],[.72,.46,1]],V=[1,.8,.38],H=e=>`vec3(${e.map(e=>e.toFixed(3)).join(`, `)})`,U=`
const vec3 ORO = ${H(V)};
/** The rainbow: 0 … 1 once through its seven colours. */
vec3 arcoiris(float t) {
  float q = clamp(t, 0.0, 1.0) * ${(B.length-1).toFixed(1)};
  vec3 c = ${H(B[0])};
${B.slice(1).map((e,t)=>`  c = mix(c, ${H(e)}, smoothstep(${t.toFixed(1)}, ${(t+1).toFixed(1)}, q));`).join(`
`)}
  return c;
}
/** The same, round and round. */
vec3 nacar(float t) { float q = fract(t); return arcoiris(q < 0.5 ? q * 2.0 : 2.0 - q * 2.0); }
float azarL(vec3 p) { p = fract(p * vec3(0.1031, 0.1130, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float ruidoL(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(azarL(i), azarL(i + vec3(1,0,0)), f.x), mix(azarL(i + vec3(0,1,0)), azarL(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(azarL(i + vec3(0,0,1)), azarL(i + vec3(1,0,1)), f.x), mix(azarL(i + vec3(0,1,1)), azarL(i + vec3(1,1,1)), f.x), f.y), f.z);
}
`;function W(e){let t=e.parte??!0,n=e.corazon,r=n?`varying vec3 vH; varying float vEsc;`:``;return new _({fog:!0,side:e.lado??2,transparent:e.transparente??!1,depthWrite:e.escribe??!(e.transparente??!1),blending:e.suma?2:1,uniforms:{...a.clone(b.fog),uT:e.uT,...e.uniforms},vertexShader:`
      ${e.fase?`attribute float aFase;`:``}
      ${t?`attribute vec2 aParte;`:`const vec2 aParte = vec2(0.0);`}
      varying vec3 vP; varying vec2 vUv; varying vec2 vParte; varying vec3 vN; varying vec3 vV; varying float vI; ${r}
      uniform float uT;
      #include <fog_pars_vertex>
      ${U}
      void main() {
        vec3 p = position; vec3 n = normal; vUv = uv; vParte = aParte; vP = position; vI = 0.0;
        #ifdef USE_INSTANCING
          vI = ${e.fase?`aFase`:`fract(instanceMatrix[3].x * 0.137 + instanceMatrix[3].z * 0.071 + instanceMatrix[3].y * 0.031)`};
        #endif
        ${e.mueve??``}
        vec4 q = vec4(p, 1.0);
        ${n?`vec4 qh = vec4(${H([n.x,n.y,n.z])}, 1.0); vEsc = length(modelViewMatrix[0].xyz);`:``}
        #ifdef USE_INSTANCING
          ${n?`qh = instanceMatrix * qh; vEsc *= length(instanceMatrix[0].xyz);`:``}
          q = instanceMatrix * q; n = mat3(instanceMatrix) * n;
        #endif
        vec4 mvPosition = modelViewMatrix * q;
        ${n?`vH = (modelViewMatrix * qh).xyz;`:``}
        vN = normalize(normalMatrix * n); vV = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,fragmentShader:`
      varying vec3 vP; varying vec2 vUv; varying vec2 vParte; varying vec3 vN; varying vec3 vV; varying float vI; ${r}
      uniform float uT;
      ${e.cabecera??``}
      #include <fog_pars_fragment>
      ${U}
      void main() {
        vec3 c = vec3(1.0); float a = 1.0;
        float cara = abs(dot(normalize(vN), normalize(vV)));
        ${n?`float luz = length(cross(normalize(vV), vH)) / vEsc;`:``}
        ${e.pinta}
        gl_FragColor = vec4(c, a);
        ${e.suma?`#ifdef USE_FOG
#ifdef FOG_EXP2
 gl_FragColor.a *= exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
#endif
#endif`:`#include <fog_fragment>`}
      }`})}var G=`
  float f = uT * 5.0 + vI * 40.0;
  if (aParte.x > 1.5 && aParte.x < 2.5) {
    float k = smoothstep(-0.06, -0.24, p.y);
    p.z += 0.03 * k * sin(f - aParte.y * 0.85);
    p.y += 0.01 * k * cos(f - aParte.y * 0.85);
  }
  if (aParte.x > 2.5 && aParte.x < 3.5) p.y += 0.02 * uv.y * uv.y * sin(f * 0.35 - uv.y * 5.0 + aParte.y);
  float atras = max(0.0, 0.05 - p.z);
  p.y += 0.07 * atras * atras * sin(f * 0.5 - atras * 4.0);`,K=`
  float borde = pow(1.0 - cara, 1.7);
  float n = ruidoL(vP * vec3(9.0, 16.0, 9.0) + vec3(0.0, uT * 0.15, vI * 9.0));
  vec3 iris = mix(nacar(0.62 + vP.z * 1.1 + vP.y * 1.9 + n * 0.45 + vI + uT * 0.03), vec3(1.0), 0.24);
  float blanco = 0.0;
  if (vParte.x < 0.5) {
    // Mostly clear, its rainbow in long flames along it, each a colour into the next.
    float llama = smoothstep(0.42, 0.85, ruidoL(vec3(vUv.x * 7.0, vP.z * 8.0 + vP.y * 13.0, vParte.y * 3.1 + uT * 0.12)));
    float dorso = smoothstep(0.5, 1.0, cos(vUv.x * 6.2832));
    c = mix(vec3(0.76, 0.77, 0.90), iris, 0.15 + 0.85 * llama);
    a = 0.16 + 0.60 * llama + 0.35 * borde + 0.2 * dorso;
    // The white line where each ring ends, and round its outline.
    blanco = (vParte.y < 7.5 ? smoothstep(vParte.y < 0.5 ? 0.975 : 0.93, vParte.y < 0.5 ? 0.99 : 0.975, vUv.y) : 0.0) + 0.95 * smoothstep(0.42, 0.8, borde);
    // Its belly, gold.
    float vientre = smoothstep(0.35, 0.95, -cos(vUv.x * 6.2832));
    c = mix(c, vec3(1.0, 0.80, 0.42), 0.75 * vientre);
    a = max(a, 0.75 * vientre);
    // Its heart, seen through it from wherever: white in its middle, gold about it, its rays; and the clear round that holds it.
    float late = 0.94 + 0.06 * sin(uT * 2.0 + vI * 20.0);
    if (vParte.y < 0.5) blanco += 0.55 * exp(-pow((luz - 0.098) / 0.0028, 2.0));
    float g = late * exp(-luz * luz * 210.0);
    c = mix(c, vec3(1.0, 0.77, 0.30), min(1.0, 1.25 * g));
    a = max(a, min(1.0, 1.5 * g));
    blanco *= 1.0 - 0.6 * g;
    float rayo = ruidoL(vec3(normalize(cross(normalize(vV), vH) + 1e-5) * 5.0 + 9.0));
    c = mix(c, vec3(1.0, 0.98, 0.84), min(1.0, late * (1.35 * exp(-luz * luz * 1500.0) + 0.7 * smoothstep(0.45, 0.8, rayo) * exp(-luz * luz * 260.0))));
  } else if (vParte.x < 1.5) {
    c = mix(vec3(1.0, 0.72, 0.2), vec3(1.0, 0.97, 0.78), smoothstep(0.35, 0.8, cara));
    blanco = 0.9 * smoothstep(0.55, 0.9, borde);
  } else if (vParte.x < 2.5) {
    c = mix(mix(vec3(0.80, 0.64, 1.0), iris, 0.6), vec3(1.0, 0.84, 0.42), smoothstep(0.6, 0.95, vUv.y));
    blanco = 0.95 * smoothstep(0.16, 0.5, borde) + 0.7 * exp(-pow((vUv.y - 0.36) / 0.035, 2.0));
    a = 0.94;
  } else if (vParte.x < 3.5) {
    c = mix(mix(vec3(1.0, 0.86, 0.5), iris, 0.5), vec3(0.72, 0.58, 1.0), vUv.y);
    blanco = 0.25 + 0.6 * smoothstep(0.25, 0.6, borde);
    a = 0.95 - 0.35 * vUv.y;
  } else {
    c = mix(mix(mix(vec3(0.60, 0.58, 1.0), vec3(1.0, 0.60, 0.90), smoothstep(0.1, 0.6, vUv.y)), nacar(0.2 + vUv.x * 0.6 + n * 0.5), 0.38), vec3(1.0, 0.86, 0.45), smoothstep(0.55, 0.9, vUv.y));
    c = mix(c, vec3(1.0), 0.18);
    float orilla = abs(vUv.x * 2.0 - 1.0);
    blanco = smoothstep(0.70, 0.92, orilla) + smoothstep(0.955, 0.985, vUv.y);
    a = 0.35 + 0.45 * smoothstep(0.25, 0.7, ruidoL(vP * 14.0));
  }
  c = mix(c, vec3(1.0, 0.985, 0.92), clamp(blanco, 0.0, 1.0) * 0.9);
  a = max(a, clamp(blanco, 0.0, 1.0));`,q=(e,t)=>{let n=new v(new Float32Array(t),1);for(let e=0;e<t;e++)n.setX(e,e*.618%1);return e.setAttribute(`aFase`,n),n},J=e=>W({uT:e,mueve:G,pinta:K,corazon:I,fase:!0,transparente:!0,escribe:!0});function Y(e,t,n,r,a=!1){let o=W({uT:e,fase:a,parte:!1,transparente:!0,suma:!0,pinta:`float r = length(vUv - 0.5) * 2.0; float g = max(0.0, 1.0 - r); c = ${n}; a = ${r.toFixed(3)} * g * g * (0.9 + 0.1 * sin(uT * 2.0 + vI * 30.0));`});o.vertexShader=o.vertexShader.replace(`vec4 mvPosition = modelViewMatrix * q;`,`vec4 mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0); float ancho = length(instanceMatrix[0].xyz); mvPosition.xy += position.xy * ancho; mvPosition.xyz *= 1.0 - min(0.9, max(0.0, length(instanceMatrix[1].xyz) - ancho - 0.001) / length(mvPosition.xyz));`);let s=new p(new i(1,1),o,t);return s.frustumCulled=!1,s.renderOrder=6,s}var X=9,ee=70,te=2.6,Z=new s,Q=new g,$=new o,ne=new o,re=new c,ie=class{sitios;uT;root=new h;ahora=[];cuerpos;lejos;fases;halos;chispas;constructor(e,t){this.sitios=e,this.uT=t,this.root.name=`minis-solares`;let r=n(0,e).length,i=J(t);this.cuerpos=new p(z(),i,r),this.lejos=new p(z(!1),i,r),this.fases=[this.cuerpos,this.lejos].map(e=>q(e.geometry,r));for(let e of[this.cuerpos,this.lejos])e.frustumCulled=!1,e.renderOrder=5;this.halos=Y(t,r,`vec3(1.0, 0.80, 0.45)`,.5,!0),this.chispas=Y(t,r*X,`vec3(1.0, 0.86, 0.5)`,1,!0),q(this.halos.geometry,r),q(this.chispas.geometry,r*X),this.root.add(this.cuerpos,this.lejos,this.halos,this.chispas)}frame(e,t){this.uT.value=e,this.cuerpos.count=this.lejos.count=0,this.ahora=n(e,this.sitios),this.ahora.forEach((n,r)=>{Q.setFromEuler(re.set(-n.pitch,n.yaw,0,`YXZ`));let i=Math.max(.001,n.k)*6,a=Math.hypot(n.x-t.x,n.y-t.y,n.z-t.z)<ee,o=a?this.cuerpos:this.lejos;this.fases[+!a].setX(o.count,r*.618%1),o.setMatrixAt(o.count++,Z.compose($.set(n.x,n.y,n.z),Q,ne.set(i,i,i))),this.halos.setMatrixAt(r,Z.makeScale(i*1.5,i*1.5,i*1.5).setPosition(n.x,n.y,n.z));let s=this.sitios[n.a];for(let t=0;t<X;t++){let i=(e/te+t/X+r*.37)%1,a=n.da*1.5*Math.sin(Math.PI*i)+1e-4,o=1.4*Math.sin(i*7+t*2);$.set(n.x+(s.x-n.x)*i*.92,n.y-5*i+o,n.z+(s.z-n.z)*i*.92),this.chispas.setMatrixAt(r*X+t,Z.makeScale(a,a,a).setPosition($))}});for(let e of[this.cuerpos,this.lejos,this.halos,this.chispas])e.instanceMatrix.needsUpdate=!0;for(let e of this.fases)e.needsUpdate=!0}};export{W as a,M as c,C as d,w as f,F as h,B as i,N as l,T as m,Y as n,k as o,P as p,J as r,A as s,ie as t,z as u};