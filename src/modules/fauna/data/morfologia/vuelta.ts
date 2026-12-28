import { poseAccion } from "./conductas-poses";
import type { Accion } from "./conductas";
import { ritmoVisible } from "./gestos";
import type { Morfologia } from "./tipos";

/** How this animal goes from one place to another: on its feet, flying if it never walks (a swiftlet), or swimming (a whale). */
export const marchaDe = (m: Morfologia): Accion => (["andar", "nadar", "volar"] as const).find((g) => m.movimiento.gestos.includes(g)) ?? "nadar";

const MUESTRAS = 8;
const PASO_S = 0.01;

/** The numbers of a pose that move: its joints' turns and its body's. */
function numeros(m: Morfologia, a: Accion, t: number): readonly number[] {
  const p = poseAccion(m, a, t);
  return [...Object.values(p.giro).flat(), p.cuerpo.y, p.cuerpo.pitch, p.cuerpo.roll];
}

/**
 * How long one round of an action lasts for this animal (s): the shortest time after which it is back where it was, or
 * the closest it gets to it in `hastaS`. Whoever draws an action from a few kept frames keeps exactly one round, and it
 * joins with its beginning without a jerk (the slowest, a humpback's swim, takes 8 s).
 */
export function vueltaDe(m: Morfologia, a: Accion, hastaS = 9): number {
  // A flier goes round in one wingbeat: a bird also glides now and then, and that slower turn would take in a dozen beats.
  const aleteo = a === "volar" ? m.movimiento.aleteoHz?.valor : undefined;
  if (aleteo) return 1 / ritmoVisible(aleteo);
  const donde = Array.from({ length: MUESTRAS }, (_, i) => i * 0.23);
  const de = donde.map((t) => numeros(m, a, t));
  const lejos = (T: number) => Math.max(...donde.map((t, i) => numeros(m, a, t + T).reduce((s, x, k) => Math.max(s, Math.abs(x - de[i]![k]!)), 0)));
  const ts = Array.from({ length: Math.round((hastaS - 0.2) / PASO_S) }, (_, i) => 0.2 + i * PASO_S);
  const ds = ts.map(lejos);
  const mejor = Math.min(...ds);
  const i = ds.findIndex((d) => d <= mejor + 0.04);
  // From the first time it comes that near, down to the bottom of that dip.
  let j = i;
  while (j + 1 < ds.length && ds[j + 1]! < ds[j]!) j++;
  return ts[j]!;
}
