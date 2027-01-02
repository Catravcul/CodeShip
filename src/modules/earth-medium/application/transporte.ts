import type { TipoVehiculo } from "@modules/macrocosmos/data/turismo";
import { rutaAlfombra, type Parada } from "@modules/nubes-abierto/domain/alfombras";
import { giroDe } from "@modules/nubes-abierto/data/nubes-abierto";
import { APEADEROS, LAGUNAS, NODOS_TIERRA, PISTA, nivelLaguna } from "../data/earth-medium";
import { alturaIsla } from "../domain/terreno";
import { enIsla } from "./gente";

/**
 * QUIÉN VA Y VIENE EN EARTH MEDIO (docs/design/earth-medium.md «La Terminal y sus vehículos»), puro: la nave de los turistas, el
 * transporte público de las Residencias, la ambulancia del Hospital y el camión de bomberos de Gestión Hídrica. Todo es un
 * horario que se repite: dónde está cada uno sale de la hora, sin guardar nada. En los documentos de Berón todos los
 * vehículos vuelan, ruedan y nadan; el horario, los recorridos y las velocidades son nuestros, provisionales.
 */
export type QuienVa = TipoVehiculo | "nave";
export interface Pose {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  /** Off the ground. */
  readonly vuela: boolean;
  /** Floating on the lagoon. */
  readonly flota: boolean;
}
interface P3 { readonly x: number; readonly y: number; readonly z: number }

/** Every so many seconds it all begins again. */
export const HORARIO_S = 330;
/** When the craft touches the pad and when it leaves it, s. */
export const NAVE_S = { llega: 40, sale: 85 } as const;
/** How fast they go at most, and how they gain it, m/s and m/s². */
const PASO = { bus: 34, ambulancia: 42, bomberos: 40, nave: 60 } as const;
const ACELERA = 6;
/** How high over each end its way goes up, m. */
const SUBE = { isla: 185, llegada: 130 } as const;
/** How deep a vehicle sits in the water, m. */
const CALA = 0.5;

const nodo = (id: string) => NODOS_TIERRA.find((n) => n.id === id)!;
/** A stop of the vehicles (`terminal-bus`, the bus' at the terminal). */
export function apeadero(id: string): Parada {
  const n = nodo(id.split("-")[0]!);
  const q: { readonly x: number; readonly y: number; readonly z: number; readonly sale?: number } = id === "terminal-nave" ? PISTA : APEADEROS[id]!;
  const g = giroDe(n) + (q.sale ?? (Math.abs(q.x) > 40 ? (Math.sign(q.x) * Math.PI) / 2 : 0));
  return { id, nombre: n.nombre, desc: n.desc, ...enIsla(n, q.x, q.z), y: alturaIsla(n) + q.y, sale: { x: Math.sin(g), z: Math.cos(g) } };
}
/** The great lagoon, where the fire engine fills its tank: up straight from it (`rutaAlfombra`'s «llegada»). */
export const ENLAGUNA: Parada = { id: "llegada", nombre: "La gran laguna", desc: "", x: LAGUNAS[0]!.x, y: nivelLaguna(LAGUNAS[0]!) - CALA, z: LAGUNAS[0]!.z, sale: { x: 0, z: 1 } };

interface Tramo {
  readonly desde: number;
  readonly dura: number;
  readonly pts: readonly P3[];
  /** How far along the way each point is, m. */
  readonly m: readonly number[];
  /** Where it heads at each, without a corner. */
  readonly yaw: readonly number[];
  readonly paso: number;
}
/** How long that far takes, and how far it is after `t`: it gains its speed and loses it the same. */
const tarda = (d: number, v: number): number => (d > (v * v) / ACELERA ? d / v + v / ACELERA : 2 * Math.sqrt(d / ACELERA));
function anda(d: number, v: number, t: number): number {
  const T = tarda(d, v);
  const a = Math.min(v / ACELERA, T / 2);
  if (t <= 0) return 0;
  if (t >= T) return d;
  if (t < a) return (ACELERA * t * t) / 2;
  if (t > T - a) return d - (ACELERA * (T - t) ** 2) / 2;
  return (ACELERA * a * a) / 2 + ACELERA * a * (t - a);
}
const gira = (de: number, a: number): number => Math.atan2(Math.sin(a - de), Math.cos(a - de));
/** Where a way heads at each of its points: over the ground, as its neighbours where it goes straight up, and each the mean of the `ALISA` round it. */
const ALISA = 5;
function rumbos(pts: readonly P3[]): readonly number[] {
  const r: (number | undefined)[] = pts.slice(1).map((b, i) => (Math.hypot(b.x - pts[i]!.x, b.z - pts[i]!.z) > 0.05 ? Math.atan2(b.x - pts[i]!.x, b.z - pts[i]!.z) : undefined));
  const primero = r.find((v) => v !== undefined) ?? 0;
  // (Counted on without a turn of its own, so that they can be averaged.)
  let u = primero;
  const sin = [primero, ...r.map((v) => (u += v === undefined ? 0 : gira(u, v)))];
  return sin.map((_, i) => {
    const k = Math.min(ALISA, i, sin.length - 1 - i);
    return sin.slice(i - k, i + k + 1).reduce((a, v) => a + v, 0) / (2 * k + 1);
  });
}
function tramo(desde: number, pts: readonly P3[], paso: number): Tramo {
  const m = [0];
  for (let i = 1; i < pts.length; i++) m.push(m[i - 1]! + Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y, pts[i]!.z - pts[i - 1]!.z));
  return { desde, dura: tarda(m.at(-1)!, paso), pts, m, yaw: rumbos(pts), paso };
}
/** A round: from each stop to the next and back to the first; `hasta`, when it leaves each one at the soonest, and never before standing there `PARA_S`. */
const PARA_S = 9;
function ronda(quien: TipoVehiculo, paradas: readonly (readonly [Parada, number])[]): readonly Tramo[] {
  const out: Tramo[] = [];
  let t = 0;
  paradas.forEach(([a, hasta], i) => {
    const b = paradas[(i + 1) % paradas.length]![0];
    const w = tramo(Math.max(hasta, i ? t + PARA_S : 0), rutaAlfombra(a, b, SUBE), PASO[quien]);
    out.push(w);
    t = w.desde + w.dura;
  });
  return out;
}
/** The craft's: from beyond the fog, down over the pad, and away the same way. */
function vuelosNave(): readonly Tramo[] {
  const a = apeadero("terminal-nave");
  const lejos = 1700;
  const P = [{ x: a.x - a.sale.x * lejos, y: a.y + 420, z: a.z - a.sale.z * lejos }, { x: a.x - a.sale.x * 420, y: a.y + 230, z: a.z - a.sale.z * 420 }, { x: a.x, y: a.y + 210, z: a.z }, a];
  const baja = Array.from({ length: 49 }, (_, i): P3 => {
    const t = i / 48;
    const w = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
    const en = (e: "x" | "y" | "z"): number => P.reduce((s, p, k) => s + p[e] * w[k]!, 0);
    return { x: en("x"), y: en("y"), z: en("z") };
  });
  const ida = tramo(0, baja, PASO.nave);
  return [{ ...ida, desde: NAVE_S.llega - ida.dura }, tramo(NAVE_S.sale, [...baja].reverse(), PASO.nave)];
}
const V = (id: string): Parada => apeadero(id);
export const LINEAS: Readonly<Record<QuienVa, readonly Tramo[]>> = {
  nave: vuelosNave(),
  // It waits for those who have been looked over, and takes them about.
  bus: ronda("bus", [[V("residencias"), 20], [V("terminal-bus"), 110], [V("maestro"), 0], [V("alimentacion"), 0], [V("convivencia"), 0]]),
  ambulancia: ronda("ambulancia", [[V("hospital"), 30], [V("terminal-ambulancia"), 100], [V("hospital"), 190], [V("taller"), 0]]),
  // Its tank filled, it stands by while the craft comes and goes.
  bomberos: ronda("bomberos", [[V("hidrica"), HORARIO_S - 75], [ENLAGUNA, HORARIO_S - 30], [V("terminal-bomberos"), HORARIO_S + 105]]),
};

const suave = (k: number): number => k * k * (3 - 2 * k);
/** How long it takes to turn to where it goes, going up, s. */
const GIRA_S = 5;
/** Where one of them is at a time (s): undefined, the craft while it is away. */
export function dondeVa(quien: QuienVa, t: number): Pose | undefined {
  const ws = LINEAS[quien];
  const ini = ws[0]!.desde;
  const T = ini + ((((t - ini) % HORARIO_S) + HORARIO_S) % HORARIO_S);
  const i = ws.filter((w) => T >= w.desde).length - 1;
  const w = ws[i]!;
  const d = anda(w.m.at(-1)!, w.paso, T - w.desde);
  const quieto = T >= w.desde + w.dura;
  if (quien === "nave" && quieto && i === ws.length - 1) return undefined;
  let k = w.m.findIndex((m) => m > d);
  if (k < 1) k = w.pts.length - 1;
  const [a, b] = [w.pts[k - 1]!, w.pts[k]!];
  const f = Math.min(1, Math.max(0, (d - w.m[k - 1]!) / (w.m[k]! - w.m[k - 1]! || 1)));
  const previo = ws[(i + ws.length - 1) % ws.length]!;
  const antes = quien === "nave" && !i ? w.yaw[0]! : previo.yaw.at(-1)!;
  const ahora = w.yaw[k - 1]! + (w.yaw[k]! - w.yaw[k - 1]!) * f;
  const giro = suave(Math.min(1, Math.max(0, (T - w.desde) / GIRA_S)));
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    z: a.z + (b.z - a.z) * f,
    yaw: ahora + gira(w.yaw[0]!, antes) * (1 - giro),
    vuela: !quieto,
    flota: quieto && w.pts.at(-1)!.y === ENLAGUNA.y,
  };
}
