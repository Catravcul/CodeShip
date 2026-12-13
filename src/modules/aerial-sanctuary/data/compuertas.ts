import type { Reality } from "@core/reality";
import { ENTRADA_S2, FONDO_MARINO, FUENTES_S2 } from "./fondo-marino";

/**
 * LAS COMPUERTAS DE LA NAVE DEL 2, SIN TÚNEL (D124, T96; Berón 2026-12-12: «dos compuertas en la nave, sin túneles»;
 * docs/design/santuario2.md «Las compuertas»). Cada compuerta es una esclusa real en la pared de la esfera que lleva
 * directo a otra escena (cargada aparte, como los microcosmos): al cruzarla se carga la escena de su `destino` y, al
 * volver por la misma compuerta, la nave. Aquí, solo los datos (dónde está, adónde lleva); el anfitrión que carga y
 * suelta la escena es `src/compuerta-host.ts` (su registro `ESCENAS_COMPUERTA`, un `import()` por destino).
 *
 * Cómo se añade una (T97, la planta nuclear): 1) su destino en `DestinoCompuerta` y su fila en `COMPUERTAS_S2`; 2) su
 * escena en `src/<destino>.ts`, que exporta `crearEscena(host)` y devuelve una `EscenaCompuerta` (compuerta-host.ts);
 * 3) su `import()` en `ESCENAS_COMPUERTA`; 4) en la nave, su máquina o su sitio llama a `compuertaHost.enter(id)`.
 */
export type DestinoCompuerta = "fondo-hadal" | "planta-nuclear";

export interface CompuertaS2 {
  readonly id: string;
  readonly nombre: string;
  readonly destino: DestinoCompuerta;
  /** Dónde está en la pared de la esfera: grados desde su polo de arriba y rumbo (de +x hacia +z, como data/esfera.ts). */
  readonly polarDeg: number;
  readonly azDeg: number;
  /** Lo que se dice al cruzarla. */
  readonly cruzar: string;
  readonly reality: Reality;
  readonly source: string;
}

/**
 * D125 (T97): where the plant's gate is: on the sphere's wall at its waist, to the east, the farthest from every floor
 * (~700 m from the nearest: nuestro); behind it, 60 m of rock or more to the plant's caverns, as the SFR of Forsmark.
 */
export const COMPUERTA_PLANTA = { polarDeg: 90, azDeg: 0 } as const;

/** Las compuertas de hoy. */
export const COMPUERTAS_S2: readonly CompuertaS2[] = [
  {
    id: "compuerta-arriba",
    nombre: "Compuerta de arriba: el fondo de la fosa",
    destino: "fondo-hadal",
    polarDeg: ENTRADA_S2.polarDeg,
    azDeg: ENTRADA_S2.azDeg,
    cruzar: `Al fondo de la fosa de las Sandwich del Sur, a ${FONDO_MARINO.marM.value.toLocaleString("es-ES")} m`,
    reality: "ficcion",
    source: `nuestro (D124): la esclusa de T80 sin su pozo; la fosa, ${FUENTES_S2.factorian}`,
  },
  {
    id: "compuerta-planta",
    nombre: "Compuerta de la planta nuclear",
    destino: "planta-nuclear",
    polarDeg: COMPUERTA_PLANTA.polarDeg,
    azDeg: COMPUERTA_PLANTA.azDeg,
    cruzar: "A la planta nuclear, tras 60 m de roca: la Central y la Planta Atómica",
    reality: "ficcion",
    source: `nuestro (D124, D125): una esclusa de agua en la pared; la planta, ${FUENTES_S2.forsmark}`,
  },
];

export const compuerta = (id: string): CompuertaS2 | undefined => COMPUERTAS_S2.find((c) => c.id === id);

/** Dónde está la compuerta `c` en la esfera `E` y `dentro` m hacia el agua; su dirección, del centro hacia fuera. */
export function dondeCompuerta(E: { readonly x: number; readonly y: number; readonly z: number; readonly r: number }, c: CompuertaS2, dentro = 0): { readonly x: number; readonly y: number; readonly z: number; readonly dir: { readonly x: number; readonly y: number; readonly z: number } } {
  const t = (c.polarDeg * Math.PI) / 180;
  const f = (c.azDeg * Math.PI) / 180;
  const dir = { x: Math.sin(t) * Math.cos(f), y: Math.cos(t), z: Math.sin(t) * Math.sin(f) };
  const k = E.r - dentro;
  return { x: E.x + dir.x * k, y: E.y + dir.y * k, z: E.z + dir.z * k, dir };
}
