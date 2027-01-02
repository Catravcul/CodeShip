import { jefesDe } from "@modules/jefes/data/jefes";
import { FOSA, type SitioFondo } from "./fondo-hadal";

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
  /** Desde aquí hacia ellos, los focos que les apuntan (a menos de `atenuaRad` de su eje) se atenúan solos: de cerca los quemarían (nuestro). */
  atenuaM: 20,
  atenuaRad: [0.5, 0.8],
} as const;

/** Lo que queda de un foco (1: entero) a `d` metros de uno de los dos, que está a `angulo` rad de su eje. */
export function luzJuntoAJefe(d: number, angulo: number): number {
  const [dentro, fuera] = JEFES_FONDO.atenuaRad;
  const aparta = Math.min(1, Math.max(0, (angulo - dentro) / (fuera - dentro)));
  const k = Math.min(1, (d / JEFES_FONDO.atenuaM) ** 1.5);
  return k + (1 - k) * aparta;
}

/** Los dos en el Mapa del fondo, el de la nave y el de su propia página («Ir»: fondo-hadal.ts `ir`). */
export const lugaresJefesFondo = (): readonly SitioFondo[] =>
  jefesDe("fondo").map((j, i) => {
    const { x, z } = sitiosJefesFondo()[i]!;
    return { id: `jefe:${j.id}`, nombre: j.nombre, que: `Jefe final, nivel 5, delante de la compuerta del fondo: en su forma humana, con sus animales fantasma; el botón naranja te enseña su forma liberada. ${j.fuente}`, x, z, r: 3, reality: "ficcion" };
  });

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
