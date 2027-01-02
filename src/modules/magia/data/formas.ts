import { SPECS } from "@modules/fauna/data/morfologia/insectos-nave";
import { DEL_OASIS, GUARDADAS_POLO_IDS, MORFOLOGIAS, RETIRADAS_S3, SOLO_INSIGNIA } from "@modules/fauna/data/morfologia";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";
import { vueloDe } from "@modules/fauna/data/morfologia/gesto-forma";
import { HUMANA, type Forma } from "../domain/formas";

/**
 * LAS FORMAS DEL CAMBIO DE FORMA (T54, D49; T78, D99: «los nuevos animales se deben incorporar al hechizo de cambio de
 * forma»). Salen de la librería de morfología (fauna/data/morfologia: `MORFOLOGIAS`), no de una lista a mano: toda
 * especie con esqueleto es una forma, salvo las que `SIN_FORMA` deja fuera diciendo por qué (formas.test.ts falla si
 * una especie nueva no está en ninguna de las dos). Para todos los integrantes, humanos o insectos: cada uno ve primero
 * su forma natural (domain/formas.ts `formasPosibles`).
 *
 * En el selector van en GRUPOS (`GRUPOS_FORMA`, un nivel más del menú árbol): los insectos de la nave (los maestros del 3)
 * y, de los demás, uno por santuario con su elemento (reglas.md §1.6): Tierra (el 1: los poderosos, los maestros, el
 * cerdo, la anaconda), Agua (el 2: sus maestros y la fauna abisal) y Alturas (el 3, fuera: la fauna de Galápagos de la
 * isla desde T81; las del Karakórum quedan fuera, en `SIN_FORMA`).
 *
 * Con rasgos de quien la toma (su pelo, su cara, su ropa: rasgos-forma.ts), por ahora solo los insectos; las demás, la
 * especie tal cual. Todas, del largo de su estatura por su talla (adapters/three/forma-figura.ts).
 */
const CORTO: Readonly<Record<string, string>> = {
  // Los insectos (T54): nombres cortos para un botón.
  abeja: "Abeja",
  abejorro: "Abejorro",
  avispon: "Avispón",
  mariposa: "Apolo",
  saltamontes: "Langosta",
  drosophila: "Drosófila",
  mosca: "Mosca",
  cucaracha: "Cucaracha",
  carronero: "Carroñero",
  pelotero: "Pelotero",
  mariquita: "Mariquita",
  crisopa: "Crisopa",
  sirfido: "Sírfido",
  hormiga: "Hormiga",
  asilido: "Asílido",
  libelula: "Libélula",
  mantis: "Mantis",
  // T78: los de nombre largo cuyo primer nombre se repetiría o no diría nada (spell-pad-model.ts `corto`).
  "pinguino-emperador": "Emperador",
  pinguino: "Pingüino",
  "zorro-artico": "Zorro ártico",
  "lobo-artico": "Lobo",
  "liebre-artica": "Liebre",
  "buey-almizclero": "Buey",
  "petrel-niveo": "Petrel",
  "oso-polar": "Oso polar",
  somniosus: "Groenlandia",
  coscinasterias: "Estrella",
  monorhaphis: "Esponja",
  arctica: "Almeja",
  lamellibrachia: "Gusano",
  limulus: "Limulus",
  alvinella: "Pompeya",
  kraken: "Kraken",
  dragon: "Dragón",
  wendigo: "Wendigo",
  turritopsis: "Inmortal",
  "rape-abisal": "Rape",
  "gamba-hidrotermal": "Gamba",
  "cerdito-de-mar": "Cerdito",
  "pez-linterna": "Linterna",
  "medusa-atolla": "Atolla",
  "pez-vibora": "Pez víbora",
  "tiburon-duende": "Duende",
  "calamar-vampiro": "Vampiro",
  "pulpo-dumbo": "Dumbo",
  "isopodo-gigante": "Isópodo",
  "hirondellea-dubia": "Hirondellea",
  "eurythenes-andhakarae": "Eurythenes",
  ibice: "Íbice",
  "quebrantahuesos": "Quebranta",
  ardilla: "Ardilla",
  perdiz: "Perdiz",
  "macaco": "Macaco",
  "ansar": "Ánsar",
  "paloma": "Paloma",
  "chova": "Chova",
  "buitre": "Buitre",
  "aguila": "Águila",
  pulpo: "Pulpo",
  hallucigenia: "Hallucig.",
  treparriscos: "Treparr.",
  // Los insectos prehistóricos de las nubes (2027-01-01).
  meganeura: "Libélula",
  mazothairos: "Seis alas",
  arthropleura: "Milpiés",
  myriacantherpestes: "M. espinas",
  hibbertopterus: "Acorazado",
  pulmonoscorpius: "Escorpión",
  // Los de Hell Creek, de earth medio (2027-01-02).
  triceratops: "Tricerátops",
  edmontosaurio: "Edmonto.",
  anquilosaurio: "Anquilo.",
  paquicefalosaurio: "Paquicef.",
  tiranosaurio: "T. rex",
  aquerorraptor: "Aqueror.",
  ornitomimo: "Ornitom.",
  tescelosaurio: "Tescelo.",
  campsosaurio: "Campso.",
  // T81: las dos iguanas de Galápagos se llamarían igual.
  "iguana-terrestre": "Iguana",
  "iguana-marina": "Ig. marina",
};

/** Un grupo del selector de formas (un nivel del menú árbol). */
export interface GrupoForma {
  readonly id: string;
  readonly nombre: string;
  readonly titulo: string;
}
export const GRUPOS_FORMA: readonly GrupoForma[] = [
  { id: "insectos", nombre: "Insectos", titulo: "Los insectos de la nave: los maestros del santuario 3" },
  { id: "tierra", nombre: "Tierra", titulo: "El santuario 1 (terrestre): los poderosos, los maestros, el cerdo y la anaconda" },
  { id: "agua", nombre: "Agua", titulo: "El santuario 2 (acuático): sus maestros y la fauna abisal" },
  { id: "alturas", nombre: "Alturas", titulo: "El santuario 3, fuera (aire y alturas): la fauna de Galápagos de la isla, los insectos prehistóricos de las nubes y el dragón, su protector" },
];
const GRUPO_DE_SANTUARIO: Readonly<Record<1 | 2 | 3 | 4, string>> = { 1: "tierra", 2: "agua", 3: "alturas", 4: "tierra" };

/**
 * Por qué una especie de la librería NO es una forma (undefined: lo es). Las larvas, las pupas y las ninfas no son un
 * cuerpo adulto que se pueda tomar (su adulto sí está); las hembras de una especie que ya está, porque la forma es la
 * especie (el macho, su figura de la librería).
 */
export function SIN_FORMA(m: Morfologia): string | undefined {
  if (m.plan === "insecto-fase") return "una larva, pupa o ninfa: se toma la forma de su adulto";
  if (m.id === "bombyx") return "la mariposa de la seda no puede volar ni comer, y no vive en ningún santuario";
  if (SOLO_INSIGNIA.has(m.id)) return "no vive en ningún santuario: solo es insignia del reino de las nubes";
  if (DEL_OASIS.has(m.id)) return "del oasis subterráneo, que de momento solo está en las guerras";
  if (m.id.endsWith("-hembra")) return "la hembra de una especie que ya es forma";
  if (RETIRADAS_S3.has(m.id)) return "del Karakórum: ya no vive en ningún santuario (la isla del 3 es de Galápagos desde T81)";
  if (GUARDADAS_POLO_IDS.has(m.id)) return "no es del Ártico: guardada para un futuro bioma (K8: el área polar del 1 es ártica desde 2026-12-16)";
  return undefined;
}

/** El nombre de una especie sin su paréntesis («Pulpo común (el gigante del globo)» → «Pulpo común»). */
const limpio = (n: string) => n.replace(/\s*\(.*\)\s*$/, "");

const INSECTOS = new Set(SPECS.map((s) => s.id));
const deMorfologia = (m: Morfologia): Forma => ({
  id: m.id,
  nombre: CORTO[m.id] ?? limpio(m.nombre),
  clase: INSECTOS.has(m.id) ? "insecto" : "animal",
  grupo: INSECTOS.has(m.id) ? "insectos" : GRUPO_DE_SANTUARIO[m.santuario],
});
const orden = (f: Forma) => GRUPOS_FORMA.findIndex((g) => g.id === f.grupo);

/** La humana y todas las especies de la librería que se pueden tomar, por grupos (los insectos, en su orden de la nave). */
export const FORMAS: readonly Forma[] = [
  { id: HUMANA, nombre: "Humana", clase: "humana" },
  ...SPECS.map((s) => ({ id: s.id, nombre: CORTO[s.id] ?? s.nombre, clase: "insecto" as const, grupo: "insectos" })),
  ...MORFOLOGIAS.filter((m) => !INSECTOS.has(m.id) && !SIN_FORMA(m))
    .map(deMorfologia)
    .sort((a, b) => orden(a) - orden(b)),
];

/** Las formas de un grupo, en su orden. */
export const formasDelGrupo = (grupo: string): readonly Forma[] => FORMAS.filter((f) => f.grupo === grupo);

/** El nombre de una forma (o su id). */
export const nombreDeForma = (id: string): string => FORMAS.find((f) => f.id === id)?.nombre ?? id;
/** Su nombre entero (el de la librería, sin paréntesis), para leerlo y en la formación. */
export const nombreLargoDeForma = (id: string): string => {
  const m = MORFOLOGIAS.find((x) => x.id === id);
  return m ? limpio(m.nombre) : nombreDeForma(id);
};

/**
 * T85 (D109): las formas que vuelan batiendo sus alas (`vueloDe`: alas en el esqueleto y el gesto de volar de su
 * especie): las de los viajes en el aire de las hechiceras (domain/formas.ts `formaPropia`).
 */
export const FORMAS_ALADAS: readonly string[] = FORMAS.filter((f) => f.id !== HUMANA && vueloDe(MORFOLOGIAS.find((m) => m.id === f.id)!) === "aleteo").map((f) => f.id);
