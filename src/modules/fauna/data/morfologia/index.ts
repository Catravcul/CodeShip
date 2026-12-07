import { INSECTOS_NAVE } from "./insectos-nave";
import { ANIMALES_S1 } from "./santuario1";
import { PULPO } from "./pulpo";
import { HEMBRAS_S3, MAMIFEROS_S3 } from "./santuario3-mamiferos";
import { AVES_S3 } from "./santuario3-aves";
import type { Morfologia, Plan } from "./tipos";

/**
 * La librería de morfología (docs/design/morfologia.md): cada especie de los santuarios con su esqueleto de bloques,
 * sus medidas con fuente y sus gestos. `PENDIENTES` lista las que aún no tienen esqueleto propio (siguen con el cuerpo
 * de `fauna/domain/animal-body.ts`); la prueba falla si una especie de los santuarios no está en ninguna de las dos.
 */
export const MORFOLOGIAS: readonly Morfologia[] = [...INSECTOS_NAVE, ...ANIMALES_S1, PULPO, ...MAMIFEROS_S3, ...HEMBRAS_S3, ...AVES_S3];

const POR_ID = new Map(MORFOLOGIAS.map((m) => [m.id, m]));
export const morfologia = (id: string): Morfologia | undefined => POR_ID.get(id);

export interface Pendiente {
  readonly id: string;
  readonly nombre: string;
  readonly santuario: 1 | 3;
  readonly plan: Plan;
  /** Qué le falta o qué tiene de propio. */
  readonly nota: string;
}

const P = (id: string, nombre: string, santuario: 1 | 3, plan: Plan, nota: string): Pendiente => ({ id, nombre, santuario, plan, nota });

export const PENDIENTES: readonly Pendiente[] = [
  // Santuario 1 (sanctuary-one/data/site.ts SPECIES_MODEL).
  P("morsa", "Morsa", 1, "pinnipedo", "como la foca, con colmillos, bigotera y aletas traseras que gira bajo el cuerpo para andar a cuatro patas, como los leones marinos"),
  P("lobo-artico", "Lobo ártico", 1, "cuadrupedo", "digitígrado; orejas de punta, cola en tres tramos"),
  P("zorro-artico", "Zorro ártico", 1, "cuadrupedo", "digitígrado; cola gruesa"),
  P("liebre-artica", "Liebre ártica", 1, "cuadrupedo", "patas traseras largas y salto; orejas de punta negra"),
  P("reno", "Reno", 1, "cuadrupedo", "ungulado (anda de puntillas sobre las pezuñas); cornamenta"),
  P("buey-almizclero", "Buey almizclero", 1, "cuadrupedo", "ungulado; cuernos y faldón de lana"),
  P("pinguino", "Pingüino de Adelia", 1, "ave", "erguido; alas-aleta rígidas que reman; anillo blanco del ojo"),
  P("pinguino-emperador", "Pingüino emperador", 1, "ave", "erguido; parches auriculares amarillos"),
  // Santuario 3, fuera: hechos (T19b, santuario3-mamiferos.ts y santuario3-aves.ts).
];
