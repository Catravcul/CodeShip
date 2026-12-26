import { agua, lugar, suelo, techo, type Lugar, type Opciones } from "./hielo";
import { guaridaOso } from "./habitats";
import { hogarDe } from "./hogares";

/**
 * DÓNDE SE PONE CADA MAESTRO DEL POLO (modules/maestros): junto al hogar de los suyos, y si viven en el mar (la beluga, la
 * ballena, la orca) o en la pared (el arao), en el hielo, la playa o la pedrera de al lado. Nunca al alcance de la osa con
 * sus oseznos. Nuestro. Puro.
 */
const FIRME: ReadonlySet<Lugar> = new Set<Lugar>(["tempano", "banquisa", "playa", "pedrera", "glaciar"]);
/** Lo más que cambia el suelo a `PASO_M` alrededor, m: la pedrera es una cuesta. */
const DESNIVEL_M = 1.2;
const PASO_M = 1.5;
const LEJOS_OSA_M = 70;

export const hogarMaestroPolo = (especie: string): { readonly x: number; readonly z: number; readonly lejos: number } | undefined => {
  const h = hogarDe(especie);
  return h && { x: h.x, z: h.z, lejos: Math.max(h.vistaM, h.areaM) };
};

/** Se está de pie allí, en seco y al aire libre. */
export function puedeEstar(x: number, z: number, o: Opciones): boolean {
  const seco = (px: number, pz: number): number | undefined => {
    const y = FIRME.has(lugar(px, pz)) ? suelo(px, pz, o) : undefined;
    return y === undefined || (agua(px, pz, o) ?? -Infinity) > y ? undefined : y;
  };
  const y = seco(x, z);
  if (y === undefined || techo(x, z) !== undefined) return false;
  const g = guaridaOso();
  if (Math.hypot(x - g.x, z - g.z) < LEJOS_OSA_M) return false;
  return ([[PASO_M, 0], [-PASO_M, 0], [0, PASO_M], [0, -PASO_M]] as const).every(([a, b]) => {
    const q = seco(x + a, z + b);
    return q !== undefined && Math.abs(q - y) < DESNIVEL_M;
  });
}
