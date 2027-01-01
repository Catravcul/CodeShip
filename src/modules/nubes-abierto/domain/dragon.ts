import { DRAGON_NUBES as D } from "../data/nubes-abierto";

/**
 * EL VUELO DEL COLOSAL (docs/design/nubes-abierto.md «El comandante»; lámina «Santuario de las nubes», panel «Comandantes y
 * recursos», Berón 2027-01-01): el dragón de gas da vueltas sobre el anillo de las diez islas. Su cuerpo sigue el camino: cada
 * punto pasa por donde pasó su cabeza.
 */
/** The height of its way at an angle round the middle. */
export const alturaVuelo = (a: number): number => D.y + D.sube * Math.sin(a * D.ondas);
/** The angle its origin is at after `t` seconds. */
export const anguloVuelo = (t: number): number => D.desde + (t * D.ms) / D.r;
/** Where the part of it `x` m (of its model, + towards the head) from its origin is at `t`. */
export function enVuelo(t: number, x = 0): { readonly x: number; readonly y: number; readonly z: number; readonly a: number } {
  const a = anguloVuelo(t) + (x * D.k) / D.r;
  return { x: Math.cos(a) * D.r, y: alturaVuelo(a), z: Math.sin(a) * D.r, a };
}
