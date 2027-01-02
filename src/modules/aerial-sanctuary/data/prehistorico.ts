import { FAUNA_PREHISTORICA_MORF } from "@modules/fauna/data/morfologia/prehistoricos";
import { dato, real, supuesto, type Dato } from "@modules/fauna/data/morfologia/tipos";

/**
 * EL BIOMA PREHISTÓRICO DE LAS NUBES (Berón 2027-01-01: «su fauna son esos insectos prehistóricos con tamaño duplicado que
 * es la regla para la fauna… y lo mismo para la flora»; docs/design/macrocosmos.md §7.6): quién vive y qué crece en él, con
 * su tamaño real y su fuente, y cuántas veces ese tamaño se dibuja (D173). Lo del Carbonífero, hace 359–299 millones de
 * años, como el bosque que tuvo la pirámide del 3 (carbonifero.ts, a tamaño real: sus gigantes se retiraron el 2026-11-28 y
 * vuelven aquí). Las flores y los lirios de su lámina no existían aún: se quedan, licencia de la lámina.
 */
export const FUERA_PREHISTORICO = 2;

export const FAUNA_PREHISTORICA: readonly string[] = FAUNA_PREHISTORICA_MORF.map((m) => m.id);

export interface PlantaPrehistorica {
  readonly id: string;
  readonly nombre: string;
  readonly latin: string;
  /** Su alto real (m), de adulta. */
  readonly alto: Dato<number>;
  readonly que: string;
}
const KERP = "Kerp, «A History of Palaeozoic Forests», Universidad de Hamburgo, https://www-archiv.fdm.uni-hamburg.de/b-online/kerp/ewald1.html";
export const FLORA_PREHISTORICA: readonly PlantaPrehistorica[] = [
  { id: "psaronius", nombre: "Helecho arbóreo", latin: "Psaronius", alto: dato(10, real("Wikipedia, https://en.wikipedia.org/wiki/Psaronius")), que: "Un tronco envuelto en raíces y una corona de frondes de 2 a 3 m" },
  { id: "lepidodendron", nombre: "Árbol de escamas", latin: "Lepidodendron", alto: dato(40, real(KERP)), que: "Un licopodio gigante: la corteza a rombos y la copa que se abre en dos una y otra vez" },
  { id: "sigillaria", nombre: "Árbol de sellos", latin: "Sigillaria", alto: dato(25, real(`${KERP}: 20–30 m`)), que: "Un tronco recto, con uno o dos penachos de hojas finas arriba" },
  { id: "calamites", nombre: "Cola de caballo gigante", latin: "Calamites", alto: dato(20, real(KERP)), que: "Un tallo hueco a tramos, como un bambú, con las hojas en anillos; crecía a la orilla de los lagos" },
  { id: "medullosa", nombre: "Helecho con semillas", latin: "Medullosa", alto: dato(5, supuesto(`nuestro: un árbol pequeño, con frondes de 4 m o más, como su grupo (${KERP})`)), que: "Parece un helecho, pero da semillas" },
];
