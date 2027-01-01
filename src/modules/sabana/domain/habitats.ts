import { dondeFuera, type Fuera } from "@modules/polo/domain/hogares";
import { FAMILIAS_SABANA, type Miembro } from "../data/familias";
import { EMPLAZAMIENTOS } from "../data/sab-map";
import { KOPJES } from "./relieve";

/**
 * LOS HÁBITATS DE LA SABANA NUEVA (SAB-MAP-001, lámina 04 «Hábitats y corredores», provisional): dónde vive cada familia.
 * La lámina reparte así el mapa: los leones junto a las mesetas del noroeste, los elefantes al norte, las jirafas en el
 * arbolado del centro-este, las cebras al oeste, los ñus y los búfalos en el centro, las hienas al suroeste y los
 * cocodrilos y los hipopótamos en las aguas del este. Aquí cada uno tiene su sitio sobre el relieve de verdad (un kopje,
 * una charca, la orilla del lago), lejos de los claros de los edificios-árbol: el suelo entre ellos queda para la fauna.
 *
 * Las familias son las de data/familias.ts (quién forma cada una, a qué tamaño van las crías
 * y dónde anda el padre), nunca copias; el cocodrilo, el rinoceronte negro y el facóquero, que allí no están, llevan la
 * suya. Una familia por especie, como allí
 * (Berón 2026-12-17). Los sitios son nuestros: el dossier no fija posiciones. Puro.
 */
export interface Habitat {
  /** Its module in the dossier (FAU-001 … 022). */
  readonly codigo: string;
  readonly especie: string;
  readonly nombre: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  /** Each with its size; and its own figure of the library where the kind has more than one (the brown ostrich hen). */
  readonly miembros: readonly (Miembro & { readonly figura?: string })[];
  readonly padre: string;
  /** The father away from home: by it (`cerca`) or going round his loop (`nomada`). */
  readonly fuera: readonly Fuera[];
  /** The home's radius, m, and the room each member needs in it, m². */
  readonly areaM: number;
  readonly m2PorMiembro: number;
  readonly manada: { readonly familias: number; readonly nombre: string; readonly porque: string };
  /** Why its kind lives in a place like this. */
  readonly seguridad: string;
  /** How near the Mapa leaves her. */
  readonly vistaM: number;
  readonly fuente: string;
}

/** The animals are drawn this many times their size out here (reglas.md §6.3), and their reaches grow with them. */
export const ESCALA_FUERA = 2;

const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const kopje = (id: string) => KOPJES.find((k) => k.id === id)!;

interface Sitio {
  readonly codigo: string;
  readonly nombre: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  readonly manada: string;
  /** More of them here than in the recreated savanna's family: grown females, to make a real herd (fauna/data/grupos-reales.ts). */
  readonly hembras?: number;
  /**
   * How far from its home the Mapa leaves her, when the recreated savanna's distance falls short here: there no one
   * defends its young from her; here the grown ones with young do, from `avisoM` × `ESCALA_FUERA` (habitats.test.ts).
   */
  readonly vistaM?: number;
  /** Where the father away goes here, when not at the same offset from home as in the recreated savanna. */
  readonly padreEn?: { readonly x: number; readonly z: number; readonly ruta?: { readonly r: number; readonly vueltaMin: number } };
}

/** A family of the recreated savanna, at its place here. */
function de(especie: string, s: Sitio): Habitat {
  const b = FAMILIAS_SABANA.find((h) => h.especie === especie)!;
  return {
    codigo: s.codigo,
    especie,
    nombre: s.nombre,
    desc: s.desc,
    x: s.x,
    z: s.z,
    miembros: [...b.miembros, ...Array.from({ length: s.hembras ?? 0 }, (_, i) => ({ rol: "hembra del rebaño", escala: 0.92 + 0.03 * (i % 3) }))],
    padre: b.padre,
    fuera: b.fuera.map(({ dx, dz, ...f }) => ({ ...f, x: s.padreEn?.x ?? s.x + dx, z: s.padreEn?.z ?? s.z + dz, ...(s.padreEn?.ruta ? { ruta: s.padreEn.ruta } : {}) })),
    areaM: b.areaM,
    m2PorMiembro: b.m2PorMiembro,
    manada: { familias: 1, nombre: s.manada, porque: b.porque },
    seguridad: b.seguridad,
    vistaM: s.vistaM ?? b.vistaM,
    fuente: b.fuente,
  };
}

const kLeon = kopje("kopje-centro");
const kLeopardo = kopje("kopje-este");
const kBabuino = kopje("kopje-norte");

export const HABITATS: readonly Habitat[] = [
  de("leon", {
    codigo: "FAU-001",
    nombre: "El kopje de los leones",
    desc: "El pie sur del kopje del centro, a la vista de las mesetas: los cachorros se esconden entre los bloques y la leona vigila la llanura desde la roca",
    x: kLeon.x + 8,
    z: kLeon.z + kLeon.r + 14,
    manada: "la manada del kopje",
    vistaM: 130,
  }),
  de("elefante-africano", {
    codigo: "FAU-002",
    nombre: "La orilla de la charca de la llanura",
    desc: "La familia de la matriarca, a la sombra junto a la charca del norte: beben, se echan barro y ramonean alrededor",
    x: 330,
    z: -1860,
    manada: "la familia de la charca",
    vistaM: 170,
    padreEn: { x: 450, z: -1900, ruta: { r: 260, vueltaMin: 45 } },
  }),
  de("hipopotamo", {
    codigo: "FAU-003",
    nombre: "La poza del lago, en su orilla este",
    desc: "Donde el lago tiene un par de metros de fondo todo el año: de día solo asoman los ojos, las orejas y los ollares",
    x: 870,
    z: 640,
    manada: "la poza del este",
    vistaM: 125,
    padreEn: { x: 838, z: 598 },
  }),
  de("nu", {
    codigo: "FAU-004",
    nombre: "La pradera del sur",
    desc: "La llanura abierta al sur del lago, entre el desagüe y la charca: hierba corta donde se ve venir a cualquiera",
    x: 500,
    z: 2350,
    manada: "el rebaño del sur",
    hembras: 9,
  }),
  de("cebra", {
    codigo: "FAU-005",
    nombre: "La pradera del oeste",
    desc: "El llano entre el lago y la charca del suroeste: el semental con sus yeguas y el potro, pastando juntos",
    x: -1750,
    z: 1250,
    manada: "el harén del oeste",
  }),
  de("hiena-manchada", {
    codigo: "FAU-006",
    nombre: "La madriguera del suroeste",
    desc: "Varias bocas en un altozano seco del suroeste, lejos de todo: las crías se quedan dentro y la matriarca vigila fuera",
    x: -2450,
    z: 2750,
    manada: "el clan del suroeste",
    vistaM: 65,
  }),
  {
    codigo: "FAU-007",
    especie: "cocodrilo-nilo",
    nombre: "La orilla de los humedales del sur",
    desc: "Un banco de barro al borde del agua: toman el sol con la boca abierta y se dejan caer al agua al menor ruido; la hembra guarda su nido en la arena",
    x: 2660,
    z: 1550,
    miembros: [
      { rol: "macho", escala: 1 },
      { rol: "hembra que guarda el nido", escala: 0.8 },
      { rol: "joven", escala: 0.45 },
      { rol: "joven", escala: 0.4 },
    ],
    padre: "El macho no cuida de las crías, pero comparte el banco de sol; la hembra guarda el nido unos 90 días y lleva a las crías al agua en la boca",
    fuera: [],
    areaM: 18,
    m2PorMiembro: 40,
    manada: { familias: 1, nombre: "el banco de los humedales", porque: "Los cocodrilos del Nilo toman el sol juntos en bancos de orilla, los grandes con los mejores sitios. Por ahora un solo grupo." },
    seguridad: "con el agua a un paso para huir o emboscar, y arena seca por encima de la crecida para el nido",
    vistaM: 60,
    fuente: `${W("Nile_crocodile")} (toma el sol en grupo; la hembra guarda el nido unos 90 días; los machos son un tercio mayores)`,
  },
  de("jirafa", {
    codigo: "FAU-008",
    nombre: "El arbolado del centro-este",
    desc: "El bosque de acacias al este del lago: la madre, su cría y un joven ramonean las copas",
    x: 1200,
    z: 100,
    manada: "el grupo del arbolado",
    vistaM: 115,
    padreEn: { x: 1250, z: 150, ruta: { r: 200, vueltaMin: 35 } },
  }),
  {
    codigo: "FAU-009",
    especie: "rinoceronte-negro",
    nombre: "El matorral de la charca del sureste",
    desc: "Matas y acacias bajas a un paseo de la charca del sureste, su revolcadero en las lluvias: la madre ramonea con la cría siempre detrás; el macho anda solo, más al norte",
    x: 2000,
    z: 2750,
    miembros: [
      { rol: "madre", escala: 1 },
      { rol: "cría", escala: 0.45 },
    ],
    padre: "El macho vive solo y solo busca a la hembra para aparearse; la cría sigue a su madre de dos a cuatro años",
    fuera: [{ rol: "macho", escala: 1.05, modo: "cerca", x: 2250, z: 2500, desc: "Solo, en lo abierto al norte de la charca: marca su zona con estiércol y orina" }],
    areaM: 30,
    m2PorMiembro: 500,
    manada: { familias: 1, nombre: "la madre de la charca", porque: "El rinoceronte negro es solitario: la única unión que dura es la de la madre con su cría. Por ahora una sola madre." },
    seguridad: "entre matas que ramonear y con barro cerca para refrescarse; ve mal y se fía del olfato y del oído",
    // Beyond where it warns: 30 m of its own size, 72 m in the game (animals are drawn ×2, and it lets go 1,2 reaches
    // away), with the mother at the near edge of her home. The Mapa must not leave her threatened on arrival.
    vistaM: 110,
    fuente: `Animal Diversity Web, https://animaldiversity.org/accounts/Diceros_bicornis/ (solitario; la hembra con su cría, que anda detrás; se revuelca en el barro); el dossier no tiene lámina de FAU-009: «pastos cortos y revolcaderos», provisional`,
  },
  de("bufalo-cafre", {
    codigo: "FAU-010",
    nombre: "La hierba alta del suroeste del lago",
    desc: "Hierba alta a un paseo del agua: la vaca con su ternero y su añojo, y los machos viejos aparte",
    x: -950,
    z: 1400,
    manada: "la vacada del lago",
    vistaM: 125,
  }),
  de("guepardo", {
    codigo: "FAU-011",
    nombre: "El llano abierto del sureste",
    desc: "Campo raso al sur, con una loma desde donde mirar: la madre deja a los cachorros tumbados en la hierba antes de cazar",
    x: 750,
    z: 2950,
    manada: "la madre del llano",
  }),
  de("gacela-thomson", {
    codigo: "FAU-013",
    nombre: "La hierba corta del sur",
    desc: "El llano de hierba corta al oeste del desagüe: el rebaño de hembras con su cervatillo, siempre con la cabeza arriba",
    x: -500,
    z: 2250,
    manada: "las gacelas del sur",
    hembras: 8,
  }),
  {
    codigo: "FAU-020",
    especie: "facoquero",
    nombre: "Las madrigueras de la charca del oeste",
    desc: "Un claro entre acacias junto a la charca del oeste: la piara pace de rodillas la hierba corta, se revuelca en el barro de la charca y duerme en sus madrigueras",
    x: -2750,
    z: 500,
    miembros: [
      { rol: "hembra", escala: 0.92 },
      { rol: "hembra", escala: 0.9 },
      { rol: "cría", escala: 0.4 },
      { rol: "cría", escala: 0.38 },
      { rol: "cría", escala: 0.36 },
    ],
    padre: "El macho adulto vive solo o con otros solteros y solo se une a la piara para el celo; no cuida de las crías",
    fuera: [{ rol: "macho", escala: 1.08, modo: "cerca", x: -2500, z: 250, desc: "Solo, en lo abierto al este de la charca" }],
    areaM: 15,
    m2PorMiembro: 80,
    manada: { familias: 1, nombre: "la piara de la charca", porque: "Las hembras viven en piaras con sus crías (hasta 18); los machos adultos, aparte. Por ahora una sola piara." },
    seguridad: "con sus madrigueras a una carrera: su defensa es correr a ellas y entrar marcha atrás",
    vistaM: 50,
    fuente: `Animal Diversity Web, https://animaldiversity.org/accounts/Phacochoerus_africanus/ (piaras de hembras con crías; duermen en madrigueras; se revuelcan en el barro); lámina FAU-020 del dossier (madrigueras, revolcadero, rocas, acacias y un tronco caído)`,
  },
  {
    codigo: "FAU-022",
    especie: "avestruz",
    nombre: "El llano abierto del oeste",
    desc: "Hierba corta y vista larga en todas direcciones: el macho, negro, con sus hembras pardas y los pollos de la temporada, que le siguen a él",
    x: -2000,
    z: -1000,
    miembros: [
      { rol: "macho", escala: 1 },
      { rol: "hembra", escala: 1, figura: "avestruz-hembra" },
      { rol: "hembra", escala: 0.97, figura: "avestruz-hembra" },
      { rol: "pollo", escala: 0.48, figura: "avestruz-hembra" },
      { rol: "pollo", escala: 0.46, figura: "avestruz-hembra" },
      { rol: "pollo", escala: 0.44, figura: "avestruz-hembra" },
    ],
    padre: "El macho no vive aparte: defiende el territorio y a los pollos, les enseña a comer e incuba de noche; las hembras incuban de día",
    fuera: [],
    areaM: 25,
    m2PorMiembro: 250,
    manada: { familias: 1, nombre: "el grupo del llano", porque: "Viven en grupos de 5 a 50; en la cría, un macho con su territorio y de dos a siete hembras. Por ahora un solo grupo." },
    seguridad: "en lo abierto, donde su altura y sus ojos de 5 cm ven venir al depredador de lejos y hay sitio para correr",
    vistaM: 70,
    fuente: `Wikipedia, https://en.wikipedia.org/wiki/Common_ostrich (grupos de 5 a 50; un macho con dos a siete hembras; el macho defiende a los pollos y les enseña a comer; a los cuatro o cinco meses miden la mitad que un adulto); Animal Diversity Web, https://animaldiversity.org/accounts/Struthio_camelus/; el dossier no tiene lámina de FAU-022: «llanuras abiertas», provisional`,
  },
  {
    codigo: "FAU-012",
    especie: "leopardo-africano",
    nombre: "El kopje del este",
    desc: "Bloques de roca con acacias al pie, al sureste del lago: la hembra esconde a sus cachorros entre las rocas y pasa el día tendida a la sombra; el macho anda solo por su territorio",
    x: kLeopardo.x + 8,
    z: kLeopardo.z + kLeopardo.r + 14,
    miembros: [
      { rol: "madre", escala: 0.92 },
      { rol: "cachorro", escala: 0.4 },
      { rol: "cachorro", escala: 0.38 },
    ],
    padre: "El macho vive solo en su territorio (unos 35 km²) y no cría: fuera del celo, los leopardos no se juntan",
    fuera: [{ rol: "macho", escala: 1.08, modo: "cerca", x: kLeopardo.x - 320, z: kLeopardo.z - 260, desc: "Solo, en el arbolado al noroeste del kopje" }],
    areaM: 20,
    m2PorMiembro: 400,
    manada: { familias: 1, nombre: "la hembra del kopje", porque: "El leopardo es solitario: la única unión que dura es la de la madre con sus cachorros, de dos a cuatro. Por ahora una sola hembra." },
    seguridad: "entre rocas donde esconder a los cachorros y con árboles a los que subir lo que caza, lejos de los leones y de las hienas",
    // Beyond where she warns with her cubs by her: 25 m of her own size, 60 m in the game (×2, and 1,2 reaches to let go).
    vistaM: 85,
    fuente: `${W("Leopard")} («It is a solitary animal outside the mating season»; «Females give birth in a cave, crevice among boulders, hollow tree or thicket»; «in thickets, among rocks or over tree branches»); Animal Diversity Web, https://animaldiversity.org/accounts/Panthera_pardus/ (el territorio del macho, de unos 35 km²); lámina FAU-012 del dossier (rocas con cuevas, acacias y un arroyo)`,
  },
  {
    codigo: "FAU-014",
    especie: "babuino",
    nombre: "El risco del norte",
    desc: "El kopje más alto de la sabana, al norte: la tropa come al pie de las rocas durante el día y sube a dormir a sus repisas al caer la tarde",
    x: kBabuino.x + 8,
    z: kBabuino.z + kBabuino.r + 14,
    miembros: [
      { rol: "macho", escala: 1 },
      { rol: "macho", escala: 0.94 },
      { rol: "hembra", escala: 1, figura: "babuino-hembra" },
      { rol: "hembra", escala: 0.97, figura: "babuino-hembra" },
      { rol: "hembra", escala: 0.95, figura: "babuino-hembra" },
      { rol: "joven", escala: 0.62, figura: "babuino-hembra" },
      { rol: "joven", escala: 0.55, figura: "babuino-hembra" },
      { rol: "cría", escala: 0.36, figura: "babuino-hembra" },
    ],
    padre: "Los machos viven en la tropa, a la que llegaron de otra; hacen amistad con algunas hembras y van por delante cuando hay que plantar cara a un leopardo",
    fuera: [],
    areaM: 22,
    m2PorMiembro: 120,
    manada: { familias: 1, nombre: "la tropa del risco", porque: "Viven en tropas de 15 a 150, de varios machos y hembras con sus crías. Por ahora una tropa pequeña, de ocho." },
    seguridad: "al pie de las rocas donde duermen, a las que suben al caer la tarde",
    // Not timid: it lets her near and warns at 8 m of its own size (19 m in the game).
    vistaM: 45,
    fuente: `Animal Diversity Web, https://animaldiversity.org/accounts/Papio_anubis/ («the troop beds down in trees, or on rocks/cliffs»; «All males emigrate from their natal troops»; «reported to mob leopards, often with adult males leading the attack»); ${W("Olive_baboon")} («The olive baboon lives in groups of 15 to 150»); lámina FAU-014 del dossier (un risco con cuevas, acacias y un arroyo)`,
  },
  {
    codigo: "FAU-021",
    especie: "licaon",
    nombre: "La madriguera del llano del norte",
    desc: "Llano abierto y seco al norte, de hierba corta y calvas de tierra, lejos de los leones del centro y de las hienas del suroeste: la jauría descansa junto a la madriguera de los cachorros",
    // Open ground: the least wooded flat, dry stretch that far from lions and hyenas (the north-east corner is the
    // range's wooded foot: a pack was lost among its trees).
    x: 900,
    z: -2600,
    miembros: [
      { rol: "macho dominante", escala: 1 },
      { rol: "hembra dominante", escala: 0.95 },
      { rol: "adulto", escala: 0.98 },
      { rol: "adulto", escala: 0.94 },
      { rol: "adulto", escala: 0.96 },
      { rol: "cachorro", escala: 0.44 },
      { rol: "cachorro", escala: 0.42 },
      { rol: "cachorro", escala: 0.4 },
    ],
    padre: "El padre vive en la jauría, y no solo él: todos los adultos traen carne a los cachorros y la regurgitan para ellos",
    fuera: [],
    areaM: 20,
    m2PorMiembro: 150,
    manada: { familias: 1, nombre: "la jauría del norte", porque: "Viven en jaurías de 2 a 27 adultos, en las que casi siempre cría solo la pareja dominante. Por ahora una jauría de cinco con sus cachorros." },
    seguridad: "lejos de los leones, que los matan, y de las hienas, que les quitan las presas; con la madriguera a un paso para los cachorros",
    // Beyond where it warns by its den: 15 m of its own size, 36 m in the game.
    vistaM: 60,
    fuente: `${W("African_wild_dog")} («It lives in permanent packs consisting of two to 27 adults and yearling pups»; «The dominant pair typically monopolises breeding»; «Lions dominate African wild dogs»; «Spotted hyenas are important kleptoparasites»); Animal Diversity Web, https://animaldiversity.org/accounts/Lycaon_pictus/ («usually an abandoned aardvark hole»); lámina FAU-021 del dossier (llano con madrigueras, matas, rocas y un tronco caído)`,
  },
];

export const habitatDe = (especie: string): Habitat | undefined => HABITATS.find((h) => h.especie === especie);

/** How far she can shift from where the Mapa left her by a family before they take her into account again, m. */
export const QUIETA_M = 2;
/**
 * Just come by the Mapa to a family, and still where it left her: that family takes her for no one (sabana-fauna.ts
 * `quietaCon`; the others deal with her as ever). Not if she takes off or casts at them. The shy ones (wildebeest, gazelles, cheetahs, zebras) run from anyone within
 * their flight distance, which is further than where she must stand to see them: without this they were gone as she
 * came. Once she takes a step they deal with her again, and run if she is that near. Nuestro: a rule of the game.
 */
export const sigueQuieta = (
  llegada: { readonly x: number; readonly z: number } | undefined,
  ella: { readonly x: number; readonly z: number; readonly volando?: boolean; readonly seDefiende?: boolean },
): boolean => llegada !== undefined && !ella.volando && !ella.seDefiende && Math.hypot(ella.x - llegada.x, ella.z - llegada.z) < QUIETA_M;

/** Where each member sits round its home: a ring, the young inside (as in the recreated savanna). */
export function sitioDe(h: Habitat, i: number): { x: number; z: number } {
  const m = h.miembros[i]!;
  const r = (m.escala < 0.5 ? 0.35 : 0.65) * Math.min(h.areaM, 20);
  const a = (i / h.miembros.length) * Math.PI * 2 + 0.6;
  return { x: h.x + Math.cos(a) * r, z: h.z + Math.sin(a) * r };
}

/** Inside a tree-building's clearing: no animal goes in. */
export function enClaro(x: number, z: number): boolean {
  for (const e of EMPLAZAMIENTOS) if (Math.hypot(x - e.x, z - e.z) < e.claro) return true;
  return false;
}

/** How far from a father away his own group may stand or trail, m. */
const GRUPO_PADRE_M = 30;

/**
 * Too near a family's home to be dropped there from the Mapa: inside its home, or nearer than its kind's safe distance
 * from its edge; or that near its father away. («Ir» to a place of the map must not leave her among the lions that live by it; «Ir» to the family
 * itself is another matter: there she chose to.)
 */
export function juntoAFauna(x: number, z: number, tMin: number): boolean {
  for (const h of HABITATS) {
    if (Math.hypot(x - h.x, z - h.z) < h.areaM + h.vistaM) return true;
    // Its father away, where he is at `tMin` (a nomad goes round his loop), with those that go with him.
    for (const fu of h.fuera) {
      const p = dondeFuera(fu, tMin);
      if (Math.hypot(x - p.x, z - p.z) < GRUPO_PADRE_M + h.vistaM) return true;
    }
  }
  return false;
}

/** Those that climb their rocks: the lion on its kopje, the leopard and the baboon on theirs. */
const TREPAN: ReadonlySet<string> = new Set(["leon", "leopardo-africano", "babuino"]);

/** How deep each kind wades, m (the rest keep their feet dry). */
const VADEA: Readonly<Record<string, number>> = { "elefante-africano": 1.2, "bufalo-cafre": 0.6 };

/**
 * Can its kind be at a point? `hondo`: the water's depth there (undefined: dry); `pend`: the ground's slope; `claro`: in a
 * building's clearing. The hippo keeps to water it can sink in; the crocodile, to the water or its gentle bank; the lion
 * climbs its rocks; the rest keep to dry, gentle ground.
 */
export function puedeEstar(especie: string, d: { readonly hondo: number | undefined; readonly pend: number; readonly claro: boolean }): boolean {
  if (d.claro) return false;
  if (especie === "hipopotamo") return d.hondo !== undefined && d.hondo >= 0.8;
  if (especie === "cocodrilo-nilo") return d.hondo !== undefined || d.pend < 0.5;
  return d.pend < (TREPAN.has(especie) ? 0.8 : 0.45) && (d.hondo === undefined || d.hondo < (VADEA[especie] ?? 0.3));
}
