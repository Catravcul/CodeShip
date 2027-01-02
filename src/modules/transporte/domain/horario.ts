import type { TipoVehiculo } from "@modules/macrocosmos/data/turismo";

/**
 * EL HORARIO DE QUIEN VA Y VIENE EN UN MUNDO ABIERTO (docs/design/turismo-abierto.md), puro: la nave de los turistas, el
 * transporte público de las Residencias, la ambulancia del Hospital y el camión de bomberos de Gestión Hídrica. Todo se
 * repite: dónde está cada uno sale de la hora, sin guardar nada. En los documentos de Berón todos los vehículos vuelan,
 * ruedan y nadan; el horario, los recorridos y las velocidades son nuestros, provisionales.
 */
export type QuienVa = TipoVehiculo | "nave";
export interface Pose {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  /** Off the ground. */
  readonly vuela: boolean;
  /** Floating on the water. */
  readonly flota: boolean;
}
export interface P3 { readonly x: number; readonly y: number; readonly z: number }
/** How fast they go at most, and how they gain it, m/s and m/s². */
export const PASO = { bus: 34, ambulancia: 42, bomberos: 40, nave: 60 } as const;
const ACELERA = 6;

/** A sanctuary's: its period, the craft's landing and leaving, and each one's ways (each begins where the one before ended). */
export interface Horario {
  readonly cada: number;
  readonly nave: { readonly llega: number; readonly sale: number };
  readonly lineas: Readonly<Record<QuienVa, readonly Tramo[]>>;
  /** Where one of them stands on the water, if any does. */
  readonly enAgua?: P3;
}

export interface Tramo {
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
export const tarda = (d: number, v: number): number => (d > (v * v) / ACELERA ? d / v + v / ACELERA : 2 * Math.sqrt(d / ACELERA));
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
export function tramo(desde: number, pts: readonly P3[], paso: number): Tramo {
  const m = [0];
  for (let i = 1; i < pts.length; i++) m.push(m[i - 1]! + Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y, pts[i]!.z - pts[i - 1]!.z));
  return { desde, dura: tarda(m.at(-1)!, paso), pts, m, yaw: rumbos(pts), paso };
}

const suave = (k: number): number => k * k * (3 - 2 * k);
/** How long it takes to turn to where it goes, going up, s. */
const GIRA_S = 5;
/** Where one of them is at a time (s): undefined, the craft while it is away. */
export function dondeVaEn(h: Horario, quien: QuienVa, t: number): Pose | undefined {
  const ws = h.lineas[quien];
  const ini = ws[0]!.desde;
  const T = ini + ((((t - ini) % h.cada) + h.cada) % h.cada);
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
    flota: quieto && w.pts.at(-1)!.y === h.enAgua?.y,
  };
}
