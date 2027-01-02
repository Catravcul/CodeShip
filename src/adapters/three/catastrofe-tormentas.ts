import * as THREE from "three";
import { FORMA } from "@modules/macrocosmos/data/catastrofe";

/**
 * THE STORMS OF THE GUARDIANS THAT ARE A NATURAL CATASTROPHE (docs/design/catastrofe-guardian.md), all made here and each as
 * wide as what its blow reaches: the savanna's dust and the air's thunderstorm turn in a column; the pole's blizzard is driven
 * flat over the ground; the sea's currents come from every side and clash; the Amazon's fog goes round slowly, with mirages in it; the oasis's earthquake opens the ground and shakes the ceiling down.
 */
export type Clase = "polvo" | "electrica" | "ventisca" | "corrientes" | "niebla" | "terremoto";

export interface Tormenta {
  readonly root: THREE.Group;
  /** Where its two eyes are: how high, how far in front of its middle, how big. */
  readonly ojos: readonly [alto: number, delante: number, talla: number];
  /** Whether it leans and sways as a column does. */
  readonly columna: boolean;
  /** `es`: how much of a storm it is now (0 to 1); `rafaga`: how much of its blow. */
  sopla(t: number, es: number, rafaga: number): void;
  dispose(): void;
}

const R = FORMA.catastrofe.radioM;
const TAU = Math.PI * 2;

// ── What they are made of ──
/** Round a column (`uv.x`, all round; `uv.y`, up): bands that turn, climb and tear, thinner at the edges of each shell. `luz`: lit by a bolt. */
const RUIDO = /* glsl */ `
  float azar(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  // Noise that closes on itself every n cells across.
  float ruido(vec2 p, float n) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    float a = mod(i.x, n); float b = mod(i.x + 1.0, n);
    return mix(mix(azar(vec2(a, i.y)), azar(vec2(b, i.y)), f.x), mix(azar(vec2(a, i.y + 1.0)), azar(vec2(b, i.y + 1.0)), f.x), f.y);
  }`;
const VERTICES = /* glsl */ `
  varying vec2 vUv; varying float vBorde; varying vec3 vP;
  void main() {
    vUv = uv; vP = position;
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    vBorde = abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz)));
    gl_Position = projectionMatrix * p;
  }`;
const UNIFORMES = /* glsl */ `
  uniform vec3 claro; uniform vec3 oscuro; uniform float t; uniform float gira; uniform float opaco; uniform float llano; uniform float luz;
  varying vec2 vUv; varying float vBorde; varying vec3 vP;`;
const FRAGMENTOS = {
  /** Wind that turns. */
  gira: /* glsl */ `
    float x = vUv.x + vUv.y * 0.55 - t * gira;
    float r = ruido(vec2(x * 7.0, vUv.y * 5.0 - t * 0.5), 7.0) * 0.55 + ruido(vec2(x * 18.0, vUv.y * 13.0 - t * 0.9), 18.0) * 0.3 + ruido(vec2(x * 42.0, vUv.y * 24.0), 42.0) * 0.15;
    float cabos = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.62, 1.0, vUv.y));
    float a = smoothstep(0.24, 0.58, r) * cabos;
    float tono = smoothstep(0.36, 0.68, r + vUv.y * 0.1);`,
  /** Snow driven flat along +x: long streaks, solid near the ground and torn above. */
  corre: /* glsl */ `
    float l = vP.x - t * gira;
    float r = ruido(vec2(l * 0.08, vP.z * 0.33 + vP.y * 0.12), 4096.0) * 0.5 + ruido(vec2(l * 0.17 + 7.0, vP.z * 0.95 - vP.y * 0.3), 4096.0) * 0.32 + ruido(vec2(l * 0.42, vP.z * 2.6 + vP.y * 0.5), 4096.0) * 0.18;
    // It thins out where the wind leaves it.
    float a = smoothstep(0.3, 0.62, r + 0.16 - vP.x * 0.008) * smoothstep(0.0, 0.12, vUv.y);
    float tono = smoothstep(0.34, 0.6, r + vUv.y * 0.12);`,
  /** Water running along a tube (`uv.x`, along it). */
  fluye: /* glsl */ `
    float r = ruido(vec2(vUv.y * 9.0 + vUv.x * 3.0, vUv.x * 3.5 - t * gira * 1.6), 9.0) * 0.55 + ruido(vec2(vUv.y * 21.0 - vUv.x * 5.0, vUv.x * 7.0 - t * gira * 3.2), 21.0) * 0.45;
    float a = (0.45 + 0.55 * smoothstep(0.3, 0.55, r)) * smoothstep(0.0, 0.4, vUv.x) * (1.0 - smoothstep(0.85, 1.0, vUv.x));
    float tono = smoothstep(0.4, 0.66, r);`,
  /** Fog: soft and slow. */
  flota: /* glsl */ `
    float x = vUv.x - t * gira;
    float r = ruido(vec2(x * 5.0, vUv.y * 2.4 - t * 0.12), 5.0) * 0.6 + ruido(vec2(x * 13.0, vUv.y * 6.0 + t * 0.1), 13.0) * 0.4;
    float a = (0.35 + 0.65 * smoothstep(0.25, 0.65, r)) * smoothstep(0.0, 0.16, vUv.y);
    float tono = smoothstep(0.25, 0.7, r + vUv.y * 0.2);`,
} as const;

const geos = new Map<string, THREE.BufferGeometry>();
/** One geometry of each for all the storms there are; never thrown away. */
export const geo = (k: string, hace: () => THREE.BufferGeometry): THREE.BufferGeometry => {
  let g = geos.get(k);
  if (!g) geos.set(k, (g = hace()));
  return g;
};
const torno = (n: number, f: (k: number) => readonly [r: number, y: number], lados = 32): THREE.BufferGeometry =>
  new THREE.LatheGeometry(Array.from({ length: n + 1 }, (_, i) => new THREE.Vector2().fromArray(f(i / n) as [number, number])), lados);
const embudo = (r0: number, r1: number, alto: number) => () => torno(12, (k) => [r0 + (r1 - r0) * k ** 1.7 + 0.5 * Math.sin(k * 15.6), k * alto]);
/** From its rim in: a low swell that hugs the ground out to where its blow is felt. */
const falda = () => torno(8, (k) => [R - (R - 3) * k, 0.35 + 2.6 * Math.sin(k * Math.PI * 0.8)], 40);
/** A low dome (`uv.y` from its foot to its top). */
const cupula = (r: number, alto: number) => () => torno(10, (k) => [Math.max(0.01, r * Math.cos((k * Math.PI) / 2) ** 0.55), 0.2 + alto * Math.sin((k * Math.PI) / 2)], 40);

/** The shells of a storm, and what blows them. */
class Capas {
  readonly root = new THREE.Group();
  readonly mats: THREE.ShaderMaterial[] = [];
  private readonly otros: { dispose(): void }[] = [];
  private orden = 2;
  pon(como: keyof typeof FRAGMENTOS, g: THREE.BufferGeometry, claro: number, oscuro: number, gira: number, opaco: number, llano = 0, lado: THREE.Side = THREE.DoubleSide): THREE.Mesh {
    const m = new THREE.ShaderMaterial({
      vertexShader: VERTICES,
      fragmentShader: `${UNIFORMES}${RUIDO}
        void main() {${FRAGMENTOS[como]}
          a *= mix(smoothstep(0.05, 0.6, vBorde), 1.0, llano) * opaco;
          gl_FragColor = vec4(mix(mix(oscuro, claro, tono), vec3(1.0), luz), a);
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, side: lado,
      uniforms: { claro: { value: new THREE.Color(claro) }, oscuro: { value: new THREE.Color(oscuro) }, t: { value: 0 }, gira: { value: gira }, opaco: { value: opaco }, llano: { value: llano }, luz: { value: 0 } },
    });
    m.userData.opaco = opaco;
    this.mats.push(m);
    const malla = new THREE.Mesh(g, m);
    malla.renderOrder = this.orden++;
    this.root.add(malla);
    return malla;
  }
  /** Something else of its own, thrown away with it. */
  suyo<T extends { dispose(): void }>(x: T): T {
    this.otros.push(x);
    return x;
  }
  /** Many of one thing, each with a colour of the list. */
  muchos(k: string, hace: () => THREE.BufferGeometry, n: number, colores: readonly number[], luce = false): THREE.InstancedMesh {
    const mat = this.suyo(luce ? new THREE.MeshBasicMaterial() : new THREE.MeshLambertMaterial({ flatShading: true }));
    const m = this.suyo(new THREE.InstancedMesh(geo(k, hace), mat, n));
    m.frustumCulled = false;
    for (let i = 0; i < n; i++) m.setColorAt(i, _c.set(colores[i % colores.length]!));
    this.root.add(m);
    return m;
  }
  sopla(t: number, es: number, rafaga: number, luz = 0): void {
    for (const m of this.mats) {
      m.uniforms.t!.value = t;
      m.uniforms.luz!.value = luz;
      m.uniforms.opaco!.value = Math.min(1, (m.userData.opaco as number) * (1 + 0.35 * rafaga)) * es;
    }
  }
  dispose = (): void => {
    for (const m of [...this.mats, ...this.otros]) m.dispose();
  };
}

const _c = new THREE.Color();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const pon = (m: THREE.InstancedMesh, i: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, rx = 0, ry = 0, rz = 0): void =>
  void m.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)));
const parte = (x: number): number => x - Math.floor(x);
const azar = (a: number, b = 0): number => parte(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453);
const piedra = () => new THREE.IcosahedronGeometry(0.34, 0);
/** A streak one metre long, along x. */
const raya = () => new THREE.BoxGeometry(1, 0.11, 0.11);

/** What a column carries, round and round, a third of it over the ground. */
function lleva(m: THREE.InstancedMesh, t: number): void {
  for (let i = 0; i < m.count; i++) {
    const s = parte(i * 0.754878);
    const sube = parte(s + t * (0.05 + 0.06 * parte(i * 0.37)));
    const abajo = i % 3 === 0;
    const r = abajo ? 6 + (R - 7) * s : 4 + 9.5 * sube ** 1.4;
    const g = i * i * 0.7321 - t * (abajo ? 1.5 : 3.4 - 1.6 * sube);
    const e = (0.6 + 1.1 * parte(i * 0.71)) * (abajo ? 1 : Math.sin(sube * Math.PI) ** 0.5);
    pon(m, i, Math.sin(g) * r, abajo ? 0.8 + 2.2 * Math.abs(Math.sin(t * 2 + i)) : 1 + sube * 19, Math.cos(g) * r, e, e, e, t * 3 + i, g);
  }
  m.instanceMatrix.needsUpdate = true;
}

const N_RAYOS = 4;
/** A bolt from up there to the ground, broken, with a fork: thin boxes one after another. */
function rayoGeo(semilla: number, alto: number): THREE.BufferGeometry {
  const tris: number[] = [];
  const tramo = (a: THREE.Vector3, b: THREE.Vector3, w: number): void => {
    // Two crossed blades: seen from every side.
    for (const l of [new THREE.Vector3(w, 0, 0), new THREE.Vector3(0, 0, w)])
      for (const [p, s, q, u, r, v] of [[a, -1, a, 1, b, 1], [a, -1, b, 1, b, -1]] as const)
        tris.push(...p.clone().addScaledVector(l, s).toArray(), ...q.clone().addScaledVector(l, u).toArray(), ...r.clone().addScaledVector(l, v).toArray());
  };
  const baja = (desde: THREE.Vector3, w: number, n: number, abre: number, rama: number): void => {
    let a = desde;
    const paso = a.y / n;
    for (let i = 0; i < n; i++) {
      const b = new THREE.Vector3(a.x + (azar(semilla, rama * 40 + i) - 0.5) * abre, i === n - 1 && !rama ? 0.1 : a.y - paso, a.z + (azar(semilla, rama * 40 + i + 20) - 0.5) * abre);
      tramo(a, b, w * (1 - (0.6 * i) / n));
      if (!rama && i === 3) baja(b.clone(), w * 0.55, 6, abre * 1.3, 1);
      if (rama && i === 3) return;
      a = b;
    }
  };
  baja(new THREE.Vector3(0, alto, 0), 0.26, 9, 4.2, 0);
  return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(tris, 3));
}
/**
 * Bolts now and then, and with every blow, each time somewhere else. Returns how much light there is: at most one flash of the
 * whole cloud each `CADA_S`, that comes and fades (flashing more than three times a second can harm: WCAG 2.3.1).
 */
const CADA_S = 1.2;
function rayos(c: Capas, alto: number, lejos: number, a_menudo: number, color: number): (t: number, rafaga: number) => number {
  const mat = c.suyo(new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, depthWrite: false }));
  const ms = Array.from({ length: N_RAYOS }, (_, i) => {
    const m = new THREE.Mesh(geo(`rayo${alto}-${i}`, () => rayoGeo(i + 1, alto)), mat);
    m.renderOrder = 12;
    m.frustumCulled = false;
    c.root.add(m);
    return m;
  });
  return (t, rafaga) => {
    const turno = Math.floor(t / CADA_S);
    const s = (t / CADA_S - turno) * CADA_S;
    ms.forEach((m, i) => {
      m.visible = s < 0.4 && azar(turno, i + 90) < (rafaga > 0 ? 0.8 : a_menudo);
      if (!m.visible) return;
      const g = azar(turno, i) * TAU;
      const r = (0.15 + 0.85 * azar(turno, i + 9)) * lejos;
      m.position.set(Math.sin(g) * r, 0, Math.cos(g) * r);
      m.rotation.y = g * 3;
    });
    return ms.some((m) => m.visible) ? 0.2 * Math.sin((s / 0.4) * Math.PI) : 0;
  };
}

// ── The storms ──
/** Dust: a column over its skirt, with stones in it and sparks (its grains charge as they rub: https://en.wikipedia.org/wiki/Dust_storm). */
function polvo(): Tormenta {
  const c = new Capas();
  const [claro, oscuro] = [0xf3d29a, 0x7d4524];
  c.pon("gira", geo("falda", falda), claro, oscuro, 0.16, 0.7, 1);
  ([[2.4, 6.5, 21, 0.62, 0.95], [4.2, 10, 19, 0.44, 0.75], [7, 13.5, 14, 0.3, 0.5]] as const).forEach(([r0, r1, h, gira, opaco], i) => c.pon("gira", geo(`embudo${i}`, embudo(r0, r1, h)), claro, oscuro, gira, opaco));
  const m = c.muchos("piedra", piedra, 110, [0x8c7466, 0xa8492a, 0xd8b65a, 0x6e4a2c]);
  const truena = rayos(c, 17, 7, 0.1, 0xfff6c8);
  return {
    root: c.root, ojos: [13.2, 4.6, 1], columna: true, dispose: c.dispose,
    sopla(t, es, rafaga) {
      lleva(m, t);
      c.sopla(t, es, rafaga, truena(t, rafaga) * 0.6);
    },
  };
}

/**
 * The thunderstorm, a supercell (real: a deep, lasting updraft that turns, under a flat wide anvil:
 * https://www.weather.gov/ama/supercell): its turning cloud, the anvil over it, its rain and its bolts to the ground.
 */
function electrica(): Tormenta {
  const c = new Capas();
  const [claro, oscuro] = [0x9fadd0, 0x1f2540];
  c.pon("gira", geo("falda", falda), 0xaab6d2, 0x55607e, 0.1, 0.35, 1);
  ([[2.6, 9, 22, 0.4, 1], [4.8, 13, 22, 0.28, 0.95]] as const).forEach(([r0, r1, h, gira, opaco], i) => c.pon("gira", geo(`nube${i}`, embudo(r0, r1, h)), claro, oscuro, gira, opaco));
  // The anvil: its belly, its rim and its flat top.
  c.pon("gira", geo("yunque", () => torno(12, (k) => [k < 0.6 ? 6 + 11 * (k / 0.6) ** 0.8 : 17 - 15 * ((k - 0.6) / 0.4) ** 1.2, k < 0.6 ? 13.5 + 5.5 * (k / 0.6) ** 2 : 19 + 3.4 * Math.sin(((k - 0.6) / 0.4) * 1.57)], 40)), claro, oscuro, 0.09, 1, 1);
  c.pon("gira", geo("tapa", () => torno(8, (k) => [Math.max(0.01, 19.5 * (1 - k)), 20 + 3.6 * k ** 0.6], 40)), 0xd3dcf2, 0x46517a, 0.07, 1, 1);
  const lluvia = c.muchos("raya", raya, 130, [0xbfd2f2, 0x8fa8d6, 0xe6eeff], true);
  const truena = rayos(c, 18.5, 15, 0.4, 0xfffbe0);
  return {
    root: c.root, ojos: [10.8, 5.4, 1], columna: true, dispose: c.dispose,
    sopla(t, es, rafaga) {
      for (let i = 0; i < lluvia.count; i++) {
        const cae = parte(azar(i) + t * (1.1 + 0.4 * azar(i, 1)));
        const r = Math.sqrt(azar(i, 2)) * (R - 2);
        const g = azar(i, 3) * TAU + t * 0.1;
        pon(lluvia, i, Math.sin(g) * r, 17.5 * (1 - cae), Math.cos(g) * r, 1.3 + azar(i, 4), 0.55, 0.55, 0, 0, Math.PI / 2);
      }
      lluvia.instanceMatrix.needsUpdate = true;
      c.sopla(t, es, rafaga, truena(t, rafaga));
    },
  };
}

/**
 * The blizzard: no column but a wall of snow that a strong wind drives flat, and nothing is seen inside (real: winds over
 * 35 mph, 56 km/h, with falling or blown snow, and less than 1/4 mile of sight for three hours: https://nssl.noaa.gov/education/svrwx101/winter/types).
 */
function ventisca(): Tormenta {
  const c = new Capas();
  const [claro, oscuro] = [0xffffff, 0x86aecb];
  ([[R, 5.5, 13, 0.95], [17, 9, 19, 0.85], [12.5, 12, 25, 0.7]] as const).forEach(([r, h, v, opaco], i) => c.pon("corre", geo(`cupula${i}`, cupula(r, h)), claro, oscuro, v, opaco, 0.1, THREE.FrontSide));
  const m = c.muchos("raya", raya, 300, [0xffffff, 0xe3f4ff, 0x9cc7e4, 0xffffff], true);
  return {
    root: c.root, ojos: [6.8, 9.5, 1.1], columna: false, dispose: c.dispose,
    sopla(t, es, rafaga) {
      for (let i = 0; i < m.count; i++) {
        // Across the disc from side to side, most of it low, falling a little as it goes.
        const z = (azar(i, 1) * 2 - 1) * (R - 0.5);
        const medio = Math.sqrt(R * R - z * z);
        const k = parte(azar(i, 2) + (t * (15 + 14 * azar(i, 3))) / (2 * medio));
        const alto = 0.4 + 11 * azar(i, 4) ** 2.2;
        const y = Math.max(0.25, alto - 2.5 * k + 0.5 * Math.sin(t * 5 + i));
        const e = Math.sin(k * Math.PI) ** 0.4;
        pon(m, i, (k * 2 - 1) * medio, y, z + 0.6 * Math.sin(t * 3 + i * 2), (1 + 2.4 * azar(i, 5)) * e, 0.9 + azar(i, 6), 0.9 + azar(i, 6), 0, 0.05 * Math.sin(t * 2 + i), -0.09);
      }
      m.instanceMatrix.needsUpdate = true;
      c.sopla(t, es, rafaga);
    },
  };
}

/** A current that comes in from the rim, bending, and climbs where it meets the others. */
const corriente = (): THREE.BufferGeometry =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => {
    const k = i / 8;
    const r = R - 2 - (R - 4.5) * k ** 1.1;
    return new THREE.Vector3(Math.sin(k * 1.5) * r, 2 + 1.1 * Math.sin(k * 7) + 5.5 * k ** 4, Math.cos(k * 1.5) * r);
  })), 40, 2.1, 9);
/** The sea's: masses of clear and of turbid water that meet, turn and burst upwards (protecciones.ts «La barrera de agua del fondo»). */
function corrientes(): Tormenta {
  const c = new Capas();
  const CLARA = [0xa8f4ff, 0x0d7fb4] as const;
  const TURBIA = [0xe2cd9c, 0x6d5c3c] as const;
  c.pon("gira", geo("falda", falda), 0x9fe6ee, 0x1b6d8c, 0.22, 0.6, 1);
  const brazos = Array.from({ length: 6 }, (_, i) => {
    const [claro, oscuro] = i % 2 ? TURBIA : CLARA;
    const m = c.pon("fluye", geo("corriente", corriente), claro, oscuro, 0.55 + 0.12 * (i % 3), 0.95, 0.75);
    m.rotation.y = (i / 6) * TAU;
    return m;
  });
  // Where they clash: the water has nowhere to go but up, and falls back.
  c.pon("gira", geo("choque0", () => torno(12, (k) => [3.4 + 1.4 * Math.sin(k * 9) + 4.5 * k ** 2.4, 13.5 * Math.sin(k * 1.9)])), 0xf4ffff, 0x1f86ac, 0.5, 1, 0.4);
  c.pon("gira", geo("choque1", () => torno(12, (k) => [5.2 + 6 * k ** 1.6, 10 * Math.sin(k * 2.3)])), 0xf6ecd0, 0x8a7650, -0.34, 0.7, 0.3);
  const m = c.muchos("gota", () => new THREE.IcosahedronGeometry(0.36, 1), 150, [0xf2ffff, 0xbff3ff, 0x7fd8ee, 0xe9dcb8]);
  return {
    root: c.root, ojos: [8.6, 6.4, 1.05], columna: false, dispose: c.dispose,
    sopla(t, es, rafaga) {
      brazos.forEach((b, i) => {
        b.rotation.y = (i / 6) * TAU + 0.12 * Math.sin(t * 0.8 + i * 2);
        b.scale.y = 1 + 0.16 * Math.sin(t * 1.7 + i * 1.3) + 0.3 * rafaga;
      });
      for (let i = 0; i < m.count; i++) {
        const k = parte(azar(i) + t * (0.28 + 0.3 * azar(i, 1)));
        const g = azar(i, 2) * TAU;
        const e = 0.5 + 1.2 * azar(i, 3);
        // Half of them ride in with the currents; the others burst up from the clash and come down.
        if (i % 2) {
          const r = (R - 2) * (1 - k) + 3;
          pon(m, i, Math.sin(g + k * 1.5) * r, 1.6 + 2.6 * azar(i, 4) + 4 * k ** 4, Math.cos(g + k * 1.5) * r, e, e, e);
        } else {
          const r = 2 + k * (5 + 8 * azar(i, 4));
          pon(m, i, Math.sin(g + k) * r, 3 + (30 + 14 * rafaga) * k * (1 - k) * (0.8 + 0.6 * azar(i, 5)), Math.cos(g + k) * r, e, e, e);
        }
      }
      m.instanceMatrix.needsUpdate = true;
      c.sopla(t, es, rafaga);
    },
  };
}

/** What one thinks one sees in the fog: a tree, a hut, a standing stone. */
const ESPEJISMOS: readonly (() => THREE.BufferGeometry)[] = [
  () => torno(10, (k) => [[0.9, 0.5, 0.42, 0.42, 0.5, 3.6, 4.4, 3.8, 2.4, 1.1, 0.01][Math.round(k * 10)]!, [0, 0.8, 2.5, 4.5, 6, 6.6, 7.6, 8.8, 9.7, 10.2, 10.4][Math.round(k * 10)]!], 9),
  () => torno(5, (k) => [[2.1, 2.1, 3.1, 2.1, 1, 0.01][Math.round(k * 5)]!, [0, 2.4, 2.2, 4, 5.4, 6.4][Math.round(k * 5)]!], 9),
  () => torno(5, (k) => [[1.5, 1.4, 1.5, 1.1, 0.8, 0.01][Math.round(k * 5)]!, [0, 1.6, 3.4, 5, 6.2, 6.8][Math.round(k * 5)]!], 6),
];
/** The Amazon's fog: slow, its layers turning against each other, and in it things that are not there: they come, and are elsewhere when one looks again. */
function niebla(): Tormenta {
  const c = new Capas();
  const [claro, oscuro] = [0xf4fbe9, 0x8fae93];
  const falsos = Array.from({ length: 9 }, (_, i) => {
    const mat = c.suyo(new THREE.MeshBasicMaterial({ color: [0x2f6a4a, 0x7a5a3a, 0x4f6f78][i % 3]!, transparent: true, depthWrite: false }));
    const m = new THREE.Mesh(geo(`espejismo${i % 3}`, ESPEJISMOS[i % 3]!), mat);
    m.renderOrder = 1;
    c.root.add(m);
    return { m, mat };
  });
  ([[R, 6, 0.035, 0.68], [16.5, 9, -0.05, 0.62], [12, 11.5, 0.07, 0.5]] as const).forEach(([r, h, gira, opaco], i) => c.pon("flota", geo(`cupula-n${i}`, cupula(r, h)), claro, oscuro, gira, opaco, 0.1, THREE.FrontSide));
  // Lights that lead nowhere.
  const m = c.muchos("luz", () => new THREE.IcosahedronGeometry(0.2, 1), 40, [0xf6ffb8, 0xd9ff8a, 0xffe9a0], true);
  return {
    root: c.root, ojos: [8.4, 8, 1], columna: false, dispose: c.dispose,
    sopla(t, es, rafaga) {
      falsos.forEach(({ m: f, mat }, i) => {
        const s = t / 5.5 + i / falsos.length;
        const vez = Math.floor(s);
        const g = azar(vez, i) * TAU;
        const r = 5 + 12 * azar(vez, i + 20);
        f.position.set(Math.sin(g) * r, 0, Math.cos(g) * r);
        f.rotation.y = g;
        f.scale.setScalar(0.85 + 0.35 * azar(vez, i + 40));
        mat.opacity = Math.sin(parte(s) * Math.PI) ** 0.7 * es;
      });
      for (let i = 0; i < m.count; i++) {
        const r = 4 + (R - 5) * azar(i);
        const g = azar(i, 1) * TAU + t * (i % 2 ? 0.25 : -0.2);
        const e = Math.max(0, Math.sin(t * 1.3 + i * 2.1)) * (1 + rafaga);
        pon(m, i, Math.sin(g) * r, 1.2 + 7 * azar(i, 2) + 0.6 * Math.sin(t + i), Math.cos(g) * r, e, e, e);
      }
      m.instanceMatrix.needsUpdate = true;
      c.sopla(t, es, rafaga);
    },
  };
}

/** A crack that runs from the middle to the rim, broken as rock breaks, flat on the ground: its glow (`ancho` 1) or its dark lips (more). */
function grietaGeo(semilla: number, ancho: number): THREE.BufferGeometry {
  const n = 9;
  const pos: number[] = [];
  const idx: number[] = [];
  let desvio = 0;
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const r = 2 + (R - 3) * k;
    desvio += (azar(semilla, i) - 0.5) * 0.34;
    const w = (0.18 + 1.05 * Math.sin(Math.PI * Math.min(1, k * 0.86 + 0.14)) * (0.6 + 0.6 * azar(semilla, i + 30))) * ancho;
    for (const s of [-1, 1]) pos.push(Math.sin(desvio) * r + Math.cos(desvio) * w * s, 0, Math.cos(desvio) * r - Math.sin(desvio) * w * s);
    if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
  }
  return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)).setIndex(idx);
}
/**
 * The earthquake: the ground opens in cracks that glow and leaps in rings of broken slabs, one after another from its middle;
 * dust rises, and the ceiling's stalactites come down and break (real: the slender ones are what a tremor breaks in a cave,
 * and rocks fall: Becker et al. 2006, https://doi.org/10.1007/s10950-006-9017-z).
 */
function terremoto(): Tormenta {
  const c = new Capas();
  const suelo = (g: THREE.BufferGeometry, color: number, y: number, orden: number): THREE.MeshBasicMaterial => {
    const mat = c.suyo(new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(g, mat);
      m.position.y = y;
      m.rotation.y = (i / 7) * TAU + 0.5 * azar(i, 60);
      m.scale.setScalar(0.72 + 0.28 * azar(i, 61));
      m.renderOrder = orden;
      c.root.add(m);
    }
    return mat;
  };
  const labio = suelo(geo("grieta-labio", () => grietaGeo(3, 1.9)), 0x1c1016, 0.2, 1);
  const brasa = suelo(geo("grieta", () => grietaGeo(3, 1)), 0xffa23a, 0.26, 2);
  c.pon("gira", geo("falda", falda), 0xe8c79a, 0x8a6650, 0.05, 0.5, 1);
  c.pon("flota", geo("cupula-t", cupula(13, 8)), 0xe9cfa6, 0x7d5a66, 0.03, 0.42, 0.1, THREE.FrontSide);
  // The slabs of its rings: how many in each, and how many rings.
  const [POR, ANILLOS] = [22, 4];
  const losas = c.muchos("losa", () => new THREE.IcosahedronGeometry(1.45, 0).scale(1, 0.42, 0.8), POR * ANILLOS, [0x8a6a5c, 0xb08a5e, 0x6a5266, 0xc9a266]);
  const caen = c.muchos("estalactita", () => new THREE.ConeGeometry(0.42, 3.2, 6).rotateX(Math.PI), 26, [0xe6cfa0, 0xc9a266, 0xb79ad6]);
  const polvillo = c.muchos("piedra", piedra, 90, [0x9a7a64, 0xd8b67c, 0x7a5c74]);
  return {
    root: c.root, ojos: [6.4, 5.6, 1.1], columna: false, dispose: c.dispose,
    sopla(t, es, rafaga) {
      labio.opacity = 0.9 * es;
      brasa.opacity = Math.min(1, 0.75 + 0.2 * Math.sin(t * 1.4) + 0.25 * rafaga) * es;
      for (let a = 0; a < ANILLOS; a++) {
        const k = parte(t * 0.42 + a / ANILLOS);
        const r = 4 + (R - 5) * k;
        const salta = Math.sin(k * Math.PI);
        for (let i = 0; i < POR; i++) {
          const j = a * POR + i;
          const g = ((i + 0.7 * azar(j, 5)) / POR) * TAU + a * 0.4;
          const alto = salta * (0.5 + 1.5 * azar(j)) * (1 + 0.9 * rafaga);
          pon(losas, j, Math.sin(g) * r, alto - 0.4, Math.cos(g) * r, (0.5 + 0.5 * k) * (0.7 + 0.8 * azar(j, 3)), salta + 0.01, 0.6 + 0.6 * azar(j, 4), 0.5 * salta * (azar(j, 1) - 0.2), g, 0.5 * (azar(j, 2) - 0.5));
        }
      }
      losas.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < caen.count; i++) {
        const s = t * (0.5 + 0.25 * azar(i)) + azar(i, 1);
        const [vez, k] = [Math.floor(s), parte(s)];
        const g = azar(vez, i + 5) * TAU;
        const r = Math.sqrt(azar(vez, i + 6)) * (R - 2);
        // It hangs trembling, lets go, and sinks into the ground where it lands.
        const cae = Math.max(0, k - 0.25) / 0.55;
        const y = k < 0.8 ? 16 * (1 - Math.min(1, cae) ** 2) + 1.4 : 1.4 - (k - 0.8) * 14;
        const e = (0.7 + 0.8 * azar(i, 7)) * Math.min(1, k * 8);
        pon(caen, i, Math.sin(g) * r + (k < 0.25 ? 0.12 * Math.sin(t * 40 + i) : 0), y, Math.cos(g) * r, e, e, e);
      }
      caen.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < polvillo.count; i++) {
        const k = parte(azar(i) + t * (0.7 + 0.5 * azar(i, 1)));
        const g = azar(i, 2) * TAU;
        const r = Math.sqrt(azar(i, 3)) * (R - 1.5);
        const e = 0.6 + 1.1 * azar(i, 4);
        pon(polvillo, i, Math.sin(g) * r, 0.3 + (7 + 8 * rafaga) * azar(i, 5) * 4 * k * (1 - k) * 0.5, Math.cos(g) * r, e, e, e, t * 4 + i, g);
      }
      polvillo.instanceMatrix.needsUpdate = true;
      c.sopla(t, es, rafaga);
    },
  };
}

const HACE: Readonly<Record<Clase, () => Tormenta>> = { polvo, electrica, ventisca, corrientes, niebla, terremoto };
export const tormenta = (clase: Clase): Tormenta => HACE[clase]();
