import { LENGAI } from "../data/lengai";
import { EDIFICIO_CENTRO } from "./centro-entrenamiento";
import { EDIFICIO_ESCUELA } from "./escuela";
import { EDIFICIO_MATRIZ } from "./matriz";
import { EDIFICIO_CONVIVENCIA } from "./convivencia";
import { EDIFICIO_RESIDENCIAS } from "./residencias";

/**
 * EL SUELO DE LA SABANA (receta-escenario.md, fase 1.2): qué hay en cada punto y a qué altura. Todo lo demás lo consulta
 * (el dibujo, la colisión, el Mapa, los hogares): lo que se ve es lo que se pisa. Puro.
 *
 * Coordenadas: x este, z sur (el norte es −z), m. Las piezas (FUENTES_LENGAI):
 * - los kopjes de Gol al oeste: cúpulas de granito con bloques redondeados encima (se suben; las paredes de los bloques
 *   altos, volando);
 * - la charca al sur del centro con su orilla de barro; su agua baja en la seca y deja más barro (`Opciones.charca`);
 * - el baobab junto a unas rocas, al este de la charca (su tronco es pared);
 * - el bosque de acacias al suroeste; la hierba alta al este y al sureste; la llanura de hierba corta al norte, hacia el
 *   volcán;
 * - los termiteros (atalayas del guepardo) y la madriguera comunal de las hienas.
 */
export const MEDIO = LENGAI.medio;

/** Its tree-buildings: the plain is level under them, and no acacia grows into their trees. */
export const EDIFICIOS = [EDIFICIO_CENTRO, EDIFICIO_ESCUELA, EDIFICIO_MATRIZ, EDIFICIO_RESIDENCIAS, EDIFICIO_CONVIVENCIA] as const;

/** A stable hash in [0, 1) of two numbers. */
export const h01 = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Smooth value noise in [0, 1). */
export function ruido(x: number, z: number): number {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const fx = x - xi;
  const fz = z - zi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);
  const a = h01(xi, zi);
  const b = h01(xi + 1, zi);
  const c = h01(xi, zi + 1);
  const d = h01(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const fbm = (x: number, z: number): number => (ruido(x, z) * 0.6 + ruido(x * 2.1 + 5, z * 2.1 - 3) * 0.3 + ruido(x * 4.3 - 9, z * 4.3 + 7) * 0.1);

// ── Los kopjes ───────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface Bloque {
  readonly x: number;
  readonly z: number;
  /** Its centre's height and its radius, m. */
  readonly y: number;
  readonly r: number;
}
export interface Kopje {
  readonly id: string;
  readonly nombre: string;
  readonly x: number;
  readonly z: number;
  /** The dome's base radius and height, m. */
  readonly r: number;
  readonly alto: number;
  readonly giro: number;
  /** How many rounded boulders sit on it. */
  readonly nBloques: number;
}

/** Gol's kopjes (the photo of the red granite with its trees and the giraffes) and the rocks by the baobab. */
export const KOPJES: readonly Kopje[] = [
  { id: "gol", nombre: "El kopje grande de Gol", x: -380, z: -90, r: 62, alto: 20, giro: 0.4, nBloques: 26 },
  { id: "gol-norte", nombre: "El kopje del norte", x: -300, z: -205, r: 34, alto: 12, giro: 1.7, nBloques: 12 },
  { id: "gol-sur", nombre: "El kopje del sur", x: -470, z: 40, r: 28, alto: 10, giro: 2.6, nBloques: 10 },
  { id: "gol-chico", nombre: "Las rocas chicas", x: -255, z: 5, r: 18, alto: 6, giro: 0.9, nBloques: 7 },
  { id: "baobab", nombre: "Las rocas del baobab", x: 215, z: 345, r: 16, alto: 5, giro: 2.2, nBloques: 7 },
];

/** A kopje's edge at an angle, m (irregular, not a circle). */
export function radioKopje(k: Kopje, ang: number): number {
  return k.r * (1 + 0.16 * Math.sin(3 * ang + k.giro) + 0.08 * Math.sin(5 * ang - k.giro * 2) + 0.05 * Math.sin(9 * ang + k.giro));
}

/** The granite dome's height over the plain at a point (0 off it). Steep sides, a rounded top (exfoliation). */
export function cupula(k: Kopje, x: number, z: number): number {
  const d = Math.hypot(x - k.x, z - k.z);
  const R = radioKopje(k, Math.atan2(z - k.z, x - k.x));
  if (d >= R) return 0;
  const u = d / R;
  // Steep faces cut by joints (the granite splits in sheets and blocks): a stepped, rugged surface, not a smooth dome.
  const juntas = 0.82 + 0.1 * ruido(x * 0.2, z * 0.2) + 0.08 * Math.abs(Math.sin(x * 0.31 + z * 0.17)) + 0.06 * ruido(x * 0.7, z * 0.7);
  return k.alto * Math.pow(1 - u * u, 0.45) * juntas;
}

const bloquesMemo = new Map<string, readonly Bloque[]>();
/** The rounded boulders on a kopje: big ones on top, smaller ones down its sides (seeded). */
export function bloques(k: Kopje): readonly Bloque[] {
  const hecho = bloquesMemo.get(k.id);
  if (hecho) return hecho;
  const out: Bloque[] = [];
  for (let i = 0; i < k.nBloques; i++) {
    const a = h01(i, k.x) * Math.PI * 2;
    const u = Math.sqrt(h01(k.z, i)) * 0.78;
    const x = k.x + Math.cos(a) * u * k.r;
    const z = k.z + Math.sin(a) * u * k.r;
    const r = k.alto * (0.3 + 0.32 * h01(i, i + k.r)) * (1.15 - u * 0.6);
    // Sitting on the dome, a little sunk in.
    out.push({ x, z, r, y: cupula(k, x, z) + r * 0.45 });
  }
  bloquesMemo.set(k.id, out);
  return out;
}

/** The rock's top at a point (dome and boulders), or undefined off every kopje. */
export function roca(x: number, z: number): number | undefined {
  let top: number | undefined;
  for (const k of KOPJES) {
    if (Math.abs(x - k.x) > k.r * 1.4 || Math.abs(z - k.z) > k.r * 1.4) continue;
    const c = cupula(k, x, z);
    if (c > 0.25) top = Math.max(top ?? 0, c);
    for (const b of bloques(k)) {
      const d2 = (x - b.x) ** 2 + (z - b.z) ** 2;
      if (d2 < b.r * b.r) top = Math.max(top ?? 0, b.y + Math.sqrt(b.r * b.r - d2));
    }
  }
  return top;
}

// ── La charca ───────────────────────────────────────────────────────────────────────────────────────────────────────────

/** The waterhole at its full size (the rains): an irregular oval, deepest at the hippos' end. */
export const CHARCA = { x: 80, z: 255, a: 82, b: 54, giro: 0.35, hondoM: 3.4 } as const;

/** How far a point is into the waterhole: 0 its middle, 1 its full shore (≥1 outside). */
export function uCharca(x: number, z: number): number {
  const dx = x - CHARCA.x;
  const dz = z - CHARCA.z;
  const c = Math.cos(CHARCA.giro);
  const s = Math.sin(CHARCA.giro);
  const lx = dx * c + dz * s;
  const lz = -dx * s + dz * c;
  const ang = Math.atan2(lz, lx);
  const irreg = 1 + 0.1 * Math.sin(3 * ang + 1) + 0.06 * Math.sin(7 * ang);
  return Math.hypot(lx / CHARCA.a, lz / CHARCA.b) / irreg;
}

/** The water's top: the bed's height at the shore of this season's size. */
export const nivelCharca = (charca: number): number => -CHARCA.hondoM * (1 - charca * charca);

export interface Opciones {
  /** The waterhole's size this season (ESTACIONES_LENGAI). */
  readonly charca: number;
}

// ── El baobab, las acacias, los termiteros y la madriguera ───────────────────────────────────────────────────────────────

/** ×2 outdoors (the sanctuaries' rule for flora): a big real baobab is ~4,5 m across and ~22 m tall. */
export const BAOBAB = { x: 178, z: 318, radioTronco: 4.6, alto: 44, real: { diametroM: 4.6, altoM: 22 } } as const;

export interface Acacia {
  readonly x: number;
  readonly z: number;
  /** Height and the flat crown's radius, m (×2 outdoors). */
  readonly alto: number;
  readonly copa: number;
  readonly giro: number;
  /** The trunk's lean, rad. */
  readonly inclina: number;
}

/** How dense the acacias are at a point: the woodland in the south-west, a few scattered on the plain. */
export function densidadAcacias(x: number, z: number): number {
  // A ragged edge (not a circle seen from the sky): the radius breathes with the noise.
  const bosque = Math.max(0, 1 - (Math.hypot(x + 330, z - 380) / 260) * (0.75 + 0.55 * ruido(x * 0.009 + 4, z * 0.009 - 2)));
  const sueltas = 0.06 + 0.06 * ruido(x * 0.01, z * 0.01);
  return Math.min(0.9, bosque * 0.9 + sueltas);
}

let acaciasMemo: readonly Acacia[] | undefined;
/** Every umbrella thorn (seeded): on a jittered 34 m grid, kept by the density; none on rock, water or the baobab. */
export function acacias(): readonly Acacia[] {
  if (acaciasMemo) return acaciasMemo;
  const out: Acacia[] = [];
  const P = 34;
  for (let x = -MEDIO; x <= MEDIO; x += P)
    for (let z = -MEDIO; z <= MEDIO; z += P) {
      const px = x + (h01(x, z) - 0.5) * P * 0.8;
      const pz = z + (h01(z, x) - 0.5) * P * 0.8;
      if (h01(px * 0.37, pz * 0.71) > densidadAcacias(px, pz)) continue;
      if (roca(px, pz) !== undefined || uCharca(px, pz) < 1.35 || Math.hypot(px - BAOBAB.x, pz - BAOBAB.z) < 40) continue;
      if (enMadriguera(px, pz) || TERMITEROS.some((t) => Math.hypot(px - t.x, pz - t.z) < 12)) continue;
      const k = h01(px, pz * 2);
      const copa = 2 * (3.5 + 4 * h01(pz, px * 3));
      if (EDIFICIOS.some((e) => e.ocupa(px, pz, copa))) continue;
      out.push({ x: px, z: pz, alto: 2 * (5 + 5 * k), copa, giro: h01(px * 5, pz) * Math.PI * 2, inclina: (h01(pz * 3, px) - 0.5) * 0.3 });
    }
  acaciasMemo = out;
  return out;
}

export interface Termitero {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  /** Height and base radius, m (real size: a structure, not flora). */
  readonly alto: number;
  readonly r: number;
}
/** Macrotermes mounds: the cheetah's lookouts on the plain and at the tall grass's edge. */
export const TERMITEROS: readonly Termitero[] = [
  { id: "atalaya", x: 352, z: -170, alto: 3, r: 3.2 },
  { id: "llanura", x: 120, z: -470, alto: 2.4, r: 2.6 },
  { id: "pastizal", x: 520, z: 250, alto: 2.2, r: 2.4 },
  { id: "acacias", x: -150, z: 470, alto: 2.6, r: 2.8 },
];

/** The termite mound's height at a point (a steep cone with a rounded top), or 0. */
export function termitero(x: number, z: number): number {
  let h = 0;
  for (const t of TERMITEROS) {
    const d = Math.hypot(x - t.x, z - t.z);
    if (d < t.r) h = Math.max(h, t.alto * Math.pow(1 - d / t.r, 0.7));
  }
  return h;
}

/** The hyena clan's den: a low mound of earth with its mouths (old aardvark holes, enlarged). */
export const MADRIGUERA = { x: 455, z: 165, r: 11, alto: 1.3, bocas: 6 } as const;
export const enMadriguera = (x: number, z: number): boolean => Math.hypot(x - MADRIGUERA.x, z - MADRIGUERA.z) < MADRIGUERA.r;
/** Where its mouths open, round the mound's side. */
export function bocasMadriguera(): readonly { readonly x: number; readonly z: number; readonly ang: number }[] {
  return Array.from({ length: MADRIGUERA.bocas }, (_, i) => {
    const ang = (i / MADRIGUERA.bocas) * Math.PI * 2 + 0.3 * h01(i, 7);
    const r = MADRIGUERA.r * (0.45 + 0.25 * h01(7, i));
    return { x: MADRIGUERA.x + Math.cos(ang) * r, z: MADRIGUERA.z + Math.sin(ang) * r, ang };
  });
}

// ── El suelo ────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** The plain's swell: gentle rises (±3 m), lower towards the waterhole. */
export function llano(x: number, z: number): number {
  const ondula = (fbm(x * 0.004 + 3, z * 0.004 - 1) - 0.5) * 6;
  const u = uCharca(x, z);
  // Flattened round the waterhole (its catchment), so its shore is level.
  const plano = Math.min(1, Math.max(0, (u - 1) / 1.2));
  return EDIFICIOS.reduce((h, e) => h * e.ondulacion(x, z), ondula * plano); // and level under the tree-buildings
}

/** The ground's height at a point (undefined: a wall: the baobab's trunk). */
export function suelo(x: number, z: number, _o?: Opciones): number | undefined {
  if (Math.hypot(x - BAOBAB.x, z - BAOBAB.z) < BAOBAB.radioTronco) return undefined;
  const u = uCharca(x, z);
  let y = u < 1 ? -CHARCA.hondoM * (1 - u * u) : llano(x, z);
  const r = roca(x, z);
  if (r !== undefined) y = Math.max(y, r);
  y += termitero(x, z);
  if (enMadriguera(x, z)) y += MADRIGUERA.alto * (1 - Math.hypot(x - MADRIGUERA.x, z - MADRIGUERA.z) / MADRIGUERA.r);
  return y;
}

/** The water's top over a point (the waterhole this season), or undefined. */
export function agua(x: number, z: number, o: Opciones): number | undefined {
  return uCharca(x, z) < o.charca ? nivelCharca(o.charca) : undefined;
}

export type Lugar = "hierba-corta" | "hierba-alta" | "acacias" | "kopje" | "charca" | "orilla" | "claro";

/** What there is at a point (with the season's waterhole: by default the dry season's). */
export function lugar(x: number, z: number, o: Opciones = { charca: 0.75 }): Lugar {
  const u = uCharca(x, z);
  if (u < o.charca) return "charca";
  if (u < o.charca + 0.3) return "orilla";
  if (EDIFICIOS.some((e) => e.enClaro(x, z))) return "claro";
  if (roca(x, z) !== undefined) return "kopje";
  if (densidadAcacias(x, z) > 0.4) return "acacias";
  if (enHierbaAlta(x, z)) return "hierba-alta";
  return "hierba-corta";
}

/** The tall grass: east and south-east (Berón's photo of the giraffe in it), in patches. */
export function enHierbaAlta(x: number, z: number): boolean {
  const zona = (x - 200) / 260 + (z + 120) / 420;
  return zona + (ruido(x * 0.012, z * 0.012) - 0.5) * 0.9 > 0.6;
}

/** How tall the grass is at a point, m (real: grass is not ×2): short on the plain, ~1 m in the tall grass. */
export function altoHierba(l: Lugar, verde: number): number {
  switch (l) {
    case "hierba-alta":
      return 0.9 + 0.3 * verde;
    case "acacias":
      return 0.6;
    case "hierba-corta":
      return 0.12 + 0.1 * verde;
    case "orilla":
      return 0.05;
    default:
      return 0;
  }
}
