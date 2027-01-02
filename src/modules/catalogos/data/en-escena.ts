import type { LevelId } from "@modules/levels/data/levels";
import type { EnEscena } from "../domain/catalogo";
import { MODELS } from "@modules/sanctuary-one/data/catalog";
import { GUARDADAS_POLO_IDS } from "@modules/fauna/data/morfologia";
import { LOBES, SPECIES_MODEL, TOWERS } from "@modules/sanctuary-one/data/site";
import { PODEROSOS } from "@modules/sanctuary-one/data/poderosos";
import { MAESTROS_S1 } from "@modules/sanctuary-one/data/maestros";
import { censoS1, EMBLEMA_AREA2_S1, GUARDIAN_AREA2_S1, GUARDIAN_DE_EMBLEMA_S1 } from "@modules/sanctuary-one/application/personajes";
import { AREA2_S1 } from "@modules/sanctuary-one/data/segunda-area";
import { REAL_SPECIES } from "@modules/aerial-sanctuary/data/bioma-real";
import { EMBLEMA_S2, MAESTROS, MAESTROS_S2 } from "@modules/aerial-sanctuary/data/maestros";
import { ENCARGADOS } from "@modules/aerial-sanctuary/data/encargados";
import { ESPECIES_S2 } from "@modules/aerial-sanctuary/data/fauna-s2";
import { ESPECIES_HADAL, FIJOS_HADAL, sitiosFondo } from "@modules/aerial-sanctuary/data/fondo-hadal";
import { CUERPOS } from "@modules/aerial-sanctuary/data/centro-galactico";
import { COMPUERTAS_S2 } from "@modules/aerial-sanctuary/data/compuertas";
import { buildLayout } from "@modules/aerial-sanctuary/data/layout";
import { censoS2, censoS3, EMBLEMA_FONDO_S2, EMBLEMA_ISLA_S3, GUARDIAN_FONDO_S2, GUARDIAN_ISLA_S3 } from "@modules/aerial-sanctuary/application/personajes";
import { insigniasDe } from "@modules/insignias/data/insignias";
import { SIN_JORNADA } from "@modules/aerial-sanctuary/application/gente";
import { STAFF } from "@modules/sanctuary-one/data/site";
import { FAUNA_NUBES } from "@modules/nubes-abierto/data/fauna";
import { HABITATS_NUBES, NODOS } from "@modules/nubes-abierto/data/nubes-abierto";
import { ES } from "@modules/nubes-abierto/domain/plantado";
import { HABITATS_TIERRA, NODOS_TIERRA } from "@modules/earth-medium/data/earth-medium";
import { FAUNA_TIERRA } from "@modules/earth-medium/data/fauna";
import { ES_TIERRA } from "@modules/earth-medium/domain/plantado";
import { FAUNA_OASIS } from "@modules/oasis/data/fauna";
import { censoOasis } from "@modules/oasis/application/personajes";
import { sitiosOasis } from "@modules/oasis/application/sitios";
import { SPECIES_CATALOG } from "@modules/adoption/data/catalog";
import { CAPAS_SOL } from "@modules/sol/data/capas";
import { DOMENICA_ID, GRUPOS, MANCHAS, PUNTO_DESCENSO } from "@modules/sol/data/escena";

/**
 * LO QUE SALE EN LA ESCENA DE CADA SANTUARIO, POR ÁREAS (D176, T135; docs/design/catalogos.md), sacado de los mismos
 * registros que lee su escena (nunca de Three.js, nunca a mano): sus especies, objetos, sitios y personajes. Lo que se añada
 * a esos registros aparece aquí solo, y la prueba común (`catalogos.test.ts`) pide su entrada en el catálogo del área.
 */
export type AreaCatalogo = "s1" | "s1-area2" | "s1-earth-medium" | "s2-nave" | "s2-fondo" | "s3-reino" | "s3-isla" | "s3-nubes" | "s4" | "s6" | "s8";

export const AREA_NOMBRE: Readonly<Record<AreaCatalogo, string>> = {
  s1: "Santuario 1 (terrestre)",
  "s1-area2": `Santuario 1: ${AREA2_S1.nombre.charAt(0).toLowerCase()}${AREA2_S1.nombre.slice(1)}`,
  "s1-earth-medium": "Santuario 1: earth medio, en mundo abierto",
  "s2-nave": "Santuario 2: la nave",
  "s2-fondo": "Santuario 2: el fondo de la fosa",
  "s3-reino": "Santuario 3: el reino de las nubes",
  "s3-isla": "Santuario 3: la Isla de las alturas",
  "s3-nubes": "Santuario 3: las nubes en mundo abierto",
  s4: "Santuario 4 (subterráneo): el oasis",
  s6: "Santuario 6 (espacio): la estación y la nave",
  s8: "Santuario 8: el Sol",
};

/**
 * Las áreas de cada nivel: un nivel nuevo no compila sin su fila (como `CENSOS` de fauna/application/guardias.ts); un
 * nivel sin escena aún, sin áreas.
 */
export const AREAS_DE_NIVEL: Readonly<Record<LevelId, readonly AreaCatalogo[]>> = {
  terrestre: ["s1", "s1-area2", "s1-earth-medium"],
  marino: ["s2-nave", "s2-fondo"],
  aereo: ["s3-reino", "s3-isla", "s3-nubes"],
  subterraneo: ["s4"],
  nucleo: [],
  espacio: ["s6"],
  sol: ["s8"],
};

/** Las crías del catálogo de modelos del 1 (`models/servicios.ts`, el piso de cría): de qué especie son. */
export const CRIA_DE: Readonly<Record<string, string>> = { osezno: "oso-polar", "cria-foca": "foca-anillada", "polluelo-pinguino": "pinguino", "cachorro-malamute": "malamute" };

/** Los colosales del 1 que no son modelos del catálogo: el cerdo gigante, la gallina maestra y su guardián (R9: el Wendigo, o la anaconda si `GUARDIAN_DE_EMBLEMA_S1` la elige). */
export const COLOSALES_S1: readonly string[] = ["cerdo", "gallina", GUARDIAN_DE_EMBLEMA_S1];

/** Los personajes de la fosa y de la isla (las segundas partes, D163): salen allí, no en la nave ni en el reino. */
const DE_AREA2 = new Set<string>([EMBLEMA_AREA2_S1.id, GUARDIAN_AREA2_S1.id]);
const DE_FONDO = new Set([EMBLEMA_FONDO_S2, GUARDIAN_FONDO_S2]);
const DE_ISLA = new Set([EMBLEMA_ISLA_S3, GUARDIAN_ISLA_S3]);

const lista = () => {
  const out = new Map<string, EnEscena>();
  const add = (tipo: EnEscena["tipo"], id: string, donde: string) => {
    if (!out.has(`${tipo}:${id}`)) out.set(`${tipo}:${id}`, { tipo, id, donde });
  };
  return { add, all: () => [...out.values()] };
};

function s1(): EnEscena[] {
  const l = lista();
  // K8: the ones kept for a future biome are in the models' catalogue but not in the scene (guardadas-polo.ts).
  for (const m of MODELS.filter((x) => x.category === "animal" && !GUARDADAS_POLO_IDS.has(x.id))) l.add("especie", CRIA_DE[m.id] ?? m.id, `el catálogo de modelos (${m.id})`);
  for (const id of Object.values(SPECIES_MODEL)) l.add("especie", id, "la fauna del mar, los casquetes y los icebergs");
  for (const id of COLOSALES_S1) l.add("especie", id, "el globo, el mar y la lengua del glaciar");
  for (const p of PODEROSOS) l.add("especie", p.morf, `poderoso ${p.id}`);
  for (const m of MAESTROS_S1) l.add("especie", m.id, "maestro");
  for (const p of censoS1().filter((x) => !DE_AREA2.has(x.id))) l.add("personaje", p.id, `Personajes (${p.clase})`);
  for (const t of TOWERS) l.add("sitio", t.id, "edificio-árbol");
  for (const c of new Set(LOBES.map((x) => x.name.split(":")[0]!))) l.add("sitio", `casquete:${c}`, "casquete");
  return l.all();
}

/** K7: the 1's second area (data/segunda-area.ts, src/s1-segunda-area.ts; today the Serengeti). */
function s1Area2(): EnEscena[] {
  const l = lista();
  for (const f of AREA2_S1.fauna) l.add("especie", f.id, `la fauna ${AREA2_S1.en}`);
  for (const p of censoS1().filter((x) => DE_AREA2.has(x.id))) {
    l.add("especie", p.registro, p.clase);
    l.add("personaje", p.id, `Personajes (${p.clase})`);
  }
  for (const s of AREA2_S1.sitios()) l.add("sitio", s.id, `el Mapa ${AREA2_S1.en}`);
  return l.all();
}

function s2Nave(): EnEscena[] {
  const l = lista();
  for (const m of MAESTROS_S2) l.add("especie", m.id, "maestro");
  l.add("especie", EMBLEMA_S2.id, "emblema (nace en el agujero negro y crece con el kraken)");
  l.add("especie", "kraken", "protector");
  for (const e of ESPECIES_S2) l.add("especie", e.id, "fauna abisal de la nave");
  for (const p of censoS2().filter((x) => !DE_FONDO.has(x.id))) l.add("personaje", p.id, `Personajes (${p.clase})`);
  for (const c of CUERPOS) l.add("sitio", c.id, "el sistema solar de la nave");
  l.add("sitio", "agujero-negro", "el polo de abajo de la nave");
  for (const g of COMPUERTAS_S2) l.add("objeto", g.id, "compuerta de la nave");
  for (const n of STAFF) l.add("personaje", n, "su gente (gente-escena.ts)");
  return l.all();
}

function s2Fondo(): EnEscena[] {
  const l = lista();
  for (const e of ESPECIES_HADAL) l.add("especie", e.id, "fauna hadal");
  for (const f of FIJOS_HADAL) l.add("especie", f.id, "el bosque fijo del fondo (K10)");
  l.add("especie", "xenofioforos", "el campo de xenofióforos");
  for (const p of censoS2().filter((x) => DE_FONDO.has(x.id))) {
    l.add("especie", p.registro, p.clase);
    l.add("personaje", p.id, `Personajes (${p.clase})`);
  }
  for (const s of sitiosFondo()) l.add("sitio", s.id, "el Mapa del fondo");
  for (const n of STAFF) l.add("personaje", n, "su gente (gente-escena.ts)");
  return l.all();
}

function s3Reino(): EnEscena[] {
  const l = lista();
  for (const m of MAESTROS) l.add("especie", m.id, "maestro");
  for (const e of ENCARGADOS) l.add("especie", e.id, "encargado");
  l.add("especie", "dragon", "protector");
  for (const p of censoS3().filter((x) => !DE_ISLA.has(x.id))) l.add("personaje", p.id, `Personajes (${p.clase})`);
  for (const i of buildLayout(1, "nubes").islands.filter((x) => x.id !== "bioma")) l.add("sitio", i.id, "isla del reino");
  for (const n of SIN_JORNADA) l.add("personaje", n, "su gente (gente-escena.ts)");
  return l.all();
}

function s3Isla(): EnEscena[] {
  const l = lista();
  for (const s of REAL_SPECIES) l.add("especie", s.id, s.kind === "animal" ? "fauna de la isla" : "flora de la isla");
  for (const p of censoS3().filter((x) => DE_ISLA.has(x.id))) {
    l.add("especie", p.registro, p.clase);
    l.add("personaje", p.id, `Personajes (${p.clase})`);
  }
  l.add("sitio", "bioma", "la isla");
  for (const n of STAFF) l.add("personaje", n, "su gente (gente-escena.ts)");
  return l.all();
}

/** The clouds in the open world (src/nubes-abierto.ts). */
function s3Nubes(): EnEscena[] {
  const l = lista();
  for (const f of FAUNA_NUBES) l.add("especie", f.id, "la fauna de las nubes");
  for (const id of Object.values(ES)) l.add("especie", id, "la flora de las nubes");
  for (const s of [...HABITATS_NUBES, ...NODOS]) l.add("sitio", s.id, "el Mapa de las nubes");
  l.add("sitio", "comandante", "el dragón de gas");
  for (const i of insigniasDe("reino")) l.add("especie", i.especie, "insignia, junto a la cabeza del dragón de gas");
  for (const n of STAFF) l.add("personaje", n, "su gente (nubes-gente.ts)");
  return l.all();
}

/** Earth medium in the open world (src/earth-medium.ts). */
function s1EarthMedium(): EnEscena[] {
  const l = lista();
  for (const f of FAUNA_TIERRA) l.add("especie", f.id, "la fauna de Hell Creek");
  for (const id of Object.values(ES_TIERRA)) l.add("especie", id, "la flora de Hell Creek");
  for (const s of [...HABITATS_TIERRA, ...NODOS_TIERRA]) l.add("sitio", s.id, "el Mapa de earth medio");
  for (const i of insigniasDe("selva")) l.add("especie", i.especie, "insignia, en el cortejo del centro");
  for (const n of STAFF) l.add("personaje", n, "su gente (gente-escena.ts)");
  return l.all();
}

/** The underground oasis (src/oasis.ts). */
function s4(): EnEscena[] {
  const l = lista();
  for (const f of FAUNA_OASIS) l.add("especie", f.id, "la fauna de la cueva");
  for (const i of insigniasDe("oasis")) l.add("especie", i.especie, "insignia, en el cortejo del dragón");
  for (const p of censoOasis()) l.add("personaje", p.id, `Personajes (${p.clase})`);
  for (const s of sitiosOasis()) l.add("sitio", s.id, "el Mapa del oasis");
  for (const n of STAFF) l.add("personaje", n, "su gente (gente-escena.ts)");
  return l.all();
}

function s6(): EnEscena[] {
  const l = lista();
  // Lo que se adopta en el catálogo del portátil (catalogo-especies.md): sale en la estación o en la nave al llegar.
  for (const e of SPECIES_CATALOG) l.add("especie", e.id, "el catálogo de especies de a bordo");
  return l.all();
}

function s8(): EnEscena[] {
  const l = lista();
  l.add("especie", "ofanim", "los grupos de ofanim y Doménica");
  l.add("personaje", DOMENICA_ID, "Doménica, ofan");
  for (const g of GRUPOS) for (const m of g.miembros) l.add("personaje", m.id, `el grupo ${g.id}`);
  for (const c of CAPAS_SOL) l.add("sitio", `capa:${c.id}`, "las capas del Sol (la misión al núcleo)");
  for (const m of MANCHAS) l.add("sitio", m.id, "la fotosfera");
  l.add("sitio", PUNTO_DESCENSO.id, "la mancha grande");
  // L4: los edificios de plasma, fuera de la escena a escala real hasta rehacerlos (pendientes); siguen en el catálogo.
  return l.all();
}

export const EN_ESCENA: Readonly<Record<AreaCatalogo, () => EnEscena[]>> = {
  s1,
  "s1-area2": s1Area2,
  "s1-earth-medium": s1EarthMedium,
  "s2-nave": s2Nave,
  "s2-fondo": s2Fondo,
  "s3-reino": s3Reino,
  "s3-isla": s3Isla,
  "s3-nubes": s3Nubes,
  s4,
  s6,
  s8,
};
