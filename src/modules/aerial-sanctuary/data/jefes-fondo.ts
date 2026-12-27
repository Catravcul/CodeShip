import { FOSA } from "./fondo-hadal";

/**
 * DÓNDE ESTÁN LOS DOS JEFES FINALES DEL FONDO MARINO en su mundo abierto (docs/design/jefes-finales.md «En el fondo
 * marino»; Berón 2026-12-26: «en cada santuario tendremos 2 jefes finales, un hombre y una mujer»): de pie en el
 * sedimento delante de la compuerta, uno a cada lado de donde mira Doménica al salir y mirándola a ella (el sitio es nuestro).
 */
export const JEFES_FONDO = {
  delanteM: 22,
  ladoM: 5,
  /** La luz fría que dan sus espíritus: sin ella, a 7 434 m no se les ve (nuestro). */
  luz: { color: 0xbff5dc, intensidad: 16, alcanceM: 18, altoM: 4.5 },
  /** Desde aquí hacia ellos, «Luz» se atenúa sola: de cerca los quemaría (nuestro). */
  atenuaM: 24,
} as const;

/** Lo que queda de «Luz» a `d` metros del más cercano de los dos (1: entera). */
export const luzJuntoAJefe = (d: number): number => Math.min(1, (d / JEFES_FONDO.atenuaM) ** 1.5);

export interface SitioJefeFondo {
  readonly x: number;
  readonly z: number;
  /** Hacia dónde mira, rad: (sin, cos), hacia quien sale. */
  readonly yaw: number;
}

/** Los dos sitios, por el orden de `jefesDe("fondo")`. */
export function sitiosJefesFondo(): readonly [SitioJefeFondo, SitioJefeFondo] {
  const { delanteM: d, ladoM: l } = JEFES_FONDO;
  const en = (lado: number): SitioJefeFondo => ({ x: FOSA.compuerta.x + lado, z: FOSA.compuerta.z + d, yaw: Math.atan2(-lado, -d) });
  return [en(-l), en(l)];
}
