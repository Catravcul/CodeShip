import{Ft as e,J as t,T as n,g as r,nt as i,or as a,tn as o}from"./looks-CiFppes8.js";import{b as s,y as c}from"./uniforme-modelo-DXdqHZdA.js";var l=[{a:2.2,r:.32,y:.84,talla:.3},{a:-2.25,r:.34,y:.8,talla:.3},{a:1.75,r:.4,y:.5,talla:.28},{a:-1.7,r:.38,y:.42,talla:.24},{a:2.6,r:.36,y:.24,talla:.22},{a:-2.5,r:.38,y:.2,talla:.22}];function u(e,t,n,r){let i=t*2.4,a=e.a+.16*Math.sin(n*.37+i),o=r*e.r*(1+.06*Math.sin(n*.53+i*1.7));return{x:Math.sin(a)*o,y:r*(e.y+.018*Math.sin(n*.9+i)),z:Math.cos(a)*o,rumbo:Math.sign(e.a)*(1.15+.12*Math.sin(n*.31+i)),talla:r*e.talla}}var d=`
float hh(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float rr(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hh(i), hh(i + vec3(1,0,0)), f.x), mix(hh(i + vec3(0,1,0)), hh(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hh(i + vec3(0,0,1)), hh(i + vec3(1,0,1)), f.x), mix(hh(i + vec3(0,1,1)), hh(i + vec3(1,1,1)), f.x), f.y), f.z); }
`,f={transparent:!0,depthWrite:!1,blending:5,blendEquation:100,blendSrc:201,blendDst:205};function p(e,t,n,r){return new a({...f,side:2,...r?{defines:{FONDO:1},depthWrite:!0,colorWrite:!1}:{},uniforms:{...e,uHasta:{value:t},uFase:{value:n}},vertexShader:`
      attribute vec4 color;
      uniform float uT, uHasta, uFase;
      varying vec3 vN, vV, vP, vC;
      ${d}
      void main() {
        vC = color.rgb; vP = position;
        // What is going out streams back and sways like smoke.
        float s = smoothstep(uHasta - .30, uHasta, color.r);
        vec3 p = position;
        p += s * vec3(sin(uT * 1.1 + p.y * 5. + uFase), .5 * sin(uT * .8 + p.z * 4. + uFase), -.6) * .10;
        vec4 q = modelViewMatrix * vec4(p, 1.);
        vN = normalMatrix * normal; vV = -q.xyz;
        gl_Position = projectionMatrix * q;
      }`,fragmentShader:`
      uniform float uT, uK, uHasta, uFase;
      uniform vec3 uBorde, uDentro;
      varying vec3 vN, vV, vP, vC;
      ${d}
      void main() {
        float c = abs(dot(normalize(vN), normalize(vV)));
        float n = rr(vP * 7. + vec3(0., -uT * .5, uFase));
        float queda = 1. - smoothstep(uHasta - .26, uHasta, vC.r + (n - .5) * .22);
        #ifdef FONDO
        if (queda < .06) discard;
        gl_FragColor = vec4(0.);
        #else
        // Thin threads of light over the skin, the drawn lines, the outline and a glow that grows towards it.
        // (their width is in the animal's own size: the noise's distance to its middle over how fast it changes)
        float px = length(fwidth(vP));
        float r1 = rr(vP * vec3(8., 5., 3.5) + vec3(uFase, -uT * .3, 0.)) - .5, r2 = rr(vP.zxy * vec3(11., 7., 6.) + vec3(uT * .2, uFase, 3.)) - .5;
        float d1 = abs(r1) * px / max(fwidth(r1), 1e-4), d2 = abs(r2) * px / max(fwidth(r2), 1e-4);
        float hebra = max(smoothstep(.010 + px, .002, d1), .55 * smoothstep(.007 + px, .001, d2)) * smoothstep(.35, .75, n + .18);
        float filo = 1. - smoothstep(.06, .34 + fwidth(c) * 1.5, c), halo = pow(1. - c, 2.);
        // The eye: its light, the dark round it and the lid's line.
        float ojo = smoothstep(.64, .70, vC.b), parpado = smoothstep(.055 + fwidth(vC.b), .02, abs(vC.b - .36)), cuenca = smoothstep(.30, .42, vC.b) * (1. - ojo);
        float linea = max(max(filo, parpado), max(smoothstep(.50, .66 + fwidth(vC.g) * .5, vC.g) * .66, hebra * .22)) * (1. - cuenca * .8 * (1. - parpado));
        float a = queda * uK;
        vec3 col = uDentro * (.05 + .10 * n + .55 * halo) * (1. - cuenca * .6) + uBorde * (linea * .80 + ojo * 1.3);
        gl_FragColor = vec4(col * a, a * min(1., .28 + .5 * linea + ojo));
        #endif
        #include <colorspace_fragment>
      }`})}function m(e,n){let i=[],a=[];for(let t=0;t<e;t++)for(let e=0;e<=n;e++){if(i.push(e/n,-1,t,e/n,1,t),e===n)continue;let r=2*(t*(n+1)+e);a.push(r,r+1,r+2,r+1,r+3,r+2)}let o=new r;return o.setAttribute(`position`,new t(i,3)),o.setIndex(a),o}function h(t,n,r){let i=new a({...f,side:2,uniforms:{...t,uAlto:{value:r}},vertexShader:`
      uniform float uT, uAlto;
      varying float vS, vL, vF;
      float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
      // Round the body: it is born at the legs, goes out and climbs turning, and ends curling away from the shoulders.
      vec3 donde(float s, float i) {
        float a0 = h1(i) * 6.2832, g = h1(i + 7.) < .5 ? -1. : 1.;
        float y0 = h1(i + 3.) * .55, y1 = y0 + .25 + .38 * h1(i + 5.);
        float a = a0 + g * s * (1.8 + 2.2 * h1(i + 11.)) + .22 * sin(uT * .7 + i + s * 5.);
        float r = .13 + .20 * sin(3.1416 * min(1., s * 1.25)) * (.6 + .7 * h1(i + 13.)) + .16 * s * s * h1(i + 17.);
        r += .030 * sin(s * 17. + uT * 1.7 + i * 3.);
        float y = mix(y0, y1, s) + .028 * sin(s * 12. - uT * 1.3 + i * 5.);
        return vec3(sin(a) * r, y, cos(a) * r - .03) * uAlto;
      }
      void main() {
        float s = position.x, i = position.z;
        vec4 p = modelViewMatrix * vec4(donde(s, i), 1.);
        vec4 q = modelViewMatrix * vec4(donde(s + .012, i), 1.);
        vec2 t = normalize(q.xy - p.xy + 1e-5);
        float w = uAlto * (.0035 + .011 * h1(i + 19.)) * sin(3.1416 * clamp(s * 1.02, 0., 1.)) * (1. + .7 * sin(s * 9. + i + uT));
        p.xy += vec2(-t.y, t.x) * position.y * w;
        vS = s; vL = position.y; vF = h1(i + 23.);
        gl_Position = projectionMatrix * p;
      }`,fragmentShader:`
      uniform float uT, uK;
      uniform vec3 uBorde, uDentro;
      varying float vS, vL, vF;
      void main() {
        float nervio = smoothstep(.45, .0, abs(abs(vL) - .72)) , velo = 1. - vL * vL;
        float corre = .45 + .55 * sin(vS * 9. - uT * (1.2 + vF) + vF * 30.);
        float a = uK * smoothstep(0., .14, vS) * smoothstep(1., .55, vS) * (.35 + .65 * corre);
        vec3 col = uBorde * nervio * .62 + uDentro * velo * .42;
        gl_FragColor = vec4(col * a, a * (.10 + .22 * nervio));
        #include <colorspace_fragment>
      }`}),o=new e(m(n,44),i);return o.name=`hebras`,o.frustumCulled=!1,o}function g(e,n,i){let s=new r,c=[];for(let e=0;e<n;e++)c.push(e*.6180339%1,e*.7548777%1,e*.5698403%1);s.setAttribute(`position`,new t(c,3));let l=new a({...f,uniforms:{...e,uAlto:{value:i}},vertexShader:`
      uniform float uT, uAlto;
      varying float vA;
      void main() {
        float k = fract(position.y + uT * (.03 + .05 * position.z));
        float a = position.x * 6.2832 + uT * .15 + k * 1.5, r = .16 + .34 * position.z;
        vec4 q = modelViewMatrix * vec4(vec3(sin(a) * r, k * 1.08, cos(a) * r) * uAlto, 1.);
        vA = sin(3.1416 * k) * (.4 + .6 * sin(uT * 5. + position.x * 90.));
        gl_Position = projectionMatrix * q;
        gl_PointSize = clamp(uAlto * (.004 + .006 * position.x) * projectionMatrix[1][1] * 500. / -q.z, 1., 7.);
      }`,fragmentShader:`
      uniform float uK;
      uniform vec3 uBorde;
      varying float vA;
      void main() {
        float a = smoothstep(.5, .1, length(gl_PointCoord - .5)) * max(vA, 0.) * uK;
        gl_FragColor = vec4(uBorde * a, a * .3);
        #include <colorspace_fragment>
      }`}),u=new o(s,l);return u.name=`chispas`,u.frustumCulled=!1,u}var _=new Map,v=e=>`./modelos/espiritus/${e}.glb`;function y(e){let t=_.get(e);if(!t){let n=v(e);t=c(n,async(e,t)=>{let r=await s(e,t),i;if(r.scene.traverse(e=>void(e.isMesh&&(i??=e.geometry))),!i?.getAttribute(`color`))throw Error(`${n}: sin malla con color`);return i}),t.catch(()=>_.delete(e)),_.set(e,t)}return t}var b=class{o;root=new i;comunes;cuerpos=[];t=0;listo;constructor(t){this.o=t,this.root.name=`espiritus`,this.comunes={uT:{value:0},uK:{value:1},uBorde:{value:new n(t.luz.borde)},uDentro:{value:new n(t.luz.dentro)}},this.root.add(h(this.comunes,t.hebras??26,t.alto),g(this.comunes,90,t.alto)),this.listo=Promise.all(t.animales.slice(0,l.length).map((n,r)=>y(n).then(i=>{let a=n=>new e(i,p(this.comunes,t.hasta??.42,r*2.4,n)),o=a(!1),s=a(!0);o.name=s.name=`espiritu-${n}`,s.renderOrder=1,o.renderOrder=2,o.add(s),this.cuerpos.push({g:o,i:r}),this.root.add(o),this.poner()},()=>void 0))).then(()=>void 0)}set fuerza(e){this.comunes.uK.value=e,this.root.visible=e>.004}poner(){for(let{g:e,i:t}of this.cuerpos){let n=u(l[t],t,this.t,this.o.alto);e.position.set(n.x,n.y,n.z),e.rotation.set(.06*Math.sin(this.t*.7+t),n.rumbo,.05*Math.sin(this.t*.5+t*2)),e.scale.setScalar(n.talla)}}frame(e){this.root.visible&&(this.t+=e,this.comunes.uT.value=this.t,this.poner())}dispose(){this.root.traverse(e=>{let t=e;t.material&&(t.material.dispose(),e.name.startsWith(`espiritu-`)||t.geometry.dispose())}),this.root.removeFromParent()}};export{u as a,l as i,d as n,f as r,b as t};