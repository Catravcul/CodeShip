import { fact } from "@modules/aerial-sanctuary/data/sources";

/**
 * LA SABANA DEL SANTUARIO 1, RECREADA (Berón 2026-12-17: «el siguiente escenario que vamos a recrear es la sabana, nos
 * quedamos con un solo pack o familia por especie de momento»), como el polo (docs/receta-escenario.md): un escenario
 * nuevo desde cero, sin reutilizar la sabana del Serengeti de antes (src/s1-segunda-area.ts, que sigue igual).
 *
 * Sus fotos: un volcán blanco con su columna de ceniza tras una llanura dorada con ñus y una acacia de parasol; kopjes de
 * granito rojizo con árboles y jirafas al atardecer; elefantes bebiendo en una charca al ponerse el sol; elefantes junto a
 * un baobab y rocas; una jirafa en la hierba alta con acacias y lomas lejanas; una acacia sola contra el sol.
 *
 * El sitio: el borde este del ecosistema del Serengeti, en el Área de Conservación del Ngorongoro, Tanzania: los kopjes de
 * Gol (islas de granito en la llanura de hierba corta abonada por la ceniza volcánica, donde paren los ñus y donde más
 * guepardos hay), con Ol Doinyo Lengai al noreste (el único volcán activo de natrocarbonatita: su lava, negra, se vuelve
 * blanca en horas, por eso la cima parece nevada; la erupción de 2007 levantó una columna de ~3 km). Los baobabs y la
 * charca de los elefantes, del borde del valle del Rift (Engaruka, el lago Natron y Tarangire). Nuestro: juntarlos en
 * 1,3 × 1,3 km (de verdad están a decenas de km), el volcán a ~7 km y la forma de cada pieza.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;

export const FUENTES_LENGAI = {
  lengai: `${W("Ol_Doinyo_Lengai")} (cono simétrico de ~2 960 m que se alza >1 800 m sobre el Rift, 16 km al sur del lago Natron; lava de natrocarbonatita negra o parda que se vuelve blanca en horas o días por la lluvia y los gases; erupción explosiva desde el 4 de septiembre de 2007 con una columna de ~3 km); Smithsonian GVP 222120, https://volcano.si.edu/volcano.cfm?vn=222120`,
  gol: `Africa Dream Safaris, «Gol Kopjes» (en el Serengeti este, a ~30 min de Naabi Hill: islas de granito en llanuras planas enriquecidas por la ceniza volcánica; la manada de leones de Gol usa uno de los kopjes como guarida; muchos guepardos en la estación de lluvias; la migración, de noviembre a febrero), https://africadreamsafaris.com/region/gol-kopjes; ${W("Serengeti")} (los kopjes: granito precámbrico que asoma en la llanura de ceniza)`,
  llanuras: `${W("Serengeti")} (las llanuras de hierba corta del sureste, sobre la ceniza del Ngorongoro y del Lengai: donde los ñus paren de enero a marzo); Estes 2014, «The Serengeti's Big Cats» y «The Gnu's World» (la parición: el 80 % en 2–3 semanas de febrero)`,
  acacia: `${W("Vachellia_tortilis")} (la acacia de parasol: copa plana de hasta 20 m de ancho, 4–20 m de alta, espinas rectas y ganchudas; las jirafas comen sus hojas); ${W("Acacia_drepanolobium")} (la acacia silbadora de las zonas con suelo negro)`,
  baobab: `${W("Adansonia_digitata")} (el baobab: tronco de 10–14 m de perímetro, hasta 25 m de alto, guarda agua en la madera; los elefantes le arrancan la corteza en la seca); Asilia Africa, «Baobabs: the dignified gentlemen of the savannah» (Tarangire), https://www.asiliaafrica.com/blog/baobabs-the-dignified-gentlemen-of-the-savannah/`,
  charca: `${W("Waterhole")} (las charcas de la sabana: se llenan en las lluvias, se encogen en la seca y en ellas beben todos al atardecer); Key Biodiversity Areas, «Lake Natron and Engaruka basin» (6994): https://www.keybiodiversityareas.org/site/factsheet/6994`,
  kopje: `${W("Inselberg")} (los kopjes: rocas de granito redondeadas por la descamación, con bloques sueltos, grietas y árboles en sus fisuras); Packer 2023, «The Lion: Behavior, Ecology, and Conservation of an Iconic Species» (los leones usan los kopjes para vigilar, descansar al fresco y esconder los cachorros en sus grietas)`,
  termitero: `${W("Macrotermes")} (los termiteros de Macrotermes: montículos de 1–3 m de alto y varios m de ancho; los guepardos los usan de atalaya); Caro 1994, «Cheetahs of the Serengeti Plains» (las madres esconden las crías en hierba alta o en kopjes las primeras ~8 semanas y cambian de escondite cada pocos días)`,
  hienaMadriguera: `${W("Spotted_hyena")} (madriguera comunal: varias bocas de antiguas madrigueras de oricteropo o facóquero ampliadas, túneles demasiado estrechos para los adultos de otros animales; las crías se quedan en ella hasta ~8 meses); Kruuk 1972, «The Spotted Hyena» (Serengeti y Ngorongoro)`,
  sol: "La altura del Sol a 2,8° S: elevación = asin(sen φ sen δ + cos φ cos δ cos H) (Meeus 1998, Astronomical Algorithms, cap. 13): en el ecuador sale y se pone casi a las 6 y a las 18 todo el año, con un crepúsculo corto",
  estaciones: `${W("Serengeti")} (lluvias cortas de noviembre a diciembre y largas de marzo a mayo; seca de junio a octubre: la hierba se agosta dorada y las charcas se encogen)`,
} as const;

export const LENGAI = {
  /** Gol Kopjes, East Serengeti (Ngorongoro Conservation Area). */
  lat: -2.68,
  lon: 35.13,
  /** Half the piece's side, m. */
  medio: 900,
  volcan: fact(2962, "real", FUENTES_LENGAI.lengai, "m sobre el mar"),
  volcanSobreLlanuraM: fact(1800, "real", FUENTES_LENGAI.lengai, "m sobre el Rift"),
  columnaM: fact(3000, "real", FUENTES_LENGAI.lengai, "m: la columna de la erupción de 2007"),
  /** Where the volcano is drawn: north-east, ~6,7 km (ours; the real one is ~60 km from Gol). */
  volcanEn: { x: 4300, z: -5200 },
  sitio: fact("kopjes de Gol, la llanura de hierba corta, una charca con su baobab y el bosque de acacias, con Ol Doinyo Lengai al fondo", "ficcion", "nuestro: piezas reales de decenas de km juntas en 1,3 × 1,3 km"),
} as const;

/** The season (the Mapa): the dry season, golden like Berón's photos (default), or the green rains with the calving. */
export interface EstacionLengai {
  readonly id: "seca" | "lluvias";
  readonly nombre: string;
  /** The sun's declination that day, degrees. */
  readonly declinacion: number;
  /** 0 the dry golden grass, 1 the green of the rains. */
  readonly verde: number;
  /** The waterhole's radius against its full size. */
  readonly charca: number;
  /** The wildebeest calving on the short-grass plains (January–March). */
  readonly paricion: boolean;
  readonly fuente: string;
}

export const ESTACIONES_LENGAI: readonly EstacionLengai[] = [
  { id: "seca", nombre: "La seca (agosto): hierba dorada", declinacion: 13, verde: 0, charca: 0.75, paricion: false, fuente: FUENTES_LENGAI.estaciones },
  { id: "lluvias", nombre: "Las lluvias (febrero): verde y la parición de los ñus", declinacion: -12, verde: 1, charca: 1, paricion: true, fuente: `${FUENTES_LENGAI.estaciones}; ${FUENTES_LENGAI.llanuras}` },
];

/** Where an animal moves: on the ground, or in the water (the hippo by day). */
export type MedioLengai = "tierra" | "anfibio";

export interface FaunaLengai {
  readonly id: string;
  readonly nombre: string;
  /** Feminine article in Spanish (una cebra, una jirafa…). */
  readonly una: boolean;
  readonly medio: MedioLengai;
  readonly fuente: string;
}

/** The fauna: the savanna's kinds that the library already has in detail (fauna/data/morfologia/santuario1-sabana.ts). */
export const FAUNA_LENGAI: readonly FaunaLengai[] = [
  { id: "leon", nombre: "León", una: false, medio: "tierra", fuente: `${W("Lion")}; ${FUENTES_LENGAI.gol}` },
  { id: "guepardo", nombre: "Guepardo", una: false, medio: "tierra", fuente: `${W("Cheetah")}; ${FUENTES_LENGAI.termitero}` },
  { id: "hiena-manchada", nombre: "Hiena manchada", una: true, medio: "tierra", fuente: FUENTES_LENGAI.hienaMadriguera },
  { id: "elefante-africano", nombre: "Elefante africano", una: false, medio: "tierra", fuente: `${W("African_bush_elephant")}; ${FUENTES_LENGAI.charca}` },
  { id: "jirafa", nombre: "Jirafa masái", una: true, medio: "tierra", fuente: `${W("Masai_giraffe")}; ${FUENTES_LENGAI.acacia}` },
  { id: "nu", nombre: "Ñu azul", una: false, medio: "tierra", fuente: `${W("Blue_wildebeest")}; ${FUENTES_LENGAI.llanuras}` },
  { id: "cebra", nombre: "Cebra de llanura", una: true, medio: "tierra", fuente: W("Plains_zebra") },
  { id: "gacela-thomson", nombre: "Gacela de Thomson", una: true, medio: "tierra", fuente: `${W("Thomson%27s_gazelle")}; ${FUENTES_LENGAI.llanuras}` },
  { id: "bufalo-cafre", nombre: "Búfalo cafre", una: false, medio: "tierra", fuente: W("African_buffalo") },
  { id: "hipopotamo", nombre: "Hipopótamo", una: false, medio: "anfibio", fuente: `${W("Hippopotamus")}; ${FUENTES_LENGAI.charca}` },
];
