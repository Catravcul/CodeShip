import { CUERPOS, cuerpoEn } from "../data/centro-galactico";
import { ESFERA, type Vec } from "../data/esfera";

/**
 * EL MARCO QUE GIRA CON EL SISTEMA SOLAR DEL 2 (D8, T131; docs/design/santuario2.md «Las esferas giran»). Todo el sistema
 * solar de la nave gira como UN solo cuerpo (data/centro-galactico.ts `MOVIMIENTO`, `giroEn(t)`: un ángulo `a` alrededor
 * de la vertical del Sol), así que en un marco que gira con él todo está quieto: las esferas en su sitio inicial, sus
 * pisos, sus muebles, los maestros y sus rutas, los puntos del Mapa, «Ir» y el teletransporte. A bordo (dentro de la
 * burbuja de una esfera) se anda en el marco, con las cajas de siempre; en el agua de la nave, en el mundo (la nave quieta).
 * Al cruzar la piel de una burbuja se pasa de uno a otro (`alCruzar`) sin salto: el mismo sitio del mundo y la misma
 * mirada (el rumbo se arrastra con el giro). Nuestro (ficción marcada: el giro lo es).
 */

const C = ESFERA.centre;

/** Un punto girado `a` radianes alrededor de la vertical del Sol, en el sentido de los planetas (el de three.js `rotateY`). */
function girar(p: Vec, a: number): Vec {
  if (a === 0) return p;
  const x = p.x - C.x;
  const z = p.z - C.z;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: C.x + x * c + z * s, y: p.y, z: C.z - x * s + z * c };
}

/** Un punto del mundo (la nave) visto en el marco del sistema girado `a`. */
export const aMarco = (p: Vec, a: number): Vec => girar(p, -a);
/** Un punto del marco del sistema, en el mundo, con el sistema girado `a`. */
export const deMarco = (p: Vec, a: number): Vec => girar(p, a);

/** Una dirección (una velocidad) del marco, en el mundo (gira igual, sin centro). */
export function sentidoDeMarco(v: Vec, a: number): Vec {
  if (a === 0) return v;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c };
}
/** Una dirección del mundo, en el marco. */
export const sentidoAMarco = (v: Vec, a: number): Vec => sentidoDeMarco(v, -a);

/** El rumbo (yaw de three.js) del marco, en el mundo: arrastrado por el giro. */
export const rumboAMundo = (yaw: number, a: number): number => yaw + a;
/** El rumbo del mundo, en el marco. */
export const rumboAMarco = (yaw: number, a: number): number => yaw - a;

/** Cada esfera en su sitio inicial (el del marco): su centro y su burbuja de aire. */
const BURBUJAS = CUERPOS.map((c) => ({ id: c.id, ...cuerpoEn(c, 0).centro, r: c.radio }));

/** La esfera a bordo de la que está un punto del MARCO (dentro de su burbuja, en su sitio inicial), o ninguna (el agua). */
export function aBordo(p: Vec): string | undefined {
  for (const b of BURBUJAS) if (Math.hypot(p.x - b.x, p.y - b.y, p.z - b.z) < b.r) return b.id;
  return undefined;
}

/** Dónde está alguien y en qué coordenadas: las del marco (a bordo) o las del mundo (en el agua). */
export interface EnMarco {
  readonly p: Vec;
  readonly yaw: number;
  readonly enMarco: boolean;
}

/**
 * Al cruzar la piel de una burbuja: a bordo pasa al marco, fuera al mundo, con el sistema girado `a`. El mismo objeto si
 * no cruza.
 */
export function alCruzar(s: EnMarco, a: number): EnMarco {
  if (s.enMarco) return aBordo(s.p) ? s : { p: deMarco(s.p, a), yaw: rumboAMundo(s.yaw, a), enMarco: false };
  const m = aMarco(s.p, a);
  return aBordo(m) ? { p: m, yaw: rumboAMarco(s.yaw, a), enMarco: true } : s;
}
