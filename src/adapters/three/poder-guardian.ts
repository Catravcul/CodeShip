import * as THREE from "three";
import { capasDe } from "@modules/poderes/domain/talla";
import { PUESTOS, dondeEspiritu } from "@modules/jefes/domain/espiritus";
import { PUESTOS_FANTASMA, dondeFantasma, type PoderGuardian } from "@modules/poderes/domain/poder";
import { RUIDO, VELADO } from "./espiritus";
import { juntaFantasmas } from "./fantasmas-ambiente";

/**
 * THE POWER OF A GUARDIAN, DRAWN (docs/design/poder-guardianes.md): along the line of its body, whatever way it bends, an aura of
 * light with its strands, the bolts that jump from it or the rings that run along it, sparks, and the ghosts of its
 * surroundings, half manifested like a Wendigo's animals. Six meshes at most, and nothing to download. It goes in the same
 * frame as the body (its scene's), not inside it: the ghosts stay upright when it banks.
 */
const N = 8;
/** Asleep or lying in wait, a guardian keeps most of its power in. */
const FUERZA = { guardia: 1, descanso: 0.45 } as const;
/** Its line in a shader: point and frame at s (0 the head … 1 the tail). */
const ESPINA = /* glsl */ `
uniform vec3 uE[${N}];
uniform float uL, uGrueso;
vec3 nodo(int i) { return uE[clamp(i, 0, ${N - 1})]; }
vec3 lomo(float u) {
  float s = clamp(u, 0., 1.) * ${N - 1}.; int i = int(min(floor(s), ${N - 2}.)); float f = s - float(i);
  vec3 a = nodo(i - 1), b = nodo(i), c = nodo(i + 1), d = nodo(i + 2);
  return .5 * (2. * b + (c - a) * f + (2. * a - 5. * b + 4. * c - d) * f * f + (3. * b - a - 3. * c + d) * f * f * f);
}
void marco(float u, out vec3 x, out vec3 y) {
  vec3 t = normalize(lomo(u + .03) - lomo(u - .03) + 1e-6);
  vec3 r = abs(t.y) > .85 ? vec3(0., 0., 1.) : vec3(0., 1., 0.);
  x = normalize(cross(t, r)); y = cross(x, t);
}
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
// Its length as the camera has it (a catalogue shows it small).
float largo() { return uL * length(modelViewMatrix[0].xyz); }
// A ribbon's edge: across the line from p to q as the camera sees it.
vec2 canto(vec4 p, vec4 q) { vec2 t = normalize(q.xy / -q.z - p.xy / -p.z + 1e-7); return vec2(-t.y, t.x); }
`;
/**
 * What every shader of it shares: the depth of the big scenes, and how strong it is: whoever is inside its aura (a guardian of
 * kilometres passes over her) sees through it, not a wall of light.
 */
const PROF = { 
  pv: "#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying float vD;",
  v: "#include <logdepthbuf_vertex>\nvD = gl_Position.w / largo();",
  pf: "#include <common>\n#include <logdepthbuf_pars_fragment>\nvarying float vD;\nuniform float uNiebla;\n#define FUERZA (uK * smoothstep(.03, .15, vD) * exp(-uNiebla * uNiebla * vD * vD))",
  f: "#include <logdepthbuf_fragment>",
} as const;

type U = Record<string, THREE.IUniform>;
const material = (uniforms: U, vertexShader: string, fragmentShader: string, extra: THREE.ShaderMaterialParameters = {}): THREE.ShaderMaterial =>
  new THREE.ShaderMaterial({ ...VELADO, side: THREE.DoubleSide, uniforms, vertexShader, fragmentShader, ...extra });

/** Ribbons: x along (0…1), y the side, z which one. */
function cintas(n: number, tramos: number): THREE.BufferGeometry {
  const p: number[] = [];
  const i: number[] = [];
  for (let h = 0; h < n; h++)
    for (let k = 0; k <= tramos; k++) {
      p.push(k / tramos, -1, h, k / tramos, 1, h);
      if (k === tramos) continue;
      const b = 2 * (h * (tramos + 1) + k);
      i.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(i);
  return g;
}

/** The glow round the whole body: one wide ribbon, brightest near it. */
const halo = (c: U): THREE.ShaderMaterial =>
  material(c, /* glsl */ `
    ${PROF.pv}
    ${ESPINA}
    varying float vS, vL;
    void main() {
      float s = position.x;
      vec4 p = modelViewMatrix * vec4(lomo(s), 1.), q = modelViewMatrix * vec4(lomo(s + .02), 1.), o = modelViewMatrix * vec4(lomo(s - .02), 1.);
      p.xy += canto(o, q) * position.y * largo() * uGrueso * 2.6 * (.35 + .65 * sin(3.1416 * clamp(s * .9 + .08, 0., 1.)));
      // Behind it, so that it never washes its body.
      p.xyz *= 1. + largo() * uGrueso * 1.4 / max(length(p.xyz), 1e-3);
      vS = s; vL = position.y;
      gl_Position = projectionMatrix * p;
      ${PROF.v}
    }`, /* glsl */ `
    ${PROF.pf}
    ${RUIDO}
    uniform float uT, uK;
    uniform vec3 uBorde, uDentro;
    varying float vS, vL;
    void main() {
      ${PROF.f}
      float n = rr(vec3(vS * 14. + uT * .35, vL * 3., uT * .3));
      float a = pow(1. - vL * vL, 2.) * smoothstep(0., .1, vS) * smoothstep(1., .82, vS) * (.45 + .75 * n) * FUERZA;
      gl_FragColor = vec4((uDentro * .62 + uBorde * .22 * pow(1. - abs(vL), 3.)) * a, a * .30);
      #include <colorspace_fragment>
    }`);

/** The strands that wind along the body and come off it. */
const hebras = (c: U): THREE.ShaderMaterial =>
  material(c, /* glsl */ `
    ${PROF.pv}
    ${ESPINA}
    uniform float uT;
    varying float vS, vL, vF;
    vec3 donde(float s, float i) {
      float u0 = h1(i + 3.) * .62, u = u0 + s * (.25 + .3 * h1(i + 5.));
      float g = h1(i + 7.) < .5 ? -1. : 1., a = h1(i) * 6.2832 + g * s * (2.5 + 3.5 * h1(i + 11.)) + .3 * sin(uT * .5 + i + s * 5.);
      float r = uGrueso * (.75 + 1.3 * sin(3.1416 * min(1., s * 1.1)) * (.5 + .8 * h1(i + 13.)) + 1.1 * s * s * h1(i + 17.));
      vec3 x, y; marco(u, x, y);
      return lomo(u) + (x * cos(a) + y * sin(a)) * r * uL;
    }
    void main() {
      float s = position.x, i = position.z;
      vec4 p = modelViewMatrix * vec4(donde(s, i), 1.), q = modelViewMatrix * vec4(donde(s + .012, i), 1.);
      p.xy += canto(p, q) * position.y * largo() * (.0012 + .0042 * h1(i + 19.)) * sin(3.1416 * s) * (1. + .6 * sin(s * 9. + i + uT));
      vS = s; vL = position.y; vF = h1(i + 23.);
      gl_Position = projectionMatrix * p;
      ${PROF.v}
    }`, /* glsl */ `
    ${PROF.pf}
    uniform float uT, uK;
    uniform vec3 uBorde, uDentro;
    varying float vS, vL, vF;
    void main() {
      ${PROF.f}
      float nervio = smoothstep(.45, .0, abs(abs(vL) - .72)), velo = 1. - vL * vL, corre = .5 + .5 * sin(vS * 9. - uT * (1.2 + vF) + vF * 30.);
      float a = FUERZA * smoothstep(0., .14, vS) * smoothstep(1., .55, vS) * (.3 + .6 * corre);
      gl_FragColor = vec4((uBorde * nervio * .8 + uDentro * velo * .7) * a, a * (.2 + .35 * nervio));
      #include <colorspace_fragment>
    }`);

/** Lightning: each bolt lives a moment, jumps out of the body somewhere else and forks once. */
const rayos = (c: U): THREE.ShaderMaterial =>
  material(c, /* glsl */ `
    ${PROF.pv}
    ${ESPINA}
    uniform float uT;
    varying float vS, vL, vA;
    vec3 quiebra(float s, float k) { float j = floor(s * 14.), f = fract(s * 14.);
      vec3 a = vec3(h1(k + j), h1(k + j + 40.), h1(k + j + 80.)), b = vec3(h1(k + j + 1.), h1(k + j + 41.), h1(k + j + 81.)); return mix(a, b, f) - .5; }
    vec3 donde(float s, float k, float hijo) {
      float u = .1 + .8 * h1(k + 2.), a = 6.2832 * h1(k + 4.), l = uGrueso * (1.8 + 2.6 * h1(k + 6.));
      vec3 x, y; marco(u, x, y);
      vec3 d = x * cos(a) + y * sin(a), t = normalize(lomo(u + .05) - lomo(u - .05)), o = lomo(u) + d * uGrueso * .5 * uL;
      vec3 e = d * l + t * uGrueso * 2.6 * (h1(k + 8.) - .5);
      float r = hijo > .5 ? .45 + s * .4 : s;
      vec3 p = o + (e * r + quiebra(r, k) * uGrueso * 1.1 * sin(3.1416 * min(r + .06, 1.))) * uL;
      if (hijo > .5) p += (x * sin(a + 1.) + t) * s * uGrueso * .9 * uL + quiebra(s, k + 200.) * uGrueso * .5 * uL * s;
      return p;
    }
    void main() {
      float s = position.x, b = floor(position.z / 2.), hijo = mod(position.z, 2.);
      float ritmo = uT * (.55 + .5 * h1(b + 60.)) + h1(b) * 9., vez = floor(ritmo), k = b * 17.3 + mod(vez, 97.) * 3.7, vive = fract(ritmo);
      vec4 p = modelViewMatrix * vec4(donde(s, k, hijo), 1.), q = modelViewMatrix * vec4(donde(s + .02, k, hijo), 1.);
      p.xy += canto(p, q) * position.y * largo() * .013 * (1.05 - s) * (hijo > .5 ? .55 : 1.);
      // Two flickers and out.
      vA = smoothstep(0., .02, vive) * smoothstep(.34, .05, vive) * (.55 + .45 * step(.5, fract(vive * 22.)));
      vS = s; vL = position.y;
      gl_Position = vA < .01 ? vec4(2., 2., 2., 1.) : projectionMatrix * p;
      ${PROF.v}
    }`, /* glsl */ `
    ${PROF.pf}
    uniform float uK;
    uniform vec3 uBorde, uDentro;
    varying float vS, vL, vA;
    void main() {
      ${PROF.f}
      float nucleo = smoothstep(.22, .06, abs(vL)), brillo = pow(1. - abs(vL), 2.);
      float a = vA * FUERZA * smoothstep(1., .8, vS);
      gl_FragColor = vec4((vec3(1.) * nucleo * 1.2 + uBorde * brillo * .8 + uDentro * brillo * .6) * a, a * max(nucleo, brillo * .5));
      #include <colorspace_fragment>
    }`);

/** Rings that are born at the head, run down the body and widen as they go out. */
const ondas = (c: U, n: number): THREE.ShaderMaterial =>
  material({ ...c, uN: { value: n } }, /* glsl */ `
    ${PROF.pv}
    ${ESPINA}
    uniform float uT, uN;
    varying float vL, vA, vS;
    void main() {
      float u = fract(uT * .055 + position.z / uN), a = position.x * 6.2832, w = position.y;
      vec3 x, y; marco(u, x, y);
      float r = uGrueso * (1.15 + 1.5 * u + .1 * sin(a * 5. + uT * 1.3 + position.z * 2.));
      vec3 t = normalize(lomo(u + .03) - lomo(u - .03));
      vec3 p = lomo(u) + ((x * cos(a) + y * sin(a)) * r + t * w * uGrueso * .3) * uL;
      vL = w; vS = a; vA = smoothstep(0., .15, u) * smoothstep(1., .55, u);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      ${PROF.v}
    }`, /* glsl */ `
    ${PROF.pf}
    uniform float uT, uK;
    uniform vec3 uBorde, uDentro;
    varying float vL, vA, vS;
    void main() {
      ${PROF.f}
      float filo = smoothstep(.16, .0, abs(vL + .55)), cola = smoothstep(1., -.55, vL) * step(-.6, vL);
      float a = vA * FUERZA * (.65 + .35 * sin(vS * 3. + uT));
      gl_FragColor = vec4((uBorde * filo * .95 + uDentro * cola * .5) * a, a * (filo * .5 + cola * .16));
      #include <colorspace_fragment>
    }`);

const chispas = (c: U): THREE.ShaderMaterial =>
  material(c, /* glsl */ `
    ${PROF.pv}
    ${ESPINA}
    uniform float uT;
    varying float vA;
    void main() {
      float k = fract(position.y + uT * (.02 + .04 * position.z)), a = position.x * 6.2832 + uT * .1 + k * 2.;
      vec3 x, y; marco(position.z, x, y);
      vec3 p = lomo(position.z) + (x * cos(a) + y * sin(a)) * uGrueso * (.7 + 3.2 * k) * uL;
      vec4 q = modelViewMatrix * vec4(p, 1.);
      vA = sin(3.1416 * k) * (.4 + .6 * sin(uT * 4. + position.x * 90.));
      gl_Position = projectionMatrix * q;
      gl_PointSize = clamp(largo() * (.002 + .003 * position.x) * projectionMatrix[1][1] * 500. / -q.z, 1., 6.);
      ${PROF.v}
    }`, /* glsl */ `
    ${PROF.pf}
    uniform float uK;
    uniform vec3 uBorde;
    varying float vA;
    void main() {
      ${PROF.f}
      float a = smoothstep(.5, .1, length(gl_PointCoord - .5)) * max(vA, 0.) * FUERZA;
      gl_FragColor = vec4(uBorde * a, a * .5);
      #include <colorspace_fragment>
    }`);

/** The ghosts' light (the Wendigos' animals', espiritus.ts), with water that runs and a rainbow's colours. `fondo`: only its depth. */
const fantasmas = (c: U, n: number, fondo: boolean): THREE.ShaderMaterial =>
  material(c, /* glsl */ `
    ${PROF.pv}
    attribute vec4 aC;
    attribute float aI;
    uniform mat4 uM[${n}];
    uniform float uT, uL;
    float largo() { return uL * length(modelViewMatrix[0].xyz); }
    varying vec3 vN, vV, vP;
    varying vec4 vC;
    void main() {
      mat4 m = uM[int(aI + .5)];
      vC = aC; vP = position + aI * 3.7;
      float s = smoothstep(.4, 1., aC.x);
      vec3 p = position + s * vec3(sin(uT * .7 + position.y * 5. + aI), .4 * sin(uT * .5 + position.z * 4.), cos(uT * .6 + position.y * 4. + aI)) * .035;
      vec4 q = modelViewMatrix * m * vec4(p, 1.);
      vN = normalMatrix * mat3(m) * normal; vV = -q.xyz;
      gl_Position = projectionMatrix * q;
      ${PROF.v}
    }`, /* glsl */ `
    ${PROF.pf}
    ${RUIDO}
    uniform float uT, uK;
    uniform vec3 uBorde, uDentro;
    varying vec3 vN, vV, vP;
    varying vec4 vC;
    void main() {
      ${PROF.f}
      float c = abs(dot(normalize(vN), normalize(vV)));
      float n = rr(vP * 6. + vec3(0., -uT * .3, 0.));
      float queda = (1. - smoothstep(.42, .92, vC.x + (n - .5) * .3)) * smoothstep(.03, .15, vD) * exp(-uNiebla * uNiebla * vD * vD);
      #ifdef FONDO
      if (queda < .25) discard;
      gl_FragColor = vec4(0.);
      #else
      float px = length(fwidth(vP));
      float r1 = rr(vP * vec3(7., 5., 6.) + vec3(0., -uT * .2, 0.)) - .5, d1 = abs(r1) * px / max(fwidth(r1), 1e-4);
      float hebra = smoothstep(.007 + px, .001, d1) * smoothstep(.35, .75, n + .15);
      float filo = 1. - smoothstep(.05, .32 + fwidth(c) * 1.5, c), halo = pow(1. - c, 2.);
      float corre = step(.01, vC.w) * smoothstep(.55, 1., sin(vC.w * 34. - uT * 3.2 + n * 5.));
      float linea = max(max(filo, smoothstep(.35, .75, vC.y) * .75), max(hebra * .25, corre * .45));
      // The rainbow's: red outside … violet inside.
      vec3 iris = clamp(abs(mod(vC.z * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.);
      float ir = step(.01, vC.z);
      vec3 borde = mix(uBorde, mix(iris, vec3(1.), .25), ir), dentro = mix(uDentro, iris, ir);
      float a = queda * uK;
      vec3 col = dentro * (.10 + .16 * n + .6 * halo + .42 * ir) + borde * linea * .9;
      gl_FragColor = vec4(col * a, a * min(1., .34 + .5 * linea + .2 * ir));
      #endif
      #include <colorspace_fragment>
    }`, fondo ? { defines: { FONDO: 1 }, depthWrite: true, colorWrite: false } : {});

export interface CuerpoConPoder {
  readonly poder: PoderGuardian;
  /** Its length, or its height if it stands (m of its frame). */
  readonly largo: number;
  /** How much of its ghosts' size there is room for where it lives (1: all of it). */
  readonly cabe?: number;
  /** What it is drawn after (renderOrder): before the water that veils it, if it swims in some. */
  readonly orden?: number;
  /** How much of its energy its body does not hide (1: all is seen). */
  readonly energia?: number;
  /** Standing, like a giant: its ghosts go round it as a Wendigo's animals do. */
  readonly depie?: boolean;
  /** Fewer strands: a small screen's share of it. */
  readonly ligero?: boolean;
  /** Puts in `out` the line of its body from the head to the tail, in the frame its power hangs from; false: it is not here yet. */
  readonly espina: (out: THREE.Vector3[]) => boolean;
}

export class PoderVista {
  readonly root = new THREE.Group();
  private readonly comunes: U;
  private readonly e = Array.from({ length: N }, () => new THREE.Vector3());
  private readonly m: THREE.Matrix4[];
  private fuerza: number | undefined;
  /** How much of its energy its body does not hide (modules/poderes/domain/talla.ts `energiaVisible`): none while it is colossal. */
  energia: number;
  private readonly capas = { aura: { value: 1 }, emite: { value: 1 }, fantasmas: { value: 1 } };
  private fondo!: THREE.Object3D;

  constructor(private readonly o: CuerpoConPoder) {
    const { poder: p } = o;
    this.root.name = "poder";
    this.root.visible = false;
    this.energia = o.energia ?? 1;
    this.m = p.fantasmas.map(() => new THREE.Matrix4());
    const c: U = (this.comunes = {
      uT: { value: 0 }, uK: this.capas.aura, uL: { value: o.largo }, uGrueso: { value: p.grueso }, uNiebla: { value: 0 }, uE: { value: this.e }, uM: { value: this.m },
      uBorde: { value: new THREE.Color(p.luz.borde) }, uDentro: { value: new THREE.Color(p.luz.dentro) },
    });
    const emite = { ...c, uK: this.capas.emite };
    const espectros = { ...c, uK: this.capas.fantasmas };
    const pon = (nombre: string, g: THREE.BufferGeometry, mat: THREE.Material, orden: number): void => {
      const x = nombre === "chispas" ? new THREE.Points(g, mat) : new THREE.Mesh(g, mat);
      x.name = `poder-${nombre}`;
      x.renderOrder = orden + (o.orden ?? 0);
      // (The shaders place them: their own bounds say nothing.)
      x.frustumCulled = false;
      this.root.add(x);
      if (nombre === "fantasmas-fondo") this.fondo = x;
    };
    const n = p.fantasmas.length;
    pon("halo", cintas(1, 40), halo(c), 1);
    const g = juntaFantasmas(p.fantasmas);
    pon("fantasmas-fondo", g, fantasmas(espectros, n, true), 2);
    pon("fantasmas", g, fantasmas(espectros, n, false), 3);
    pon("hebras", cintas(o.ligero ? 10 : 26, 40), hebras(c), 4);
    if (p.ondas) pon("ondas", cintas(p.ondas, 48), ondas(emite, p.ondas), 4);
    if (p.rayos) pon("rayos", cintas(p.rayos * 2, 42), rayos(emite), 5);
    const q: number[] = [];
    for (let i = 0; i < (o.ligero ? 40 : 140); i++) q.push((i * 0.6180339) % 1, (i * 0.7548777) % 1, (i * 0.5698403) % 1);
    pon("chispas", new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(q, 3)), chispas(c), 4);
  }

  /** With its body, once it has moved: its power swells as it goes on guard and ebbs as it rests. `niebla`: the
   * scene's fog (FogExp2's density), if it veils its body too. */
  acompana(t: number, dt: number, descansa: boolean, niebla = 0): void {
    this.comunes.uNiebla!.value = niebla * this.o.largo;
    const a = FUERZA[descansa ? "descanso" : "guardia"];
    this.fuerza = this.fuerza === undefined ? a : this.fuerza + (a - this.fuerza) * Math.min(1, dt * 0.6);
    this.update(t, this.fuerza);
  }

  /** At the scene's clock (s), once its body has moved. `fuerza`: how much of its power it shows (asleep, less). */
  update(t: number, fuerza = 1): void {
    const { o, e } = this;
    const capas = capasDe(this.energia);
    this.root.visible = fuerza * capas.aura > 0.004 && o.espina(e);
    if (!this.root.visible) return;
    // From its middle, so that a guardian kilometres away does not tremble.
    this.root.position.copy(e[N >> 1]!);
    for (const p of e) p.sub(this.root.position);
    this.comunes.uT!.value = t;
    for (const k of ["aura", "emite", "fantasmas"] as const) this.capas[k].value = fuerza * capas[k];
    // (Nearly gone, they hide nothing of what is behind them: a giant that turns into its storm.)
    this.fondo.visible = fuerza * capas.fantasmas > 0.3;
    this.m.forEach((m, i) => {
      if (o.depie) {
        const s = dondeEspiritu(PUESTOS[i]!, i, t, o.largo);
        const pie = e[N - 1]!;
        m.makeRotationY(s.rumbo * 0.4).scale(S.setScalar(s.talla)).setPosition(pie.x + s.x * 1.25, pie.y + s.y, pie.z + s.z);
      } else {
        const s = dondeFantasma(PUESTOS_FANTASMA[i]!, i, t, e, o.largo, o.cabe);
        m.makeRotationY(s.giro).scale(S.setScalar(s.talla)).setPosition(s.x, s.y, s.z);
      }
    });
  }

  dispose(): void {
    this.root.traverse((x) => {
      const m = x as THREE.Mesh;
      if (m.geometry) m.geometry.dispose(), (m.material as THREE.Material).dispose();
    });
    this.root.removeFromParent();
  }
}
const S = new THREE.Vector3();

/**
 * The line through these parts of a body, from the head to the tail (found by their names, once they are there), in the frame of `raiz`'s
 * parent. `sigue`: behind a body with hardly a tail it goes on so many times its last stretch.
 */
export function porHuesos(raiz: THREE.Object3D, nombres: readonly string[], sigue = 0): (out: THREE.Vector3[]) => boolean {
  let huesos: readonly THREE.Object3D[] | undefined;
  const pts = nombres.map(() => new THREE.Vector3());
  const inv = new THREE.Matrix4();
  return (out) => {
    if (!huesos) {
      const h = nombres.map((n) => raiz.getObjectByName(n));
      if (h.some((x) => !x)) return false;
      huesos = h as THREE.Object3D[];
    }
    huesos.forEach((h, i) => h.getWorldPosition(pts[i]!));
    // (Asking for a bone's place has just updated its parents'.)
    if (raiz.parent) for (const p of pts) p.applyMatrix4(inv.copy(raiz.parent.matrixWorld).invert());
    repartir(sigue ? [...pts, pts[pts.length - 1]!.clone().lerp(pts[pts.length - 2]!, -sigue)] : pts, out);
    return true;
  };
}
/** The line `de`, given again with as many points as `a` has. */
export function repartir(de: readonly THREE.Vector3[], a: THREE.Vector3[]): void {
  a.forEach((q, i) => {
    const s = (i / (a.length - 1)) * (de.length - 1);
    const k = Math.min(Math.floor(s), de.length - 2);
    q.lerpVectors(de[k]!, de[k + 1]!, s - k);
  });
}
