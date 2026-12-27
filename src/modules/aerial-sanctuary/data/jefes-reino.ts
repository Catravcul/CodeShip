/**
 * DÓNDE ESTÁN LOS DOS JEFES FINALES DEL REINO DE LAS NUBES en su mundo abierto (docs/design/jefes-finales.md «En el reino de
 * las nubes»; Berón 2026-12-26: «en cada santuario tendremos 2 jefes finales, un hombre y una mujer»): en la tarima de
 * madera de la cima de Ciencias, a unos pasos hacia dentro de donde llega Doménica, uno a cada lado del paso y mirándola
 * (el sitio es nuestro).
 */
export const JEFES_REINO = { haciaDentroM: 9, ladoM: 2.8 } as const;

export interface SitioJefeReino {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Hacia dónde mira, rad: (sin, cos), hacia quien llega. */
  readonly yaw: number;
}

/** Los dos sitios (por el orden de `jefesDe("reino")`), desde el punto de llegada: el rellano, al este de la cima. */
export function sitiosJefesReino(llegada: { readonly x: number; readonly y: number; readonly z: number }): readonly [SitioJefeReino, SitioJefeReino] {
  const { haciaDentroM: d, ladoM: l } = JEFES_REINO;
  const en = (lado: number): SitioJefeReino => ({ x: llegada.x - d, y: llegada.y, z: llegada.z + lado, yaw: Math.atan2(d, -lado) });
  return [en(-l), en(l)];
}
