import{Ft as e,Ir as t,J as n,T as r,g as i,j as a,nt as o,or as s}from"./looks-CiFppes8.js";import{o as c,s as l}from"./figure-2bRT4hAu.js";import{r as u}from"./espiritus-Dm-yfrUE.js";import{n as d,t as f}from"./buceo-BYWZjFtv.js";var p=46,m=10,h=4,g=.8,_=400,v={aire:10146559,energia:5093631,nucleo:16769696},y=`#include <common>
#include <logdepthbuf_pars_vertex>`,b=`#include <common>
#include <logdepthbuf_pars_fragment>`,x=`smoothstep(.3, 1.2, vD)`;function S(){let e=[],t=[];for(let n=0;n<p;n++)for(let r=0;r<=m;r++){if(e.push(r/m,-1,n,r/m,1,n),r===m)continue;let i=2*(n*11+r);t.push(i,i+1,i+2,i+1,i+3,i+2)}let r=new i;return r.setAttribute(`position`,new n(e,3)),r.setIndex(t),r}var C=e=>new s({...u,side:2,uniforms:e,vertexShader:`
      ${y}
      uniform vec3 uDir;
      uniform float uAlto, uPaso;
      varying float vS, vL, vA, vD;
      float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
      // A line of the air's flow, in heights of the body: s ahead (+) or behind (−) of its middle; it opens before it and closes after.
      vec3 donde(float s, float i, vec3 x, vec3 y) {
        float r0 = .05 + .75 * sqrt(h1(i + 3.)), a = 6.2832 * h1(i + 7.);
        float abre = 1. / (1. + pow(abs(s - .05) / (s > .05 ? .75 : 1.15), 3.));
        float r = sqrt(r0 * r0 + .42 * abre);
        return uDir * s + (x * cos(a) + y * sin(a)) * r;
      }
      void main() {
        float i = position.z, l = h1(i + 11.) < .5 ? .05 : .22 + .4 * h1(i + 13.);
        float u = fract(h1(i + 17.) + uPaso * (.8 + .4 * h1(i + 19.)));
        float s = mix(1.7, -2., u) + position.x * l;
        vec3 x = normalize(cross(uDir, abs(uDir.y) > .85 ? vec3(0., 0., 1.) : vec3(0., 1., 0.))), y = cross(x, uDir);
        vec4 p = modelViewMatrix * vec4(donde(s, i, x, y) * uAlto, 1.), q = modelViewMatrix * vec4(donde(s + .03, i, x, y) * uAlto, 1.);
        vec2 t = normalize(q.xy / -q.z - p.xy / -p.z + 1e-6);
        p.xy += vec2(-t.y, t.x) * position.y * uAlto * (l < .1 ? .009 : .0055) * (.6 + .8 * h1(i + 23.));
        vS = position.x; vL = position.y; vD = -p.z / uAlto;
        vA = smoothstep(0., .14, u) * smoothstep(1., .6, u) * (l < .1 ? .8 : .5);
        gl_Position = projectionMatrix * p;
        #include <logdepthbuf_vertex>
      }`,fragmentShader:`
      ${b}
      uniform vec3 uColor;
      uniform float uK;
      varying float vS, vL, vA, vD;
      void main() {
        #include <logdepthbuf_fragment>
        float a = (1. - vL * vL) * sin(3.1416 * clamp(vS, 0., 1.)) * vA * uK * ${x};
        gl_FragColor = vec4(uColor * a * .8, a * .8);
        #include <colorspace_fragment>
      }`}),w=()=>new s({...u,side:2,uniforms:{uEdad:{value:0},uK:{value:0},uAlto:{value:1},uColor:{value:new r(v.energia)},uNucleo:{value:new r(v.nucleo)}},vertexShader:`
      ${y}
      uniform float uAlto;
      varying vec2 vU;
      varying float vD;
      void main() {
        vU = uv;
        vec4 p = modelViewMatrix * vec4(position, 1.);
        vD = -p.z / uAlto;
        gl_Position = projectionMatrix * p;
        #include <logdepthbuf_vertex>
      }`,fragmentShader:`
      ${b}
      uniform float uEdad, uK;
      uniform vec3 uColor, uNucleo;
      varying vec2 vU;
      varying float vD;
      float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
      void main() {
        #include <logdepthbuf_fragment>
        float filo = smoothstep(.3, .0, abs(vU.y - .82)), cola = smoothstep(0., .8, vU.y) * step(vU.y, .82);
        float c = floor(vU.x * 56.), grano = step(.45, h1(c)) * smoothstep(.5, .1, abs(fract(vU.x * 56.) - .5)) * smoothstep(.2, .0, abs(vU.y - .15 - .6 * h1(c + 5.)));
        float a = uK * pow(1. - uEdad, 1.6) * smoothstep(0., .08, uEdad) * ${x};
        vec3 col = mix(uNucleo, uColor, smoothstep(0., .45, uEdad));
        gl_FragColor = vec4(col * (filo * .5 + cola * .16 + grano * .5) * a, a * (filo * .55 + cola * .2 + grano * .45));
        #include <colorspace_fragment>
      }`}),T=new t(0,1,0),E=class{root=new o;motor=new c;aire;u;anillos=[];antes=new t;v=new t;dir=new t(0,1,0);vuela=!1;siguiente=0;dados=0;constructor(){this.root.name=`impulso-vuelo`,this.u={uDir:{value:this.dir},uAlto:{value:1},uPaso:{value:0},uK:{value:0},uColor:{value:new r(v.aire)}},this.aire=new e(S(),C(this.u)),this.aire.name=`impulso-aire`;let n=new a(1,.62,.5,56,1,!0);for(let r=0;r<h;r++){let r=new e(n,w());r.name=`impulso-anillo`,this.anillos.push({malla:r,en:new t,sale:new t,edad:1,fuerza:0})}for(let e of[this.aire,...this.anillos.map(e=>e.malla)])e.frustumCulled=!1,e.visible=!1,e.renderOrder=6,this.root.add(e)}get velocidad(){return this.v}update(e,t,n){if(e<=0)return;let r=this.u.uK;if(t){let{x:i,z:a}=t,o=t.y+n*.52,s=this.vuela?Math.hypot(i-this.antes.x,o-this.antes.y,a-this.antes.z)/e:1/0,c=1-Math.exp(-14*e);if(s<_)for(let[t,n]of[[`x`,i],[`y`,o],[`z`,a]])this.v[t]+=((n-this.antes[t])/e-this.v[t])*c;else this.v.set(0,0,0);this.antes.set(i,o,a),this.vuela=!0;let l=this.motor.paso(e,this.v);l&&this.abre(l.hacia,l.fuerza,n);let u=this.v.length();u>.3&&(D.copy(this.v).divideScalar(u),this.dir.dot(D)<-.9?this.dir.copy(D):this.dir.lerp(D,c).normalize()),this.u.uAlto.value=n,this.u.uPaso.value+=e*Math.min(1.9,u/(3.7*n)),r.value+=(Math.min(1,Math.max(0,u-.6)/(2.5*n))*.9-r.value)*Math.min(1,e*5)}else this.vuela&&(this.motor.para(),this.v.set(0,0,0)),this.vuela=!1,r.value*=Math.exp(-6*e);this.aire.visible=r.value>.01,this.aire.position.copy(this.antes);for(let t of this.anillos){if(t.edad>=1)continue;t.edad=Math.min(1,t.edad+e/g);let n=t.malla;n.visible=t.edad<1;let r=1-(1-t.edad)**2.2,i=this.u.uAlto.value;n.scale.setScalar(i*(.16+(.35+.5*t.fuerza)*r)),n.position.copy(t.en).addScaledVector(t.sale,i*(.5+.9*r)),n.material.uniforms.uEdad.value=t.edad,n.material.uniforms.uAlto.value=i}}abre(e,t,n){let r=this.anillos[this.siguiente];this.siguiente=(this.siguiente+1)%h,this.dados++,r.en.copy(this.antes),r.sale.set(-e.x,-e.y,-e.z),r.edad=0,r.fuerza=t,this.u.uAlto.value=n,r.malla.quaternion.setFromUnitVectors(T,r.sale),r.malla.material.uniforms.uK.value=.28+.42*t}dispose(){this.root.removeFromParent(),this.aire.geometry.dispose(),this.aire.material.dispose(),this.anillos[0].malla.geometry.dispose();for(let e of this.anillos)e.malla.material.dispose()}},D=new t,O=1.6,k=1.7,A={x:0,y:0,z:0},j=30,M=.8,N=class{camera;terreno;figura;x=0;y=0;z=0;yaw=0;pitch=0;nada=!1;volando=!1;bucea=!1;llevada=!1;ajeno=!1;subir=!1;bajar=!1;posando=!1;sePuedeBucear(){let e=this.terreno.buceo;return typeof e==`function`?e.call(this.terreno,this.x,this.z):!!e}paso=0;reloj=0;impulso;derribada=0;constructor(e,t,n){this.camera=e,this.terreno=t,this.figura=n}poner(e,t,n=this.yaw){this.x=e,this.z=t,this.yaw=n,this.y=this.terreno.suelo(e,t)??this.y,this.bucea=!1}derribar(e=3){this.derribada=Math.max(this.derribada,e),this.volando=this.posando=this.bucea=!1,this.subir=this.bajar=!1}despegar(){if(this.derribada>0)return`Estás en el suelo: levántate antes de volar`;if(this.bucea)return`Estás bajo el agua: sube a la superficie para volar`;this.volando=!0,this.posando=!1,this.y+=.6}aterrizar(){this.posando=!0}posar(){this.volando=this.posando=this.bucea=!1,this.subir=this.bajar=!1}sumergir(e){this.volando=this.posando=!1,this.bucea=this.nada=!0,this.y=e}ajena(e){this.impulso?.update(e,void 0,k)}frame(e,n){if(this.ajeno)return this.ajena(e);let r=this.derribada>0;r&&(this.derribada=Math.max(0,this.derribada-e));let i=r?{...n,forward:0,right:0}:n;this.yaw+=i.yaw,this.pitch=Math.max(-1.2,Math.min(1.1,this.pitch+i.pitch));let a=i.velocidad*(this.nada&&!this.volando?.45:1),o=-Math.sin(this.yaw),s=-Math.cos(this.yaw),c=this.bucea?Math.cos(this.pitch):1,u=(o*i.forward*c+Math.cos(this.yaw)*i.right)*a*e,p=(s*i.forward*c-Math.sin(this.yaw)*i.right)*a*e,m=Math.hypot(u,p),h=this.volando?.05:this.bucea?1:.45,g=this.nada&&!this.volando&&!this.bucea?this.terreno.agua?.(this.x,this.z):void 0,_=g===void 0?this.y:Math.max(this.y,g+M-h);for(let[e,t]of[[this.x+u,this.z+p],[this.x+u,this.z],[this.x,this.z+p]]){let n=this.terreno.suelo(e,t);if(!(n===void 0||n-_>h)){this.x=e,this.z=t;break}}let v=this.terreno.suelo(this.x,this.z)??this.y,y=this.terreno.agua?.(this.x,this.z),b=Math.max(v,y??-1/0);if(this.volando){let t=(this.terreno.techo?.(this.x,this.z)??3e3+b)-O-.3,n=this.llevada?0:this.posando?-6:(+!!this.subir-!!this.bajar)*Math.max(4,i.velocidad);this.y=Math.min(t,Math.max(b,this.y+n*e)),this.posando&&this.y<=b+.01&&(this.volando=this.posando=!1),this.nada=this.bucea=!1}else if(this.sePuedeBucear()&&y!==void 0&&y-v>1.1&&!r&&(this.bucea||this.bajar)){let t=+!!this.subir-!!this.bajar,n=d({y:this.y,fondo:v,agua:y,techo:this.terreno.techo?.(this.x,this.z)},(t*4+Math.sin(this.pitch)*i.forward*a)*e);this.nada=!0,this.bucea=n.bucea,this.y=n.y}else{this.bucea=!1,this.nada=y!==void 0&&y-v>1.1;let t=this.nada?y-f:v;this.y+=(t-this.y)*Math.min(1,e*10)}let x=new t(this.x,this.y+(r?.35:O),this.z),S=new t(-Math.sin(this.yaw)*Math.cos(this.pitch),Math.sin(this.pitch),-Math.cos(this.yaw)*Math.cos(this.pitch));if(this.figura){let{g:t,f:n}=this.figura,a=this.volando&&!this.llevada;a&&!this.impulso&&(this.impulso=new E),this.impulso&&t.parent&&this.impulso.root.parent!==t.parent&&t.parent.add(this.impulso.root),this.impulso?.update(e,a?this:void 0,k),t.visible=i.tercera,t.position.set(this.x,this.y,this.z),t.rotation.y=this.yaw+Math.PI,this.paso+=m*3,r?n.pose(`cobra`):a?n.fly(this.reloj+=e,l(this.impulso?.velocidad??A,this.yaw),i.velocidad>=j):this.nada?n.swim(this.paso,m>0):n.walk(this.paso,+(m>0)),n.update(e,6)}if(i.tercera){let n=i.libre?.(e,this.pitch,-1.2,1.1)??{yaw:0,pitch:0},r=this.yaw+n.yaw,a=this.pitch+n.pitch,o=new t(Math.sin(r)*Math.cos(a),-Math.sin(a),Math.cos(r)*Math.cos(a)).multiplyScalar(3.6);this.camera.position.copy(x).add(o).add(new t(0,.5,0));let{x:s,z:c}=this.camera.position,l=this.bucea?this.terreno.agua?.(s,c):void 0;l!==void 0&&this.camera.position.y>l-.4&&(this.camera.position.y=l-.4);let u=this.terreno.sueloCamara?this.terreno.sueloCamara(s,c):this.terreno.suelo(s,c);u!==void 0&&this.camera.position.y<u+.3&&(this.camera.position.y=u+.3),this.camera.lookAt(x)}else this.camera.position.copy(x),this.camera.lookAt(x.clone().add(S)),r&&this.camera.rotateZ(.55)}};export{M as n,E as r,N as t};