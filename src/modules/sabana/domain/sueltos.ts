import { TURISMO, ocupado } from "@modules/transporte/data/santuarios";
import { EMPLAZAMIENTOS, LLEGADA, SAB_MAP } from "../data/sab-map";
import { ESPECIES, type Arboles, type Especie } from "./flora";
import { HABITATS } from "./habitats";
import { CANAL, alturaEn, mascaraEn, pendienteEn, type Horneado } from "./horneado";
import { h01 } from "./ruido";

/**
 * LO SUELTO DE LA LLANURA DE LA SABANA NUEVA: los termiteros (el dossier los pide en los hábitats FAU-014 … 020: aves,
 * reptiles, insectos y facóqueros los usan) y los troncos que los elefantes tumban. Puro y siempre igual: de aquí salen
 * lo que se dibuja (adapters/three/sabana-detalle.ts) y lo que se pisa, como las rocas (rocas.ts): un tronco fino se
 * salta de un paso, uno grueso o un termitero se rodean, y desde el aire se posa encima.
 */
export const TERMITERO = {
  /** Height of a grown mound, m (real size; in the game, doubled like all that lives). */
  alto: [1.2, 3.2],
  /** The usual one, m. */
  tipico: 2.1,
  /** Its base's diameter over its height. */
  base: 2.4 / 2.1,
  fuente:
    "Según PubMed: «How the thermal environment shapes the structure of termite mounds», R. Soc. Open Sci. 2020 (https://doi.org/10.1098/rsos.191332): los de Macrotermes michaelseni miden unos 2,1 m de alto y 2,4 m de base, un cono con una aguja encima (estudio de J. S. Turner, Namibia)",
  etiqueta: "real",
  /** One candidate in each square of this side, m: one mound in 4 ha of pasture at most. */
  celda: 200,
  densidad:
    "Real: de 1 a 4 termiteros de más de 1 m por hectárea en casi toda Uganda (Pomeroy 1977, https://www.britishecologicalsociety.org/applied-ecology-resources/document/19771935695/). Nuestro: uno cada 4 ha como mucho; al doble de talla cada uno ocupa cuatro veces su suelo, y son menos por rendimiento",
} as const;

export const TRONCO_CAIDO = {
  /** Which trees leave a trunk on the ground (ids of flora.ts ESPECIES). */
  caen: ["acacia", "ribera", "montano", "palmera"] as readonly Especie["id"][],
  /** One fallen trunk for every this many standing trees of those kinds. */
  unoDe: 12,
  /** No longer than this, m (a longer one breaks as it falls). */
  largoMax: 12,
  /** How much of its radius its axis lies over the ground at its thick end (it has sunk a little). */
  sobre: 0.8,
  /** Its girth along itself, from its foot (−0,5) to its thin end (0,5), as shares of its radius: it lies on its underside. */
  anillos: [
    [-0.5, 1],
    [-0.45, 0.86],
    [-0.1, 0.8],
    [0.24, 0.7],
    [0.5, 0.58],
  ] as readonly (readonly [number, number])[],
  /**
   * How far across it (in radii of that point) it is stepped on. Its flank is a step: one whose flank is taller than
   * she can step stops her, however slowly she comes; a thinner one she steps onto.
   */
  pisa: 0.8,
  fuente:
    "Morrison, Holdo y Anderson 2016, «Elephant damage, not fire or rainfall, explains mortality of overstorey trees in Serengeti», J. Ecol. (datos: https://datadryad.org/dataset/doi:10.5061/dryad.sp72p): los elefantes matan cerca del 6 % de los árboles adultos al año (https://eco.confex.com/eco/2014/webprogram/Paper49240.html), tumbándolos o descortezándolos",
  etiqueta: "real",
  cuantos: "Nuestro: un tronco en el suelo por cada 12 árboles en pie (año y medio de los que mueren), junto a uno de su especie",
} as const;

export interface Termitero {
  readonly tipo: "termitero";
  readonly x: number;
  readonly z: number;
  /** Its base's radius and its height in the game (already doubled), m. */
  readonly radio: number;
  readonly alto: number;
  readonly giro: number;
  /** Lighter or darker, about 1. */
  readonly tono: number;
  readonly forma: number;
}

export interface Tronco {
  readonly tipo: "tronco";
  /** Its middle. */
  readonly x: number;
  readonly z: number;
  readonly largo: number;
  readonly radio: number;
  /** Which way its length lies: along (cos, sin) of this, east towards south. */
  readonly giro: number;
  readonly tono: number;
  readonly forma: number;
}

export type Suelto = Termitero | Tronco;

/** Circles (the standing trunks, the mounds) by squares, to ask which come near a stretch. */
class Circulos {
  private readonly celdas = new Map<number, number[]>();
  private readonly c: number[] = [];
  private mayor = 0;
  constructor(private readonly lado: number) {}
  pon(x: number, z: number, r: number): void {
    const k = clave(Math.floor(x / this.lado), Math.floor(z / this.lado));
    const l = this.celdas.get(k);
    if (l) l.push(this.c.length);
    else this.celdas.set(k, [this.c.length]);
    this.c.push(x, z, r);
    this.mayor = Math.max(this.mayor, r);
  }
  /** Does any come within `m` of the stretch from one point to the other? */
  toca(x0: number, z0: number, x1: number, z1: number, m: number): boolean {
    const d = m + this.mayor;
    const ux = x1 - x0;
    const uz = z1 - z0;
    const l2 = ux * ux + uz * uz;
    for (let cz = Math.floor((Math.min(z0, z1) - d) / this.lado); cz <= Math.floor((Math.max(z0, z1) + d) / this.lado); cz++)
      for (let cx = Math.floor((Math.min(x0, x1) - d) / this.lado); cx <= Math.floor((Math.max(x0, x1) + d) / this.lado); cx++)
        for (const i of this.celdas.get(clave(cx, cz)) ?? []) {
          const px = this.c[i]! - x0;
          const pz = this.c[i + 1]! - z0;
          const t = l2 > 0 ? Math.max(0, Math.min(1, (px * ux + pz * uz) / l2)) : 0;
          if (Math.hypot(px - ux * t, pz - uz * t) < this.c[i + 2]! + m) return true;
        }
    return false;
  }
}

/** Every standing trunk, as circles. */
function enPie(a: Arboles): Circulos {
  const c = new Circulos(16);
  for (let i = 0; i < a.n; i++) {
    const r = ESPECIES[a.especie[i]!]!.tronco * a.alto[i]!;
    if (r > 0) c.pon(a.x[i]!, a.z[i]!, r);
  }
  return c;
}

/** How far round a family's home nothing loose lies: its members sit within 13 m of it, and they are big, m. */
const HOGAR_M = 30;
/** How far round where she first stands, m. */
const LLEGADA_M = 12;

/**
 * Kept clear of loose things, whatever the ground is like: the buildings' clearings, where she first stands when the
 * savanna opens, and where each family sits. `r`: how far the thing reaches from the point, m.
 */
export function despejado(x: number, z: number, r: number): boolean {
  if (Math.hypot(x - LLEGADA.x, z - LLEGADA.z) < LLEGADA_M + r) return true;
  for (const e of EMPLAZAMIENTOS) if (Math.hypot(x - e.x, z - e.z) < e.claro + r) return true;
  for (const q of HABITATS) if (Math.hypot(x - q.x, z - q.z) < HOGAR_M + r) return true;
  return ocupado(TURISMO.sabana, x, z, r);
}

/**
 * The loose things of the whole map: the mounds first, then the trunks, which lie clear of them. `libre`: where one
 * may be (not in the water, on a rock or off the map).
 */
export function sueltosDe(h: Horneado, a: Arboles, libre: (x: number, z: number) => boolean): { termiteros: Termitero[]; troncos: Tronco[] } {
  const pie = enPie(a);
  const t = termiteros(h, pie, libre);
  const montes = new Circulos(64);
  for (const q of t) montes.pon(q.x, q.z, q.radio);
  return { termiteros: t, troncos: troncosCaidos(a, h, pie, montes, libre) };
}

/**
 * The termite mounds: one candidate in each square (so they keep their distances, as the big ones really do), where
 * there is pasture: dry, level ground that is not rock, its whole base clear of the trunks and of the water.
 */
function termiteros(h: Horneado, pie: Circulos, libre: (x: number, z: number) => boolean): Termitero[] {
  const out: Termitero[] = [];
  const c = TERMITERO.celda;
  const n = Math.floor((2 * h.medio) / c);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      // In the middle half of its square: two neighbours are never close.
      const x = -h.medio + (i + 0.25 + 0.5 * h01(i, j, 31)) * c;
      const z = -h.medio + (j + 0.25 + 0.5 * h01(i, j, 32)) * c;
      if (mascaraEn(h, x, z, CANAL.humedad) > 0.45 || mascaraEn(h, x, z, CANAL.roca) > 0.3 || pendienteEn(h, x, z, 4) > 0.22 || !libre(x, z)) continue;
      // Most of them about the usual size; one in a while, a tower.
      const u = h01(i, j, 33);
      const real = TERMITERO.alto[0] + (TERMITERO.alto[1] - TERMITERO.alto[0]) * u * u;
      const alto = real * SAB_MAP.escalaVida;
      const radio = (alto * TERMITERO.base * (0.85 + 0.3 * h01(i, j, 34))) / 2;
      // Its whole base, not only its middle: no trunk growing out of it, and none of it in the water or a clearing.
      if (despejado(x, z, radio) || pie.toca(x, z, x, z, radio + 0.5)) continue;
      let cabe = true;
      for (let k = 0; k < 8 && cabe; k++) cabe = libre(x + Math.cos((k * Math.PI) / 4) * radio, z + Math.sin((k * Math.PI) / 4) * radio);
      if (!cabe) continue;
      out.push({ tipo: "termitero", x, z, alto, radio, giro: h01(i, j, 35) * Math.PI * 2, tono: 0.85 + 0.3 * h01(i, j, 36), forma: (i + j * 3) % 3 });
    }
  return out;
}

/**
 * The fallen trunks: beside one tree in every so many of those that shed them, a piece of trunk of its own girth lying
 * any way, clear of the standing trunks, of the mounds and of the water, on ground it can lie on.
 */
function troncosCaidos(a: Arboles, h: Horneado, arboles: Circulos, montes: Circulos, libre: (x: number, z: number) => boolean): Tronco[] {
  const out: Tronco[] = [];
  for (let i = 0; i < a.n; i++) {
    const e = ESPECIES[a.especie[i]!]!;
    if (!TRONCO_CAIDO.caen.includes(e.id) || h01(i, 5, 51) * TRONCO_CAIDO.unoDe > 1) continue;
    const pie = e.tronco * a.alto[i]!;
    const largo = Math.min(TRONCO_CAIDO.largoMax, a.alto[i]! * (0.35 + 0.25 * h01(i, 8, 51)));
    const radio = Math.max(0.12, pie * 0.8);
    const lejos = pie + radio + 2.5 + 6 * h01(i, 7, 51);
    const hacia = h01(i, 6, 51) * Math.PI * 2;
    const x = a.x[i]! + Math.cos(hacia) * lejos;
    const z = a.z[i]! + Math.sin(hacia) * lejos;
    const giro = h01(i, 9, 51) * Math.PI;
    const ux = Math.cos(giro);
    const uz = Math.sin(giro);
    if (Math.max(Math.abs(x), Math.abs(z)) > h.medio - 40 || pendienteEn(h, x, z, 4) > 0.3 || despejado(x, z, largo / 2 + radio)) continue;
    const ax = (ux * largo) / 2;
    const az = (uz * largo) / 2;
    // Not across a standing trunk, however thin (its whole length, with its own girth to spare), nor a mound.
    if (arboles.toca(x - ax, z - az, x + ax, z + az, radio + 0.3) || montes.toca(x - ax, z - az, x + ax, z + az, radio + 0.5)) continue;
    // Nor where nothing may lie: asked every metre of it, and at its two flanks.
    let vale = true;
    const pasos = Math.ceil(largo);
    for (let k = 0; k <= pasos && vale; k++) {
      const px = x - ax + (2 * ax * k) / pasos;
      const pz = z - az + (2 * az * k) / pasos;
      vale = libre(px, pz) && libre(px - uz * radio, pz + ux * radio) && libre(px + uz * radio, pz - ux * radio);
    }
    // Nor bridging a gully or hanging off a bank.
    if (!vale || Math.abs(alturaEn(h, x + (ux * largo) / 2, z + (uz * largo) / 2) - alturaEn(h, x - (ux * largo) / 2, z - (uz * largo) / 2)) > largo * 0.3) continue;
    out.push({ tipo: "tronco", x, z, largo, radio, giro, tono: 0.8 + 0.35 * h01(i, 10, 51), forma: i % 2 });
  }
  return out;
}

/**
 * A mound's height over its foot, as a share of its own, at a share `q` of its radius from its middle: a cone of
 * washed-out earth that she can walk up and, on it, its spire, a thick finger with a round top. The spire's side is a
 * true step (a wall to her however slowly she comes at it; from the air she lands on its top).
 */
export function perfilTermitero(q: number): number {
  if (q >= 1) return 0;
  if (q > AGUJA.radio) return (AGUJA.desde * (1 - q)) / (1 - AGUJA.radio);
  return AGUJA.desde + (1 - AGUJA.desde) * (AGUJA.hombro + (1 - AGUJA.hombro) * Math.sqrt(1 - (q / AGUJA.radio) ** 2));
}
/**
 * The spire: within this share of the base's radius, from this share of the height up; `hombro`: how much of its own
 * height its side stands straight up before its top rounds off.
 */
export const AGUJA = { radio: 0.4, desde: 0.4, hombro: 0.5 } as const;

/** A fallen trunk's girth at a share `s` of its length from its middle (−0,5, its foot … 0,5), as a share of its radius. */
export function gruesoTronco(s: number): number {
  const a = TRONCO_CAIDO.anillos;
  if (s <= a[0]![0]) return a[0]![1];
  for (let k = 1; k < a.length; k++) if (s <= a[k]![0]) return a[k - 1]![1] + ((a[k]![1] - a[k - 1]![1]) * (s - a[k - 1]![0])) / (a[k]![0] - a[k - 1]![0]);
  return a[a.length - 1]![1];
}

/** The loose things laid on the ground: each one's foot height, a log's slope along itself, and which lie over each cell. */
export interface Sueltos {
  readonly lista: readonly Suelto[];
  /** The ground under each one's middle, m. */
  readonly y: Float32Array;
  /** A log's rise per metre along its length (0 for a mound). */
  readonly cuesta: Float32Array;
  readonly celdas: ReadonlyMap<number, readonly number[]>;
}

const CELDA = 8;
const clave = (cx: number, cz: number): number => (cx + 4096) * 8192 + (cz + 4096);

export function ponerSueltos(lista: readonly Suelto[], suelo: (x: number, z: number) => number): Sueltos {
  const y = new Float32Array(lista.length);
  const cuesta = new Float32Array(lista.length);
  const celdas = new Map<number, number[]>();
  lista.forEach((s, i) => {
    let rx = s.radio;
    let rz = s.radio;
    y[i] = suelo(s.x, s.z);
    if (s.tipo === "tronco") {
      const dx = (Math.cos(s.giro) * s.largo) / 2;
      const dz = (Math.sin(s.giro) * s.largo) / 2;
      // It lies on its two ends: its middle is half way between them, whatever the ground does under it.
      const a = suelo(s.x - dx, s.z - dz);
      const b = suelo(s.x + dx, s.z + dz);
      y[i] = (a + b) / 2;
      cuesta[i] = (b - a) / s.largo;
      rx += Math.abs(dx);
      rz += Math.abs(dz);
    }
    for (let cz = Math.floor((s.z - rz) / CELDA); cz <= Math.floor((s.z + rz) / CELDA); cz++)
      for (let cx = Math.floor((s.x - rx) / CELDA); cx <= Math.floor((s.x + rx) / CELDA); cx++) {
        const k = clave(cx, cz);
        const l = celdas.get(k);
        if (l) l.push(i);
        else celdas.set(k, [i]);
      }
  });
  return { lista, y, cuesta, celdas };
}

/** The top of the mound or log over a point, m (the highest, if two cross); undefined: bare ground there. */
export function altoSuelto(r: Sueltos, x: number, z: number): number | undefined {
  const l = r.celdas.get(clave(Math.floor(x / CELDA), Math.floor(z / CELDA)));
  if (!l) return undefined;
  let top: number | undefined;
  for (const i of l) {
    const s = r.lista[i]!;
    const dx = x - s.x;
    const dz = z - s.z;
    let t: number;
    if (s.tipo === "termitero") {
      const q = Math.hypot(dx, dz) / s.radio;
      if (q >= 1) continue;
      t = r.y[i]! + s.alto * perfilTermitero(q);
    } else {
      const ux = Math.cos(s.giro);
      const uz = Math.sin(s.giro);
      const a = dx * ux + dz * uz;
      if (Math.abs(a) > s.largo / 2) continue;
      // As thick as it is there; it lies on its underside, so its thin end's back is lower.
      const g = gruesoTronco(a / s.largo);
      const c = (dx * uz - dz * ux) / (s.radio * g);
      if (Math.abs(c) >= TRONCO_CAIDO.pisa) continue;
      t = r.y[i]! + r.cuesta[i]! * a + s.radio * (TRONCO_CAIDO.sobre - (1 - g) + g * Math.sqrt(1 - c * c));
    }
    if (top === undefined || t > top) top = t;
  }
  return top;
}

/** The side of a square of the grid the grass and the ground read the loose things from, m. */
export const REJILLA_SUELTOS = 16;

/**
 * The loose things for the shaders (the grass does not grow through them, the ground is bare at their foot): a grid of
 * squares over the map, each with the one that lies over it (the first, if two do), as four numbers: its middle (x, z)
 * and, a mound, −1 and its radius; a trunk, its turn and its length in tenths of a metre plus a quarter of its radius.
 * A square with nothing: zeros. `mas`: other round things that bare the ground the same way (the fauna's burrows and
 * cave, refugios.ts), as mounds of their radius; they come first.
 */
export function rejillaSueltos(r: Sueltos, medio: number, mas: readonly { readonly x: number; readonly z: number; readonly radio: number }[] = []): { n: number; datos: Float32Array } {
  const n = Math.ceil((2 * medio) / REJILLA_SUELTOS);
  const datos = new Float32Array(n * n * 4);
  const todos: readonly ({ readonly tipo: "termitero"; readonly x: number; readonly z: number; readonly radio: number } | Tronco)[] = [...mas.map((m) => ({ tipo: "termitero" as const, x: m.x, z: m.z, radio: m.radio })), ...r.lista];
  todos.forEach((s) => {
    // As far as its bare foot reaches (half its radius more).
    const m = s.radio * 1.5;
    const rx = s.tipo === "tronco" ? (Math.abs(Math.cos(s.giro)) * s.largo) / 2 + m : m;
    const rz = s.tipo === "tronco" ? (Math.abs(Math.sin(s.giro)) * s.largo) / 2 + m : m;
    for (let cz = Math.floor((s.z - rz + medio) / REJILLA_SUELTOS); cz <= Math.floor((s.z + rz + medio) / REJILLA_SUELTOS); cz++)
      for (let cx = Math.floor((s.x - rx + medio) / REJILLA_SUELTOS); cx <= Math.floor((s.x + rx + medio) / REJILLA_SUELTOS); cx++) {
        if (cx < 0 || cz < 0 || cx >= n || cz >= n) continue;
        const o = (cz * n + cx) * 4;
        if (datos[o + 3] !== 0) continue;
        datos[o] = s.x;
        datos[o + 1] = s.z;
        datos[o + 2] = s.tipo === "tronco" ? s.giro : -1;
        datos[o + 3] = s.tipo === "tronco" ? Math.round(s.largo * 10) + Math.min(0.99, s.radio / 4) : s.radio;
      }
  });
  return { n, datos };
}
