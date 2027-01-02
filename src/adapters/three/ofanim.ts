import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { crearOfan, ojosDe, plumaDe, puntoAnillo, radioOjoBanda, type Ofan } from "@modules/sol/domain/ofan";

/**
 * EL DIBUJO DE LOS OFANIM, fase 1 (D167; Berón 2026-12-16: como la imagen de referencia, alas de fuego y anillos
 * quietos; docs/design/santuario8-sol.md §2 y §7). Todos los ofanim comparten la forma (domain/ofan.ts `crearOfan`) y
 * van en cuatro mallas instanciadas, una instancia por ofan o por ojo, para que vaya bien en el móvil:
 *
 * - LAS BANDAS: las cuatro órbitas, el aro y la cuenca del ojo central, en una sola geometría a talla 1. Bandas planas
 *   color de oro viejo, con su borde oscuro y una abertura almendrada por cada ojo (el ojo asoma por ella y la banda
 *   pasa por su mitad), con el reborde claro alrededor como en la imagen.
 * - LOS OJOS (dos mallas: los centrales con más detalle): esferas con un iris en cada polo (miran por delante y por
 *   detrás). Las tres capas de D167 se ven como en un ojo: la capa blanca se abre en la córnea, que deja ver el iris
 *   hundido (con paralaje), con sus fibras, su collarete y su anillo límbico; el iris se abre en la pupila, el núcleo
 *   negro, que solo deja un hilo de luz en su borde (como el anillo de luz de un agujero negro); brillo en la córnea.
 * - LAS ALAS DE FUEGO: abanicos de plumas de llama que suben de la raíz a la punta, blancas en su corazón y rojas en
 *   el borde.
 *
 * La luz viene de abajo (la fotosfera). Diseño nuestro sobre la imagen que mandó Berón y la tradición.
 */

/** La luz: hacia dónde está (la fotosfera, abajo) en el mundo. */
const LUZ = new THREE.Vector3(0.25, -1, 0.35).normalize();

// ---------------------------------------------------------------------------------------------------------------- bandas
const BANDA_VERT = /* glsl */ `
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
}`;

const BANDA_FRAG = /* glsl */ `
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
}`;

// ------------------------------------------------------------------------------------------------------------------ ojos
const OJO_VERT = /* glsl */ `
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
}`;

const OJO_FRAG = /* glsl */ `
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
}`;

// ------------------------------------------------------------------------------------------------------------- alas fuego
const ALA_VERT = /* glsl */ `
attribute float aSemilla;
varying vec2 vUv;
varying float vS;
void main() {
  vUv = uv;
  vS = aSemilla;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0);
}`;

const ALA_FRAG = /* glsl */ `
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
}`;

/** Una banda plana a lo largo de una curva cerrada: `centro(t)` y la dirección de su ancho `lado(t)` (t de 0 a 1). */
function banda(centro: (t: number) => THREE.Vector3, lado: (t: number) => THREE.Vector3, ancho: number, n: number, tipo: number, ojos: number): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], tip: number[] = [], nOjos: number[] = [], vel: number[] = [], medio: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const c = centro(t);
    const l = lado(t);
    const d = centro(t + 1e-3).sub(centro(t - 1e-3)).multiplyScalar(1 / 2e-3);
    const nn = new THREE.Vector3().crossVectors(d, l).normalize();
    // |dP/dφ|: the band's speed along its parameter (dP/dt over 2π), so the openings keep their shape.
    const speed = d.length() / (Math.PI * 2);
    for (const s of [-1, 1]) {
      pos.push(c.x + l.x * s * ancho * 0.5, c.y + l.y * s * ancho * 0.5, c.z + l.z * s * ancho * 0.5);
      nor.push(nn.x, nn.y, nn.z);
      uv.push(t, s);
      tip.push(tipo);
      nOjos.push(ojos);
      vel.push(speed);
      medio.push(ancho / 2);
    }
    if (i < n) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("aTipo", new THREE.Float32BufferAttribute(tip, 1));
  g.setAttribute("aOjos", new THREE.Float32BufferAttribute(nOjos, 1));
  g.setAttribute("aVel", new THREE.Float32BufferAttribute(vel, 1));
  g.setAttribute("aMedio", new THREE.Float32BufferAttribute(medio, 1));
  g.setIndex(idx);
  return g;
}

/** La cuenca del ojo central (delante y detrás): piel almendrada que envuelve el ojo y deja su abertura. */
function cuenca(f: Ofan, lado: 1 | -1): THREE.BufferGeometry {
  const { ancho } = f.ojoCentral.cuenca;
  const r = f.ojoCentral.radio * 1.07;
  // The opening (where the eye shows) and the lids' outer edge, which covers the whole ball seen from the front.
  const hx = r * 0.92, hy = r * 0.4;
  const ox = ancho / 2, oy = r * 1.08;
  const N = 64, M = 8;
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], tip: number[] = [], z0: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= M; j++) {
    const t = j / M;
    for (let i = 0; i <= N; i++) {
      const th = (i / N) * Math.PI * 2;
      const s = Math.sin(th);
      // An almond: pointed at its corners.
      const x = Math.cos(th) * (hx + (ox - hx) * t);
      // An almond at the opening, rounder outwards (the lids over the ball).
      const y = s * (0.55 + 0.45 * Math.abs(s) + 0.45 * t * (1 - Math.abs(s))) * (hy + (oy - hy) * t);
      // On a sphere a little bigger than the ball (it never pokes through), flattening only past the ball's edge.
      const z = Math.sqrt(Math.max(0, r * r - x * x - y * y));
      pos.push(x, y, z * lado);
      const n = new THREE.Vector3(x, y, Math.max(z, r * 0.4) * lado).normalize();
      nor.push(n.x, n.y, n.z);
      uv.push(i / N, t);
      tip.push(2);
      z0.push(1);
    }
  }
  for (let j = 0; j < M; j++)
    for (let i = 0; i < N; i++) {
      const a = j * (N + 1) + i, b = a + N + 1;
      if (lado > 0) idx.push(a, b, a + 1, b, b + 1, a + 1);
      else idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("aTipo", new THREE.Float32BufferAttribute(tip, 1));
  g.setAttribute("aOjos", new THREE.Float32BufferAttribute(z0, 1));
  g.setAttribute("aVel", new THREE.Float32BufferAttribute(z0, 1));
  g.setAttribute("aMedio", new THREE.Float32BufferAttribute(z0, 1));
  g.setIndex(idx);
  return g;
}

/** Las bandas de un ofan de talla 1: las cuatro órbitas, el aro y las dos cuencas, en una geometría. */
function geometriaBandas(f: Ofan): THREE.BufferGeometry {
  const geos = f.anillos.map((a) => {
    const c = (t: number) => {
      const { p } = puntoAnillo(a, t * Math.PI * 2);
      return new THREE.Vector3(p.x, p.y, p.z);
    };
    const l = (t: number) => {
      const { ancho } = puntoAnillo(a, t * Math.PI * 2);
      return new THREE.Vector3(ancho.x, ancho.y, ancho.z);
    };
    return banda(c, l, a.ancho, 160, 0, a.ojos);
  });
  const R = f.aro.radio;
  geos.push(
    banda(
      (t) => new THREE.Vector3(Math.cos(t * Math.PI * 2) * R, Math.sin(t * Math.PI * 2) * R, 0),
      (t) => new THREE.Vector3(Math.cos(t * Math.PI * 2), Math.sin(t * Math.PI * 2), 0),
      f.aro.ancho,
      200,
      1,
      f.aro.ojos,
    ),
  );
  geos.push(cuenca(f, 1), cuenca(f, -1));
  const g = mergeGeometries(geos)!;
  for (const q of geos) q.dispose();
  return g;
}

/** Las plumas de llama de las ocho alas de un ofan de talla 1, en una geometría. */
function geometriaAlas(f: Ofan): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], sem: number[] = [];
  const idx: number[] = [];
  let k = 0;
  f.alas.forEach((al, ia) => {
    for (let j = 0; j < al.plumas; j++) {
      const p = plumaDe(f, al, j);
      const ancho = 0.22 * f.aro.radio * (0.75 + 0.5 * (p.largo / al.largo));
      const lx = -p.dir.y, ly = p.dir.x;
      // A quad along the feather, a little in front of the last one so they overlap in order.
      const z = p.raiz.z + 0.004 * j;
      const L = 8;
      for (let i = 0; i <= L; i++) {
        const u = i / L;
        const cx = p.raiz.x + p.dir.x * p.largo * u, cy = p.raiz.y + p.dir.y * p.largo * u;
        for (const s of [-1, 1]) {
          pos.push(cx + lx * s * ancho * 0.5, cy + ly * s * ancho * 0.5, z);
          uv.push(u, s);
          sem.push((ia * 7.31 + j * 1.618) % 10);
        }
        if (i < L) idx.push(k + 2 * i, k + 2 * i + 1, k + 2 * i + 2, k + 2 * i + 1, k + 2 * i + 3, k + 2 * i + 2);
      }
      k += 2 * (L + 1);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("aSemilla", new THREE.Float32BufferAttribute(sem, 1));
  g.setIndex(idx);
  return g;
}

/** Dónde está cada ofan ahora (en el mundo dibujado) y hacia dónde mira (su frente, +z, gira con `rumbo`). */
export interface PoseOfan {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly rumbo: number;
  /** Su tamaño (1 el suyo): el lago estelar (T126) lo absorbe hasta nada. */
  readonly escala?: number;
}

export class OfanimVista {
  readonly root = new THREE.Group();
  private readonly bandas: THREE.InstancedMesh;
  private readonly alas: THREE.InstancedMesh;
  private readonly centrales: THREE.InstancedMesh;
  private readonly ojos: THREE.InstancedMesh;
  /** Los ojos (de talla 1, en el marco del ofan) salvo el central: su matriz local. */
  private readonly locales: readonly THREE.Matrix4[];
  private readonly tiempo = { value: 0 };
  private readonly ocultos = new Set<number>();
  private readonly m = new THREE.Matrix4();
  private readonly w = new THREE.Matrix4();

  constructor(readonly ofanim: readonly Ofan[]) {
    // The shape is the same for all (fase 1): built once at size 1 and scaled to each one's hoop.
    const tipo = crearOfan("tipo", 0, { talla: 1 });
    const luz = { value: LUZ };
    const n = ofanim.length;
    this.bandas = new THREE.InstancedMesh(
      geometriaBandas(tipo),
      new THREE.ShaderMaterial({ vertexShader: BANDA_VERT, fragmentShader: BANDA_FRAG, uniforms: { uLuz: luz, uOjo: { value: (2 * radioOjoBanda(1)) } }, side: THREE.DoubleSide }),
      n,
    );
    const ojo = (detalle: number, d: number, cuantos: number) =>
      new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, detalle), new THREE.ShaderMaterial({ vertexShader: OJO_VERT, fragmentShader: OJO_FRAG, uniforms: { uLuz: luz, uDetalle: { value: d } } }), cuantos);
    const ojosTipo = ojosDe(tipo).slice(1);
    this.centrales = ojo(5, 1, n);
    this.ojos = ojo(2, 0.7, n * ojosTipo.length);
    this.alas = new THREE.InstancedMesh(
      geometriaAlas(tipo),
      new THREE.ShaderMaterial({ vertexShader: ALA_VERT, fragmentShader: ALA_FRAG, uniforms: { uT: this.tiempo }, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
      n,
    );
    this.alas.renderOrder = 4;
    const z = new THREE.Vector3(0, 0, 1);
    this.locales = ojosTipo.map((o) => {
      const q = new THREE.Quaternion().setFromUnitVectors(z, new THREE.Vector3(o.mira.x, o.mira.y, o.mira.z).normalize());
      return new THREE.Matrix4().compose(new THREE.Vector3(o.centro.x, o.centro.y, o.centro.z), q, new THREE.Vector3(o.radio, o.radio, o.radio));
    });
    const col = new THREE.Color();
    ofanim.forEach((f, i) => {
      col.setHex(f.iris);
      this.centrales.setColorAt(i, col);
      for (let k = 0; k < ojosTipo.length; k++) this.ojos.setColorAt(i * ojosTipo.length + k, col);
    });
    for (const mesh of [this.bandas, this.alas, this.centrales, this.ojos]) mesh.frustumCulled = false;
    this.root.add(this.alas, this.bandas, this.centrales, this.ojos);
  }

  /** Oculta (o vuelve a mostrar) al ofan `i` entero (en primera persona, la cámara está en su ojo central). */
  ocultar(i: number, si: boolean): void {
    if (si) this.ocultos.add(i);
    else this.ocultos.delete(i);
  }

  /** Coloca a todos en el instante `t` (s). Fase 1: los anillos quietos; solo arden las alas. */
  update(t: number, poses: readonly PoseOfan[]): void {
    this.tiempo.value = t;
    const { m, w } = this;
    const nOjos = this.locales.length;
    this.ofanim.forEach((f, i) => {
      const pose = poses[i];
      if (!pose) return;
      const k = this.ocultos.has(i) ? 0 : f.aro.radio * (pose.escala ?? 1);
      w.makeRotationY(pose.rumbo).setPosition(pose.x, pose.y, pose.z);
      w.multiply(m.makeScale(k, k, k));
      this.bandas.setMatrixAt(i, w);
      this.alas.setMatrixAt(i, w);
      const rc = f.ojoCentral.radio / f.aro.radio;
      this.centrales.setMatrixAt(i, m.copy(w).multiply(new THREE.Matrix4().makeScale(rc, rc, rc)));
      for (let e = 0; e < nOjos; e++) this.ojos.setMatrixAt(i * nOjos + e, m.multiplyMatrices(w, this.locales[e]!));
    });
    for (const mesh of [this.bandas, this.alas, this.centrales, this.ojos]) mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    for (const mesh of [this.bandas, this.alas, this.centrales, this.ojos]) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    }
  }
}
