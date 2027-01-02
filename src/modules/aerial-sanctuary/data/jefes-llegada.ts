import type { S3Layout } from "./layout";
import { LLEGADA } from "./reino-nubes";

/**
 * DÓNDE ESTÁN LOS DOS JEFES FINALES DE LA NAVE DE AGUA Y LOS DE LA ISLA en su mundo abierto (docs/design/jefes-finales.md;
 * Berón 2026-12-26: «en cada santuario tendremos 2 jefes finales, un hombre y una mujer»): delante de donde llega
 * Doménica, uno a cada lado de su camino y mirándola (el sitio es nuestro). En la nave, en el piso del gimnasio; en la
 * isla, en la explanada de la cara sur. Los del reino y los del fondo tienen el suyo (jefes-reino.ts, jefes-fondo.ts).
 */
export const JEFES_LLEGADA = {
  nave: { punto: "entrenamiento:piso-1:rellano", delanteM: 9, ladoM: 2.8 },
  isla: { punto: LLEGADA.isla, delanteM: 9, ladoM: 2.8 },
} as const;
export type EscenaJefesLlegada = keyof typeof JEFES_LLEGADA;

export interface SitioJefeLlegada {
  readonly x: number;
  /** La altura del suelo donde llega Doménica (en la isla, el terreno dice la de cada uno). */
  readonly y: number;
  readonly z: number;
  /** Hacia dónde mira, rad: (sin, cos), hacia quien llega. */
  readonly yaw: number;
}

/** Los dos sitios, por el orden de `jefesDe(escena)`: al llegar, ella mira hacia +z. */
export function sitiosJefesLlegada(L: S3Layout, escena: EscenaJefesLlegada): readonly [SitioJefeLlegada, SitioJefeLlegada] {
  const { punto, delanteM: d, ladoM: l } = JEFES_LLEGADA[escena];
  const p = L.graph.points.find((q) => q.id === punto);
  if (!p) throw new Error(`sin la llegada de ${escena}: ${punto}`);
  const en = (lado: number): SitioJefeLlegada => ({ x: p.x + lado, y: p.y, z: p.z + d, yaw: Math.atan2(-lado, -d) });
  return [en(-l), en(l)];
}
