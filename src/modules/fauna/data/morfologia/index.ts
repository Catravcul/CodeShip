import { INSECTOS_NAVE } from "./insectos-nave";
import { ANIMALES_S1 } from "./santuario1";
import { ANIMALES_S1_MAS } from "./santuario1-mas";
import { ANIMALES_S1_ARTICO } from "./santuario1-artico";
import { GUARDADAS_POLO } from "./guardadas-polo";
import { FASES_INSECTO } from "./insecto-fases";
import { PULPO } from "./pulpo";
import { HEMBRAS_S3, MAMIFEROS_S3 } from "./santuario3-mamiferos";
import { AVES_S3 } from "./santuario3-aves";
import { GALAPAGOS_S3 } from "./santuario3-galapagos";
import { ANACONDA } from "./anaconda";
import { CERDO_Y_GALLINAS } from "./cerdo";
import { ANIMALES_S2 } from "./santuario2";
import { FAUNA_S2_MAS, MAESTROS_S2_MAS } from "./santuario2-mas";
import { FAUNA_HADAL_MORF } from "./santuario2-hadal";
import { FAUNA_HADAL_RICA } from "./santuario2-hadal-rico";
import { KRAKEN } from "./santuario2-protector";
import { DRAGON } from "./dragon";
import { WENDIGO_MORF } from "./wendigo";
import { EXPLOTADOS } from "./explotados";
import { DEINOTERIO, ICHTHYOTITAN, PALOMA_BRAVIA, PANGOLIN, PEZ_BORRON, QUETZALCOATLUS } from "./guardianes";
import { FAUNA_SABANA_MORF } from "./santuario1-sabana";
import { FAUNA_SABANA_MAP_MORF } from "./sabana-map";
import { FAUNA_SABANA_MAP_MORF_2 } from "./sabana-map-2";
import { FAUNA_SELVA_MORF } from "./santuario1-selva";
import { SEDA_MORF } from "./bombyx";
import { AVES_INSIGNIA } from "./aves-insignia";
import { FAUNA_OASIS_MORF } from "./oasis";
import { FAUNA_PREHISTORICA_MORF } from "./prehistoricos";
import { FAUNA_CRETACICA_MORF } from "./cretacicos";
import type { Morfologia, Plan } from "./tipos";

/**
 * La librería de morfología (docs/design/morfologia.md): cada especie de los santuarios con su esqueleto de bloques,
 * sus medidas con fuente y sus gestos. `PENDIENTES` lista las que aún no tienen esqueleto propio (siguen con el cuerpo
 * de `fauna/domain/animal-body.ts`); la prueba falla si una especie de los santuarios no está en ninguna de las dos.
 */
export const MORFOLOGIAS: readonly Morfologia[] = [...INSECTOS_NAVE, ...ANIMALES_S1, PULPO, ...ANIMALES_S1_MAS, ...ANIMALES_S1_ARTICO, ...FASES_INSECTO, ...MAMIFEROS_S3, ...HEMBRAS_S3, ...AVES_S3, ...GALAPAGOS_S3, ANACONDA, ...CERDO_Y_GALLINAS, ...ANIMALES_S2, ...MAESTROS_S2_MAS, ...FAUNA_S2_MAS, ...FAUNA_HADAL_MORF, ...FAUNA_HADAL_RICA, KRAKEN, DRAGON, WENDIGO_MORF, ...EXPLOTADOS, ...FAUNA_SABANA_MORF, ...FAUNA_SABANA_MAP_MORF, ...FAUNA_SABANA_MAP_MORF_2, ...FAUNA_SELVA_MORF, ...SEDA_MORF, ...AVES_INSIGNIA, ...FAUNA_OASIS_MORF, ...FAUNA_PREHISTORICA_MORF, ...FAUNA_CRETACICA_MORF];

/**
 * T81 (D103): las especies del Karakórum que vivían fuera del santuario 3 hasta que la isla pasó a Galápagos. Siguen en
 * la librería (su esqueleto, sus conductas y la galería), pero ya no salen en la isla (sí en el campo de guerra del santuario de aire, macrocosmos/data/santuarios-guerra.ts) ni son forma del cambio de
 * forma (magia/data/formas.ts `SIN_FORMA`).
 */
export const RETIRADAS_S3: ReadonlySet<string> = new Set([...MAMIFEROS_S3, ...HEMBRAS_S3, ...AVES_S3].map((m) => m.id));

/**
 * K8 (Berón 2026-12-16): las especies del área polar del 1 que no son del Ártico, guardadas para un futuro bioma
 * (`guardadas-polo.ts`, con su porqué y cómo vuelven). Como `RETIRADAS_S3`: siguen en la librería, pero no salen en la
 * fauna del área ni son forma del cambio de forma.
 */
export const GUARDADAS_POLO_IDS: ReadonlySet<string> = new Set(GUARDADAS_POLO.map((g) => g.morf));
export { GUARDADAS_POLO } from "./guardadas-polo";
export { SOLO_INSIGNIA } from "./aves-insignia";
/** Las del oasis subterráneo (el 4): todavía no son forma del cambio de forma (magia/data/formas.ts `SIN_FORMA`). */
export const DEL_OASIS: ReadonlySet<string> = new Set(FAUNA_OASIS_MORF.map((m) => m.id));
/** Los de Hell Creek (earth medio): no son forma del cambio de forma hasta que su mundo abierto los tenga (`SIN_FORMA`). */
export const DEL_CRETACICO: ReadonlySet<string> = new Set(FAUNA_CRETACICA_MORF.map((m) => m.id));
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
  // Santuario 1: hechos todos (santuario1.ts y santuario1-mas.ts, T19a).
  // Santuario 3, fuera: hechos todos (santuario3-mamiferos.ts y santuario3-aves.ts, T19b).
];

/**
 * H7: la figura de una especie para su retrato (el Mapa, «Personajes»): la librería, y también los guardianes y
 * emblemas de las segundas partes que tienen su esqueleto aparte (guardianes.ts: el Quetzalcoatlus, el Ichthyotitan,
 * la paloma bravía, el pez borrón; K7, el deinoterio y el pangolín de la sabana del 1).
 */
const GUARDIANES = new Map([QUETZALCOATLUS, ICHTHYOTITAN, PALOMA_BRAVIA, PEZ_BORRON, DEINOTERIO, PANGOLIN].map((m) => [m.id, m]));
export const figuraDeEspecie = (id: string): Morfologia | undefined => POR_ID.get(id) ?? GUARDIANES.get(id);
