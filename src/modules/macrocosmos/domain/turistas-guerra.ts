import { AVENIDA } from "../data/turismo";
import type { Punto } from "./terreno";

/**
 * WHERE THE TOURISTS OF A MATCH ARE SEEN (docs/design/macrocosmos.md §3.3; Berón 2027-01-02: «los turistas se deben aplicar a todos
 * los santuarios siendo que son piezas clave de la estrategia»): those who wait for the bus stand in a row before the terminal, and those
 * who visit a building stroll before it. Pure, out of the clock: the match counts them (visitas.ts) and never needs to know.
 */
export interface TuristaVisto extends Punto {
  readonly yaw: number;
  readonly anda: boolean;
  /** How far they have walked, m (their step). */
  readonly m: number;
}
/** At most, before the terminal and before each building; and in the whole field, for a phone. */
export const TURISTAS_VISTOS = { fila: 6, visita: 3, todos: 20 } as const;
/** From the building's edge to the first of them, and from one to the next, m. */
const SEPARA_M = 2;
const ENTRE_M = 3.2;
/** Their stroll: how fast, m/s, and how long each way and each look takes, s. */
const PASEO = { ms: 3.4, va: 5, mira: 4 } as const;

/** To the side of its avenue, if it stands by it; out of the base, to the base. */
const frente = (e: Punto, centro: Punto): number => {
  const d = Math.hypot(e.x - centro.x, e.z - centro.z);
  if (d < 1) return Math.PI / 2;
  const fuera = Math.atan2(e.z - centro.z, e.x - centro.x);
  return d < (AVENIDA.ida + AVENIDA.vuelta) / 2 ? fuera : fuera + Math.PI;
};
const en = (e: Punto, r: number, a: number): Punto => ({ x: e.x + Math.cos(a) * r, z: e.z + Math.sin(a) * r });

/** Those who wait, looking towards where the bus comes. */
export function fila(e: Punto, centro: Punto, radio: number, n: number): readonly TuristaVisto[] {
  const [a, r] = [frente(e, centro), radio + SEPARA_M];
  const k = Math.min(n, TURISTAS_VISTOS.fila);
  return Array.from({ length: k }, (_, i) => {
    const b = a + ((i - (k - 1) / 2) * ENTRE_M) / r;
    return { ...en(e, r, b), yaw: Math.PI / 2 - b, anda: false, m: 0 };
  });
}
/** Those who visit it, at the time `t` (s): to one side, a look at it, and back. */
export function paseo(e: Punto & { readonly id: number }, centro: Punto, radio: number, n: number, t: number): readonly TuristaVisto[] {
  const a = frente(e, centro);
  return Array.from({ length: Math.min(n, TURISTAS_VISTOS.visita) }, (_, i) => {
    const r = radio + SEPARA_M + i * 1.1;
    const medio = (PASEO.ms * PASEO.va) / 2 / r;
    const vuelta = 2 * (PASEO.va + PASEO.mira);
    const q = (((t + e.id * 5.3 + i * 4.1) % vuelta) + vuelta) % vuelta;
    const ida = q < vuelta / 2;
    const u = ida ? q : q - vuelta / 2;
    const k = Math.min(1, u / PASEO.va);
    const b = a + (ida ? 1 : -1) * medio * (2 * k - 1);
    const anda = k < 1;
    return { ...en(e, r, b), yaw: anda ? (ida ? -b : Math.PI - b) : -Math.PI / 2 - b, anda, m: anda ? u * PASEO.ms : 0 };
  });
}
