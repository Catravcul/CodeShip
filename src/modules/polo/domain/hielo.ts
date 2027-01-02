import { HINLOPEN, ICEBERGS, type Iceberg } from "../data/hinlopen";
import { alturaNunatak, alturaVentisquero, CONO_M, enGuaridaOso, techoGuaridaOso, guaridasFoca, HUECO_M, LAIR, respiraderos } from "./habitats";

/**
 * EL SUELO DEL POLO (el estrecho de Hinlopen, `data/hinlopen.ts`): dónde se puede estar y a qué altura. El mar a 0 m;
 * sobre él, los témpanos a la deriva (bordo de 0,2–0,45 m), la banquisa del suroeste con sus charcas, sus grietas y sus
 * crestas de presión, los icebergs de las fotos (paredes: no se suben andando, sí volando), el acantilado de Alkefjellet
 * al noroeste con su pedrera al pie, el frente del casquete al este y la playa de grava de Torellneset al sureste.
 * Todo determinista (las mismas formas en cada carga) y puro.
 *
 * Ejes: x al este, z al sur (el norte es −z: la aurora sale por ahí, `adapters/three/day-night.ts`).
 */
export const MEDIO = HINLOPEN.medio;

/** Deterministic 0..1. */
export const h01 = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Smooth value noise 0..1 (period free). */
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

const fbm = (x: number, z: number): number => 0.55 * ruido(x, z) + 0.3 * ruido(x * 2.1 + 5, z * 2.1 - 3) + 0.15 * ruido(x * 4.3 - 7, z * 4.3 + 1);

// ── La tierra ─────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Alkefjellet: the cliff's foot line (west of it, land), m. Its headland ends south at z ≈ −220. */
export function bordeAlkefjellet(z: number): number {
  const ola = 18 * Math.sin(z * 0.021) + 14 * (fbm(z * 0.03, 3) - 0.5);
  return -455 + ola - Math.max(0, z + 250) * 4;
}
export const ALTO_ALKEFJELLET = HINLOPEN.alkefjelletAltoM.value;
/** The talus of boulders and guano-green slope at the cliff's foot (she can stand there), m wide. */
export const PEDRERA_M = 22;

function alkefjellet(x: number, z: number): number | undefined {
  const d = bordeAlkefjellet(z) - x;
  if (d < -4) return undefined;
  if (d < 0) return -1.5 + (d + 4) * 0.6; // the boulder beach under the water
  if (d < PEDRERA_M) return 0.9 + d * 0.5 + 0.8 * ruido(x * 0.5, z * 0.5);
  // The dolerite columns: a near-vertical wall in steps (the ledges), then the plateau with its snow.
  const cara = d - PEDRERA_M;
  if (cara < 6) return Math.min(ALTO_ALKEFJELLET, 11 + cara * 16 + 3 * ruido(z * 0.3, 1));
  return ALTO_ALKEFJELLET + 4 * fbm(x * 0.01, z * 0.01);
}

/** The glacier front (Bråsvellbreen): east of this line, the ice cap, m. */
export function frenteGlaciar(z: number): number {
  return 575 + 18 * Math.sin(z * 0.013) + 10 * (fbm(z * 0.05, 9) - 0.5);
}
export const ALTO_FRENTE = HINLOPEN.frenteAltoM.value;

function glaciar(x: number, z: number): number | undefined {
  const d = x - frenteGlaciar(z);
  if (d < 0) return undefined;
  // The cliff is vertical; behind it the cap rises slowly and is crossed by crevasses.
  const grieta = Math.abs(Math.sin(z * 0.09 + Math.sin(x * 0.02) * 2)) < 0.06 && d > 6 ? -3 : 0;
  return ALTO_FRENTE + d * 0.05 + 2.5 * fbm(x * 0.02, z * 0.02) + grieta + alturaNunatak(x, z);
}

/** Torellneset: the low gravel spit (its centre, half-axes and heading). */
export const TORELLNESET = { x: 330, z: 420, a: 170, b: 72, giro: 0.35, altoM: 2.4 } as const;

function torellneset(x: number, z: number): number | undefined {
  const c = Math.cos(TORELLNESET.giro);
  const s = Math.sin(TORELLNESET.giro);
  const lx = (x - TORELLNESET.x) * c + (z - TORELLNESET.z) * s;
  const lz = -(x - TORELLNESET.x) * s + (z - TORELLNESET.z) * c;
  const r2 = (lx / TORELLNESET.a) ** 2 + (lz / TORELLNESET.b) ** 2;
  if (r2 > 1.35) return undefined;
  // Beach ridges (storm berms) run along it.
  return TORELLNESET.altoM * (1 - r2) + 0.25 * Math.sin(lz * 0.35) * (r2 < 1 ? 1 : 0);
}

// ── La banquisa (el hielo fijo del suroeste) ────────────────────────────────────────────────────────────────────────────

export const BORDO_BANQUISA = 0.35;

/**
 * The fast ice (Berón 2026-12-17: «la banquisa desde el cielo parece muy cuadrada y muy pequeña»): one sheet that goes on
 * south-west past the piece to the horizon (Hinlopen's south keeps its fast ice into summer), its edge a long ragged curve
 * across the strait with bays and points; the leads cut it.
 */
export const BANQUISA = { x: -1400, z: 1400, r: 1790 } as const;

/** The pack's edge towards an angle from its centre, m. */
export function radioBanquisa(ang: number): number {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  return BANQUISA.r + 150 * (fbm(c * 2.2 + 4, s * 2.2 - 1) - 0.5) * 2 + 45 * (ruido(c * 14, s * 14) - 0.5) * 2 + 12 * (ruido(c * 60, s * 60) - 0.5);
}

/** Is a point on the pack's ice (not a lead, not land)? */
export function enBanquisa(x: number, z: number): boolean {
  const d = Math.hypot(x - BANQUISA.x, z - BANQUISA.z);
  if (d > BANQUISA.r + 160) return false;
  if (d > radioBanquisa(Math.atan2(z - BANQUISA.z, x - BANQUISA.x))) return false;
  if (alkefjellet(x, z) !== undefined) return false;
  // The leads: cracks of open water running across it.
  const lead = Math.abs(Math.sin(x * 0.011 + z * 0.006) * 140 + (fbm(x * 0.02, z * 0.02) - 0.5) * 60 - (z - 300) * 0.4);
  return lead > 5;
}

/** A melt pond (0..1 inside, >0.55 the pond itself). */
export const charca = (x: number, z: number): number => fbm(x * 0.045 + 11, z * 0.045 - 4);
export const enCharca = (x: number, z: number): boolean => enBanquisa(x, z) && charca(x, z) > 0.6;

/** The pressure ridges: lines of piled blocks 1–3 m high (their height here, 0 off them). */
export function cresta(x: number, z: number): number {
  const lineas = [
    { a: -0.4, c: -250, alto: 2.6 },
    { a: 0.9, c: 120, alto: 1.8 },
    { a: 0.15, c: 380, alto: 2.2 },
  ];
  let h = 0;
  for (const l of lineas) {
    // Distance to the line x·cos a + z·sin a = c, wobbling.
    const d = Math.abs(x * Math.cos(l.a) + z * Math.sin(l.a) - l.c + 25 * (fbm(x * 0.01, z * 0.01) - 0.5));
    if (d < 5) h = Math.max(h, l.alto * (1 - d / 5) * (0.6 + 0.4 * ruido(x * 0.3, z * 0.3)));
  }
  return h;
}

function banquisa(x: number, z: number, charcasLiquidas: boolean): number | undefined {
  if (!enBanquisa(x, z)) return undefined;
  const k = charca(x, z);
  // In a liquid pond she stands on its ice bottom (0,1 m over the sea), the pond's water over it.
  if (k > 0.6 && charcasLiquidas) return 0.1;
  return BORDO_BANQUISA + 0.06 * ruido(x * 0.4, z * 0.4) + cresta(x, z);
}

// ── Los témpanos a la deriva ────────────────────────────────────────────────────────────────────────────────────────────

export interface Tempano {
  readonly x: number;
  readonly z: number;
  /** Its mean radius, m. */
  readonly r: number;
  /** Its radius at each of its corners (a ring, from angle 0). */
  readonly radios: readonly number[];
  /** Above the water, m. */
  readonly bordo: number;
  readonly giro: number;
}

/** How dense the drifting floes are at a point (0..1): thick by the pack and among the bergs, thin in the open strait. */
export function densidadTempanos(x: number, z: number): number {
  const junto = Math.max(0, 1 - Math.hypot(Math.max(0, x + 40), Math.max(0, 110 - z)) / 260);
  const norte = z < -100 && x > -100 ? 0.45 : 0;
  const sur = z > 150 ? 0.35 : 0.12;
  return Math.min(0.9, 0.12 + junto * 0.7 + norte + sur * 0.5);
}

const CELDA = 30;
let TEMPANOS: Tempano[] | undefined;
const REJILLA = new Map<string, Tempano[]>();

/**
 * CLAROS (Berón 2026-12-18: «los edificios-árbol tienen la base en el agua, entonces debes buscar o crear espacios para
 * colocarlos»): círculos de agua libre en el estrecho donde no se forma ningún témpano (el polo del dragón los abre bajo
 * las bases de sus árboles; el polo de Hinlopen no tiene ninguno). Nuestro: en el estrecho de verdad el hielo a la deriva
 * se mueve con el viento y las corrientes y deja canales y polinias abiertas (NSIDC, «Polynyas»).
 */
let CLAROS: readonly { readonly x: number; readonly z: number; readonly r: number }[] = [];
/** Opens these clearings (and makes the floes again without the ones that fall in them). */
export function abrirClaros(c: readonly { readonly x: number; readonly z: number; readonly r: number }[]): void {
  CLAROS = c;
  TEMPANOS = undefined;
  REJILLA.clear();
}
const enClaro = (x: number, z: number, r: number): boolean => CLAROS.some((c) => Math.hypot(x - c.x, z - c.z) < c.r + r * 1.2);

const clave = (cx: number, cz: number) => `${cx},${cz}`;

/** Every floe (deterministic: a jittered grid, thinned by the density; none overlaps another). */
export function tempanos(): readonly Tempano[] {
  if (TEMPANOS) return TEMPANOS;
  const out: Tempano[] = [];
  for (let gx = -MEDIO; gx < MEDIO; gx += CELDA)
    for (let gz = -MEDIO; gz < MEDIO; gz += CELDA) {
      const x = gx + h01(gx, gz) * CELDA;
      const z = gz + h01(gz, gx) * CELDA;
      if (h01(gx * 0.3, gz * 0.7) > densidadTempanos(x, z)) continue;
      if (tierraEn(x, z) !== undefined || enBanquisa(x, z) || icebergEn(x, z)) continue;
      // Big floes are rarer (a power law, as in real floe-size distributions; Rothrock y Thorndike 1984).
      let r = 3 + 22 * h01(x, z) ** 2.4;
      const cx = Math.floor(x / CELDA);
      const cz = Math.floor(z / CELDA);
      // Shrink it to leave a lane of water to its neighbours (a floe never overlaps another).
      for (const o of REJILLA.get(clave(cx, cz)) ?? []) r = Math.min(r, (Math.hypot(o.x - x, o.z - z) - o.r * 1.2) / 1.25);
      if (r < 2.5 || enClaro(x, z, r)) continue;
      const n = 7 + Math.floor(h01(z, x) * 4);
      const radios = Array.from({ length: n }, (_, i) => r * (0.7 + 0.45 * h01(x + i, z - i)));
      const t: Tempano = { x, z, r, radios, bordo: 0.2 + 0.25 * h01(x * 2, z), giro: h01(x, 3) * Math.PI * 2 };
      out.push(t);
      const alcance = Math.ceil((r * 1.2 + 25 * 1.2) / CELDA);
      for (let dx = -alcance; dx <= alcance; dx++)
        for (let dz = -alcance; dz <= alcance; dz++) {
          const kk = clave(cx + dx, cz + dz);
          (REJILLA.get(kk) ?? REJILLA.set(kk, []).get(kk)!).push(t);
        }
    }
  TEMPANOS = out;
  return out;
}

/** The radius of a floe's edge towards an angle (its corners joined by straight lines, as broken ice). */
export function radioTempano(t: Tempano, ang: number): number {
  const n = t.radios.length;
  const a = ((((ang - t.giro) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / ((Math.PI * 2) / n);
  const i = Math.floor(a);
  const f = a - i;
  return t.radios[i % n]! * (1 - f) + t.radios[(i + 1) % n]! * f;
}

export function tempanoEn(x: number, z: number): Tempano | undefined {
  tempanos();
  const c = REJILLA.get(clave(Math.floor(x / CELDA), Math.floor(z / CELDA)));
  if (!c) return undefined;
  for (const t of c) {
    const d = Math.hypot(x - t.x, z - t.z);
    if (d < t.r * 1.2 && d <= radioTempano(t, Math.atan2(z - t.z, x - t.x))) return t;
  }
  return undefined;
}

// ── Los icebergs ────────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Where the icebergs are now: those of the photos, each at its place (data/hinlopen.ts `ICEBERGS`), unless a scenario has
 * moved some aside (the Terreno Polar: its buildings, grown whole to their plates' scale, need the water two of them were
 * in; data/polares.ts `ICEBERGS_POLARES`). The polo of the dragon and Hinlopen's never move them.
 */
let BERGS: readonly Iceberg[] = ICEBERGS;
/** Puts the icebergs at these places (none: back at the photos'), and makes the floes again round them. */
export function ponerIcebergs(l: readonly Iceberg[] = ICEBERGS): void {
  BERGS = l;
  TEMPANOS = undefined;
  REJILLA.clear();
}
/** The icebergs, where they are now. */
export const icebergs = (): readonly Iceberg[] => BERGS;

/** A berg's local frame: along its long side (u) and across (v), in units of its half-width. */
function local(b: Iceberg, x: number, z: number): { u: number; v: number; ang: number; rho: number } {
  const c = Math.cos(b.giro);
  const s = Math.sin(b.giro);
  const lx = (x - b.x) * c + (z - b.z) * s;
  const lz = -(x - b.x) * s + (z - b.z) * c;
  const half = b.ancho / 2;
  // Elongated forms are narrower across.
  const fondo = b.forma === "esculpido" ? 0.42 : b.forma === "tabular" ? 0.7 : b.forma === "arco" ? 0.38 : b.forma === "alas" ? 0.5 : b.forma === "torres" ? 0.55 : 0.8;
  const u = lx / half;
  const v = lz / (half * fondo);
  const ang = Math.atan2(v, u);
  // Its outline wobbles (calved, melted).
  const borde = 1 + 0.12 * (ruido(Math.cos(ang) * 2 + b.x, Math.sin(ang) * 2 + b.z) - 0.5) * 2;
  return { u, v, ang, rho: Math.hypot(u, v) / borde };
}

/** A berg's height above the water at a point (undefined: outside it), from its form. */
export function alturaIceberg(b: Iceberg, x: number, z: number): number | undefined {
  const { u, v, rho } = local(b, x, z);
  if (rho > 1) return undefined;
  const H = b.alto;
  const n = 0.06 * H * (ruido(u * 3 + b.x, v * 3) - 0.5);
  switch (b.forma) {
    case "piramide": {
      // A pinnacle off-centre, with a lower shoulder (the photo's).
      const pico = Math.hypot(u + 0.1, v) ;
      const hombro = Math.hypot(u - 0.55, v + 0.1);
      return Math.max(H * Math.max(0, 1 - pico) ** 1.25, 0.45 * H * Math.max(0, 1 - hombro * 1.6), 0.12 * H) + n;
    }
    case "domo":
      return H * Math.sqrt(Math.max(0, 1 - rho * rho)) * 0.95 + 0.05 * H + n;
    case "tabular":
      return rho < 0.9 ? H + n * 0.4 : H * (1 - (rho - 0.9) * 3);
    case "torres": {
      const a = Math.max(0, 1 - Math.hypot((u + 0.4) * 1.9, v * 1.1));
      const c = Math.max(0, 1 - Math.hypot((u - 0.35) * 1.7, v * 1.1));
      return Math.max(H * Math.min(1, a * 2.2) * 0.86, H * Math.min(1, c * 2.4), 0.18 * H) + n;
    }
    case "alas": {
      // Two wings rising from a low waterline shelf, apart (the bear swims in the gap).
      if (Math.abs(u) < 0.22) return 0.08 * H;
      const ala = Math.max(0, 1 - Math.hypot((Math.abs(u) - 0.6) * 2.4, v * 1.2));
      return Math.max(0.1 * H, H * Math.min(1, ala * 1.8) * (u < 0 ? 1 : 0.85)) + n;
    }
    case "arco": {
      // Two pillars joined over a gap of water (the arch: under it the sea).
      if (Math.abs(u) < 0.25) return undefined;
      const pilar = Math.max(0, 1 - Math.hypot((Math.abs(u) - 0.62) * 2.6, v));
      return Math.max(0.15 * H, H * Math.min(1, pilar * 1.7) * (u > 0 ? 1 : 0.8)) + n;
    }
    case "esculpido": {
      // A long ridge of slanted blades (the photo's grooved blue berg): highest left of centre.
      const lomo = Math.max(0, 1 - Math.abs(v) * 1.1) * (1 - 0.35 * Math.abs(u + 0.15));
      const vetas = 0.12 * Math.abs(Math.sin(u * 14 + v * 4));
      return Math.max(0.1 * H, H * (lomo - vetas)) + n;
    }
  }
}

/** The arch's span (its top under which the sea passes), for the art: height of its underside, m. */
export const ARCO_LUZ = (b: Iceberg): number => b.alto * 0.42;

export function icebergEn(x: number, z: number): Iceberg | undefined {
  for (const b of BERGS) if (Math.hypot(x - b.x, z - b.z) < b.ancho * 0.65 && alturaIceberg(b, x, z) !== undefined) return b;
  return undefined;
}

/** Under the water round each berg: its turquoise ram (spur), 1,4× its outline, ~3 m deep. */
export function espolonEn(x: number, z: number): number | undefined {
  for (const b of BERGS) {
    if (Math.hypot(x - b.x, z - b.z) > b.ancho) continue;
    if (local(b, x, z).rho < 1.35) return -2.5 - 1.5 * ruido(x * 0.2, z * 0.2);
  }
  return undefined;
}

// ── Juntos ───────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Land (cliff, glacier cap, spit), if any, m. */
export function tierraEn(x: number, z: number): number | undefined {
  return alkefjellet(x, z) ?? glaciar(x, z) ?? torellneset(x, z);
}

export interface Opciones {
  readonly charcasLiquidas: boolean;
  /** Spring: the seals' birth lairs stand over their holes (the bear's den is there all year: a drift). */
  readonly guaridas?: boolean;
}

/** The seals' holes and lairs on the pack: the hole's water (undefined) or the cone's / lair's height over the ice. */
function respiradero(x: number, z: number, o: Opciones): number | null | undefined {
  for (const r of respiraderos()) {
    const d = Math.hypot(x - r.x, z - r.z);
    if (d > LAIR.radio) continue;
    if (d < HUECO_M) return null;
    if (o.guaridas && guaridasFoca().includes(r)) return LAIR.alto * (1 - (d / LAIR.radio) ** 2);
    if (d < CONO_M) return 0.25 * (1 - (d - HUECO_M) / (CONO_M - HUECO_M));
  }
  return undefined;
}

/** The floor under a point: land, ice or the sea bed (undefined: outside the piece). */
export function suelo(x: number, z: number, o: Opciones): number | undefined {
  if (Math.abs(x) > MEDIO - 2 || Math.abs(z) > MEDIO - 2) return undefined;
  const t = tierraEn(x, z);
  if (t !== undefined && t > -1.5) {
    // The bear's den: inside it, its floor; elsewhere the drift over the talus.
    if (enGuaridaOso(x, z)) return t;
    return t + alturaVentisquero(x, z);
  }
  for (const b of BERGS) {
    if (Math.hypot(x - b.x, z - b.z) > b.ancho * 0.65) continue;
    const h = alturaIceberg(b, x, z);
    if (h !== undefined) return h;
  }
  const p = banquisa(x, z, o.charcasLiquidas);
  if (p !== undefined) {
    const r = respiradero(x, z, o);
    // Through a breathing hole the sea (she can drop in, and climb out: escena-propia.ts SALIR_AGUA_M).
    if (r === null) return HINLOPEN.fondoM;
    return p + (r ?? 0);
  }
  const f = tempanoEn(x, z);
  if (f) return f.bordo;
  return t ?? espolonEn(x, z) ?? HINLOPEN.fondoM;
}

/** The water's surface over a point (the sea at 0; a liquid melt pond at its own level), undefined over dry land. */
export function agua(x: number, z: number, o: Opciones): number | undefined {
  if (o.charcasLiquidas && enCharca(x, z)) return 0.4;
  const t = tierraEn(x, z);
  if (t !== undefined && t > 0) return undefined;
  return 0;
}

/** What kind of place a point is (for the fauna's habitats and the corner line). */
export type Lugar = "mar" | "tempano" | "banquisa" | "iceberg" | "acantilado" | "pedrera" | "glaciar" | "playa";
export function lugar(x: number, z: number): Lugar {
  if (alkefjellet(x, z) !== undefined) return bordeAlkefjellet(z) - x < PEDRERA_M ? "pedrera" : "acantilado";
  if (glaciar(x, z) !== undefined) return "glaciar";
  const t = torellneset(x, z);
  if (t !== undefined && t > 0) return "playa";
  if (icebergEn(x, z)) return "iceberg";
  if (enBanquisa(x, z)) return "banquisa";
  if (tempanoEn(x, z)) return "tempano";
  return "mar";
}

/** Indoors: the roof over a point (the bear's den), so her flight stops under it. */
export function techo(x: number, z: number): number | undefined {
  if (!enGuaridaOso(x, z)) return undefined;
  const t = tierraEn(x, z);
  return t === undefined ? undefined : t + techoGuaridaOso(x, z);
}
