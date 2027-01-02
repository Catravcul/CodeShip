import { PISTA, SALA } from "../data/terminal";
import type { P3 } from "../domain/horario";
import { enTerminal, type Escala } from "./plan";

/**
 * LOS TURISTAS (docs/design/turismo-abierto.md), puro: bajan de la nave, pasan el control en la sala, suben al transporte público, se
 * quedan en una parada a mirar el santuario y, en la ronda siguiente, vuelven a la Terminal y a la nave. Como los vehículos, salen
 * de la hora, sin guardar nada.
 */
export interface Turista {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly anda: boolean;
  /** How far they have walked, m (their step). */
  readonly m: number;
}
export interface PlanTuristas {
  readonly terminal: { readonly x: number; readonly z: number; readonly yaw: number; readonly k: number };
  readonly y: number;
  readonly cada: number;
  readonly nave: { readonly llega: number; readonly sale: number };
  readonly bus: readonly Escala[];
  /** How far from a stop they stand to look about, m; and towards what, if not outwards. */
  readonly corro: number;
}
export const POR_PARADA = 3;
const PASO_MS = 1.7;
/** Out of the side of the bus, m. */
const PUERTA_M = 2.9;

interface Trozo {
  readonly desde: number;
  readonly pts: readonly P3[];
  readonly mira?: number;
}
interface Vida {
  readonly trozos: readonly Trozo[];
  readonly hasta: number;
  /** When they are inside the bus. */
  readonly dentro: readonly (readonly [number, number])[];
}
const largo = (ps: readonly P3[]): number => ps.reduce((s, p, i) => (i ? s + Math.hypot(p.x - ps[i - 1]!.x, p.z - ps[i - 1]!.z) : 0), 0);
const acaba = (w: Trozo): number => w.desde + largo(w.pts) / PASO_MS;

/** To which side of the bus those of its `i`-th stop stand (radians from +z). */
export const ladoParada = (yaw: number, i: number): number => yaw + (i % 2 ? 1 : -1) * (Math.PI / 2);

/** One tourist's stay, counted from the round they land in. */
function vida(p: PlanTuristas, i: number): Vida {
  const n = p.bus.length - 2;
  const esc = p.bus[1 + (i % n)]!;
  const fila = Math.floor(i / n);
  const k = p.terminal.k;
  const T = (x: number, y: number, z: number): P3 => enTerminal(p.terminal, p.y, { x, y, z });
  const abanico = (i % 7) - 3;
  const pista = T(PISTA.x + 7 / k, PISTA.y, PISTA.z - 2 + abanico * 0.7);
  const borde = T(PISTA.x + PISTA.r + 0.6, 0.06, 4 + abanico * 0.4);
  const puerta = T(SALA.x + abanico * 1.1, 0.3, SALA.z + SALA.rz + 2);
  const sala = T(SALA.x + abanico * 2.2, 0.3, SALA.z + 1 - (i % 3) * 2.6);
  // (Out of its side, whichever is nearer the hall.)
  const lado = (s: number): P3 => {
    const { parada: q, yaw } = p.bus[0]!;
    return { x: q.x + Math.cos(yaw) * PUERTA_M * s, y: q.y, z: q.z - Math.sin(yaw) * PUERTA_M * s };
  };
  const [der, izq] = [lado(1), lado(-1)];
  const bus = Math.hypot(der.x - puerta.x, der.z - puerta.z) < Math.hypot(izq.x - puerta.x, izq.z - puerta.z) ? der : izq;
  const baja: Trozo = { desde: p.nave.llega + 2 + i * 0.7, pts: [pista, borde, puerta, sala], mira: p.terminal.yaw + Math.PI };
  const sube: Trozo = { desde: Math.max(acaba(baja) + 5, p.bus[0]!.sale - largo([sala, puerta, bus]) / PASO_MS - 2), pts: [sala, puerta, bus] };
  // Where they stand at the stop: their group together, at a side of the bus.
  const a = ladoParada(esc.yaw, i % n) + (fila - 1) * 0.4;
  const q = esc.parada;
  const mira: P3 = { x: q.x + Math.sin(a) * p.corro, y: q.y, z: q.z + Math.cos(a) * p.corro };
  const pie: P3 = { x: q.x + Math.sin(a) * PUERTA_M, y: q.y, z: q.z + Math.cos(a) * PUERTA_M };
  const ve: Trozo = { desde: esc.llega + 1 + fila, pts: [pie, mira], mira: a };
  const vuelve: Trozo = { desde: p.cada + esc.llega + 2 + fila, pts: [mira, pie] };
  const fin = p.cada + p.bus.at(-1)!.llega;
  const entra: Trozo = { desde: fin + 1 + fila * 0.8, pts: [bus, puerta, sala], mira: p.terminal.yaw };
  // (In the first craft they are in time for.)
  const fuera = [sala, puerta, borde, pista];
  const m = Math.ceil((acaba(entra) + 2 + largo(fuera) / PASO_MS + 4 - p.nave.sale) / p.cada);
  const marcha: Trozo = { desde: Math.max(acaba(entra) + 2, m * p.cada + p.nave.llega + 6), pts: fuera };
  return { trozos: [baja, sube, ve, vuelve, entra, marcha], hasta: acaba(marcha), dentro: [[acaba(sube), ve.desde], [acaba(vuelve), entra.desde]] };
}

export class Turistas {
  private readonly vidas: readonly Vida[];
  /** How many can be about at once: those of every craft whose tourists have not left yet. */
  readonly cuantos: number;
  private readonly vueltas: number;
  constructor(private readonly p: PlanTuristas) {
    const n = (p.bus.length - 2) * POR_PARADA;
    this.vidas = Array.from({ length: n }, (_, i) => vida(p, i));
    this.vueltas = Math.ceil((Math.max(...this.vidas.map((v) => v.hasta)) - p.nave.llega) / p.cada);
    this.cuantos = n * this.vueltas;
  }
  /** Until when the last of them boards its craft, in its round, s (it must leave after). */
  get embarcan(): number {
    return Math.max(...this.vidas.map((v) => ((v.hasta - this.p.nave.llega) % this.p.cada) + this.p.nave.llega));
  }
  /** When the last of them is in the bus, s. */
  get suben(): number {
    return Math.max(...this.vidas.map((v) => v.dentro[0]![0]));
  }
  /** Who of `caras` bodies that one is: the three of a stop are never alike. */
  cara(j: number, caras: number): number {
    const [i, paradas] = [j % this.vidas.length, this.p.bus.length - 2];
    return ((i % paradas) + Math.floor(i / paradas)) % caras;
  }
  /** One of them at a time; undefined: in the bus, or not here. */
  en(j: number, t: number): Turista | undefined {
    const n = this.vidas.length;
    const v = this.vidas[j % n]!;
    const { cada, nave } = this.p;
    const T = nave.llega + ((((t - nave.llega) % cada) + cada) % cada) + cada * Math.floor(j / n);
    const k = v.trozos.filter((w) => T >= w.desde).length - 1;
    if (k < 0 || T >= v.hasta || v.dentro.some(([a, b]) => T >= a && T < b)) return undefined;
    const w = v.trozos[k]!;
    let d = (T - w.desde) * PASO_MS;
    const m = d;
    for (let i = 1; i < w.pts.length; i++) {
      const [a, b] = [w.pts[i - 1]!, w.pts[i]!];
      const l = Math.hypot(b.x - a.x, b.z - a.z);
      if (d < l) {
        const f = d / l;
        return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, yaw: Math.atan2(b.x - a.x, b.z - a.z), anda: true, m };
      }
      d -= l;
    }
    const u = w.pts.at(-1)!;
    return { x: u.x, y: u.y, z: u.z, yaw: w.mira ?? 0, anda: false, m: 0 };
  }
}
