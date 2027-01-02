import { clamp, fbm, suave } from "./ruido";

/**
 * EL AGUA DE LA SABANA (SAB-MAP-001, lámina 10): el lago central lobulado, el río principal que baja del norte por su
 * oeste, el afluente del norte y la cascada de la cordillera por su este, el desagüe que sale por el sur, los humedales
 * del este y las charcas de temporada. Puro: de aquí salen el cauce que se talla en el relieve (relieve.ts), el agua que
 * se nada (`agua`) y la cinta que se dibuja; una sola verdad.
 *
 * El agua corre por gravedad (dossier: «mantener el flujo por gravedad»): el nivel de cada río se saca del terreno
 * natural bajo su trazado y solo baja.
 */

/** A lake, a marsh or a pan: circles melted together at one water level. */
export interface DefCuerpo {
  readonly id: string;
  readonly nombre: string;
  readonly tipo: "lago" | "humedal" | "charca";
  readonly circulos: readonly (readonly [x: number, z: number, r: number])[];
  /** Its full level, m; undefined: a little under the natural ground at its middle. */
  readonly nivel?: number;
  /** Depth at its middle, m, and how far in from the shore it gets there. */
  readonly hondo: number;
  readonly orilla: number;
  /** How far out its shore reshapes the ground, m. */
  readonly alcance: number;
  /** Dry in the dry season. */
  readonly estacional?: boolean;
  /** Fed all year by its own spring (the lake the Commander of Water makes): the dry season does not lower it. */
  readonly perenne?: boolean;
  /** How much its shore wanders, of what a lake's does (1): a small lake, less. */
  readonly lobulos?: number;
  readonly semilla: number;
}

export interface DefRio {
  readonly id: string;
  readonly nombre: string;
  readonly puntos: readonly (readonly [x: number, z: number])[];
  /** Half-width of the water at full level, m; depth at its middle, m; how far its valley reshapes the ground, m. */
  readonly ancho: number;
  readonly hondo: number;
  readonly vega: number;
  /** Starts at this level (a lake's outlet). */
  readonly inicioNivel?: number;
  /** Ends at this level (a lake), or at the level of this river where it joins it. */
  readonly finNivel?: number;
  readonly desemboca?: string;
  /** Runs only in the rains. */
  readonly estacional?: boolean;
  /** Born at once (the pool under the waterfall): its valley opens over its first 150 m. */
  readonly nace?: boolean;
  /** Begins as a spring: thin at its start. */
  readonly manantial?: boolean;
  readonly semilla: number;
}

export const NIVEL_LAGO = 16;
/**
 * The lake of the Commander of Water (BIO-001-A, 150 m tall, roots 125 m across): made by the water of its river-fruits,
 * so it never goes down; as deep as the cage of roots under its core, that stands on the bed (46.5 m).
 */
export const NIVEL_COMANDANTE = 18;
export const HONDO_COMANDANTE = 47;

export const CUERPOS: readonly DefCuerpo[] = [
  {
    id: "lago",
    nombre: "El lago central",
    tipo: "lago",
    circulos: [
      [-350, 550, 620],
      [-1050, 500, 380],
      [350, 350, 430],
      [-150, 1150, 360],
      [700, 600, 260],
      [-700, 950, 300],
    ],
    nivel: NIVEL_LAGO,
    hondo: 7,
    orilla: 260,
    alcance: 260,
    semilla: 101,
  },
  {
    id: "lago-comandante",
    nombre: "El lago del Comandante",
    tipo: "lago",
    circulos: [[-150, -420, 215]],
    nivel: NIVEL_COMANDANTE,
    hondo: HONDO_COMANDANTE,
    orilla: 118,
    alcance: 85,
    perenne: true,
    lobulos: 0.3,
    semilla: 109,
  },
  { id: "humedal-norte", nombre: "Los humedales del este (norte)", tipo: "humedal", circulos: [[2600, -450, 150], [2830, -300, 110], [2420, -260, 95], [2700, -700, 90], [2950, -560, 70], [2500, -640, 80], [2240, -420, 60], [2760, -80, 75]], hondo: 0.9, orilla: 70, alcance: 150, semilla: 102 },
  { id: "humedal-sur", nombre: "Los humedales del este (sur)", tipo: "humedal", circulos: [[2500, 1550, 150], [2760, 1700, 105], [2330, 1760, 90], [2620, 1340, 85], [2880, 1500, 70], [2420, 1960, 75], [2180, 1600, 60], [2700, 1950, 70]], hondo: 0.9, orilla: 70, alcance: 150, semilla: 103 },
  { id: "charca-oeste", nombre: "La charca del oeste", tipo: "charca", circulos: [[-3050, 500, 85], [-2960, 560, 60]], hondo: 0.7, orilla: 50, alcance: 90, estacional: true, semilla: 104 },
  { id: "charca-sur", nombre: "La charca del sur", tipo: "charca", circulos: [[1100, 3350, 95], [1190, 3290, 60]], hondo: 0.7, orilla: 55, alcance: 90, estacional: true, semilla: 105 },
  { id: "charca-llanura", nombre: "La charca de la llanura", tipo: "charca", circulos: [[450, -1900, 70]], hondo: 0.6, orilla: 45, alcance: 80, estacional: true, semilla: 106 },
  { id: "charca-sureste", nombre: "La charca del sureste", tipo: "charca", circulos: [[2050, 2950, 80], [1980, 3010, 55]], hondo: 0.7, orilla: 50, alcance: 90, estacional: true, semilla: 107 },
  { id: "charca-suroeste", nombre: "La charca del suroeste", tipo: "charca", circulos: [[-1900, 1650, 75]], hondo: 0.6, orilla: 45, alcance: 80, estacional: true, semilla: 108 },
];

/** Where the cordillera's stream leaves its hanging valley: from the valley's middle towards the plain (relieve.ts finds the lip). */
export const CASCADA = { desde: [2330, -2720] as const, hacia: [1700, -2140] as const };

/** The rivers but the waterfall's two (those need the cliff: `riosDe`). Order: a river comes after the one it joins. */
const RIOS_FIJOS: readonly DefRio[] = [
  {
    id: "principal",
    nombre: "El río principal",
    puntos: [[-1500, -5400], [-1550, -4000], [-1620, -3350], [-1250, -2750], [-1450, -2050], [-1150, -1400], [-1600, -750], [-1750, -100], [-1500, 320], [-1290, 450]],
    ancho: 13,
    hondo: 2.4,
    vega: 190,
    finNivel: NIVEL_LAGO,
    semilla: 201,
  },
  {
    id: "desague",
    nombre: "El desagüe del sur",
    puntos: [[-140, 1400], [-100, 1520], [350, 1950], [-50, 2450], [-550, 2800], [-300, 3300], [-500, 3700], [-450, 4000], [-520, 5400]],
    ancho: 15,
    hondo: 2.6,
    vega: 200,
    inicioNivel: NIVEL_LAGO,
    semilla: 202,
  },
  {
    id: "arroyo-comandante",
    nombre: "El arroyo del Comandante",
    puntos: [[-140, -232], [-190, -170], [-140, -100], [-170, -40], [-190, 40]],
    ancho: 5,
    hondo: 1.2,
    vega: 50,
    inicioNivel: NIVEL_COMANDANTE,
    finNivel: NIVEL_LAGO,
    semilla: 207,
  },
  {
    id: "arroyo-este",
    nombre: "El arroyo de los humedales",
    puntos: [[2820, -1420], [2900, -1050], [2700, -800], [2620, -520], [2800, -150], [2690, 250], [2850, 600], [2600, 950], [2680, 1250], [2520, 1480]],
    ancho: 3.2,
    hondo: 0.9,
    vega: 60,
    estacional: true,
    manantial: true,
    semilla: 203,
  },
];

export interface Rio {
  readonly def: DefRio;
  /** Samples along it, every ~10 m: place, water level at full, half-width, distance from its start. */
  readonly x: Float32Array;
  readonly z: Float32Array;
  readonly nivel: Float32Array;
  readonly ancho: Float32Array;
  readonly s: Float32Array;
  /** How far its valley reshapes the ground at each sample, m. */
  readonly vega: Float32Array;
}

/** How wide the bank is from the water's edge to its top, m, and how high the top stands over the full water. */
export const RIBERA = 7;
export const ALTO_RIBERA = 0.6;

const PASO = 10;

function catmull(p: readonly (readonly [number, number])[], paso: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)]!;
    const b = p[i]!;
    const c = p[i + 1]!;
    const d = p[Math.min(p.length - 1, i + 2)]!;
    const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / paso));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 * (2 * b[0] + (-a[0] + c[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (-a[0] + 3 * b[0] - 3 * c[0] + d[0]) * t3),
        0.5 * (2 * b[1] + (-a[1] + c[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (-a[1] + 3 * b[1] - 3 * c[1] + d[1]) * t3),
      ]);
    }
  }
  out.push([p[p.length - 1]![0], p[p.length - 1]![1]]);
  return out;
}

function trazar(def: DefRio, natural: (x: number, z: number) => number, hechos: readonly Rio[]): Rio {
  // Its line: the plate's stroke, with the small meanders a hand-drawn stroke does not have (none at its two ends).
  const base = catmull(def.puntos, PASO);
  const n = base.length;
  const x = new Float32Array(n);
  const z = new Float32Array(n);
  const s = new Float32Array(n);
  const ancho = new Float32Array(n);
  const mea = clamp(def.ancho * 2.2, 14, 26);
  for (let i = 0; i < n; i++) {
    const a = base[Math.max(0, i - 1)]!;
    const b = base[Math.min(n - 1, i + 1)]!;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const k = Math.min(1, i / 12, (n - 1 - i) / 12);
    const o = mea * k * fbm(i * PASO * 0.0042, def.semilla * 1.7, 2, def.semilla);
    x[i] = base[i]![0] - ((b[1] - a[1]) / l) * o;
    z[i] = base[i]![1] + ((b[0] - a[0]) / l) * o;
    ancho[i] = def.ancho * (1 + 0.3 * fbm(i * PASO * 0.006, 3.3, 2, def.semilla + 5));
  }
  for (let i = 1; i < n; i++) s[i] = s[i - 1]! + Math.hypot(x[i]! - x[i - 1]!, z[i]! - z[i - 1]!);
  if (def.manantial) for (let i = 0; i < n; i++) ancho[i]! *= suave(-70, 160, s[i]!);
  const vega = new Float32Array(n);
  for (let i = 0; i < n; i++) vega[i] = def.nace ? Math.max(6, def.vega * suave(0, 150, s[i]!)) : def.vega;
  // Its level: under the natural ground along it (averaged over ~50 m: a pebble is not a dam), and only ever down.
  const crudo = new Float32Array(n);
  for (let i = 0; i < n; i++) crudo[i] = natural(x[i]!, z[i]!);
  const corte = 1.1 + def.hondo * 0.35;
  const nivel = new Float32Array(n);
  const med = (i: number): number => {
    let t = 0;
    let c = 0;
    for (let k = Math.max(0, i - 2); k <= Math.min(n - 1, i + 2); k++) {
      t += crudo[k]!;
      c++;
    }
    return t / c - corte;
  };
  let fin = def.finNivel;
  if (def.desemboca) {
    const r = hechos.find((q) => q.def.id === def.desemboca);
    if (r) {
      let mejor = Infinity;
      for (let i = 0; i < r.x.length; i++) {
        const d = Math.hypot(r.x[i]! - x[n - 1]!, r.z[i]! - z[n - 1]!);
        if (d < mejor) {
          mejor = d;
          fin = r.nivel[i]!;
        }
      }
    }
  }
  nivel[0] = def.inicioNivel ?? med(0);
  for (let i = 1; i < n; i++) nivel[i] = Math.min(nivel[i - 1]! - 0.0004 * (s[i]! - s[i - 1]!), med(i));
  if (fin !== undefined) {
    const largo = s[n - 1]!;
    for (let i = 0; i < n; i++) {
      const queda = largo - s[i]!;
      // Down to its end in time (a last run of rapids at most), and never under it.
      nivel[i] = Math.max(Math.min(nivel[i]!, fin + 0.02 * queda), fin + 0.0003 * queda);
    }
  }
  return { def, x, z, nivel, ancho, s, vega };
}

/** What a point has of the rivers about it: what the ground does (valley floor and channel) and the water over it. */
export interface CercaRio {
  /** 0 … 1: how much the ground is the valley floor `vega` here. */
  peso: number;
  vega: number;
  /** How deep the channel cuts under the valley floor here, m. */
  cauce: number;
  /** The nearest river: distance to its line, its level at full, its half-width; undefined: none within reach. */
  d: number;
  nivel: number;
  ancho: number;
  rio: Rio | undefined;
}

/** The water there is near a point, whatever the ground's height: its level at full and how the season moves it. */
export interface NivelCerca {
  readonly nivel: number;
  /** How much of the season's `bajaLago` it drops (the lake all of it, a marsh half, a pan none). */
  readonly kLago: number;
  /** How much of the season's `bajaRio` it drops (a river, by its depth). */
  readonly kRio: number;
  /** It holds water only when the pans do. */
  readonly estacional: boolean;
}

/** The water's top by a level near it and a season (what `agua` gives where the ground is under it). */
export function nivelEn(n: NivelCerca, e?: { readonly bajaLago: number; readonly bajaRio: number; readonly charcas: boolean }): number | undefined {
  if (n.estacional && e && !e.charcas) return undefined;
  return n.nivel - (e ? e.bajaLago * n.kLago + e.bajaRio * n.kRio : 0);
}

export interface Hidro {
  readonly rios: readonly Rio[];
  readonly cuerpos: readonly (DefCuerpo & { readonly nivel: number })[];
  /** Signed distance to a body's shore at full level, m (negative: inside), warped into lobes. */
  sdf(c: DefCuerpo, x: number, z: number): number;
  cercaRio(x: number, z: number, out: CercaRio): CercaRio;
  /** The ground with its water bodies and rivers cut into it. */
  tallar(x: number, z: number, natural: number): number;
  /** The water's top over a point whose ground is `suelo`, or undefined. `seca`: the dry season's levels. */
  agua(x: number, z: number, suelo: number, estacion?: { readonly bajaLago: number; readonly bajaRio: number; readonly charcas: boolean }): number | undefined;
  /** 0 … 1: how wet the ground is here by its nearness to water (the green of the banks). */
  humedad(x: number, z: number): number;
  /**
   * The water within `margen` m of a point (of a still water's shore, of a river's edge), whatever the ground there:
   * what wets the shore. `estacional`: of the waters that hold only in the rains, or of those that hold all year;
   * the highest, if more than one. A river reaches no farther than its own valley (22 m at least).
   */
  nivelCerca(x: number, z: number, margen: number, estacional: boolean): NivelCerca | undefined;
  /** Both at once (one look at the waters instead of two): the year-round water near, and the rains' own. */
  nivelesCerca(x: number, z: number, margen: number): { readonly fija: NivelCerca | undefined; readonly temporal: NivelCerca | undefined };
}

const smin = (a: number, b: number, k: number): number => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

/** How much of the season's drop of the lake a body takes: a lake all of it, a marsh half, a pan or a perennial lake none. */
export const bajaCon = (c: DefCuerpo): number => (c.perenne ? 0 : c.tipo === "lago" ? 1 : c.tipo === "humedal" ? 0.5 : 0);

const CELDA = 80;

export function crearHidro(natural: (x: number, z: number) => number, rios: readonly DefRio[]): Hidro {
  const hechos: Rio[] = [];
  for (const def of rios) hechos.push(trazar(def, natural, hechos));
  const cuerpos = CUERPOS.map((c) => {
    let nivel = c.nivel;
    if (nivel === undefined) {
      nivel = Infinity;
      for (const [x, z] of c.circulos) nivel = Math.min(nivel, natural(x, z));
      nivel -= 0.5;
      // A stream runs through it: it stands at the stream's level there.
      const [mx, mz, mr] = c.circulos[0]!;
      let cerca = mr;
      for (const r of hechos)
        for (let i = 0; i < r.x.length; i++) {
          const d = Math.hypot(r.x[i]! - mx, r.z[i]! - mz);
          if (d < cerca) {
            cerca = d;
            nivel = r.nivel[i]!;
          }
        }
    }
    let x0 = Infinity;
    let x1 = -Infinity;
    let z0 = Infinity;
    let z1 = -Infinity;
    for (const [x, z, r] of c.circulos) {
      x0 = Math.min(x0, x - r);
      x1 = Math.max(x1, x + r);
      z0 = Math.min(z0, z - r);
      z1 = Math.max(z1, z + r);
    }
    const m = c.alcance + 120;
    return { ...c, nivel, caja: [x0 - m, x1 + m, z0 - m, z1 + m] as const };
  });

  function sdf(c: DefCuerpo, x: number, z: number): number {
    let d = Infinity;
    const k = c.tipo === "lago" ? 150 : 50;
    for (const [cx, cz, r] of c.circulos) d = d === Infinity ? Math.hypot(x - cx, z - cz) - r : smin(d, Math.hypot(x - cx, z - cz) - r, k);
    const l = c.lobulos ?? 1;
    if (c.tipo === "lago") return d + l * (85 * fbm(x / 600, z / 600, 3, c.semilla) + 22 * fbm(x / 120, z / 120, 2, c.semilla + 1));
    return d + 38 * fbm(x / 230, z / 230, 3, c.semilla) + 10 * fbm(x / 60, z / 60, 2, c.semilla + 1);
  }

  // --- The rivers' index: per cell of 80 m, the stretches within reach of it. ---
  const alcanceMax = Math.max(...hechos.map((r) => r.def.ancho * 1.4 + RIBERA + 15 + r.def.vega)) + 4;
  let ix0 = Infinity;
  let ix1 = -Infinity;
  let iz0 = Infinity;
  let iz1 = -Infinity;
  for (const r of hechos)
    for (let i = 0; i < r.x.length; i++) {
      ix0 = Math.min(ix0, r.x[i]!);
      ix1 = Math.max(ix1, r.x[i]!);
      iz0 = Math.min(iz0, r.z[i]!);
      iz1 = Math.max(iz1, r.z[i]!);
    }
  ix0 -= alcanceMax + CELDA;
  iz0 -= alcanceMax + CELDA;
  const nx = Math.ceil((ix1 + alcanceMax + CELDA - ix0) / CELDA);
  const nz = Math.ceil((iz1 + alcanceMax + CELDA - iz0) / CELDA);
  const listas: number[][] = new Array(nx * nz);
  hechos.forEach((r, ri) => {
    const reach = r.def.ancho * 1.4 + RIBERA + 15 + r.def.vega + 4 + CELDA * 0.71;
    for (let i = 0; i < r.x.length - 1; i++) {
      const ax = r.x[i]!;
      const az = r.z[i]!;
      const bx = r.x[i + 1]!;
      const bz = r.z[i + 1]!;
      const c0 = Math.floor((Math.min(ax, bx) - reach - ix0) / CELDA);
      const c1 = Math.floor((Math.max(ax, bx) + reach - ix0) / CELDA);
      const f0 = Math.floor((Math.min(az, bz) - reach - iz0) / CELDA);
      const f1 = Math.floor((Math.max(az, bz) + reach - iz0) / CELDA);
      for (let f = Math.max(0, f0); f <= Math.min(nz - 1, f1); f++)
        for (let c = Math.max(0, c0); c <= Math.min(nx - 1, c1); c++) {
          const px = ix0 + (c + 0.5) * CELDA;
          const pz = iz0 + (f + 0.5) * CELDA;
          const vx = bx - ax;
          const vz = bz - az;
          const t = clamp(((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz || 1), 0, 1);
          if (Math.hypot(px - ax - vx * t, pz - az - vz * t) > reach) continue;
          (listas[f * nx + c] ??= []).push(ri * 65536 + i);
        }
    }
  });

  function cercaRio(x: number, z: number, out: CercaRio): CercaRio {
    out.peso = 0;
    out.vega = 0;
    out.cauce = 0;
    out.d = Infinity;
    out.nivel = 0;
    out.ancho = 0;
    out.rio = undefined;
    const c = Math.floor((x - ix0) / CELDA);
    const f = Math.floor((z - iz0) / CELDA);
    if (c < 0 || f < 0 || c >= nx || f >= nz) return out;
    const l = listas[f * nx + c];
    if (!l) return out;
    let suma = 0;
    let pesos = 0;
    for (let k = 0; k < l.length; k++) {
      const r = hechos[l[k]! >> 16]!;
      const i = l[k]! & 65535;
      const ax = r.x[i]!;
      const az = r.z[i]!;
      const vx = r.x[i + 1]! - ax;
      const vz = r.z[i + 1]! - az;
      const t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1);
      const d = Math.hypot(x - ax - vx * t, z - az - vz * t);
      const hw = r.ancho[i]! + (r.ancho[i + 1]! - r.ancho[i]!) * t;
      const borde = hw + RIBERA;
      const vega = r.vega[i]! + (r.vega[i + 1]! - r.vega[i]!) * t;
      if (d > borde + 15 + vega) continue;
      const niv = r.nivel[i]! + (r.nivel[i + 1]! - r.nivel[i]!) * t;
      const w = suave(borde + 15 + vega, borde + 15, d);
      // Each stretch weighs by its nearness too: on a steep stream the valley floor is the nearest stretch's, not the mean of a long run.
      const cerca = d * d + 25;
      const w4 = (w * w * w * w) / (cerca * cerca);
      suma += w4 * (niv + ALTO_RIBERA + 0.012 * Math.max(0, d - borde));
      pesos += w4;
      if (w > out.peso) out.peso = w;
      // The channel: a bowl under the water's edge, and the bank up from the edge to its top.
      const q = d / hw;
      const cauce = d < hw ? ALTO_RIBERA + r.def.hondo * Math.min(1, hw / r.def.ancho) * (1 - q * q) : d < borde ? ALTO_RIBERA * (1 - suave(hw, borde, d)) : 0;
      if (cauce > out.cauce) out.cauce = cauce;
      if (d < out.d) {
        out.d = d;
        out.nivel = niv;
        out.ancho = hw;
        out.rio = r;
      }
    }
    if (pesos > 0) out.vega = suma / pesos;
    return out;
  }

  const tmp: CercaRio = { peso: 0, vega: 0, cauce: 0, d: Infinity, nivel: 0, ancho: 0, rio: undefined };

  function tallar(x: number, z: number, natural: number): number {
    let h = natural;
    let sdLago = Infinity;
    for (const c of cuerpos) {
      if (x < c.caja[0] || x > c.caja[1] || z < c.caja[2] || z > c.caja[3]) continue;
      const sd = sdf(c, x, z);
      if (sd < sdLago) sdLago = sd;
      if (sd >= c.alcance) continue;
      if (sd <= 0) h = c.nivel - c.hondo * Math.pow(suave(0, c.orilla, -sd), 0.8);
      else h += (c.nivel + 0.03 * sd + 0.00012 * sd * sd - h) * suave(c.alcance, 0, sd);
    }
    const r = cercaRio(x, z, tmp);
    if (r.peso > 0 || r.cauce > 0) {
      // Inside a lake or a marsh a river has no valley of its own (only its channel deepens the bed at its mouth).
      const w = r.peso * suave(-40, 15, sdLago);
      h += (r.vega - h) * w;
      h -= r.cauce * suave(-90, -20, sdLago);
    }
    return h;
  }

  function agua(x: number, z: number, suelo: number, e?: { readonly bajaLago: number; readonly bajaRio: number; readonly charcas: boolean }): number | undefined {
    let top: number | undefined;
    for (const c of cuerpos) {
      if (x < c.caja[0] || x > c.caja[1] || z < c.caja[2] || z > c.caja[3]) continue;
      if (c.estacional && e && !e.charcas) continue;
      const niv = c.nivel - (e ? e.bajaLago * bajaCon(c) : 0);
      if (suelo >= niv || sdf(c, x, z) > MARGEN_AGUA) continue;
      if (top === undefined || niv > top) top = niv;
    }
    const r = cercaRio(x, z, tmp);
    if (r.rio && r.d < r.ancho + RIBERA && !(r.rio.def.estacional && e && !e.charcas)) {
      const niv = r.nivel - (e ? e.bajaRio * Math.min(1, r.rio.def.hondo / 2) : 0);
      if (suelo < niv && (top === undefined || niv > top)) top = niv;
    }
    return top;
  }

  function humedad(x: number, z: number): number {
    let m = 0;
    for (const c of cuerpos) {
      if (x < c.caja[0] - 200 || x > c.caja[1] + 200 || z < c.caja[2] - 200 || z > c.caja[3] + 200) continue;
      const sd = sdf(c, x, z);
      const k = c.tipo === "lago" ? suave(230, 10, sd) : c.tipo === "humedal" ? suave(170, 0, sd) : 0.6 * suave(90, 0, sd);
      if (k > m) m = k;
    }
    const r = cercaRio(x, z, tmp);
    if (r.rio) {
      const k = (r.rio.def.estacional ? 0.6 : 1) * suave(r.ancho + 30 + r.rio.def.vega * 0.75, r.ancho + 20, r.d);
      if (k > m) m = k;
    }
    return m;
  }

  function nivelesCerca(x: number, z: number, margen: number): { fija: NivelCerca | undefined; temporal: NivelCerca | undefined } {
    let fija: NivelCerca | undefined;
    let temporal: NivelCerca | undefined;
    for (const c of cuerpos) {
      if (x < c.caja[0] || x > c.caja[1] || z < c.caja[2] || z > c.caja[3]) continue;
      const antes = c.estacional ? temporal : fija;
      if ((antes && c.nivel <= antes.nivel) || sdf(c, x, z) > margen) continue;
      const n = { nivel: c.nivel, kLago: bajaCon(c), kRio: 0, estacional: !!c.estacional };
      if (c.estacional) temporal = n;
      else fija = n;
    }
    const r = cercaRio(x, z, tmp);
    if (r.rio && r.d < r.ancho + margen) {
      const antes = r.rio.def.estacional ? temporal : fija;
      if (!antes || r.nivel > antes.nivel) {
        const n = { nivel: r.nivel, kLago: 0, kRio: Math.min(1, r.rio.def.hondo / 2), estacional: !!r.rio.def.estacional };
        if (r.rio.def.estacional) temporal = n;
        else fija = n;
      }
    }
    return { fija, temporal };
  }
  const nivelCerca = (x: number, z: number, margen: number, estacional: boolean): NivelCerca | undefined => nivelesCerca(x, z, margen)[estacional ? "temporal" : "fija"];

  return { rios: hechos, cuerpos, sdf, cercaRio, tallar, agua, humedad, nivelCerca, nivelesCerca };
}

/** How far past a body's shore at full level its water is still drawn and swum (the ground there stands over it). */
export const MARGEN_AGUA = 30;

/**
 * The rivers with the waterfall's two: the stream of the hanging valley down to the lip of its cliff, and the river from
 * the pool at the cliff's foot to the lake, with the north tributary joining it.
 */
export function riosDe(labio: readonly [number, number], poza: readonly [number, number]): readonly DefRio[] {
  return [
    ...RIOS_FIJOS,
    {
      id: "cascada",
      nombre: "El río de la cascada",
      puntos: [poza, [1500, -2000], [1000, -1500], [700, -900], [950, -300], [800, 150], [560, 330]],
      ancho: 9,
      hondo: 2,
      vega: 150,
      nace: true,
      finNivel: NIVEL_LAGO,
      semilla: 204,
    },
    {
      id: "afluente-norte",
      nombre: "El afluente del norte",
      puntos: [[900, -5400], [1000, -4000], [700, -3300], [1150, -2700], [850, -2100], [1000, -1500]],
      ancho: 7,
      hondo: 1.7,
      vega: 130,
      desemboca: "cascada",
      semilla: 205,
    },
    {
      id: "arroyo-alto",
      nombre: "El arroyo del valle colgado",
      puntos: [[2590, -2960], [2500, -2870], [2470, -2770], [CASCADA.desde[0], CASCADA.desde[1]], [(CASCADA.desde[0] + labio[0]) / 2 + 22, (CASCADA.desde[1] + labio[1]) / 2 + 14], labio],
      ancho: 3,
      hondo: 0.8,
      vega: 26,
      manantial: true,
      semilla: 206,
    },
  ];
}
