/**
 * EL WENDIGO, GUARDIÁN DEL GLACIAR (Berón 2026-12-17 11:20: «Wendigo será el guardián, normalmente los guardianes deben
 * ser ficticios, recuerda respetar la escala de la anaconda para crear su tamaño y que al ser guardián tiene el grimorio
 * de la magnate por lo cual puede también volar por el sanctuary, créalo al detalle tal cual la imagen que te paso, pero
 * agrégale una cola»). The anaconda went to the selva (src/selva.ts flies her over the Amazon); the glacier's guardian is
 * now the wendigo of the Algonquian peoples' stories: a gaunt giant of the northern winter, here drawn after Berón's
 * picture (a deer's skull with wide antlers, a black mane, emaciated reddish-grey skin over the ribs, very long arms
 * with clawed fingers, digitigrade legs, a ragged loincloth) and, as he asked, a tail.
 */
export interface Hecho<T> {
  readonly value: T;
  readonly label: "real" | "ficción" | "nuestro";
  readonly source: string;
}
const W = "Wikipedia, «Wendigo», https://en.wikipedia.org/wiki/Wendigo";

export const WENDIGO = {
  /** Its height standing (before the guardian scale): as long as the adult anaconda the 1's scale starts from. */
  altoM: { value: 4.6, label: "nuestro", source: `${W} (el folclore lo describe como un gigante demacrado; sin medida fija); 4,6 m, el largo de la anaconda adulta (fauna/data/morfologia/anaconda.ts), para que la escala de guardián sea la misma` } as Hecho<number>,
  aspecto: { value: "cráneo de ciervo con cornamenta ancha, crin negra, piel gris rojiza pegada a las costillas, brazos larguísimos con garras, patas digitígradas, taparrabos raído y cola", label: "ficción", source: `Imagen de Berón (2026-12-17); ${W} (demacrado, la piel tensa sobre los huesos, los ojos hundidos, en algunos relatos con cornamenta)` } as Hecho<string>,
  /** Its walk round the sanctuary, out at sea beyond the icebergs (m from the centre), and a pace (m/s at its size). */
  rondaR: { value: 950, label: "nuestro", source: "R9: el recorrido de la anaconda desde T47 (data/site.ts RECORRIDO_ANACONDA): fuera de los edificios-árbol y de los dos icebergs, dentro de la calma del piteraq (1 400 m); antes, 2 700 m" } as Hecho<number>,
  /** R9: its pace (m/s): a giant's walk by dynamic similarity (Froude: v ∝ √largo; 1,4 m/s of a 1,8 m person × √2 000 ≈ 63), slowed to a stalk. */
  pasoMs: { value: 40, label: "nuestro", source: "Alexander (1989), «Optimization and gaits in the locomotion of vertebrates», Physiol. Rev. 69:1199 (semejanza dinámica, número de Froude); el paso al acecho, nuestro" } as Hecho<number>,
  /** The magnate grimorio: it flies too; how long it walks, how long it flies in each round (s). */
  andaS: { value: 150, label: "nuestro", source: "nuestro" } as Hecho<number>,
  vuelaS: { value: 90, label: "nuestro", source: "nuestro" } as Hecho<number>,
  /** How high its feet go when it flies (m over the sea). */
  vueloM: { value: 900, label: "nuestro", source: "nuestro" } as Hecho<number>,
} as const;

export type FaseWendigo = "anda" | "despega" | "vuela" | "baja";

/** Where in its round it is at time t (s): walking, taking off, flying, landing; `k` 0..1 within the phase. */
export function faseWendigo(t: number): { fase: FaseWendigo; k: number } {
  const A = WENDIGO.andaS.value;
  const V = WENDIGO.vuelaS.value;
  const S = 12;
  const c = ((t % (A + V)) + A + V) % (A + V);
  if (c < A) return { fase: "anda", k: c / A };
  const v = c - A;
  if (v < S) return { fase: "despega", k: v / S };
  if (v > V - S) return { fase: "baja", k: (v - (V - S)) / S };
  return { fase: "vuela", k: (v - S) / (V - 2 * S) };
}
