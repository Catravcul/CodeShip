import { EMPLAZAMIENTOS } from "../data/sab-map";
import { CASCADA, crearHidro, riosDe, RIBERA, type CercaRio, type Hidro } from "./hidro";
import { clamp, crestas, fbm, suave } from "./ruido";

/**
 * EL RELIEVE DE LA SABANA (SAB-MAP-001, lámina 07 «relieve desnudo»): las mesetas semiáridas escalonadas del noroeste,
 * la cordillera principal del noreste con su valle colgado y su cascada en la falda oeste, el valle central de sabana
 * abierta con el lago, las colinas de la periferia (oeste, suroeste, sureste y este), los refugios rocosos y, tallada
 * encima, el agua de la lámina 10 (hidro.ts). Es una función: `altura(x, z)` vale en cualquier punto, también fuera del
 * mapa (lo que se ve en el horizonte). El juego pisa su horneado (horneado.ts): una prueba vigila que coincidan.
 *
 * Las láminas no son proyecciones exactas (dossier): se respeta qué hay en cada sector y cómo corre el agua; la forma
 * fina es nuestra.
 */

// --- The mesas: stepped tablelands. Each an ellipse; `sobre`: a second tier standing on the others. ---
interface Mesa {
  readonly x: number;
  readonly z: number;
  readonly rx: number;
  readonly rz: number;
  readonly alto: number;
  readonly s: number;
  readonly sobre?: boolean;
}
export const MESETAS: readonly Mesa[] = [
  { x: -2750, z: -2650, rx: 980, rz: 820, alto: 78, s: 301 },
  { x: -3350, z: -1450, rx: 480, rz: 420, alto: 58, s: 303 },
  { x: -2050, z: -3640, rx: 230, rz: 200, alto: 50, s: 304 },
  { x: -3750, z: -3750, rx: 700, rz: 650, alto: 105, s: 305 },
  { x: -4900, z: -4600, rx: 1500, rz: 1400, alto: 125, s: 306 },
  { x: -3850, z: -2350, rx: 380, rz: 520, alto: 70, s: 307 },
  { x: -2000, z: -1850, rx: 170, rz: 150, alto: 36, s: 308 },
  { x: -3200, z: -3050, rx: 430, rz: 380, alto: 46, s: 302, sobre: true },
];
/** The hanging valley of the cordillera: a shelf cut into its west flank, ending in the cliff of the waterfall. */
export const VALLE_COLGADO: Mesa = { x: 2380, z: -2760, rx: 400, rz: 370, alto: 88, s: 320 };

/** 0 off it … 1 on its top; the scree, the first cliff, a bench and the second cliff between. `t` = 1 − (distance / radius). */
function perfilMesa(t: number): number {
  if (t <= -0.3) return 0;
  return 0.26 * Math.pow(suave(-0.3, 0, t), 1.6) + 0.4 * suave(0, 0.03, t) + 0.08 * suave(0.03, 0.16, t) + 0.26 * suave(0.16, 0.185, t);
}
/** The shelf's: one cliff, sheer. */
function perfilRepisa(t: number): number {
  if (t <= -0.2) return 0;
  return 0.2 * Math.pow(suave(-0.2, 0, t), 1.6) + 0.8 * suave(0, 0.022, t);
}
/** 1 − (warped distance / radius): > 0 inside. */
function tMesa(m: Mesa, x: number, z: number): number {
  const q = Math.hypot((x - m.x) / m.rx, (z - m.z) / m.rz);
  if (q > 2) return -1;
  const t = 1 - (q * (1 + 0.34 * fbm(x / 640, z / 640, 3, m.s)) + 0.05 * fbm(x / 95, z / 95, 2, m.s + 1));
  if (t < -0.3 || t > 0.5) return t;
  // Its edge is cut by gullies (the ridged noise's crests, turned into notches), not a smooth curve.
  const c = crestas(x / 310, z / 310, 3, m.s + 2);
  return t - 0.17 * c * c * suave(0.5, 0.05, t);
}
function mesetas(x: number, z: number): number {
  if (x > -1300 || z > -600) return 0;
  let h = 0;
  let mas = 0;
  for (const m of MESETAS) {
    const t = tMesa(m, x, z);
    if (t <= -0.3) continue;
    const v = perfilMesa(t) * m.alto;
    if (m.sobre) mas += v;
    else if (v > h) h = v;
  }
  return h + mas;
}

// --- The cordillera: ridges along a spine that runs off the map to the north-east. ---
const ESPINA: readonly (readonly [number, number])[] = [
  [1500, -5600],
  [2350, -4000],
  [2900, -3000],
  [3450, -2000],
  [4200, -1100],
  [5400, -300],
  [7500, 600],
];
const ANCHO_CORDILLERA = 1400;
/** 0 off it … 1 on its spine. */
export function enCordillera(x: number, z: number): number {
  if (x < -200 || x + z * 0.5 < -3300) return 0;
  let d2 = Infinity;
  for (let i = 0; i < ESPINA.length - 1; i++) {
    const a = ESPINA[i]!;
    const b = ESPINA[i + 1]!;
    const vx = b[0] - a[0];
    const vz = b[1] - a[1];
    const t = clamp(((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz), 0, 1);
    const dx = x - a[0] - vx * t;
    const dz = z - a[1] - vz * t;
    const d = dx * dx + dz * dz;
    if (d < d2) d2 = d;
  }
  const d = Math.sqrt(d2) + 260 * fbm(x / 900, z / 900, 3, 41);
  return suave(1, 0, d / ANCHO_CORDILLERA);
}
function cordillera(x: number, z: number, m: number): number {
  if (m <= 0) return 0;
  const c = crestas(x / 1700 + 0.31, z / 1700, 5, 42);
  return Math.pow(m, 1.25) * (70 + 430 * c) * (0.8 + 0.2 * fbm(x / 3000, z / 3000, 2, 43)) + 28 * suave(0, 0.3, m) * (0.5 + 0.5 * fbm(x / 500, z / 500, 3, 44));
}

// --- The hills of the edges, and the rocky refuges (kopjes). ---
const COLINAS: readonly (readonly [x: number, z: number, rx: number, rz: number, alto: number, s: number])[] = [
  [-3700, -450, 700, 600, 70, 51],
  [-3500, 2300, 800, 1100, 95, 52],
  [-2700, 3550, 700, 480, 60, 53],
  [3100, 3000, 1000, 900, 110, 54],
  [2300, 3750, 500, 420, 50, 55],
  [3850, 1300, 520, 900, 75, 56],
];
function colinas(x: number, z: number): number {
  let h = 0;
  for (const [cx, cz, rx, rz, alto, s] of COLINAS) {
    const q = Math.hypot((x - cx) / rx, (z - cz) / rz);
    if (q > 1.45) continue;
    const w = suave(1, 0, q * (1 + 0.22 * fbm(x / 600, z / 600, 3, s)));
    h += alto * Math.pow(w, 1.3) * (0.6 + 0.3 * fbm(x / 330, z / 330, 3, s + 1) + 0.4 * crestas(x / 520, z / 520, 4, s + 3)) + 5 * w * crestas(x / 140, z / 140, 3, s + 2);
  }
  return h;
}
export const KOPJES: readonly { readonly id: string; readonly x: number; readonly z: number; readonly r: number; readonly alto: number }[] = [
  { id: "kopje-este", x: 1350, z: 1750, r: 70, alto: 22 },
  { id: "kopje-oeste", x: -2150, z: 650, r: 60, alto: 18 },
  { id: "kopje-centro", x: -650, z: -1350, r: 55, alto: 16 },
  { id: "kopje-norte", x: 350, z: -3350, r: 80, alto: 26 },
  { id: "kopje-humedal", x: 3250, z: -250, r: 65, alto: 20 },
  { id: "kopje-sur", x: -1100, z: 3250, r: 60, alto: 18 },
];
/** 0 … 1: on a kopje. */
export function enKopje(x: number, z: number): number {
  let m = 0;
  for (const k of KOPJES) {
    const d = Math.hypot(x - k.x, z - k.z);
    if (d > k.r * 1.5) continue;
    const w = suave(1, 0.25, (d / k.r) * (1 + 0.25 * fbm(x / 40, z / 40, 2, 71)));
    if (w > m) m = w;
  }
  return m;
}
function kopjes(x: number, z: number): number {
  let h = 0;
  for (const k of KOPJES) {
    const d = Math.hypot(x - k.x, z - k.z);
    if (d > k.r * 1.5) continue;
    const w = suave(1, 0.25, (d / k.r) * (1 + 0.25 * fbm(x / 40, z / 40, 2, 71)));
    h += k.alto * w * (0.55 + 0.6 * crestas(x / 38, z / 38, 3, 72));
  }
  return h;
}

/** Far off the map: ranges on the horizon, with open gaps of plain between. */
function lejos(x: number, z: number): number {
  const r = Math.hypot(x, z);
  if (r < 5200) return 0;
  const abre = suave(-0.25, 0.35, fbm(x / 9000 + 3.1, z / 9000, 2, 78));
  return suave(5200, 10500, r) * abre * (40 + 380 * crestas(x / 3200, z / 3200, 4, 77));
}

/** The valley's own ground, without the features: tilted to the south (the water runs that way) and rolling. */
function llanura(x: number, z: number): number {
  return 20 - 0.0045 * clamp(z, -7000, 7000) + 10 * fbm(x / 1700, z / 1700, 4, 1) + 3.2 * fbm(x / 520, z / 520, 3, 4) + 1.4 * fbm(x / 210, z / 210, 3, 2) + 0.3 * fbm(x / 42, z / 42, 2, 3);
}

/** The ground before the water cuts it. */
export function natural(x: number, z: number): number {
  const base = llanura(x, z);
  const m = enCordillera(x, z);
  let mont = cordillera(x, z, m);
  // The hanging valley: where the flank is lower the shelf fills it up to its cliff; where it is higher it is cut to a bowl.
  const t = tMesa(VALLE_COLGADO, x, z);
  if (t > -0.2) {
    const repisa = perfilRepisa(t) * VALLE_COLGADO.alto;
    if (mont < repisa) mont = repisa;
    else if (t > 0) mont += (repisa - mont) * suave(0.03, 0.45, t);
  }
  return base + mesetas(x, z) + mont + colinas(x, z) + kopjes(x, z) + lejos(x, z);
}

// --- The water, cut into it (once). ---
export interface Cascada {
  /** Where the stream goes over, and the pool it falls into. */
  readonly labio: readonly [number, number];
  readonly poza: readonly [number, number];
}
let cascada_: Cascada | undefined;
/** The waterfall: found on the ground itself, where the line from the hanging valley to the plain drops most. */
export function cascada(): Cascada {
  if (cascada_) return cascada_;
  const [ax, az] = CASCADA.desde;
  const l = Math.hypot(CASCADA.hacia[0] - ax, CASCADA.hacia[1] - az);
  const ux = (CASCADA.hacia[0] - ax) / l;
  const uz = (CASCADA.hacia[1] - az) / l;
  const en = (s: number) => natural(ax + ux * s, az + uz * s);
  let mejor = 0;
  let sm = 0;
  for (let s = 0; s < l - 12; s += 2) {
    const cae = en(s) - en(s + 12);
    if (cae > mejor) {
      mejor = cae;
      sm = s;
    }
  }
  let pie = sm + 12;
  while (pie < l - 12 && en(pie) - en(pie + 10) > 1.2) pie += 2;
  const sl = sm - 24;
  const sp = pie + 34;
  return (cascada_ = { labio: [ax + ux * sl, az + uz * sl], poza: [ax + ux * sp, az + uz * sp] });
}

let hidro_: Hidro | undefined;
export function hidro(): Hidro {
  if (hidro_) return hidro_;
  const c = cascada();
  return (hidro_ = crearHidro(natural, riosDe(c.labio, c.poza)));
}

let claros_: number[] | undefined;
/** The ground: the relief with its water cut in and the buildings' clearings levelled. */
export function altura(x: number, z: number): number {
  const H = hidro();
  let h = H.tallar(x, z, natural(x, z));
  claros_ ??= EMPLAZAMIENTOS.map((e) => H.tallar(e.x, e.z, natural(e.x, e.z)));
  for (let i = 0; i < EMPLAZAMIENTOS.length; i++) {
    const e = EMPLAZAMIENTOS[i]!;
    if (e.enLago) continue;
    const dx = x - e.x;
    const dz = z - e.z;
    if (Math.abs(dx) > e.claro + 90 || Math.abs(dz) > e.claro + 90) continue;
    h += (claros_[i]! - h) * suave(e.claro + 90, e.claro, Math.hypot(dx, dz));
  }
  return h;
}

/** What covers the ground at a point, each 0 … 1 (the bake keeps them; the art and the flora read them). */
export interface Mascaras {
  /** Wet, green ground: banks, shores, marshes, the mountain's damp flanks. */
  humedad: number;
  /** How wooded. */
  dosel: number;
  /** Bare: sand and mud of beds and shores, the mesas' dry ground, pans, trodden clearings. */
  desnudo: number;
  /** Rock showing. */
  roca: number;
}
const tmpRio: CercaRio = { peso: 0, vega: 0, cauce: 0, d: Infinity, nivel: 0, ancho: 0, rio: undefined };
/** `h`: the ground there; `pend`: its slope (rise over run). */
export function mascaras(x: number, z: number, h: number, pend: number, out: Mascaras): Mascaras {
  const H = hidro();
  const cord = enCordillera(x, z);
  let hum = H.humedad(x, z) * (0.8 + 0.2 * fbm(x / 70, z / 70, 2, 81));
  hum = Math.max(hum, 0.55 * cord * suave(420, 200, h));
  // In the water and on its edge: the bed.
  let agua = 0;
  for (const c of H.cuerpos) {
    const sd = Math.abs(x - c.circulos[0]![0]) < 2200 && Math.abs(z - c.circulos[0]![1]) < 2200 ? H.sdf(c, x, z) : Infinity;
    agua = Math.max(agua, suave(c.tipo === "lago" ? 14 : 6, -4, sd));
  }
  const r = H.cercaRio(x, z, tmpRio);
  if (r.rio) agua = Math.max(agua, suave(r.ancho + RIBERA * 0.7, r.ancho - 1, r.d));
  let mesa = 0;
  if (x < -1300 && z < -600)
    for (const m of MESETAS) {
      const t = tMesa(m, x, z);
      if (t > -0.3) mesa = Math.max(mesa, suave(-0.3, 0.05, t));
    }
  const kop = enKopje(x, z);
  let claro = 0;
  let pad = 0;
  for (const e of EMPLAZAMIENTOS) {
    const d = Math.hypot(x - e.x, z - e.z);
    if (d > e.reserva) continue;
    claro = Math.max(claro, suave(e.reserva, e.claro * 0.9, d));
    if (!e.enLago) pad = Math.max(pad, suave(34, 22, d));
  }
  const roca = clamp(Math.max(suave(0.5, 0.95, pend), kop * 0.9, 0.75 * suave(250, 400, h) * cord), 0, 1);
  const calvas = 0.5 * suave(0.28, 0.6, fbm(x / 85, z / 85, 3, 82));
  const desnudo = clamp(Math.max(agua, mesa * (0.42 + 0.25 * fbm(x / 130, z / 130, 2, 83)), pad * 0.8, calvas * (1 - hum)), 0, 1);
  const manchas = 0.3 * suave(0.05, 0.42, fbm(x / 800, z / 800, 3, 61));
  const galeria = r.rio && !r.rio.def.estacional ? 0.85 * suave(r.ancho + 95, r.ancho + 12, r.d) * (0.6 + 0.4 * suave(-0.3, 0.2, fbm(x / 150, z / 150, 2, 62))) : 0;
  const orilla = 0.45 * suave(0.5, 0.9, hum) * suave(-0.1, 0.3, fbm(x / 260, z / 260, 2, 63));
  const monte = 0.55 * cord * suave(420, 240, h);
  let dosel = Math.max(0.035, manchas, galeria, orilla, monte);
  dosel *= (1 - agua) * (1 - claro) * (1 - 0.75 * mesa) * (1 - suave(0.45, 0.8, pend)) * (1 - kop);
  out.humedad = clamp(hum, 0, 1);
  out.dosel = clamp(dosel, 0, 1);
  out.desnudo = desnudo;
  out.roca = roca;
  return out;
}
