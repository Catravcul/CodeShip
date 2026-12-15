import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { arcosDe, puntoArco, type Edificio } from "@modules/sol/domain/edificio";
import { GRANULO, MANCHAS, RADIO_CURVA, caida } from "@modules/sol/data/escena";

/**
 * EL PLASMA DEL SANTUARIO 8 (D167; docs/design/santuario8-sol.md §6–7): la fotosfera como un casquete de esfera (el
 * horizonte curvo, licencia de escala) con la granulación animada en su shader (celdas de Voronoi que nacen, brillan y
 * se apagan en un minuto: la vida real de ~20 min acelerada), sus manchas (umbra oscura, penumbra de fibras), el velo
 * rojo de la cromosfera en el horizonte, el cielo de la corona y los edificios de plasma: tubos aditivos a lo largo de
 * cada arco de campo, con el plasma corriendo por ellos. Todo lo de la escena se curva con `caida` (data/escena.ts).
 */

const R = RADIO_CURVA.valor;

const FOTO_VERT = /* glsl */ `
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FOTO_FRAG = /* glsl */ `
uniform float uT;
uniform float uCell;
uniform float uLife;
uniform vec4 uSpots[2];
uniform vec3 uCam;
varying vec3 vW;
vec2 h2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
float h1(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 13758.37); }
// Worley: F1, F2 and the nearest cell's id, with its point drifting and its brightness living its life.
vec4 worley(vec2 p, float t) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float d1 = 9.0, d2 = 9.0, life = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y));
    vec2 o = h2(i + g);
    o = 0.5 + 0.38 * sin(t * 0.35 + 6.2831 * o);
    float d = length(g + o - f);
    if (d < d1) { d2 = d1; d1 = d; life = h1(i + g); } else if (d < d2) d2 = d;
  }
  return vec4(d1, d2, life, 0.0);
}
void main() {
  vec2 p = vW.xz;
  // How many granules one pixel covers: far away the detail fades to its mean (no shimmer, no moiré).
  float px = length(fwidth(p / uCell));
  float detail = 1.0 - smoothstep(0.08, 0.5, px);
  // The cells' edges wander (domain warp): granules are round blobs, not tiles.
  vec2 q = p / uCell;
  q += 0.22 * vec2(sin(q.y * 2.3 + uT * 0.07), cos(q.x * 2.1 - uT * 0.06));
  vec4 w = worley(q, uT);
  // Each granule rises bright, spreads and fades (its life, sped up): bright in its middle, darker at its rim, and
  // the dark lanes between them where the cooler plasma sinks, wider or narrower from cell to cell.
  float age = fract(uT / uLife + w.z);
  float b = 0.74 + 0.3 * sin(age * 3.14159) * (0.7 + 0.3 * w.z);
  float centre = mix(1.06, 0.78, smoothstep(0.0, 0.9, w.x));
  float lw = 0.05 + 0.09 * h1(floor(q * 0.7)) + px;
  float lane = smoothstep(0.0, lw, w.y - w.x);
  vec4 w2 = worley(q * 3.2, uT * 1.7);
  float fine = 0.94 + 0.06 * smoothstep(0.0, 0.3, w2.y - w2.x);
  // Supergranules: a faint network far bigger than the granules.
  vec4 ws = worley(p / (uCell * 30.0), uT * 0.05);
  float sup = 0.93 + 0.07 * smoothstep(0.0, 0.08, ws.y - ws.x);
  vec3 hot = vec3(1.0, 0.78, 0.36);
  vec3 cool = vec3(0.62, 0.22, 0.03);
  vec3 c = mix(cool, hot * b * centre, lane) * mix(1.0, fine, detail) * sup;
  c = mix(vec3(0.93, 0.62, 0.25), c, detail);
  // Sunspots: the dark umbra, the penumbra's radial filaments.
  for (int k = 0; k < 2; k++) {
    vec2 d = p - uSpots[k].xy;
    float r = length(d);
    float um = uSpots[k].z, pe = uSpots[k].w;
    if (r < pe) {
      float a = atan(d.y, d.x);
      float fa = 1.0 - smoothstep(0.3, 1.2, fwidth(a * 140.0));
      float fil = 0.55 + 0.45 * sin(a * 140.0 + sin(a * 23.0) * 3.0 + r * 0.05) * fa;
      vec3 pen = mix(vec3(0.42, 0.16, 0.03), vec3(0.75, 0.38, 0.1), fil);
      float inP = smoothstep(pe, pe * 0.86, r);
      c = mix(c, pen, inP);
      // The umbra: dark, with faint small bright dots (umbral dots) where a little convection gets through.
      vec4 wd = worley(p / (uCell * 0.25), uT * 0.4);
      vec3 umbra = vec3(0.17, 0.045, 0.012) + vec3(0.18, 0.07, 0.02) * (1.0 - smoothstep(0.0, 0.25, wd.x)) * step(0.82, wd.z) * detail;
      c = mix(c, umbra, smoothstep(um * 1.05, um * 0.85, r));
    }
  }
  // Far away it blurs into a bright haze (the photosphere seen grazing).
  float dist = length(vW - uCam);
  c = mix(c, vec3(1.0, 0.62, 0.25), smoothstep(250.0, 1400.0, dist) * 0.75);
  gl_FragColor = vec4(c, 1.0);
}`;

const CIELO_FRAG = /* glsl */ `
uniform float uT;
varying vec3 vW;
uniform vec3 uCam;
void main() {
  vec3 d = normalize(vW - uCam);
  float e = d.y + 0.12;
  vec3 horizon = vec3(1.0, 0.36, 0.14);
  vec3 mid = vec3(0.34, 0.05, 0.03);
  vec3 top = vec3(0.04, 0.005, 0.015);
  vec3 c = mix(horizon, mid, smoothstep(0.0, 0.18, e));
  c = mix(c, top, smoothstep(0.15, 0.75, e));
  // The corona's streamers, pearly and faint.
  float a = atan(d.z, d.x);
  float s = pow(0.5 + 0.5 * sin(a * 9.0 + sin(a * 3.0 + uT * 0.02) * 2.0), 6.0);
  c += vec3(0.9, 0.8, 0.75) * s * 0.08 * smoothstep(0.05, 0.4, e) * (1.0 - smoothstep(0.5, 1.0, e));
  gl_FragColor = vec4(c, 1.0);
}`;

const CROMO_VERT = /* glsl */ `
varying vec3 vN;
varying vec3 vV;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const CROMO_FRAG = /* glsl */ `
varying vec3 vN;
varying vec3 vV;
void main() {
  float f = pow(1.0 - abs(dot(vN, vV)), 4.0);
  gl_FragColor = vec4(vec3(1.0, 0.22, 0.12) * f, f * 0.9);
}`;

const PLASMA_VERT = /* glsl */ `
attribute float aFase;
attribute float aBrillo;
varying vec2 vUv;
varying float vF;
varying float vB;
varying vec3 vN;
varying vec3 vV;
void main() {
  vUv = uv;
  vF = aFase;
  vB = aBrillo;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const PLASMA_FRAG = /* glsl */ `
uniform float uT;
uniform vec3 uColor;
varying vec2 vUv;
varying float vF;
varying float vB;
varying vec3 vN;
varying vec3 vV;
void main() {
  // Plasma flowing along the field line (u runs along the tube): slow waves and a few brighter knots, glowing most
  // in the middle of the strand and fading at its edges.
  float flow = 0.6 + 0.25 * sin(vUv.x * 23.0 - uT * 1.6 + vF * 6.28) + 0.15 * sin(vUv.x * 61.0 + uT * 2.7 + vF * 3.0);
  float knot = smoothstep(0.85, 1.0, sin(vUv.x * 13.0 - uT * 0.6 + vF * 11.0));
  float core = pow(abs(dot(normalize(vN), normalize(vV))), 1.4);
  float a = (flow + 0.5 * knot) * core * 0.8 * vB;
  // The feet glow brighter (where the loop goes into the photosphere).
  float foot = 1.0 - smoothstep(0.0, 0.08, min(vUv.x, 1.0 - vUv.x));
  vec3 c = mix(uColor, vec3(1.0, 0.62, 0.3), 0.35 * knot + 0.5 * foot);
  gl_FragColor = vec4(c * a, 1.0);
}`;

/** Un punto de la escena (x, altura, z) en el mundo dibujado: la altura sobre la fotosfera curvada. */
export const enMundo = (x: number, h: number, z: number, out = new THREE.Vector3()): THREE.Vector3 => out.set(x, h - caida(Math.hypot(x, z)), z);

export class SolPlasma {
  readonly root = new THREE.Group();
  private readonly tiempo = { value: 0 };
  private readonly cam = { value: new THREE.Vector3() };
  private readonly cielo: THREE.Mesh;
  /** Los edificios, cada uno una malla (sus arcos y sus hebras juntos). */
  readonly edificios: readonly THREE.Mesh[];

  constructor(edificios: readonly Edificio[]) {
    // The photosphere: a cap of the sphere of radius R whose top is the scene's origin.
    const foto = new THREE.Mesh(
      new THREE.SphereGeometry(R, 192, 64, 0, Math.PI * 2, 0, 0.62),
      new THREE.ShaderMaterial({
        vertexShader: FOTO_VERT,
        fragmentShader: FOTO_FRAG,
        uniforms: { uT: this.tiempo, uCell: { value: GRANULO.anchoM }, uLife: { value: GRANULO.vidaDibujoS }, uCam: this.cam, uSpots: { value: MANCHAS.map((m) => new THREE.Vector4(m.x, m.z, m.umbra, m.penumbra)) } },
      }),
    );
    foto.position.y = -R;
    // The chromosphere: a thin red veil just over it, seen only grazing (the horizon).
    const cromo = new THREE.Mesh(
      new THREE.SphereGeometry(R + 14, 128, 48, 0, Math.PI * 2, 0, 0.62),
      new THREE.ShaderMaterial({ vertexShader: CROMO_VERT, fragmentShader: CROMO_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    cromo.position.y = -R;
    this.cielo = new THREE.Mesh(
      new THREE.SphereGeometry(7000, 48, 24),
      new THREE.ShaderMaterial({ vertexShader: FOTO_VERT, fragmentShader: CIELO_FRAG, uniforms: { uT: this.tiempo, uCam: this.cam }, side: THREE.BackSide, depthWrite: false }),
    );
    this.cielo.renderOrder = -10;
    this.edificios = edificios.map((e) => this.edificio(e));
    this.root.add(this.cielo, foto, cromo, ...this.edificios);
  }

  /** Un edificio: tres hebras trenzadas por arco a lo largo de su línea de campo (como los hilos de una protuberancia). */
  private edificio(e: Edificio): THREE.Mesh {
    const geos: THREE.BufferGeometry[] = [];
    arcosDe(e).forEach((a, ai) => {
      // Three braided strands and a wide faint halo round them (the loop's glow: it looks like gas, not a wire).
      for (let h = 0; h < 4; h++) {
        const halo = h === 3;
        const fase = (ai * 3 + h) * 0.618;
        const pts: THREE.Vector3[] = [];
        // The strand winds round the loop's axis, a third of a turn apart from its sisters.
        const lx = a.b.x - a.a.x, lz = a.b.z - a.a.z, ll = Math.hypot(lx, lz) || 1;
        const side = new THREE.Vector3(-lz / ll, 0, lx / ll);
        for (let i = 0; i <= 48; i++) {
          const s = i / 48;
          const p = puntoArco(a, s);
          const ang = s * Math.PI * 4 + (h * Math.PI * 2) / 3;
          const off = halo ? 0 : a.tubo * 0.55 * Math.sin(Math.PI * s) ** 0.3;
          const q = enMundo(p.x + side.x * Math.cos(ang) * off, p.y + Math.sin(ang) * off, p.z + side.z * Math.cos(ang) * off);
          pts.push(q);
        }
        const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), halo ? 40 : 64, a.tubo * (halo ? 2.2 : h === 0 ? 0.55 : 0.4), halo ? 8 : 6, false);
        const n = g.attributes.position!.count;
        g.setAttribute("aFase", new THREE.Float32BufferAttribute(new Array(n).fill(fase % 1), 1));
        g.setAttribute("aBrillo", new THREE.Float32BufferAttribute(new Array(n).fill(halo ? 0.22 : 1), 1));
        geos.push(g);
      }
    });
    const geo = mergeGeometries(geos)!;
    for (const g of geos) g.dispose();
    const m = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        vertexShader: PLASMA_VERT,
        fragmentShader: PLASMA_FRAG,
        uniforms: { uT: this.tiempo, uColor: { value: new THREE.Color(0xff4a5c) } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    );
    m.name = e.id;
    m.renderOrder = 5;
    return m;
  }

  update(t: number, camara: THREE.Vector3): void {
    this.tiempo.value = t;
    this.cam.value.copy(camara);
    this.cielo.position.copy(camara);
  }
}
