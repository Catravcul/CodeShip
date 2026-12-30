import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { lamina, marca, tubo } from "./solar-formas";
import { materialLuz } from "./solar-luz";

/**
 * LOS COMANDANTES SOLARES MINI DE CADA EDIFICIO DE LA GUERRA (docs/design/comandante-solar.md «En la guerra»): Berón
 * 2026-12-30, cada edificio del santuario de hielo tiene el suyo, de la forma que sea, y esa forma lo distingue. Son los
 * de su plano del terreno: la ballena, la orca, el oso, el petrel y las diatomeas (el krill es el de krill-solar.ts).
 * Todos de luz, de una unidad de largo, la cabeza hacia +z, sobre el chorro de luz que sube de su edificio.
 */
export type FormaMini = "krill" | "ballena" | "orca" | "oso" | "petrel" | "diatomeas";

const TAU = Math.PI * 2;
/** What each point is, for the light and for what moves. */
const PARTE = { cuerpo: 0, ojo: 1, ala: 2, pata: 3, aleta: 4, aro: 5, chorro: 6 } as const;
type P3 = readonly [number, number, number];
const V = (p: P3): THREE.Vector3 => new THREE.Vector3(...p);

/** A body through its rings [z, y, half height, half width], from its nose back. */
function cuerpo(l: readonly (readonly [number, number, number, number])[], nv = 14, nu = 10, parte: number = PARTE.cuerpo): THREE.BufferGeometry {
  const en = (v: number, c: 0 | 1 | 2 | 3): number => {
    const q = v * (l.length - 1);
    const i = Math.min(l.length - 2, Math.floor(q));
    const [a, b, d, e] = [l[Math.max(0, i - 1)]![c], l[i]![c], l[i + 1]![c], l[Math.min(l.length - 1, i + 2)]![c]];
    const x = q - i;
    return 0.5 * (2 * b + (d - a) * x + (2 * a - 5 * b + 4 * d - e) * x * x + (3 * b - a - 3 * d + e) * x * x * x);
  };
  return lamina(nu, nv, parte, (u, v) => [Math.sin(u * TAU) * Math.max(0, en(v, 3)), en(v, 1) + Math.cos(u * TAU) * Math.max(0, en(v, 2)), en(v, 0)]);
}
/** A thin blade between two edges (`a` and `b`, point by point from its root to its tip). */
const hoja = (a: readonly P3[], b: readonly P3[], parte: number, fase = 0): THREE.BufferGeometry =>
  lamina(2, a.length - 1, parte, (u, v) => {
    const i = Math.round(v * (a.length - 1));
    const [p, q] = [a[i]!, b[i]!];
    return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u + (u === 0.5 ? 0.008 : 0), p[2] + (q[2] - p[2]) * u];
  }, fase);
const espejo = (l: readonly P3[], s: number): P3[] => l.map(([x, y, z]) => [x * s, y, z]);
const ojo = (x: number, y: number, z: number, r: number): THREE.BufferGeometry[] => [1, -1].map((s) => marca(new THREE.SphereGeometry(r, 6, 4).translate(s * x, y, z), PARTE.ojo));
/** The light that rises from its building and holds it up: from `y` down to the crown. */
const chorro = (y: number, z = 0, r = 0.07): THREE.BufferGeometry => lamina(10, 4, PARTE.chorro, (u, v) => {
  const k = r * (0.7 + 0.5 * v + 1.3 * v ** 4);
  return [Math.sin(u * TAU) * k, y - v * 0.42, z + Math.cos(u * TAU) * k];
});

const FORMAS: Readonly<Record<Exclude<FormaMini, "krill">, () => THREE.BufferGeometry[]>> = {
  // The humpback of the main building: its back arched, its long flippers open, its flukes up.
  ballena: () => [
    cuerpo([[0.5, -0.02, 0.012, 0.02], [0.45, -0.018, 0.05, 0.062], [0.34, -0.008, 0.088, 0.09], [0.18, 0.008, 0.115, 0.112], [0, 0.022, 0.108, 0.1], [-0.16, 0.036, 0.072, 0.064], [-0.29, 0.064, 0.042, 0.036], [-0.39, 0.105, 0.025, 0.022], [-0.45, 0.14, 0.014, 0.016]], 16, 12),
    ...[1, -1].flatMap((s) => [
      hoja(espejo([[0.07, -0.03, 0.27], [0.18, -0.075, 0.24], [0.3, -0.12, 0.15], [0.38, -0.135, 0.03]], s), espejo([[0.075, -0.04, 0.16], [0.17, -0.085, 0.14], [0.27, -0.128, 0.07], [0.37, -0.137, 0.01]], s), PARTE.aleta, 1),
      hoja(espejo([[0, 0.13, -0.41], [0.09, 0.17, -0.44], [0.18, 0.205, -0.49], [0.24, 0.21, -0.56]], s), espejo([[0, 0.15, -0.5], [0.08, 0.182, -0.52], [0.16, 0.21, -0.545], [0.235, 0.212, -0.57]], s), PARTE.aleta, 2),
    ]),
    hoja([[0, 0.1, -0.05], [0, 0.135, -0.11], [0, 0.145, -0.15]], [[0, 0.1, -0.16], [0, 0.115, -0.165], [0, 0.135, -0.17]], PARTE.aleta),
    ...ojo(0.092, -0.022, 0.32, 0.01),
    chorro(-0.09, 0.05),
  ],
  // The orca of the training centre, leaping: its tall fin and its rounded flippers.
  orca: () => [
    cuerpo([[0.5, -0.07, 0.01, 0.014], [0.45, -0.055, 0.052, 0.05], [0.35, -0.02, 0.09, 0.082], [0.2, 0.02, 0.122, 0.108], [0.02, 0.045, 0.125, 0.108], [-0.16, 0.036, 0.09, 0.076], [-0.31, -0.005, 0.05, 0.04], [-0.41, -0.055, 0.026, 0.023], [-0.46, -0.09, 0.014, 0.016]], 16, 12),
    hoja([[0, 0.15, 0.11], [0, 0.24, 0.05], [0, 0.32, 0], [0, 0.365, -0.05]], [[0, 0.14, -0.08], [0, 0.22, -0.065], [0, 0.3, -0.065], [0, 0.36, -0.07]], PARTE.aleta),
    ...[1, -1].flatMap((s) => [
      hoja(espejo([[0.08, -0.03, 0.24], [0.15, -0.09, 0.22], [0.2, -0.15, 0.16], [0.21, -0.18, 0.09]], s), espejo([[0.08, -0.04, 0.12], [0.13, -0.1, 0.08], [0.17, -0.155, 0.06], [0.195, -0.182, 0.07]], s), PARTE.aleta, 1),
      hoja(espejo([[0, -0.07, -0.42], [0.08, -0.09, -0.46], [0.16, -0.12, -0.51], [0.2, -0.14, -0.56]], s), espejo([[0, -0.115, -0.5], [0.07, -0.125, -0.52], [0.14, -0.14, -0.55], [0.195, -0.145, -0.565]], s), PARTE.aleta, 2),
      // Its white patch, behind its eye.
      hoja(espejo([[0.074, 0.035, 0.37], [0.09, 0.052, 0.32], [0.1, 0.05, 0.25]], s), espejo([[0.084, 0.012, 0.36], [0.1, 0.018, 0.31], [0.108, 0.03, 0.25]], s), PARTE.ojo),
    ]),
    chorro(-0.07, 0.03),
  ],
  // The bear of the residences, walking.
  oso: () => [
    cuerpo([[0.3, 0.06, 0.07, 0.06], [0.24, 0.05, 0.115, 0.095], [0.12, 0.04, 0.135, 0.115], [-0.06, 0.035, 0.132, 0.115], [-0.22, 0.055, 0.145, 0.12], [-0.33, 0.045, 0.11, 0.095], [-0.385, 0.02, 0.03, 0.03]], 14, 12),
    cuerpo([[0.52, 0.05, 0.014, 0.018], [0.49, 0.055, 0.034, 0.034], [0.43, 0.072, 0.046, 0.044], [0.37, 0.09, 0.07, 0.066], [0.3, 0.085, 0.08, 0.072], [0.2, 0.06, 0.09, 0.08]], 10, 10),
    ...[1, -1].flatMap((s) => [
      marca(new THREE.SphereGeometry(0.022, 6, 4).translate(s * 0.05, 0.155, 0.345), PARTE.cuerpo),
      ...([[0.2, s > 0 ? 0.07 : -0.04, 0], [-0.26, s > 0 ? -0.05 : 0.06, 1]] as const).map(([z, pasa, detras]) =>
        tubo(new THREE.CatmullRomCurve3([V([s * 0.07, 0.02, z]), V([s * 0.075, -0.1, z + pasa * 0.5 + (detras ? 0.02 : 0)]), V([s * 0.075, -0.2, z + pasa - (detras ? 0.02 : 0)]), V([s * 0.075, -0.235, z + pasa + 0.045])]), 6, 8, (v) => 0.068 - 0.026 * Math.min(1, v * 1.5) - (v > 0.95 ? 0.02 : 0), PARTE.pata, s > 0 === (detras === 0) ? 0 : 3.14),
      ),
    ]),
    ...ojo(0.045, 0.1, 0.415, 0.009),
    chorro(-0.24, 0, 0.13),
  ],
  // The petrel of the living-together centre, its wings high.
  petrel: () => [
    cuerpo([[0.4, 0.03, 0.006, 0.006], [0.36, 0.035, 0.018, 0.014], [0.31, 0.045, 0.046, 0.042], [0.24, 0.03, 0.05, 0.046], [0.12, 0.0, 0.082, 0.076], [-0.04, -0.01, 0.075, 0.068], [-0.2, 0, 0.04, 0.036], [-0.29, 0.005, 0.014, 0.018]], 14, 10),
    ...[1, -1].map((s) =>
      hoja(espejo([[0.05, 0.02, 0.2], [0.18, 0.15, 0.25], [0.33, 0.25, 0.2], [0.48, 0.32, 0.08], [0.6, 0.35, -0.08]], s), espejo([[0.05, 0.01, -0.06], [0.18, 0.13, -0.02], [0.33, 0.235, -0.02], [0.47, 0.31, -0.05], [0.595, 0.348, -0.1]], s), PARTE.ala),
    ),
    hoja([[-0.03, 0.005, -0.24], [-0.07, 0.01, -0.35], [-0.1, 0.012, -0.42]], [[0.03, 0.005, -0.24], [0.07, 0.01, -0.35], [0.1, 0.012, -0.42]], PARTE.aleta, 2),
    ...ojo(0.036, 0.06, 0.315, 0.009),
    chorro(-0.08, 0.02),
  ],
  // The diatoms of the growing centre: round shells of glass with their spokes, each turning at its own pace.
  diatomeas: () => [
    ...([[0.1, 0.1, 0, 0.23, 14, 1], [-0.29, 0.02, 0.05, 0.15, 10, -1.4], [-0.1, -0.16, 0.08, 0.105, 8, 1.8], [0.34, -0.13, 0.04, 0.115, 8, -1.7], [-0.17, 0.3, -0.03, 0.09, 8, 2.1]] as const).flatMap(([x, y, z, r, n, giro]) => {
      const l: THREE.BufferGeometry[] = [];
      const lleva = (g: THREE.BufferGeometry, parte: number): void => void l.push(marca(g, parte, giro));
      lleva(new THREE.TorusGeometry(r, r * 0.085, 4, 20), PARTE.aro);
      lleva(new THREE.TorusGeometry(r * 0.62, r * 0.03, 3, 14), PARTE.aro);
      lleva(new THREE.SphereGeometry(r * 0.2, 6, 4), PARTE.ojo);
      for (let i = 0; i < n; i++) lleva(new THREE.BoxGeometry(r * 0.05, r * 0.95, r * 0.05).translate(0, r * 0.5, 0).rotateZ((i / n) * TAU), PARTE.aro);
      lleva(new THREE.CircleGeometry(r * 0.96, 20), PARTE.cuerpo);
      // (turning needs where each one's middle is: in its uv)
      return l.map((g) => {
        g.attributes.uv!.array.fill(0);
        for (let i = 0; i < g.attributes.uv!.count; i++) g.attributes.uv!.setXY(i, x, y);
        return g.translate(x, y, z);
      });
    }),
    chorro(-0.2, 0.04),
  ],
};
/** Its colour: that of its building's emblem in Berón's terrain plan. */
const TONO: Readonly<Record<Exclude<FormaMini, "krill">, P3>> = { ballena: [0.66, 0.5, 1], orca: [1, 0.55, 0.16], oso: [1, 0.78, 0.16], petrel: [1, 0.36, 0.5], diatomeas: [0.2, 0.92, 0.42] };

export function geometriaMini(f: Exclude<FormaMini, "krill">): THREE.BufferGeometry {
  const l = FORMAS[f]().map((g) => (g.index ? g : (() => (g.setIndex([...Array(g.attributes.position!.count).keys()]), g))()));
  const g = mergeGeometries(l)!;
  for (const q of l) q.dispose();
  return g;
}

/** They swim, walk, fly or turn where they are. */
const MUEVE = (f: FormaMini): string => /* glsl */ `
  float s = uT * 2.2 + vI * 40.0;
  ${f === "ballena" || f === "orca" ? "if (aParte.x < 5.5) { float k = max(0.0, 0.22 - p.z); p.y += 0.16 * k * k * sin(s - k * 3.0) * (aParte.x > 3.5 && aParte.y > 1.5 ? 1.25 : 1.0); if (aParte.x > 3.5 && aParte.y > 0.5 && aParte.y < 1.5) p.y += 0.14 * abs(p.x) * sin(s * 0.7); }" : ""}
  ${f === "petrel" ? "if (aParte.x > 1.5 && aParte.x < 2.5) { float w = abs(p.x); p.y += (w * 0.55 + w * w * 0.35) * sin(s * 1.6) - w * 0.12; } else if (aParte.x < 5.5) p.y -= 0.02 * sin(s * 1.6);" : ""}
  ${f === "oso" ? "if (aParte.x > 2.5 && aParte.x < 3.5) { float k = max(0.0, 0.02 - p.y) * 4.0; p.z += 0.055 * k * sin(s * 0.9 + aParte.y); } else if (aParte.x < 5.5) p.y += 0.006 * sin(s * 1.8);" : ""}
  ${f === "diatomeas" ? "if (aParte.x < 5.5) { float g = aParte.y * uT * 0.5; vec2 d = p.xy - uv; float a = 0.5 * sin(uT * 0.4 + aParte.y * 3.0); p.xy = uv + mat2(cos(g), sin(g), -sin(g), cos(g)) * d; p.z += (p.x - uv.x) * a; p.y += 0.02 * sin(uT * 0.9 + aParte.y * 5.0); }" : ""}`;
/** Glass full of light: its own colour with the rainbow running through it, its outline white gold, its heart of gold. */
const PINTA = /* glsl */ `
  float borde = pow(1.0 - cara, 1.6);
  float n = ruidoL(vP * vec3(8.0, 12.0, 8.0) + vec3(0.0, uT * 0.2, vI * 9.0));
  if (vParte.x > 5.5) {
    float sube = fract(vUv.y * 2.0 + uT * 0.55);
    c = mix(vec3(1.0, 0.9, 0.55), mix(vec3(1.0), tono, 0.35), vUv.y);
    a = (0.62 - 0.5 * vUv.y) * (0.6 + 0.4 * smoothstep(0.35, 0.5, abs(sube - 0.5)));
  } else {
    vec3 iris = nacar(0.3 + vP.z * 0.9 + vP.y * 1.6 + n * 0.4 + uT * 0.04);
    c = mix(mix(tono, vec3(1.0), 0.12), iris, 0.5 * smoothstep(0.3, 0.75, n));
    a = 0.8 + 0.2 * borde;
    float h = exp(-dot(vP - vec3(0.0, 0.0, 0.12), vP - vec3(0.0, 0.0, 0.12)) * 34.0) * (0.92 + 0.08 * sin(uT * 2.0 + vI * 20.0));
    if (vParte.x < 0.5) c = mix(c, vec3(1.0, 0.96, 0.7), h);
    float blanco = smoothstep(0.3, 0.78, borde);
    if (vParte.x > 0.5 && vParte.x < 1.5) blanco = 1.0;
    if (vParte.x > 1.5 && vParte.x < 2.5 || vParte.x > 3.5 && vParte.x < 4.5) blanco = max(blanco, max(smoothstep(0.55, 0.95, abs(vUv.x * 2.0 - 1.0)), smoothstep(0.75, 1.0, vUv.y)));
    if (vParte.x > 4.5) blanco = 0.35 + 0.5 * blanco;
    ${"DIATOMEA"}
    c = mix(c, vec3(1.0, 0.985, 0.9), 0.92 * clamp(blanco, 0.0, 1.0));
    a = max(a, clamp(blanco, 0.0, 1.0));
  }`;

/** Its material: its geometry needs `aFase` (each one's turn). */
export const materialMini = (f: Exclude<FormaMini, "krill">, uT: THREE.IUniform<number>): THREE.ShaderMaterial =>
  materialLuz({ uT, fase: true, transparente: true, escribe: true, cabecera: `const vec3 tono = vec3(${TONO[f].map((q) => q.toFixed(3)).join(", ")});`, mueve: MUEVE(f), pinta: PINTA.replace("DIATOMEA", f === "diatomeas" ? "if (vParte.x < 0.5) { a = 0.6; blanco = 0.0; c = mix(c, tono, 0.5); }" : "") });
