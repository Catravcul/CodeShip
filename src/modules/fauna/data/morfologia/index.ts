import { INSECTOS_NAVE } from "./insectos-nave";
import { ANIMALES_S1 } from "./santuario1";
import { PULPO } from "./pulpo";
import type { Morfologia, Plan } from "./tipos";

/**
 * La librería de morfología (docs/design/morfologia.md): cada especie de los santuarios con su esqueleto de bloques,
 * sus medidas con fuente y sus gestos. `PENDIENTES` lista las que aún no tienen esqueleto propio (siguen con el cuerpo
 * de `fauna/domain/animal-body.ts`); la prueba falla si una especie de los santuarios no está en ninguna de las dos.
 */
export const MORFOLOGIAS: readonly Morfologia[] = [...INSECTOS_NAVE, ...ANIMALES_S1, PULPO];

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
  // Santuario 3, fuera (aerial-sanctuary/data/bioma-real.ts).
  P("ibice", "Íbice del Himalaya", 3, "cuadrupedo", "ungulado trepador; cuernos de cimitarra y barba"),
  P("markhor", "Markhor", 3, "cuadrupedo", "cuernos en sacacorchos y melena"),
  P("bharal", "Bharal", 3, "cuadrupedo", "cuernos hacia los lados; franja negra"),
  P("marmota", "Marmota de cola larga", 3, "cuadrupedo", "se yergue a vigilar (alerta sobre las patas traseras)"),
  P("pika", "Pika orejuda", 3, "cuadrupedo", "orejas redondas, sin cola visible"),
  P("ardilla", "Ardilla voladora lanuda", 3, "cuadrupedo", "patagio entre las patas para planear"),
  P("zorro", "Zorro rojo", 3, "cuadrupedo", "como el zorro ártico, de cola con la punta blanca"),
  P("leopardo", "Leopardo de las nieves", 3, "cuadrupedo", "felino digitígrado; cola casi tan larga como el cuerpo"),
  P("quebrantahuesos", "Quebrantahuesos", 3, "ave", "alas largas y cola en rombo; barba negra"),
  P("buitre", "Buitre del Himalaya", 3, "ave", "planeador de alas anchas; cuello desnudo"),
  P("aguila", "Águila real", 3, "ave", "garras y pico ganchudo"),
  P("cernicalo", "Cernícalo vulgar", 3, "ave", "se cierne en el aire (aleteo en el sitio)"),
  P("chova", "Chova piquigualda", 3, "ave", "pico amarillo, patas rojas"),
  P("treparriscos", "Treparriscos", 3, "ave", "trepa por la roca; alas con rojo carmín"),
  P("perdiz", "Perdiz nival del Himalaya", 3, "ave", "gallinácea; anda más que vuela"),
  P("paloma", "Paloma nival", 3, "ave", "como una paloma bravía clara"),
  P("vencejo", "Vencejo real", 3, "ave", "alas en hoz; casi no se posa"),
  P("ansar", "Ánsar indio", 3, "ave", "cuello largo; vuela en uve sobre el Himalaya"),
];
