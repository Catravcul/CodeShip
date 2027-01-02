import * as THREE from "three";
import { MAR_DE_NUBES_Y, NODOS } from "@modules/nubes-abierto/data/nubes-abierto";
import { mezcla, type Malla } from "@modules/nubes-abierto/domain/terreno";
import { CALIMA, RELOJ, SOL, azar, pintada, tramaRuido } from "./nubes-abierto-luz";

/**
 * EL CIELO DE LAS NUBES (docs/design/nubes-abierto.md): de día y desde dentro, como lo piden los documentos de air/clouds («no
 * se muestra corte ni carcasa de nave»). La bóveda con su Sol, el mar de nubes muy abajo, los cúmulos alrededor de las
 * islas y los jirones de niebla al pie de la meseta y entre los árboles del bosque.
 */
const NUBES_LEJOS = 190;
const NUBES_CERCA = 70;
const JIRONES = 120;

export function boveda(calima: number = CALIMA): THREE.Mesh {
  const m = new THREE.ShaderMaterial({
    uniforms: { sol: { value: SOL }, t: RELOJ, trama: { value: tramaRuido() }, calima: { value: new THREE.Color(calima) } },
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `uniform vec3 sol; uniform vec3 calima; uniform float t; uniform sampler2D trama; varying vec3 vD;
      void main(){
        vec3 d = normalize(vD); float h = max(0.0, d.y);
        vec3 k = mix(calima, vec3(0.1, 0.3, 0.74), pow(smoothstep(0.0, 0.8, h), 0.62));
        float s = max(0.0, dot(d, sol));
        k += vec3(1.0, 0.86, 0.6) * (0.16 * pow(s, 6.0) + 0.35 * pow(s, 60.0)) + vec3(1.0, 0.97, 0.9) * smoothstep(0.9993, 0.9997, s) * 3.0;
        if (d.y > 0.02) {
          vec2 q = d.xz / (d.y + 0.16);
          float a = texture2D(trama, q * vec2(0.09, 0.2) + t * 0.0006).r * 0.62 + texture2D(trama, q * vec2(0.33, 0.6) - t * 0.0009).r * 0.38;
          k = mix(k, vec3(1.0), 0.62 * smoothstep(0.52, 0.82, a) * smoothstep(0.02, 0.3, d.y));
        }
        gl_FragColor = vec4(k, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const g = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), m);
  g.frustumCulled = false;
  g.renderOrder = -10;
  g.name = "boveda";
  return g;
}

/** The sea of clouds far below: heaped, lit from the sun's side, lost in the haze before its end. */
function mar(): THREE.Mesh {
  const g = new THREE.CircleGeometry(15000, 64).rotateX(-Math.PI / 2);
  const m = new THREE.ShaderMaterial({
    uniforms: { sol: { value: SOL }, t: RELOJ, trama: { value: tramaRuido() }, calima: { value: new THREE.Color(CALIMA) } },
    vertexShader: `varying vec3 vP; void main(){ vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform vec3 sol; uniform vec3 calima; uniform float t; uniform sampler2D trama; varying vec3 vP;
      float nube(vec2 p){ return texture2D(trama, p * 0.00021 + t * 0.00035).r * 0.6 + texture2D(trama, p * 0.00083 - t * 0.0006).r * 0.3 + texture2D(trama, p * 0.0031).r * 0.14; }
      void main(){
        float a = nube(vP.xz); float b = nube(vP.xz + sol.xz * 110.0);
        float luz = clamp(0.62 + (a - b) * 3.4 + (a - 0.5) * 0.9, 0.0, 1.0);
        vec3 k = mix(vec3(0.46, 0.6, 0.82), vec3(1.0, 0.995, 0.98), luz);
        k = mix(vec3(0.3, 0.5, 0.78), k, smoothstep(0.34, 0.5, a));
        float d = length(vP - cameraPosition);
        k = mix(k, calima, smoothstep(1500.0, 10500.0, d));
        gl_FragColor = vec4(k, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const o = new THREE.Mesh(g, m);
  o.position.y = MAR_DE_NUBES_Y - 20;
  o.name = "mar-de-nubes";
  return o;
}

/** Four painted cumulus: round heads white to the sun, their feet blue and soft. */
const texNube = (): THREE.CanvasTexture =>
  pintada(1024, 256, (g) => {
    for (let n = 0; n < 4; n++) {
      const x0 = n * 256;
      g.save();
      g.beginPath();
      g.rect(x0, 0, 256, 256);
      g.clip();
      const bola = (x: number, y: number, r: number, c: string, op: number): void => {
        const d = g.createRadialGradient(x, y, 0, x, y, r);
        d.addColorStop(0, `rgba(${c},${op})`);
        d.addColorStop(0.55, `rgba(${c},${op * 0.72})`);
        d.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = d;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      };
      const bs = Array.from({ length: 46 }, (_, i) => {
        const x = (azar(i, n * 7 + 1) - 0.5) * 2;
        const alto = (1 - x * x) * (0.55 + 0.45 * azar(3, n));
        return { x: x0 + 128 + x * 84, y: 172 - azar(i, n * 7 + 2) * alto * 112, r: 15 + 22 * (1 - Math.abs(x)) * (0.5 + azar(i, n * 7 + 3)) };
      }).sort((a, b) => a.y - b.y);
      for (const b of bs) bola(b.x, b.y + 7, b.r * 1.16, "150,176,214", 0.5);
      for (const b of bs) {
        const k = Math.max(0, Math.min(1, (b.y - 60) / 120));
        bola(b.x + 2, b.y, b.r, `${Math.round(255 - 44 * k)},${Math.round(255 - 28 * k)},${Math.round(255 - 8 * k)}`, 0.85);
      }
      for (const b of bs) bola(b.x + b.r * 0.22, b.y - b.r * 0.26, b.r * 0.5, "255,255,252", 0.5);
      g.restore();
    }
  });

/** A cloud of `cumulos`: its middle, its size, m, how solid it is and which of the four pictures. */
export interface Banco { x: number; y: number; z: number; w: number; h: number; op: number; cual: number }
function bancos(malla: Malla): THREE.Mesh {
  const bs: Banco[] = [];
  for (let i = 0; i < NUBES_LEJOS; i++) {
    const a = i * 2.39996;
    const r = 1750 + 3900 * azar(i, 1) ** 1.4;
    const w = 380 + 760 * azar(i, 2) + r * 0.06;
    bs.push({ x: Math.cos(a) * r, y: -520 + 640 * azar(i, 3) ** 1.5 + r * 0.03, z: Math.sin(a) * r, w, h: w * (0.42 + 0.18 * azar(i, 4)), op: 0.95, cual: i % 4 });
  }
  // Lower than the islands and between them: seen from their edges.
  for (let i = 0; i < NUBES_CERCA; i++) {
    const n = NODOS[i % NODOS.length]!;
    const a = azar(i, 11) * 6.28;
    const r = 170 + 260 * azar(i, 12);
    const w = 170 + 240 * azar(i, 13);
    // (None between the territory and its colossal: one looks for it from there.)
    if (Math.hypot(n.x * 1.06 + Math.cos(a) * r, n.z * 1.06 + Math.sin(a) * r) < 1250) continue;
    bs.push({ x: n.x * 1.06 + Math.cos(a) * r, y: n.y - 190 - 210 * azar(i, 14), z: n.z * 1.06 + Math.sin(a) * r, w, h: w * 0.48, op: 0.85, cual: i % 4 });
  }
  for (let i = 0, puestos = 0; puestos < JIRONES && i < 4000; i++) {
    const [x, z] = [(azar(i, 21) - 0.5) * 1800, (azar(i, 22) - 0.5) * 1440];
    const y = malla.suelo(x, z);
    if (y === undefined) continue;
    const m = mezcla(x, z);
    if (azar(i, 23) > m.meseta * 0.9 + m.bosque * 0.45) continue;
    const w = 70 + 110 * azar(i, 24);
    bs.push({ x, y: y + (m.meseta > 0.5 ? 9 : 17), z, w, h: w * 0.3, op: 0.42, cual: i % 4 });
    puestos++;
  }
  return cumulos(bs);
}

/** Clouds as pictures that turn to whoever looks, thinned where she goes through them. */
export function cumulos(bs: Banco[], calima: number = CALIMA): THREE.Mesh {
  bs.sort((a, b) => Math.hypot(b.x, b.z) - Math.hypot(a.x, a.z));
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute("en", new THREE.InstancedBufferAttribute(new Float32Array(bs.flatMap((b) => [b.x, b.y, b.z])), 3));
  g.setAttribute("talla", new THREE.InstancedBufferAttribute(new Float32Array(bs.flatMap((b) => [b.w, b.h, b.op, b.cual])), 4));
  g.instanceCount = bs.length;
  const m = new THREE.ShaderMaterial({
    uniforms: { t: RELOJ, nube: { value: texNube() }, calima: { value: new THREE.Color(calima) } },
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec3 en; attribute vec4 talla; uniform float t; varying vec2 vU; varying float vO; varying float vD;
      void main(){
        vec3 c = en + vec3(sin(t * 0.011 + en.z * 0.01), 0.1 * sin(t * 0.03 + en.x), cos(t * 0.009 + en.x * 0.01)) * talla.x * 0.07;
        vec3 v = (viewMatrix * vec4(c, 1.0)).xyz;
        vD = length(v);
        // (Upright: it turns to her but does not roll with her look.)
        vec3 d = normalize(cameraPosition - c); vec3 lado = normalize(vec3(d.z, 0.0, -d.x) + vec3(1e-4, 0.0, 0.0));
        vec3 arriba = normalize(mix(vec3(0.0, 1.0, 0.0), cross(d, lado), 0.55));
        float giro = mod(talla.w, 2.0) < 1.0 ? 1.0 : -1.0;
        vU = vec2((talla.w + 0.5 + position.x * giro) / 4.0, position.y + 0.5);
        vO = talla.z * smoothstep(talla.x * 0.16, talla.x * 0.75, vD);
        gl_Position = projectionMatrix * viewMatrix * vec4(c + lado * position.x * talla.x + arriba * position.y * talla.y, 1.0);
      }`,
    fragmentShader: `uniform sampler2D nube; uniform vec3 calima; varying vec2 vU; varying float vO; varying float vD;
      void main(){ vec4 k = texture2D(nube, vU); k.rgb = mix(k.rgb, calima, 0.75 * smoothstep(1800.0, 7000.0, vD)); k.a *= vO; if (k.a < 0.004) discard; gl_FragColor = k;
        #include <colorspace_fragment>
      }`,
  });
  const o = new THREE.Mesh(g, m);
  o.frustumCulled = false;
  o.renderOrder = 5;
  o.name = "cumulos";
  return o;
}

export function cielo(malla: Malla): { readonly root: THREE.Group; update(c: THREE.Vector3): void } {
  const root = new THREE.Group();
  root.name = "cielo";
  const b = boveda();
  const m = mar();
  root.add(b, m, bancos(malla));
  return {
    root,
    update(c) {
      m.position.x = c.x;
      m.position.z = c.z;
    },
  };
}
