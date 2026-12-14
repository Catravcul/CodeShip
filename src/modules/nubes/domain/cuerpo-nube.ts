import { rng } from "./nubes";

/**
 * UN CUERPO HECHO DE NUBE (D149, T114; docs/design/dragon.md §Su aspecto): cada bloque de un esqueleto de la librería de
 * morfología se rellena de bocanadas redondas, como los bultos de un cúmulo, que lo siguen al moverse. Puro: dónde va
 * cada bocanada dentro de su bloque (en fracciones del bloque, que se estira con la pose) y su radio (en las unidades de
 * la figura, fijo: las bocanadas no se aplastan aunque el bloque sea una membrana fina). El dibujo:
 * adapters/three/cuerpo-nube.ts (una malla instanciada, como el cielo de nubes.ts).
 */
export interface Bocanada {
  /** Su centro dentro del bloque, en fracciones de su caja (−0,5…0,5 en cada eje). */
  readonly u: readonly [number, number, number];
  /** Su radio, en las unidades de la figura (fracciones del largo L). */
  readonly r: number;
  /** Su gris (1 blanco; las de abajo, más grises, como la base de un cúmulo). */
  readonly shade: number;
  /** Los bultos de coliflor de una bocanada grande: su centro, apartado del de su madre (en L, en el marco del bloque). */
  readonly o?: readonly [number, number, number];
}

/** Bocanadas por bloque, a lo sumo, sin contar sus bultos de coliflor (un bloque grande las hace más gordas). */
export const MAX_BOCANADAS = 24;

/** Una semilla de un id (FNV-1a): el mismo cuerpo cada vez. */
export function semillaDe(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193) >>> 0;
  return h >>> 0;
}

/**
 * Las bocanadas de un bloque de medidas `tam` (L): una rejilla con sus celdas del tamaño de la bocanada, cada una
 * movida al azar (determinista) y de radio algo distinto; el radio sale del grosor del bloque (las dos medidas menores:
 * una membrana fina se rellena con una capa de bultos del tamaño de su ancho, no de su grosor). Nunca más de
 * `MAX_BOCANADAS`: si no caben, se hacen más gordas. `rMin` (L): ninguna más pequeña (lo fino, una espina o un
 * cuerno, se hace de pocas bocanadas del tamaño de un bulto de la nube, no de muchas diminutas).
 */
export function bocanadasDeBloque(tam: readonly [number, number, number], semilla: number, rMin = 0): Bocanada[] {
  const [a, b] = [...tam].sort((x, y) => x - y) as [number, number, number];
  let r = Math.max(0.4 * a, 0.22 * b, rMin, 1e-6);
  let n: [number, number, number] = [1, 1, 1];
  for (let k = 0; k < 12; k++) {
    n = tam.map((d) => Math.max(1, Math.round(d / (1.5 * r)))) as [number, number, number];
    if (n[0] * n[1] * n[2] <= MAX_BOCANADAS) break;
    r *= 1.2;
  }
  const rand = rng(semilla);
  const out: Bocanada[] = [];
  for (let i = 0; i < n[0]; i++)
    for (let j = 0; j < n[1]; j++)
      for (let k = 0; k < n[2]; k++) {
        const c = [i, j, k].map((q, e) => {
          const ne = n[e]!;
          if (ne === 1) return (rand() - 0.5) * 0.2;
          return ((q + 0.5) / ne - 0.5) * 0.9 + (rand() - 0.5) * (0.5 / ne);
        }) as [number, number, number];
        // Abajo, más gris (la base de una nube), arriba blanca.
        const shade = Math.min(1, 0.86 + 0.14 * (c[1] + 0.5) + (rand() - 0.5) * 0.08);
        const rr = r * (0.8 + 0.45 * rand());
        out.push({ u: c, r: rr, shade });
        // A big puff grows smaller ones on its top, as the cauliflower of a cumulus (WMO, «Cumulus congestus»).
        if (rr > 2.2 * rMin && rMin > 0)
          for (let q = 0; q < 2; q++) {
            const a = rand() * Math.PI * 2;
            const e = 0.35 + 0.5 * rand();
            const d = rr * 0.75;
            out.push({ u: c, r: rr * (0.42 + 0.15 * rand()), shade: Math.min(1, shade + 0.04), o: [d * Math.cos(a) * Math.cos(e), d * Math.sin(e), d * Math.sin(a) * Math.cos(e)] });
          }
      }
  return out;
}

/**
 * EL DETALLE DE UN CUERPO DE NUBE POR LO QUE OCUPA EN PANTALLA (D158, T116; nuestro). Antes el LOD contaba largos de la
 * figura (6 L y 14 L: ~10 y ~23 km para el dragón), y como el dragón de 3,6 km nunca se aleja tanto, iba siempre al
 * máximo (~110 000 triángulos). Ahora se mide el radio de la bocanada media en píxeles de la pantalla (los físicos: las
 * facetas se ven en ellos) a la distancia real a la cámara:
 * - «cerca» (≥ `PX_CERCA`): las bocanadas redondas (80 caras) con su coliflor (el dragón: ~100 000 triángulos);
 * - «medio» (≥ `PX_MEDIO`): las mismas, sin la coliflor (~66 000);
 * - «tosco» (≥ `PX_LEJOS`): sin coliflor y de 36 caras (un dodecaedro, que aún se lee redondo a ese tamaño; ~30 000);
 * - «lejos»: un bulto por bloque (~2 000).
 */
export type DetalleNube = "cerca" | "medio" | "tosco" | "lejos";
export const PX_CERCA = 24;
export const PX_MEDIO = 10;
export const PX_LEJOS = 3;

/** El radio en píxeles de una bocanada de `radioM` m a `distM` m, con `pxPorRad` píxeles por radián en la pantalla. */
export const pxDeBocanada = (radioM: number, distM: number, pxPorRad: number): number => (radioM / Math.max(distM, 1e-6)) * pxPorRad;

/** El detalle que toca a esa distancia. */
export function detalleNube(radioM: number, distM: number, pxPorRad: number): DetalleNube {
  const px = pxDeBocanada(radioM, distM, pxPorRad);
  return px >= PX_CERCA ? "cerca" : px >= PX_MEDIO ? "medio" : px >= PX_LEJOS ? "tosco" : "lejos";
}
