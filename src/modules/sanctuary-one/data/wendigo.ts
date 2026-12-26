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

/**
 * EL WENDIGO, HÉROE (Berón 2026-12-17 21:03: «el wendigo dejará de ser un gigante y pasará a ser 3 m de alto y pasa a ser
 * héroe»; docs/design/macrocosmos.md, nivel 5: los héroes no son gigantes y resaltan por su apariencia compleja). The same
 * sculpted body (adapters/three/wendigo.ts, built for 4,6 m) drawn at 3 m; it walks a round on the ice among the bears
 * and flies low with the magnate's grimorio. The glacier's guardian (who receives the pig) is the anaconda again
 * (data/guardian-emblema.ts).
 */
export const HEROE_WENDIGO = {
  /** With its antlers, freed (his sheet). Before, 3 m (Berón 2026-12-17 21:03, «3 m de alto»). */
  altoM: { value: 3.5, label: "nuestro", source: "lámina de Berón «Wendigo: forma liberada» (2026-12-26): 3,50 m (aprox.), con las astas" } as Hecho<number>,
  /** His height as a man, the form of the sanctuary in peace (m). */
  altoHumanoM: { value: 1.92, label: "nuestro", source: "lámina de Berón «Wendigo Spirit Concept Sheet» (2026-12-26): 1.920 mm" } as Hecho<number>,
  /** Its round on the ice (centre and radius, m): the bears' cap, south-west of the sea (data/site.ts NESTS), all on land. */
  ronda: { value: { x: -140, z: -180, r: 30 }, label: "nuestro", source: "nuestro: en el casquete de los osos; prueba domain/wendigo.test.ts (todo en tierra)" } as Hecho<{ x: number; z: number; r: number }>,
  /** Its pace (m/s): a person's walk (1,4 m/s at 1,8 m) by dynamic similarity, √(3/1,8) ≈ 1,3 ×, slowed to a stalk. */
  pasoMs: { value: 1.6, label: "nuestro", source: "Alexander (1989), Physiol. Rev. 69:1199 (número de Froude); el paso al acecho, nuestro" } as Hecho<number>,
  /** How high its feet go when it flies (m over the ice). */
  vueloM: { value: 12, label: "nuestro", source: "nuestro" } as Hecho<number>,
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
