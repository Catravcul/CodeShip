import { CONDUCTAS_AVES_INSIGNIA } from "./conductas-aves-insignia";
import { CONDUCTAS_OASIS } from "./conductas-oasis";
import { CONDUCTAS_PREHISTORICOS } from "./conductas-prehistoricos";
import { CONDUCTAS_CRETACICOS } from "./conductas-cretacicos";
import { CONDUCTAS_BOMBYX } from "./conductas-bombyx";
import { CONDUCTAS_INSECTOS } from "./conductas-insectos";
import { CONDUCTAS_S1 } from "./conductas-s1";
import { CONDUCTAS_S1_MAS } from "./conductas-s1-mas";
import { CONDUCTAS_S1_ARTICO } from "./conductas-s1-artico";
import { CONDUCTAS_S3_MAMIFEROS } from "./conductas-s3-mamiferos";
import { CONDUCTAS_S3_AVES } from "./conductas-s3-aves";
import { CONDUCTAS_S3_GALAPAGOS } from "./conductas-s3-galapagos";
import { CONDUCTAS_DRAGON } from "./conductas-dragon";
import { CONDUCTAS_WENDIGO } from "./conductas-wendigo";
import { CONDUCTAS_ANACONDA } from "./conductas-anaconda";
import { CONDUCTAS_MALAMUTE } from "./conductas-malamute";
import { CONDUCTAS_CERDO } from "./conductas-cerdo";
import { CONDUCTAS_S2 } from "./conductas-s2";
import { CONDUCTAS_S2_MAS } from "./conductas-s2-mas";
import { CONDUCTAS_S2_HADAL } from "./santuario2-hadal";
import { CONDUCTAS_S2_HADAL_RICO } from "./santuario2-hadal-rico";
import { CONDUCTAS_EXPLOTADOS } from "./conductas-explotados";
import { CONDUCTAS_SABANA } from "./conductas-sabana";
import { CONDUCTAS_SABANA_MAP } from "./conductas-sabana-map";
import { CONDUCTAS_SABANA_MAP_2 } from "./conductas-sabana-map-2";
import { CONDUCTAS_SELVA } from "./conductas-selva";
import type { Categoria, Conducta } from "./conductas";

/**
 * TODAS LAS CONDUCTAS (T18; docs/design/morfologia.md §Conductas): las de los 17 insectos de la nave, los animales del
 * santuario 1 y el pulpo; y (T20) las de las especies de T19a (`conductas-s1-mas.ts`) y de T19b, los mamíferos y las
 * aves de fuera del santuario 3 (`conductas-s3-mamiferos.ts`, `conductas-s3-aves.ts`; T81, la fauna de Galápagos de la isla:
 * `conductas-s3-galapagos.ts`); y (T38, D22) las de la anaconda
 * (`conductas-anaconda.ts`) y del malamute, cuyo cachorro está en el piso de cría (`conductas-malamute.ts`); (T63, D67)
 * las del cerdo y las gallinas del santuario 1 (`conductas-cerdo.ts`); y (T64) las de
 * los del santuario 2: sus maestros y su fauna abisal (`conductas-s2.ts`; T72, los nuevos: `conductas-s2-mas.ts`); y la
 * fauna de la selva amazónica del 1, Mamirauá (`conductas-selva.ts`); y (SM4b) las de las especies que añade la sabana
 * nueva (`conductas-sabana-map.ts`).
 */
export const CONDUCTAS: readonly Conducta[] = [...CONDUCTAS_AVES_INSIGNIA, ...CONDUCTAS_OASIS, ...CONDUCTAS_PREHISTORICOS, ...CONDUCTAS_CRETACICOS, ...CONDUCTAS_S1, ...CONDUCTAS_INSECTOS, ...CONDUCTAS_S1_MAS, ...CONDUCTAS_S1_ARTICO, ...CONDUCTAS_S3_MAMIFEROS, ...CONDUCTAS_S3_AVES, ...CONDUCTAS_S3_GALAPAGOS, ...CONDUCTAS_ANACONDA, ...CONDUCTAS_MALAMUTE, ...CONDUCTAS_CERDO, ...CONDUCTAS_S2, ...CONDUCTAS_S2_MAS, ...CONDUCTAS_S2_HADAL, ...CONDUCTAS_S2_HADAL_RICO, ...CONDUCTAS_EXPLOTADOS, ...CONDUCTAS_DRAGON, ...CONDUCTAS_WENDIGO, ...CONDUCTAS_SABANA, ...CONDUCTAS_SABANA_MAP, ...CONDUCTAS_SABANA_MAP_2, ...CONDUCTAS_SELVA, ...CONDUCTAS_BOMBYX];

const POR_ESPECIE = new Map<string, Conducta[]>();
const add = (especie: string, c: Conducta) => {
  const xs = POR_ESPECIE.get(especie) ?? [];
  if (!xs.includes(c)) xs.push(c);
  POR_ESPECIE.set(especie, xs);
};
for (const c of CONDUCTAS) add(c.especie, c);
// T28 (pendiente de T20): las hembras con figura propia (las cabras del santuario 3) tienen como suyas las conductas
// en las que son la madre o la protagonista (el parto, el cabrito en el risco, las madres junto a los riscos), además
// de salir en las del macho.
for (const c of CONDUCTAS) for (const a of c.reparto) if (a.especie?.endsWith("-hembra") && (a.papel === "madre" || a.papel === "adulto")) add(a.especie, c);

/** Las conductas de una especie (vacío si aún no tiene). */
export const conductasDe = (especie: string): readonly Conducta[] => POR_ESPECIE.get(especie) ?? [];
export const conductaDe = (especie: string, id: string): Conducta | undefined => conductasDe(especie).find((c) => c.id === id);
/** ¿Es de la categoría (la principal o una de las demás)? */
export const enCategoria = (c: Conducta, cat: Categoria): boolean => c.categoria === cat || (c.tambien ?? []).includes(cat);
