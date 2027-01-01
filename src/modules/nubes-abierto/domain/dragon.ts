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

/** Its head (the front of its model), and the way it looks. */
export function cabezaVuelo(t: number, hastaX: number): { readonly en: { readonly x: number; readonly y: number; readonly z: number; readonly r: number }; readonly rumbo: { readonly x: number; readonly y: number; readonly z: number } } {
  const [c, d] = [enVuelo(t, hastaX), enVuelo(t, hastaX - 4)];
  return { en: { x: c.x, y: c.y, z: c.z, r: 0 }, rumbo: { x: c.x - d.x, y: c.y - d.y, z: c.z - d.z } };
}
/**
 * The places of the kingdom's six insignias round its head, before its jaws and clear of its veils (ours), in the order of
 * insignias.ts: the bee, the passenger pigeon, the bumblebee, the apollo, the vulture and the locust. At most `tope` m each.
 */
const P = (delante: number, izquierda: number, arriba: number) => ({ delante, izquierda, arriba });
export const CORTEJO_NUBES = { tope: 260, puestos: [P(120, 0, 130), P(300, 300, 60), P(110, 95, 40), P(140, -110, 60), P(320, -330, 90), P(190, 30, 20)] } as const;
