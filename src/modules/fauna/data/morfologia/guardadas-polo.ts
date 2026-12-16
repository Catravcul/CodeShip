/**
 * K8: LAS ESPECIES GUARDADAS DEL ÁREA POLAR DEL 1 (Berón 2026-12-16: «nos quedamos con el que tenga más animales, los que
 * no vayan se guardan, pues existe la posibilidad de que se creen nuevos biomas a futuro»). El área polar es del Ártico
 * (el estrecho de Nares; docs/design/santuario1.md «El área polar»); estas no viven allí. No se borra nada: su figura
 * (`santuario1.ts`, `santuario1-mas.ts`), sus conductas (`conductas-s1*.ts`), su modelo del catálogo
 * (`sanctuary-one/data/models/base.ts`) y sus datos del 1 (rasgos, ciclo de vida, etograma, trato, comida y viaje, por
 * su `clave`) se quedan; solo salen de la escena, del catálogo del área y del cambio de forma.
 *
 * Cómo vuelven: un área o un bioma de su región (p. ej., una costa antártica) las pone en su escena y en su catálogo
 * (`catalogos/data/catalogos.ts`) y las quita de aquí; el 1 las vuelve a usar con su `clave` en `site.ts`
 * (`SPECIES_MODEL`, `NESTS`), `fauna/domain/population.ts` (`PER_HUMAN`, `GROUPS`) y `iceberg.ts`.
 */
export interface Guardada {
  /** Su id en la librería de morfología (y su modelo del catálogo). */
  readonly morf: string;
  /** Su clave de fauna del 1 (rasgos, ciclos, etograma, tratos), si la tiene. */
  readonly clave?: string;
  readonly nombre: string;
  /** De dónde es de verdad. */
  readonly region: "antartida" | "templada";
  readonly porque: string;
  /** Su par en el Ártico, que la sustituye en el área (si lo tiene). */
  readonly sustituta?: string;
  readonly fuente: string;
}

export const GUARDADAS_POLO: readonly Guardada[] = [
  { morf: "foca", clave: "Seal", nombre: "Foca de Weddell", region: "antartida", porque: "vive solo alrededor de la Antártida, en el hielo fijo", sustituta: "foca-anillada", fuente: "Australian Antarctic Division, «Weddell seal», https://www.antarctica.gov.au/about-antarctica/animals/seals/weddell-seal/" },
  { morf: "pinguino", clave: "Penguin", nombre: "Pingüino de Adelia", region: "antartida", porque: "cría solo en la costa antártica; no hay pingüinos en el hemisferio norte", sustituta: "arao", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Ad%C3%A9lie_penguin" },
  { morf: "pinguino-emperador", clave: "EmperorPenguin", nombre: "Pingüino emperador", region: "antartida", porque: "cría solo en el hielo fijo antártico; no tiene par en el Ártico (el arao ocupa el sitio de los dos pingüinos)", sustituta: "arao", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Emperor_penguin" },
  { morf: "petrel-niveo", clave: "SnowPetrel", nombre: "Petrel níveo", region: "antartida", porque: "cría solo en la Antártida y sus islas", sustituta: "gaviota-marfil", fuente: "Australian Antarctic Division, «Snow petrel», https://www.antarctica.gov.au/about-antarctica/animals/flying-birds/petrels-and-shearwaters/snow-petrel/" },
  { morf: "delfin", nombre: "Delfín mular", region: "templada", porque: "vive en mares templados y tropicales; no llega al Alto Ártico ni a la Antártida", sustituta: "beluga", fuente: "NOAA Fisheries, https://www.fisheries.noaa.gov/species/common-bottlenose-dolphin" },
];
