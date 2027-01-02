import type { FormaEco, V3 } from "./eco";
import type { Mar } from "./elementales";

/**
 * EL ECO EN TODAS PARTES (Berón 2026-12-16: «¿es posible arreglar el hechizo de eco para que funcione en todos
 * lugares/plataformas y criaturas?»). docs/design/grimorio.md §Ecovisión en todas partes.
 *
 * Puro. Lo que cada escena da a la «Ecovisión» sale de lo que ya tiene para los elementales (`Mar`: su suelo y su agua)
 * y de su mundo andable (sus cajas sólidas), así que un santuario o un área nueva con su `mar` da eco sin más cableado.
 */

/** Lo de encima de sus ojos que aún cuenta como suelo (un escalón, el borde de una nube que pisa), m (nuestro). */
export const ECO_SOBRE_OJOS_M = 0.6;
/** Las formas sólidas que entran en un pulso como mucho (las más cercanas): cada rayo las prueba todas (nuestro). */
export const ECO_FORMAS_MAX = 160;

/**
 * La altura que devuelve el eco del suelo en (x, z), oído desde la altura `y` (sus ojos): lo sólido más alto que no está
 * por encima de ella (el terreno, el hielo, un piso, una nube que se pisa, lo alto de algo) o el agua, si su superficie
 * está por debajo (bajo el agua, el eco viene del fondo). Undefined si allí no hay nada (el vacío bajo el reino).
 */
export function alturaEco(mar: Mar, x: number, z: number, y: number): number | undefined {
  const tope = y + ECO_SOBRE_OJOS_M;
  const s = mar.suelo(x, z, tope);
  const a = mar.agua(x, z);
  const h = a !== undefined && a <= tope ? Math.max(s, a) : s;
  return Number.isFinite(h) && h <= tope ? h : undefined;
}

/** Una caja sólida del mundo andable (`walk.ts` `Solid`). */
export interface CajaEco {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
  readonly z0: number;
  readonly z1: number;
}

const distCaja = (o: V3, c: CajaEco): number => Math.hypot(Math.max(c.x0 - o.x, 0, o.x - c.x1), Math.max(c.y0 - o.y, 0, o.y - c.y1), Math.max(c.z0 - o.z, 0, o.z - c.z1));

/**
 * Las cajas sólidas de alrededor como formas del eco: las que tienen algo de su piel al alcance, de la más cercana a la
 * más lejana, `max` como mucho (cada rayo del pulso prueba todas: el tope cuida el móvil).
 */
export function cajasDeEco(cajas: readonly CajaEco[], o: V3, alcanceM: number, max: number = ECO_FORMAS_MAX): FormaEco[] {
  const cerca: { c: CajaEco; d: number }[] = [];
  for (const c of cajas) {
    const d = distCaja(o, c);
    if (d <= alcanceM) cerca.push({ c, d });
  }
  return cerca
    .sort((a, b) => a.d - b.d)
    .slice(0, max)
    .map(({ c }) => ({ tipo: "caja", x0: c.x0, x1: c.x1, y0: c.y0, y1: c.y1, z0: c.z0, z1: c.z1 }));
}
