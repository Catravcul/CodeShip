/**
 * LAS FAMILIAS DE LA SABANA: una por especie (Berón 2026-12-17: «nos quedamos con un solo pack o familia por especie de
 * momento»): quién forma cada una y a qué tamaño van las crías (la camada media real, redondeada), dónde anda el padre,
 * cuánto sitio necesita cada uno y por qué viven donde viven. Dónde está cada una en el mapa, en domain/habitats.ts. Las
 * diez vienen de la sabana de Lengai, retirada el 2026-12-26 al tenerlo todo esta. Puro.
 */
export interface Miembro {
  readonly rol: string;
  /** Its size against an adult of its kind (the library's figure ×this). */
  readonly escala: number;
}

/** The father away from home, from the home's middle, m: by it (`cerca`) or going round a loop (`nomada`). */
export interface PadreFuera {
  readonly rol: string;
  readonly escala: number;
  readonly modo: "cerca" | "nomada";
  readonly dx: number;
  readonly dz: number;
  readonly ruta?: { readonly r: number; readonly vueltaMin: number };
  readonly desc: string;
  readonly grupo?: readonly Miembro[];
}

export interface FamiliaSabana {
  readonly especie: string;
  readonly miembros: readonly Miembro[];
  /** Where the father is (in its kind) when he is not in `miembros`. */
  readonly padre: string;
  readonly fuera: readonly PadreFuera[];
  /** The home's radius, m, and the room each member needs in it, m² (×2 like them; ours). */
  readonly areaM: number;
  readonly m2PorMiembro: number;
  /** Why its kind lives in a group like this. */
  readonly porque: string;
  /** Why it is safe in a place like its home. */
  readonly seguridad: string;
  /** How near the Mapa leaves her (a mother with young charges inside her warning distance). */
  readonly vistaM: number;
  readonly fuente: string;
}

export const FAMILIAS_SABANA: readonly FamiliaSabana[] = [
  {
    especie: "leon",
    miembros: [{ rol: "macho de la manada", escala: 1 }, { rol: "leona", escala: 0.85 }, { rol: "cachorro", escala: 0.3 }, { rol: "cachorro", escala: 0.3 }, { rol: "cachorra", escala: 0.28 }],
    padre: "El macho vive con la manada y la defiende de otros machos; descansa con ella en el kopje (la leona caza)",
    fuera: [],
    areaM: 26,
    m2PorMiembro: 60,
    porque: "Los leones viven en manadas de hembras emparentadas con sus cachorros y uno a tres machos. Por ahora una sola familia (Berón 2026-12-17).",
    seguridad: "en lo alto de la roca, a la sombra, se ve venir todo y las grietas esconden a los cachorros",
    vistaM: 75,
    fuente: "Africa Dream Safaris, «Gol Kopjes» (en el Serengeti este, a ~30 min de Naabi Hill: islas de granito en llanuras planas enriquecidas por la ceniza volcánica; la manada de leones de Gol usa uno de los kopjes como guarida; muchos guepardos en la estación de lluvias; la migración, de noviembre a febrero), https://africadreamsafaris.com/region/gol-kopjes; Wikipedia, https://en.wikipedia.org/wiki/Serengeti (los kopjes: granito precámbrico que asoma en la llanura de ceniza); Wikipedia, https://en.wikipedia.org/wiki/Inselberg (los kopjes: rocas de granito redondeadas por la descamación, con bloques sueltos, grietas y árboles en sus fisuras); Packer 2023, «The Lion: Behavior, Ecology, and Conservation of an Iconic Species» (los leones usan los kopjes para vigilar, descansar al fresco y esconder los cachorros en sus grietas); Wikipedia, https://en.wikipedia.org/wiki/Lion (la manada; los cachorros, escondidos en una guarida las primeras ~8 semanas)",
  },
  {
    especie: "guepardo",
    miembros: [{ rol: "madre", escala: 1 }, { rol: "cachorro", escala: 0.32 }, { rol: "cachorro", escala: 0.3 }, { rol: "cachorra", escala: 0.3 }, { rol: "cachorra", escala: 0.28 }],
    padre: "Los machos viven aparte, solos o en coalición con sus hermanos; no crían a los cachorros",
    fuera: [{ rol: "padre", escala: 1.05, modo: "cerca", dx: -236, dz: -312, desc: "Con su hermano, en su coalición, sobre el termitero de la llanura (marcan su territorio)", grupo: [{ rol: "su hermano", escala: 1 }] }],
    areaM: 18,
    m2PorMiembro: 40,
    porque: "La hembra de guepardo cría sola: sus cachorros se quedan con ella ~18 meses. Por ahora una sola familia (Berón 2026-12-17).",
    seguridad: "lejos de leones e hienas, que matan a los cachorros; la hierba alta los esconde",
    vistaM: 45,
    fuente: "Wikipedia, https://en.wikipedia.org/wiki/Macrotermes (los termiteros de Macrotermes: montículos de 1–3 m de alto y varios m de ancho; los guepardos los usan de atalaya); Caro 1994, «Cheetahs of the Serengeti Plains» (las madres esconden las crías en hierba alta o en kopjes las primeras ~8 semanas y cambian de escondite cada pocos días); Wikipedia, https://en.wikipedia.org/wiki/Cheetah",
  },
  {
    especie: "hiena-manchada",
    miembros: [{ rol: "matriarca", escala: 1 }, { rol: "hija joven", escala: 0.8 }, { rol: "cría", escala: 0.35 }, { rol: "cría", escala: 0.3 }],
    padre: "En el clan mandan las hembras; los machos, de rango bajo, no cuidan a las crías",
    fuera: [{ rol: "padre", escala: 0.9, modo: "cerca", dx: 30, dz: -35, desc: "Un macho del clan, de rango bajo, a distancia de la madriguera" }],
    areaM: 23,
    m2PorMiembro: 60,
    porque: "Las hienas manchadas viven en clanes de hasta decenas con una matriarca y una madriguera común. Por ahora una sola familia (Berón 2026-12-17).",
    seguridad: "lejos de la grieta de los leones, sus enemigos (matan crías de hiena)",
    vistaM: 40,
    fuente: "Wikipedia, https://en.wikipedia.org/wiki/Spotted_hyena (madriguera comunal: varias bocas de antiguas madrigueras de oricteropo o facóquero ampliadas, túneles demasiado estrechos para los adultos de otros animales; las crías se quedan en ella hasta ~8 meses); Kruuk 1972, «The Spotted Hyena» (Serengeti y Ngorongoro)",
  },
  {
    especie: "elefante-africano",
    miembros: [{ rol: "matriarca", escala: 1 }, { rol: "hija adulta", escala: 0.85 }, { rol: "joven", escala: 0.55 }, { rol: "cría", escala: 0.3 }],
    padre: "Los machos dejan la familia a los ~14 años y viven solos o en grupos de solteros; vuelven solo para aparearse",
    fuera: [{ rol: "padre", escala: 1.2, modo: "nomada", dx: 110, dz: -255, ruta: { r: 170, vueltaMin: 30 }, desc: "Un toro solitario que recorre la llanura y baja a la charca a beber", grupo: [{ rol: "un toro joven", escala: 1 }] }],
    areaM: 45,
    m2PorMiembro: 300,
    porque: "Las elefantas viven en familias de madres, hijas y crías que guía la más vieja. Por ahora una sola familia (Berón 2026-12-17).",
    seguridad: "junto al agua y la sombra del baobab: un adulto no tiene depredadores y la cría va entre ellas",
    vistaM: 90,
    fuente: "Wikipedia, https://en.wikipedia.org/wiki/African_bush_elephant (familias matriarcales); Wikipedia, https://en.wikipedia.org/wiki/Adansonia_digitata (el baobab: tronco de 10–14 m de perímetro, hasta 25 m de alto, guarda agua en la madera; los elefantes le arrancan la corteza en la seca); Asilia Africa, «Baobabs: the dignified gentlemen of the savannah» (Tarangire), https://www.asiliaafrica.com/blog/baobabs-the-dignified-gentlemen-of-the-savannah/; Wikipedia, https://en.wikipedia.org/wiki/Waterhole (las charcas de la sabana: se llenan en las lluvias, se encogen en la seca y en ellas beben todos al atardecer); Key Biodiversity Areas, «Lake Natron and Engaruka basin» (6994): https://www.keybiodiversityareas.org/site/factsheet/6994",
  },
  {
    especie: "hipopotamo",
    miembros: [{ rol: "madre", escala: 1 }, { rol: "cría", escala: 0.25 }],
    padre: "El macho dominante guarda su tramo de agua con las hembras; aquí, en la otra punta de la charca (no hay sitio para dos)",
    fuera: [{ rol: "padre", escala: 1.15, modo: "cerca", dx: 75, dz: 37, desc: "El macho dominante, en la otra punta de la charca: su tramo de agua" }],
    areaM: 22,
    m2PorMiembro: 120,
    porque: "Los hipopótamos viven en grupos de hembras con crías y un macho que guarda el agua. Por ahora una sola familia (Berón 2026-12-17).",
    seguridad: "en el agua más honda, donde la cría queda a salvo de leones e hienas",
    vistaM: 60,
    fuente: "Wikipedia, https://en.wikipedia.org/wiki/Hippopotamus; Wikipedia, https://en.wikipedia.org/wiki/Waterhole (las charcas de la sabana: se llenan en las lluvias, se encogen en la seca y en ellas beben todos al atardecer); Key Biodiversity Areas, «Lake Natron and Engaruka basin» (6994): https://www.keybiodiversityareas.org/site/factsheet/6994",
  },
  {
    especie: "jirafa",
    miembros: [{ rol: "madre", escala: 1 }, { rol: "joven", escala: 0.7 }, { rol: "cría", escala: 0.4 }],
    padre: "Los machos van de grupo en grupo buscando hembras; no crían",
    fuera: [{ rol: "padre", escala: 1.15, modo: "nomada", dx: 140, dz: -170, ruta: { r: 130, vueltaMin: 25 }, desc: "Va de grupo en grupo de hembras entre las acacias y la hierba alta" }],
    areaM: 60,
    m2PorMiembro: 300,
    porque: "Las jirafas forman grupos sueltos; la madre se queda con su cría ~15 meses. Por ahora una sola familia (Berón 2026-12-17).",
    seguridad: "lejos de la grieta de los leones (las crías de jirafa son su presa)",
    vistaM: 40,
    fuente: "Wikipedia, https://en.wikipedia.org/wiki/Masai_giraffe; Wikipedia, https://en.wikipedia.org/wiki/Vachellia_tortilis (la acacia de parasol: copa plana de hasta 20 m de ancho, 4–20 m de alta, espinas rectas y ganchudas; las jirafas comen sus hojas); Wikipedia, https://en.wikipedia.org/wiki/Acacia_drepanolobium (la acacia silbadora de las zonas con suelo negro)",
  },
  {
    especie: "nu",
    miembros: [{ rol: "madre", escala: 1 }, { rol: "añojo", escala: 0.65 }, { rol: "ternero", escala: 0.32 }],
    padre: "El macho guarda su parcela en la parición y en la migración va con los demás machos; no cría",
    fuera: [{ rol: "padre", escala: 1.1, modo: "cerca", dx: 60, dz: -30, desc: "El toro en su parcela de la llanura, que marca y defiende" }],
    areaM: 40,
    m2PorMiembro: 150,
    porque: "Los ñus migran en manadas de miles; el ternero sigue a su madre a los minutos de nacer. Por ahora una sola familia (Berón 2026-12-17).",
    seguridad: "hierba corta sin escondites: se ve venir al león y al guepardo",
    vistaM: 30,
    fuente: "Wikipedia, https://en.wikipedia.org/wiki/Blue_wildebeest; Wikipedia, https://en.wikipedia.org/wiki/Serengeti (las llanuras de hierba corta del sureste, sobre la ceniza del Ngorongoro y del Lengai: donde los ñus paren de enero a marzo); Estes 2014, «The Serengeti's Big Cats» y «The Gnu's World» (la parición: el 80 % en 2–3 semanas de febrero)",
  },
  {
    especie: "cebra",
    miembros: [{ rol: "semental", escala: 1 }, { rol: "yegua", escala: 0.95 }, { rol: "yegua", escala: 0.95 }, { rol: "potro", escala: 0.4 }],
    padre: "El semental vive con su harén toda la vida y lo defiende a coces y mordiscos",
    fuera: [],
    areaM: 40,
    m2PorMiembro: 150,
    porque: "La cebra de llanura vive en harenes estables de un macho con varias hembras y sus potros. Por ahora una sola familia (Berón 2026-12-17).",
    seguridad: "en lo abierto, donde las rayas confunden al depredador que carga",
    vistaM: 30,
    fuente: "Wikipedia, https://en.wikipedia.org/wiki/Plains_zebra",
  },
  {
    especie: "gacela-thomson",
    miembros: [{ rol: "madre", escala: 1 }, { rol: "cervatillo", escala: 0.35 }],
    padre: "El macho guarda su territorio y lo marca; no cría",
    fuera: [{ rol: "padre", escala: 1.1, modo: "cerca", dx: 40, dz: -50, desc: "El macho en su territorio de hierba corta, que marca con estiércol" }],
    areaM: 20,
    m2PorMiembro: 40,
    porque: "Las gacelas forman grupos de hembras; el cervatillo se esconde tumbado sus primeras semanas. Por ahora una sola familia (Berón 2026-12-17).",
    seguridad: "lejos del escondite del guepardo, su cazador",
    vistaM: 25,
    fuente: "Wikipedia, https://en.wikipedia.org/wiki/Thomson%27s_gazelle; Wikipedia, https://en.wikipedia.org/wiki/Serengeti (las llanuras de hierba corta del sureste, sobre la ceniza del Ngorongoro y del Lengai: donde los ñus paren de enero a marzo); Estes 2014, «The Serengeti's Big Cats» y «The Gnu's World» (la parición: el 80 % en 2–3 semanas de febrero)",
  },
  {
    especie: "bufalo-cafre",
    miembros: [{ rol: "vaca", escala: 1 }, { rol: "añojo", escala: 0.6 }, { rol: "ternero", escala: 0.33 }],
    padre: "Los toros viejos van aparte, en grupos de solteros junto al barro; los jóvenes, con la manada",
    fuera: [{ rol: "padre", escala: 1.1, modo: "cerca", dx: -95, dz: -70, desc: "Con los toros viejos, junto al barro de la charca", grupo: [{ rol: "toro viejo", escala: 1.05 }, { rol: "toro viejo", escala: 1 }] }],
    areaM: 40,
    m2PorMiembro: 200,
    porque: "Los búfalos viven en manadas de cientos de vacas con sus crías y los toros. Por ahora una sola familia (Berón 2026-12-17).",
    seguridad: "a un paseo del agua, que bebe a diario, y lejos de la grieta de los leones",
    vistaM: 60,
    fuente: "Wikipedia, https://en.wikipedia.org/wiki/African_buffalo",
  },
];

/** LAS CRÍAS DE CADA FAMILIA (Berón 2026-12-17 21:06): la camada media real de cada especie; la familia lleva esa media redondeada. */
export const CAMADA: Readonly<Record<string, { readonly media: number; readonly fuente: string }>> = {
  "leon": { media: 2.75, fuente: "2,5–3 cachorros (Packer y Pusey 1995; San Diego Zoo, ielc.libguides.com/sdzg/factsheets/lions/reproduction)" },
  "guepardo": { media: 3.5, fuente: "3–4 cachorros, lo más frecuente (San Diego Zoo, ielc.libguides.com/sdzg/factsheets/cheetah/reproduction)" },
  "hiena-manchada": { media: 2, fuente: "Wikipedia, https://en.wikipedia.org/wiki/Spotted_hyena (camada de normalmente dos)" },
  "elefante-africano": { media: 1, fuente: "Wikipedia, https://en.wikipedia.org/wiki/African_bush_elephant (una cría; gemelos, raros)" },
  "hipopotamo": { media: 1, fuente: "Wikipedia, https://en.wikipedia.org/wiki/Hippopotamus" },
  "jirafa": { media: 1, fuente: "Wikipedia, https://en.wikipedia.org/wiki/Masai_giraffe" },
  "nu": { media: 1, fuente: "Wikipedia, https://en.wikipedia.org/wiki/Blue_wildebeest" },
  "cebra": { media: 1, fuente: "Wikipedia, https://en.wikipedia.org/wiki/Plains_zebra" },
  "gacela-thomson": { media: 1, fuente: "Wikipedia, https://en.wikipedia.org/wiki/Thomson%27s_gazelle" },
  "bufalo-cafre": { media: 1, fuente: "Wikipedia, https://en.wikipedia.org/wiki/African_buffalo" },
};

/** The young of a family: the members named as a cub, calf, foal or fawn. */
export const esCria = (rol: string): boolean => /cachorr|cría|ternero|potro|cervatillo|osezn|pollo/.test(rol);
