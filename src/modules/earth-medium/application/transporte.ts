import type { TipoVehiculo } from "@modules/macrocosmos/data/turismo";
import { PASO, dondeVaEn, tramo, type Horario, type P3, type Pose, type QuienVa, type Tramo } from "@modules/transporte/domain/horario";
import { escalas } from "@modules/transporte/application/plan";
import type { PlanTuristas } from "@modules/transporte/application/turistas";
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
export type { Pose, QuienVa };

/** Every so many seconds it all begins again. */
export const HORARIO_S = 330;
/** When the craft touches the pad and when it leaves it, s. */
export const NAVE_S = { llega: 40, sale: 85 } as const;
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
  bus: ronda("bus", [[V("residencias"), 20], [V("terminal-bus"), 118], [V("maestro"), 0], [V("alimentacion"), 0], [V("convivencia"), 0]]),
  ambulancia: ronda("ambulancia", [[V("hospital"), 30], [V("terminal-ambulancia"), 100], [V("hospital"), 190], [V("taller"), 0]]),
  // Its tank filled, it stands by while the craft comes and goes.
  bomberos: ronda("bomberos", [[V("hidrica"), HORARIO_S - 75], [ENLAGUNA, HORARIO_S - 30], [V("terminal-bomberos"), HORARIO_S + 105]]),
};
export const HORARIO: Horario = { cada: HORARIO_S, nave: NAVE_S, lineas: LINEAS, enAgua: ENLAGUNA };
/** Where one of them is at a time (s): undefined, the craft while it is away. */
export const dondeVa = (quien: QuienVa, t: number): Pose | undefined => dondeVaEn(HORARIO, quien, t);
/** The bus' round from the terminal and back to it, for those who ride it (transporte/application/turistas.ts). */
export const TURISTAS_TIERRA: PlanTuristas = (() => {
  const n = nodo("terminal");
  const [llega, ...ws] = LINEAS.bus;
  const ronda = [...ws, { ...llega!, desde: llega!.desde + HORARIO_S }];
  return {
    terminal: { x: n.x, z: n.z, yaw: giroDe(n), k: 1 },
    y: alturaIsla(n),
    cada: HORARIO_S,
    nave: NAVE_S,
    bus: escalas(ronda, ["terminal-bus", "maestro", "alimentacion", "convivencia", "residencias"].map(apeadero), llega!.desde + llega!.dura),
    corro: 4.4,
  };
})();
