import{Ft as e,Ir as t,J as n,S as r,T as i,g as a,h as o,nt as s,or as c,tn as l}from"./looks-CiFppes8.js";var u=new i(3116946),d=new i(670276),f=[.011,.0155],p=class{claro;oscuro;root=new s;color=new i;densidad=f[0];motas;haces;techo;uDensidad={value:0};uT={value:0};uLuz={value:1};constructor(i,s=u,f=d,p=!1){this.claro=s,this.oscuro=f,this.root.name=`bajo-agua`,this.root.visible=!1;let m=new Float32Array(i*3);for(let e=0;e<m.length;e++)m[e]=Math.sin(e*91.7)*43758.5453%1*40;let h=new a;h.setAttribute(`position`,new o(m,3)),this.motas=new l(h,new c({transparent:!0,depthWrite:!1,uniforms:{uT:this.uT,uCam:{value:new t},uLuz:this.uLuz},vertexShader:`
          uniform float uT; uniform vec3 uCam; varying float vA;
          void main() {
            vec3 q = position + vec3(sin(uT * 0.21 + position.y) * 0.8, uT * 0.12, cos(uT * 0.17 + position.x) * 0.8);
            vec3 d = mod(q - uCam + ${20 .toFixed(1)}, ${40 .toFixed(1)}) - ${20 .toFixed(1)};
            vec4 v = viewMatrix * vec4(uCam + d, 1.0);
            float l = length(d);
            vA = smoothstep(${20 .toFixed(1)}, 4.0, l) * smoothstep(0.6, 2.0, l);
            gl_PointSize = clamp(70.0 / -v.z, 1.5, 7.0);
            gl_Position = projectionMatrix * v;
          }`,fragmentShader:`uniform float uLuz; varying float vA; void main() { float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(vec3(0.75, 1.0, 0.95) * (0.3 + 0.7 * uLuz), vA * 0.4 * (1.0 - 2.0 * r)); }`})),this.motas.frustumCulled=!1,this.motas.renderOrder=7;let g=[],_=[],v=[];for(let e=0;e<14;e++){let t=e*2.399,n=9+e*37%23,r=1.2+e%4*.7,i=g.length/3,[a,o]=[Math.cos(t)*n,Math.sin(t)*n],[s,c]=[-Math.sin(t)*r,Math.cos(t)*r];g.push(a-s,0,o-c,a+s,0,o+c,a-s*2+6,-34,o-c*2+3,a+s*2+6,-34,o+c*2+3),_.push(0,0,1,0,0,1,1,1),v.push(i,i+1,i+3,i,i+3,i+2)}let y=new a;y.setAttribute(`position`,new n(g,3)),y.setAttribute(`uv`,new n(_,2)),y.setIndex(v),this.haces=new e(y,new c({transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:{uT:this.uT,uLuz:this.uLuz},vertexShader:`varying vec2 vUv; varying float vX; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vX = w.x + w.z; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`uniform float uT; uniform float uLuz; varying vec2 vUv; varying float vX; void main() { float b = sin(vUv.x * 3.1416); float a = b * b * (1.0 - vUv.y) * (0.5 + 0.5 * sin(uT * 0.4 + vX * 0.31)); gl_FragColor = vec4(vec3(0.35, 0.75, 0.7) * uLuz, a * 0.16); }`})),this.haces.frustumCulled=!1,this.haces.renderOrder=6,this.root.add(this.motas,this.haces),p&&(this.techo=new e(new r(400,48).rotateX(Math.PI/2),new c({transparent:!0,depthWrite:!1,uniforms:{uT:this.uT,uLuz:this.uLuz,uColor:{value:this.color},uDensidad:this.uDensidad},vertexShader:`varying vec3 vW; varying vec3 vV; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vV = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`
            uniform float uT; uniform float uLuz; uniform vec3 uColor; uniform float uDensidad; varying vec3 vW; varying vec3 vV;
            float onda(vec2 p) {
              float s = 0.0;
              for (int i = 0; i < 4; i++) { float f = float(i); vec2 d = vec2(cos(f * 1.9 + 0.4), sin(f * 1.9 + 0.4)); s += abs(sin(dot(p, d) * (0.22 + 0.17 * f) + uT * (0.5 + 0.2 * f) + 1.7 * sin(dot(p, d.yx) * 0.11 + uT * 0.2))); }
              return 1.0 - s / 4.0;
            }
            void main() {
              float l = length(vV);
              float arriba = abs(vV.y) / l;
              float red = pow(onda(vW.xz), 3.0) * 2.2;
              float ventana = smoothstep(0.35, 0.8, arriba);
              vec3 c = mix(uColor * 0.9, vec3(0.45, 0.80, 0.90) * uLuz, 0.25 + 0.55 * ventana) + vec3(0.6, 0.85, 0.9) * red * (0.15 + 0.5 * ventana) * (0.15 + 0.85 * uLuz);
              float n = 1.0 - exp(-uDensidad * uDensidad * l * l);
              gl_FragColor = vec4(mix(c, uColor, n), mix(0.62, 1.0, n));
            }`})),this.techo.renderOrder=5,this.root.add(this.techo))}frame(e,t,n,r){if(this.root.visible=n>0,n<=0)return!1;let i=Math.min(1,n/45);return this.uT.value=e,this.uLuz.value=r,this.color.copy(this.claro).lerp(this.oscuro,Math.sqrt(i)).multiplyScalar(.18+.82*r),this.densidad=f[0]+(f[1]-f[0])*i,this.motas.material.uniforms.uCam.value.copy(t),this.haces.position.set(Math.round(t.x/24)*24,t.y+n,Math.round(t.z/24)*24),this.uDensidad.value=this.densidad,this.techo?.position.set(t.x,t.y+n,t.z),!0}};export{p as t};