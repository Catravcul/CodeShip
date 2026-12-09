import { HOLLOW, NAVE, ceilingAt, floorAt } from "./montana";

/**
 * THE ART ON THE HALL'S WALLS (docs/design/montana-hueca.md «Muros: murales en registros»; the roof's sky: cielo-nave.ts).
 *
 * Berón 2026-11-28: «geroglíficos gigantes… pinturas o florituras griegas… sus dioses olímpicos… juntar los paneles para
 * formar soles y planetas»; ronda 5: «los dioses griegos se ven muy similares entre sí y muy básicos… una pared de alguna
 * pirámide egipcia… toda llena de jeroglíficos contando historias con humanos y humanos con cabezas de animales… podríamos
 * tener más de un nivel… los mayas… murales budistas o de yoga o de los incas… el sistema solar se debería pintar centrado
 * en la cúpula donde estaría el sol… las órbitas se pueden hacer reales y se pueden colocar los asteroides principales de
 * sanctuary6»; 2026-12-07: «unas como tablas que me parece que son de una civilización que no dejaba pinturas, se puede
 * reemplazar por pinturas de otra civilización, ¿quizás persas? ¿chinas? ¿japonesas? Lo importante es mostrar pinturas
 * relevantes del mundo que nos adentren en civilizaciones que existan o hayan existido».
 *
 * The composition (nuestro; D2, 2026-12-08, «la pirámide del santuario 3 es el espacio»): no station panels any more;
 * the murals are round, one a planet (MURAL_PLANETS, muralDiscs), orbiting the lower point, where the Sun's mural is
 * since D31 (2026-12-09; the apex until then), all under the clear lake, on one neutral ground (MURAL_FRAME). Each
 * planet carries the scenes of one culture in bands, as a gas giant's: Egypt (twelve scenes of real tombs and papyri) on
 * Jupiter; the Parthenon's frieze on Saturn (the gods) and Mercury (the procession); the Qingming scroll, whole and in its
 * order, on the Earth (it replaced the Inca masonry and tocapus, which were not paintings,
 * docs/research/cielo-nave-y-pinturas.md); Teotihuacan on Mars, Ajanta on Venus, Dunhuang on Uranus, Bonampak on Neptune.
 * They are all over the floors born from the walls (muros-nave.test.ts).
 */

/** A sign of Gardiner's list: its code, what it shows, its sound or meaning. REAL. */
export interface GardinerSign {
  readonly code: string;
  readonly shows: string;
  readonly value: string;
}

const GARDINER_SRC =
  "A. H. Gardiner, Egyptian Grammar (3.ª ed., Griffith Institute, Oxford, 1957), Sign List; https://en.wikipedia.org/wiki/List_of_Egyptian_hieroglyphs";

/** The signs drawn on the walls (Gardiner's codes). REAL: their shapes are drawn by our code from the sign list. */
export const GARDINER: readonly GardinerSign[] = [
  { code: "D4", shows: "ojo", value: "ỉr (hacer)" },
  { code: "D21", shows: "boca", value: "r" },
  { code: "D36", shows: "antebrazo", value: "ꜥ" },
  { code: "F35", shows: "corazón y tráquea", value: "nfr (bueno, perfecto)" },
  { code: "M17", shows: "junco florido", value: "ỉ" },
  { code: "M23", shows: "junco (sut)", value: "sw (rey, en nswt)" },
  { code: "N1", shows: "cielo", value: "pt (cielo)" },
  { code: "N5", shows: "disco solar", value: "rꜥ (sol, Ra)" },
  { code: "N14", shows: "estrella", value: "sbꜣ (estrella)" },
  { code: "N16", shows: "tierra con granos de arena", value: "tꜣ (tierra)" },
  { code: "N35", shows: "onda de agua", value: "n" },
  { code: "O1", shows: "planta de una casa", value: "pr (casa)" },
  { code: "Q3", shows: "taburete", value: "p" },
  { code: "R4", shows: "pan sobre una estera", value: "ḥtp (ofrenda, paz)" },
  { code: "R8", shows: "mástil con banderola", value: "nṯr (dios)" },
  { code: "R11", shows: "pilar djed", value: "ḏd (estabilidad)" },
  { code: "S34", shows: "anj (correa de sandalia)", value: "ꜥnḫ (vida)" },
  { code: "S38", shows: "cayado", value: "ḥqꜣ (gobernar)" },
  { code: "S40", shows: "cetro uas", value: "wꜣs (dominio)" },
  { code: "V30", shows: "cesta", value: "nb (señor)" },
  { code: "X1", shows: "pan", value: "t" },
  { code: "X8", shows: "pan cónico", value: "dỉ (dar)" },
  { code: "Y5", shows: "tablero de senet", value: "mn" },
  { code: "Z1", shows: "trazo", value: "ideograma (la cosa misma)" },
];

/** A phrase written on a plaque: its signs (left to right, top to bottom), its transliteration and meaning. REAL. */
export interface GlyphPhrase {
  readonly id: string;
  readonly signs: readonly string[];
  readonly translit: string;
  readonly es: string;
  /** Written inside a cartouche (V10), as a royal or a god's name. */
  readonly cartouche?: boolean;
}

/** Real phrases of temples and tombs (Gardiner 1957 and its sign list; Allen, Middle Egyptian, 2014). REAL. */
export const GLYPH_PHRASES: readonly GlyphPhrase[] = [
  { id: "anj-dyed-uas", signs: ["S34", "R11", "S40"], translit: "ꜥnḫ ḏd wꜣs", es: "vida, estabilidad, dominio" },
  { id: "ra", signs: ["D21", "D36", "N5"], translit: "rꜥ", es: "Ra, el sol", cartouche: true },
  { id: "amon", signs: ["M17", "Y5", "N35"], translit: "ỉmn", es: "Amón", cartouche: true },
  { id: "hetep-di-nesu", signs: ["M23", "X1", "R4", "X8"], translit: "ḥtp dỉ nswt", es: "una ofrenda que el rey da (comienzo de la fórmula de ofrendas)" },
  { id: "neb-tawy", signs: ["V30", "N16", "N16"], translit: "nb tꜣwy", es: "señor de las Dos Tierras" },
  { id: "netjer-nefer", signs: ["R8", "F35"], translit: "nṯr nfr", es: "el dios perfecto" },
  { id: "pet", signs: ["Q3", "X1", "N1"], translit: "pt", es: "el cielo" },
  { id: "seba", signs: ["N14"], translit: "sbꜣ", es: "estrella" },
  { id: "per", signs: ["O1", "Z1"], translit: "pr", es: "casa" },
  { id: "heqa", signs: ["S38"], translit: "ḥqꜣ", es: "gobernante" },
  { id: "ir", signs: ["D4"], translit: "ỉr", es: "hacer" },
];
export const GLYPH_SOURCE = `${GARDINER_SRC}; J. P. Allen, Middle Egyptian (3.ª ed., Cambridge, 2014)`;


/** The cultures on the walls: the real works each one's murals follow. REAL (sources); the drawing is ours, after them. */
export type ArtKind = "egipcio" | "griego" | "song" | "maya" | "teotihuacan" | "ajanta" | "dunhuang";
export interface Culture {
  readonly name: string;
  readonly works: string;
  readonly source: string;
}
export const CULTURES: Readonly<Record<ArtKind, Culture>> = {
  egipcio: {
    name: "Egipto",
    works: "Papiro de Hunefer (XIX dinastía), tumbas de Nefertari (QV66), Nebamun, Sennedjem (TT1) y Horemheb (KV57), templo de Kom Ombo",
    source: "British Museum EA 9901 y EA 37977; Theban Mapping Project (QV66, TT1, KV57); R. H. Wilkinson, The Complete Gods and Goddesses of Ancient Egypt (Thames & Hudson, 2003)",
  },
  griego: {
    name: "Grecia",
    works: "Friso del Partenón (Atenas, 443–438 a. C.): los doce dioses del friso este, la procesión de las Panateneas",
    source: "British Museum, friso este bloques IV–VI y friso norte y oeste; I. Jenkins, The Parthenon Frieze (British Museum Press, 1994); azul pintado: G. Verri, 2009",
  },
  song: {
    name: "China Song (el rollo de Qingming)",
    works:
      "«A lo largo del río durante el festival Qingming» (Qingming Shanghe Tu), atribuido a Zhang Zeduan, dinastía Song del Norte, s. XII: tinta y color sobre seda, 25,5 × 525 cm; 814 personas, 28 barcos, 60 animales, 30 edificios, 20 vehículos, 8 sillas de manos, 170 árboles; se lee de derecha a izquierda",
    source:
      "Museo del Palacio, Pekín; https://en.wikipedia.org/wiki/Along_the_River_During_the_Qingming_Festival; Smarthistory (https://smarthistory.org/?p=61959); Harvard EALC (https://ealc.fas.harvard.edu/qingming-scroll)",
  },
  maya: {
    name: "Maya",
    works: "Murales de Bonampak (Estructura 1, Chiapas, c. 790 d. C.): la corte, los músicos, la batalla, los cautivos y la danza",
    source: "M. Miller y C. Brittenham, The Spectacle of the Late Maya Court: Reflections on the Murals of Bonampak (Texas, 2013); INAH",
  },
  teotihuacan: {
    name: "Teotihuacan",
    works: "Tepantitla (el Tlalocan y su diosa), el Palacio de los Jaguares, Atetelco (coyotes en red), Tetitla",
    source: "E. Pasztory, Teotihuacan: An Experiment in Living (Oklahoma, 1997); B. de la Fuente (coord.), La pintura mural prehispánica en México I: Teotihuacan (UNAM, 1995)",
  },
  ajanta: {
    name: "Ajanta (budista)",
    works: "Cuevas de Ajanta (siglos II a. C.–V d. C.): el bodisatva Padmapani (cueva 1), el Buda en meditación, los jatakas de Chaddanta y Mahajanaka",
    source: "UNESCO 242; W. M. Spink, Ajanta: History and Development (Brill, 2005–2017)",
  },
  dunhuang: {
    name: "Dunhuang (budista)",
    works: "Cuevas de Mogao (siglos IV–XIV): los feitian (apsaras voladoras), los mil budas, el ciervo de nueve colores (cueva 257), la danza con la pipa a la espalda (cueva 112)",
    source: "UNESCO 440; Academia de Dunhuang (https://www.e-dunhuang.com)",
  },
};

/** An Egyptian god as the tombs and papyri draw it: its head, its crown, what it holds. REAL (Wilkinson 2003). */
export interface EgyptGod {
  readonly id: string;
  readonly name: string;
  readonly head: "chacal" | "halcon" | "ibis" | "cocodrilo" | "gata" | "humano" | "carnero" | "escarabajo";
  readonly crown: "ninguna" | "disco" | "doble" | "atef" | "cuernos-disco" | "trono" | "pluma" | "disco-luna";
  readonly holds: "uas" | "anj" | "paleta" | "cetro-flagelo" | "sistro" | "lanza";
  readonly skin: "negro" | "verde" | "rojo" | "ocre" | "azul";
}
export const EGYPT_GODS: readonly EgyptGod[] = [
  { id: "anubis", name: "Anubis", head: "chacal", crown: "ninguna", holds: "uas", skin: "negro" },
  { id: "horus", name: "Horus", head: "halcon", crown: "doble", holds: "uas", skin: "rojo" },
  { id: "thot", name: "Thot", head: "ibis", crown: "disco-luna", holds: "paleta", skin: "rojo" },
  { id: "sobek", name: "Sobek", head: "cocodrilo", crown: "disco", holds: "uas", skin: "verde" },
  { id: "bastet", name: "Bastet", head: "gata", crown: "ninguna", holds: "sistro", skin: "ocre" },
  { id: "osiris", name: "Osiris", head: "humano", crown: "atef", holds: "cetro-flagelo", skin: "verde" },
  { id: "isis", name: "Isis", head: "humano", crown: "trono", holds: "anj", skin: "ocre" },
  { id: "hathor", name: "Hathor", head: "humano", crown: "cuernos-disco", holds: "anj", skin: "ocre" },
  { id: "ra", name: "Ra", head: "halcon", crown: "disco", holds: "uas", skin: "rojo" },
  { id: "set", name: "Set", head: "humano", crown: "ninguna", holds: "lanza", skin: "rojo" },
  { id: "maat", name: "Maat", head: "humano", crown: "pluma", holds: "anj", skin: "ocre" },
  { id: "khnum", name: "Jnum", head: "carnero", crown: "ninguna", holds: "uas", skin: "azul" },
  { id: "khepri", name: "Jepri", head: "escarabajo", crown: "ninguna", holds: "uas", skin: "rojo" },
];

/** One of the twelve Olympians as the Parthenon's east frieze sits them: each with its own pose, hair, dress and attribute. */
export interface Olympian {
  readonly id: string;
  readonly name: string;
  readonly greek: string;
  readonly attribute: string;
  /** How the frieze shows them (REAL, Jenkins 1994), drawn by our code. */
  readonly seat: "taburete" | "trono";
  readonly beard: boolean;
  readonly hair: "rizos" | "corto" | "largo" | "moño" | "velo" | "casco" | "petaso" | "corona-hiedra";
  readonly dress: "himation" | "chiton" | "peplo" | "egida" | "clamide" | "desnudo";
  /** Which way they look (−1 left, +1 right): the two groups turn to the processions coming from each end. */
  readonly faces: -1 | 1;
}
/** REAL: the twelve gods of the Parthenon's east frieze, in their order (left to right: blocks IV, V, VI). */
export const OLYMPIANS: readonly Olympian[] = [
  { id: "hermes", name: "Hermes", greek: "ΕΡΜΗΣ", attribute: "pétaso sobre la rodilla y botas de viaje", seat: "taburete", beard: false, hair: "corto", dress: "clamide", faces: -1 },
  { id: "dioniso", name: "Dioniso", greek: "ΔΙΟΝΥΣΟΣ", attribute: "se apoya en el hombro de Hermes; tirso", seat: "taburete", beard: false, hair: "corona-hiedra", dress: "himation", faces: -1 },
  { id: "demeter", name: "Deméter", greek: "ΔΗΜΗΤΗΡ", attribute: "antorcha larga; la mano en la barbilla (luto por Perséfone)", seat: "taburete", beard: false, hair: "velo", dress: "peplo", faces: -1 },
  { id: "ares", name: "Ares", greek: "ΑΡΗΣ", attribute: "se abraza la rodilla; lanza", seat: "taburete", beard: false, hair: "rizos", dress: "desnudo", faces: -1 },
  { id: "hera", name: "Hera", greek: "ΗΡΑ", attribute: "se aparta el velo (anakalypsis); a su lado Iris", seat: "taburete", beard: false, hair: "velo", dress: "chiton", faces: -1 },
  { id: "zeus", name: "Zeus", greek: "ΖΕΥΣ", attribute: "sentado en un trono con respaldo; cetro", seat: "trono", beard: true, hair: "largo", dress: "himation", faces: -1 },
  { id: "atenea", name: "Atenea", greek: "ΑΘΗΝΑ", attribute: "la égida en el regazo; casco en la mano", seat: "taburete", beard: false, hair: "moño", dress: "egida", faces: 1 },
  { id: "hefesto", name: "Hefesto", greek: "ΗΦΑΙΣΤΟΣ", attribute: "se apoya en su muleta (era cojo); martillo", seat: "taburete", beard: true, hair: "corto", dress: "himation", faces: 1 },
  { id: "poseidon", name: "Poseidón", greek: "ΠΟΣΕΙΔΩΝ", attribute: "tridente", seat: "taburete", beard: true, hair: "largo", dress: "himation", faces: 1 },
  { id: "apolo", name: "Apolo", greek: "ΑΠΟΛΛΩΝ", attribute: "joven, pelo largo; laurel", seat: "taburete", beard: false, hair: "largo", dress: "himation", faces: 1 },
  { id: "artemisa", name: "Artemisa", greek: "ΑΡΤΕΜΙΣ", attribute: "se sube el quitón que le resbala del hombro; arco", seat: "taburete", beard: false, hair: "moño", dress: "chiton", faces: 1 },
  { id: "afrodita", name: "Afrodita", greek: "ΑΦΡΟΔΙΤΗ", attribute: "Eros de pie en su regazo con la sombrilla", seat: "taburete", beard: false, hair: "velo", dress: "chiton", faces: 1 },
];
export const OLYMPIAN_SOURCE =
  "Friso este del Partenón, bloques IV–VI (British Museum, https://www.britishmuseum.org/collection/object/G_1816-0610-19; Acrópolis, bloque VI); I. Jenkins, The Parthenon Frieze (1994); W. Burkert, Greek Religion (Harvard, 1985); fondo azul pintado: G. Verri, British Museum, 2009";

/**
 * A scene: what one register shows, its figures in order (left to right). REAL: each is a real scene of the work named
 * (`from`); its drawing, ours. `figures` are the drawing's tokens: a god of EGYPT_GODS or OLYMPIANS, or a figure of its
 * culture (adapters/three/s3-wall-art.ts draws each).
 */
export interface MuralScene {
  readonly id: string;
  readonly kind: ArtKind;
  readonly title: string;
  readonly from: string;
  readonly figures: readonly string[];
}
const sc = (kind: ArtKind, id: string, title: string, from: string, figures: string[]): MuralScene => ({ id, kind, title, from, figures });
/** In order: a culture's murals take them top register first, mural by mural (left to right). */
export const MURAL_SCENES: readonly MuralScene[] = [
  sc("egipcio", "pesada-corazon", "Pesada del corazón: Anubis pesa el corazón contra la pluma de Maat; Ammit espera, Thot anota", "Papiro de Hunefer, BM EA 9901", ["difunto", "anubis", "balanza", "ammit", "thot"]),
  sc("egipcio", "ante-osiris", "Horus lleva a Hunefer ante Osiris en su trono; detrás, Isis", "Papiro de Hunefer, BM EA 9901", ["horus", "difunto", "osiris", "isis"]),
  sc("egipcio", "apertura-boca", "Apertura de la boca: Anubis sostiene la momia ante la tumba; sacerdote y plañidera", "Papiro de Hunefer, BM EA 9901", ["sacerdote", "anubis", "momia", "esposa"]),
  sc("egipcio", "nefertari-isis", "Isis lleva de la mano a la reina Nefertari; Jepri, el sol que renace", "Tumba de Nefertari, QV66", ["isis", "reina", "khepri"]),
  sc("egipcio", "nefertari-thot", "Nefertari ofrece ante Thot la paleta del escriba (capítulo 94 del Libro de los Muertos)", "Tumba de Nefertari, QV66", ["reina", "mesa", "thot"]),
  sc("egipcio", "nefertari-senet", "Nefertari juega al senet", "Tumba de Nefertari, QV66", ["reina", "senet", "maat"]),
  sc("egipcio", "barca-ra", "La barca de Ra cruza el cielo; Set alancea a la serpiente Apofis", "Libro de los Muertos (papiros de la XXI dinastía, Museo Egipcio de El Cairo)", ["barca", "set", "apofis"]),
  sc("egipcio", "nebamun-marismas", "Nebamun caza aves en las marismas con su gato y su esposa", "Tumba de Nebamun, BM EA 37977", ["noble", "aves", "gato", "esposa"]),
  sc("egipcio", "sennedjem-campo", "Sennedjem ara y su esposa Iineferti siembra en el campo de juncos", "Tumba de Sennedjem, TT1 (Deir el-Medina)", ["noble", "arado", "esposa", "palmera"]),
  sc("egipcio", "horemheb-dioses", "El faraón Horemheb ante Hathor, Horus y Anubis", "Tumba de Horemheb, KV57", ["faraon", "hathor", "horus", "anubis"]),
  sc("egipcio", "kom-ombo", "El faraón ofrece a Sobek, el dios cocodrilo, y a Jnum, el alfarero", "Templo de Kom Ombo (relieves ptolemaicos)", ["faraon", "mesa", "sobek", "khnum"]),
  sc("egipcio", "bastet-ra", "Bastet con su sistro y Ra con el disco solar reciben ofrendas", "Iconografía de Wilkinson 2003 (composición nuestra)", ["sacerdote", "mesa", "bastet", "ra"]),
  sc("griego", "dioses-izquierda", "Hermes, Dioniso, Deméter y Ares", "Friso este, bloque IV", ["hermes", "dioniso", "demeter", "ares"]),
  sc("griego", "dioses-centro", "Hera y Zeus; en medio, la entrega del peplo; Atenea y Hefesto", "Friso este, bloque V", ["hera", "zeus", "peplo", "atenea", "hefesto"]),
  sc("griego", "dioses-derecha", "Poseidón, Apolo, Artemisa y Afrodita con Eros", "Friso este, bloque VI", ["poseidon", "apolo", "artemisa", "afrodita"]),
  sc("griego", "doncellas", "Las doncellas (ergastinas) llevan jarras y páteras", "Friso este, bloques II–VIII (Louvre y BM)", ["doncella", "doncella", "doncella", "doncella", "doncella"]),
  sc("griego", "jinetes", "Los jinetes de la procesión", "Friso oeste y norte", ["jinete", "jinete", "jinete"]),
  sc("griego", "sacrificio", "Los portadores de agua y las vacas del sacrificio", "Friso norte, bloques II–VI", ["portador", "vaca", "portador", "vaca"]),
  // The Qingming scroll in its order (right to left as it unrolls), a section a register.
  sc("song", "qm-afueras", "Las afueras: campos, árboles aún sin hojas, una recua de burros y una silla de manos", "Qingming Shanghe Tu, Museo del Palacio (el campo, a la derecha)", ["arbol", "burro", "burro", "campesino", "silla", "sauce"]),
  sc("song", "qm-rio", "El río Bian: barcos de carga amarrados y sirgadores que tiran de otro", "Qingming Shanghe Tu, Museo del Palacio (el río)", ["barco", "sirgador", "sirgador", "barco", "porteador"]),
  sc("song", "qm-puente", "El Puente Arco Iris: un barco baja el mástil para pasar y la gente grita y le lanza una cuerda", "Qingming Shanghe Tu, Museo del Palacio (el centro del rollo)", ["puente"]),
  sc("song", "qm-puerta", "La puerta de la ciudad: una caravana de camellos pasa bajo la torre", "Qingming Shanghe Tu, Museo del Palacio (la puerta)", ["tienda", "puerta", "camello", "camello", "camello"]),
  sc("song", "qm-calles", "Las calles: tiendas, casas de té y tabernas con su bandera", "Qingming Shanghe Tu, Museo del Palacio (la ciudad)", ["tienda", "gente", "carro", "tienda", "jinete-song", "gente"]),
  sc("song", "qm-gentes", "Gentes de todos los oficios: vendedores, jinetes, carros de bueyes y sillas de manos", "Qingming Shanghe Tu, Museo del Palacio (la ciudad)", ["porteador", "carro", "gente", "silla", "jinete-song", "sauce"]),
  sc("maya", "bonampak-corte", "Los señores de la corte con sus capas blancas", "Bonampak, cuarto 1", ["noble-maya", "noble-maya", "noble-maya", "noble-maya", "noble-maya"]),
  sc("maya", "bonampak-musicos", "Los músicos: maracas, tambor, conchas de tortuga y trompetas", "Bonampak, cuarto 1", ["maraca", "tambor", "tortuga", "trompeta", "trompeta"]),
  sc("maya", "bonampak-glifos", "La inscripción de Serie Inicial", "Bonampak, cuarto 1", ["glifos"]),
  sc("maya", "bonampak-batalla", "La batalla en la selva", "Bonampak, cuarto 2", ["guerrero", "guerrero", "cautivo", "guerrero", "guerrero"]),
  sc("maya", "bonampak-cautivos", "Yajaw Chan Muwaan recibe a los cautivos en la escalinata", "Bonampak, cuarto 2", ["guerrero", "noble-maya", "cautivo", "cautivo", "cautivo"]),
  sc("maya", "bonampak-danza", "La danza de los señores con sus alas de plumas", "Bonampak, cuarto 3", ["danzante", "danzante", "danzante"]),
  sc("teotihuacan", "tepantitla-diosa", "La gran diosa con el árbol florido; sacerdotes a los lados", "Tepantitla, Teotihuacan", ["sacerdote-teo", "diosa", "sacerdote-teo"]),
  sc("teotihuacan", "tlalocan-juegos", "El Tlalocan: gente que juega, canta y nada", "Tepantitla, Teotihuacan", ["jugador", "mariposa", "jugador", "nadador", "jugador"]),
  sc("teotihuacan", "tlalocan-agua", "Los ríos del Tlalocan y sus nadadores", "Tepantitla, Teotihuacan", ["nadador", "nadador", "nadador"]),
  sc("teotihuacan", "jaguares", "Jaguares con penacho que soplan caracoles", "Palacio de los Jaguares, Teotihuacan", ["jaguar", "jaguar"]),
  sc("teotihuacan", "coyotes", "Coyotes en una red", "Atetelco, Teotihuacan", ["coyote", "coyote", "coyote"]),
  sc("teotihuacan", "tlaloc", "Tláloc derrama el agua de sus manos", "Tetitla, Teotihuacan", ["tlaloc", "tlaloc"]),
  sc("ajanta", "padmapani", "El bodisatva Padmapani con el loto azul", "Ajanta, cueva 1", ["loto", "padmapani", "dama"]),
  sc("ajanta", "buda-meditando", "El Buda sentado en meditación (padmasana, dhyana mudra)", "Ajanta, cuevas 1 y 17", ["devoto", "buda", "devoto"]),
  sc("ajanta", "chaddanta", "El elefante de seis colmillos (jataka de Chaddanta)", "Ajanta, cuevas 10 y 17", ["elefante", "elefante"]),
  sc("ajanta", "mahajanaka", "El rey Mahajanaka con la bailarina y las músicas", "Ajanta, cueva 1", ["dama", "rey", "dama", "dama"]),
  sc("ajanta", "apsaras", "Apsaras y músicos celestes en vuelo", "Ajanta, cueva 17", ["apsara", "apsara", "apsara"]),
  sc("ajanta", "buda-ensenando", "El Buda enseña (dharmachakra mudra)", "Ajanta, cueva 2", ["devoto", "buda-ensenando", "devoto"]),
  sc("dunhuang", "feitian", "Feitian: apsaras voladoras con sus cintas", "Mogao, cuevas 320 y 329", ["feitian", "feitian", "feitian"]),
  sc("dunhuang", "mil-budas", "Los mil budas", "Mogao, cueva 254 y otras", ["mil-budas"]),
  sc("dunhuang", "ciervo", "El ciervo de nueve colores", "Mogao, cueva 257", ["ciervo", "jinete-dh", "ciervo"]),
  sc("dunhuang", "sermon", "El Buda predica entre bodisatvas", "Mogao, cueva 57", ["bodisatva", "buda-halo", "bodisatva"]),
  sc("dunhuang", "pipa", "La bailarina que toca la pipa a la espalda", "Mogao, cueva 112", ["musico-dh", "pipa", "musico-dh"]),
  sc("dunhuang", "feitian-2", "Feitian con instrumentos", "Mogao, cueva 285", ["feitian", "feitian"]),
];

/** A point or a direction in the world. */
export interface Vec {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/**
 * THE MURALS AS PLANETS (D2, Berón 2026-12-08): «La pirámide del santuario 3 es el espacio. Quita las paredes con
 * respiraderos que hay entre los murales. Los murales son redondos como planetas, al menos el doble de grandes que ahora,
 * cada uno de su tamaño según la escala entre planetas (comprimida) y repartidos por las paredes como planetas orbitando
 * la cima. En la cima va el mural más grande: el Sol, con Cristo curando a la gente.»
 *
 * D15 (2026-12-09): «los planetas y sol no parecen escalados, me da la impresión de que Mercurio es extremadamente grande
 * junto a Júpiter… El sol puede quedar fuera de la regla para ser más pequeño, quizás la mitad, y en lugar de una sola
 * imagen hará como Júpiter para mostrar varias historias por fila». D16: «los planetas y sol no deben tener borde, lo
 * único importante es el mural, la forma de planetas solo se la damos para que encaje mejor en el espacio exterior;
 * además pueden bajar hasta el suelo, quiero dar la impresión de que dentro de la pirámide no hay un arriba ni abajo».
 * D17: «Los murales no parecen tener sus órbitas dibujadas, imagino que sería un hilo solo para ver las órbitas; ahora
 * que tienes también las paredes que van hacia la punta de abajo puedes distribuirlos mejor».
 *
 * D31 (2026-12-09): «el sistema solar usaría la punta baja para poner el Sol, pues me da la impresión de que quedará
 * bien tener lo más colorido bajo el agua, para dar un ambiente de noche; pero debes quitarles el color de fondo: que
 * todos los marcos lleven un mismo color neutro con sus imágenes o que las resalte; los anillos se pueden quedar porque
 * son un distintivo del planeta».
 *
 * The composition (nuestro): eight round murals, one a planet, and the Sun at the lower point (D31). Each is a disc as seen from the
 * middle of the lake's surface (MURAL_EYE, the eye of the sky's charts too: data/cielo-nave.ts DOME, data/rombo.ts
 * NADIR), so from there they are round wherever they fall (a wall, a face, above or under the lake); painted
 * MURAL_SCALE.pullM in front of the sky, with no rim (D16). Sizes (D15): a disc's angular radius grows with the real
 * diameter to the power k (0.5, the square root): Mercury is under a fifth of Jupiter (to scale, 1/29; T24's 0.15 left it
 * at 60 %). The Sun is out of the rule: half what it was (to scale it would be ten Jupiters). Orbits (D16, D17, D31):
 * each planet on a circle round the axis through the Sun (at the lower point) and Sagittarius A* (at the apex), farther
 * from the Sun than the one before, all of them under the lake: the inner ones on the lower faces round the Sun, the
 * giants out to the lower walls, their tops a few metres under the surface (seen through the clear water). None touches
 * another or covers a gate's mouth; where each stands on its orbit is ours (the real places on the game's date would
 * crowd them on one side).
 */
export const MURAL_EYE: Vec = { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z };

export const MURAL_SCALE = {
  /** The exponent of the scale between planets (1 would be the real one; D15: the square root). */
  k: 0.5,
  /** Mercury's angular radius from MURAL_EYE, degrees (~9° across: over 100 m on the roof, its three bands read). */
  mercuryDeg: 4.5,
  /** How far in front of the walls and the roof the murals are painted, m (over the sky, data/cielo-nave.ts). */
  pullM: 1.5,
  /** How far in front of them the orbits' threads run, m (behind the murals, over the sky's stars). */
  orbitPullM: 0.9,
} as const;

/** A planet's mural: the planet (its real diameter, Earth = 1) and the culture painted on it. */
export interface MuralBody {
  readonly id: string;
  readonly name: string;
  /** Real diameter, Earth = 1 (NASA). */
  readonly diameter: number;
  readonly kind: ArtKind;
  /** Its scenes (MURAL_SCENES ids), a band each (or `perBand` a band), top first. */
  readonly scenes: readonly string[];
  /** Scenes side by side in a band: Jupiter's twelve, and the six of the small ones (so their bands stay tall enough to read). */
  readonly perBand?: 2;
  /**
   * Where it stands: degrees from the apex as seen from MURAL_EYE (its orbit: 180° − its angle from the Sun, at the lower
   * point since D31), and its bearing (0 east, 90 north). Ours.
   */
  readonly thetaDeg: number;
  readonly phiDeg: number;
  /** Saturn: its rings, as wide as this many radii. */
  readonly ring?: number;
}

export const MURAL_PLANET_SOURCE =
  "NASA, Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/planet_table_ratio.html): diámetros; NASA Sun Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html): el Sol, 109,2 Tierras";

const scenesOf = (kind: ArtKind, ids?: readonly string[]) => (ids ?? MURAL_SCENES.filter((s) => s.kind === kind).map((s) => s.id));
/**
 * The planets in their order from the Sun, each with its culture: Egypt (twelve scenes) on Jupiter, the biggest; the
 * Parthenon's frieze on Saturn (the twelve gods, with its rings) and Mercury (the procession: Hermes leads it); the
 * Qingming scroll, a city's daily life, on the Earth; Teotihuacan on Mars; Ajanta on Venus; Dunhuang on Uranus; Bonampak
 * on Neptune. Their orbits (180° − thetaDeg from the Sun at the lower point, D31) from the Sun's edge (12°) out to the
 * lower walls (the lake's surface is 90° away): the giants share the outer ring, on opposite sides.
 */
export const MURAL_PLANETS: readonly MuralBody[] = [
  { id: "mercurio", name: "Mercurio", diameter: 0.383, kind: "griego", scenes: ["doncellas", "jinetes", "sacrificio"], thetaDeg: 160, phiDeg: 160 },
  { id: "venus", name: "Venus", diameter: 0.949, kind: "ajanta", scenes: scenesOf("ajanta"), perBand: 2, thetaDeg: 152, phiDeg: 300 },
  { id: "tierra", name: "Tierra", diameter: 1, kind: "song", scenes: scenesOf("song"), perBand: 2, thetaDeg: 143, phiDeg: 30 },
  { id: "marte", name: "Marte", diameter: 0.532, kind: "teotihuacan", scenes: scenesOf("teotihuacan"), perBand: 2, thetaDeg: 135, phiDeg: 250 },
  { id: "jupiter", name: "Júpiter", diameter: 11.21, kind: "egipcio", scenes: scenesOf("egipcio"), perBand: 2, thetaDeg: 124, phiDeg: 90 },
  { id: "saturno", name: "Saturno", diameter: 9.45, kind: "griego", scenes: ["dioses-izquierda", "dioses-centro", "dioses-derecha"], thetaDeg: 118, phiDeg: 200, ring: 1.45 },
  { id: "urano", name: "Urano", diameter: 4.01, kind: "dunhuang", scenes: scenesOf("dunhuang"), thetaDeg: 110, phiDeg: 330 },
  { id: "neptuno", name: "Neptuno", diameter: 3.88, kind: "maya", scenes: scenesOf("maya"), thetaDeg: 108, phiDeg: 15 },
];

/**
 * THE MURALS' ONE GROUND (D31, Berón 2026-12-09: «debes quitarles el color de fondo: que todos los marcos lleven un mismo
 * color neutro con sus imágenes o que las resalte»): the caps with the names, the belts between bands and the seams
 * between scenes, the same on the Sun and on every planet, instead of each one's own colour. Nuestro: chosen in live
 * view (docs/design/montana-hueca.md «Los murales»). `ink`: the names' colour on it.
 */
export const MURAL_FRAME = {
  hex: "#7d7870",
  ink: "#fbf7ef",
  why: "gris piedra, a medio tono y casi sin color: separa las escenas claras (el crema de Egipto, la seda de Qingming, las historias del Sol) y las oscuras o azules (el Partenón, Bonampak) mejor que un marfil, que se fundía con las claras, o un carbón, que se fundía con el espacio y borraba la forma redonda; probados los tres en vivo (T42)",
} as const;

/**
 * The sanctuary's goal, in Berón's words (2026-12-09, D15): what the Sun's stories are there for.
 */
export const SANCTUARY_GOAL =
  "el santuario tiene como meta ilustrar a los jugadores para que protejan y cuiden y nutran a las mujeres, hombres, animales, insectos, agua, ciencia y plantas";

/** One of the Sun's stories: a scene of the Gospels, a band of the Sun (two may share one, as Jupiter's). FICCIÓN. */
export interface SunStory {
  readonly id: string;
  readonly title: string;
  /** The Gospel passage it follows. */
  readonly source: string;
  /** Why it is here (Berón's words, D15) and what it shows. */
  readonly why: string;
  /** Public-domain paintings of the same scene our drawing follows (none could be brought in: the session's net). */
  readonly reference: string;
  /** Its band, top (0) first. */
  readonly band: number;
  readonly label: "ficción";
}

/**
 * The Sun's stories (D15), our own drawing after the Gospels, a band each (the good Samaritan and Zacchaeus share one,
 * as Jupiter's two a band): Christ healing (the one T24 painted), the two that open someone's eyes (to a people held
 * as enemies; to stop stealing), the woman Jesus protects from stoning, and Jesus telling the crowd a parable.
 */
export const SUN_STORIES: readonly SunStory[] = [
  {
    id: "betesda",
    title: "Cristo cura a la gente",
    source: "Juan 5:1–9 (el estanque de Betesda: «Levántate, toma tu camilla y anda»); Mateo 4:23–24",
    why: "Berón: «Cristo curando a la gente (la de ahora)»: cuidar al enfermo y al que nadie ayuda a llegar al agua",
    reference: "Carl Bloch, «Cristo sana al enfermo en Betesda» (1883, BYU Museum of Art, dominio público); Rembrandt, «La hoja de los cien florines» (c. 1648, Rijksmuseum, dominio público)",
    band: 0,
    label: "ficción",
  },
  {
    id: "samaritano",
    title: "El buen samaritano",
    source: "Lucas 10:25–37 («¿Quién es mi prójimo?»)",
    why: "Berón: «abre los ojos de una persona para dejar a un lado su agresividad hacia otras razas»: un samaritano, de un pueblo despreciado por los judíos, cuida al herido que el sacerdote y el levita dejaron; el prójimo es cualquiera",
    reference: "Vincent van Gogh, «El buen samaritano (según Delacroix)» (1890, Kröller-Müller, dominio público); Eugène Delacroix, «El buen samaritano» (1849, dominio público)",
    band: 1,
    label: "ficción",
  },
  {
    id: "zaqueo",
    title: "Zaqueo",
    source: "Lucas 19:1–10 («la mitad de mis bienes doy a los pobres, y si en algo he defraudado a alguno, se lo devuelvo cuadruplicado»)",
    why: "Berón: «o a dejar de robar»: el jefe de los recaudadores sube a un sicómoro para ver a Jesús, que se aloja en su casa; Zaqueo devuelve lo robado",
    reference: "James Tissot, «Zaqueo en el sicómoro esperando el paso de Jesús» (1886–1894, Brooklyn Museum, dominio público)",
    band: 1,
    label: "ficción",
  },
  {
    id: "adultera",
    title: "«El que esté libre de pecado, que tire la primera piedra»",
    source: "Juan 8:1–11",
    why: "Berón: «cómo protegió a María Magdalena, dando a entender que todas las mujeres que no son asesinas merecen ser cuidadas y protegidas»: Jesús se pone delante de la mujer que iban a apedrear, escribe en el suelo y los hombres se van soltando las piedras. El Evangelio no la nombra; la tradición popular la identifica con María Magdalena",
    reference: "Vasili Polénov, «Cristo y la pecadora» (1888, Museo Ruso, dominio público); Rembrandt, «Cristo y la mujer adúltera» (1644, National Gallery, dominio público)",
    band: 2,
    label: "ficción",
  },
  {
    id: "sembrador",
    title: "Jesús cuenta la parábola del sembrador",
    source: "Mateo 13:1–9 (desde una barca, a la gente en la orilla) y 13:34 («todo esto habló Jesús por parábolas a la gente»)",
    why: "Berón: «Jesús contando sus fábulas, pues me parece haber oído que así hablaba»: sí, hablaba en parábolas; la del sembrador se ve: la semilla en el camino (los pájaros), en las piedras, entre espinos y en buena tierra",
    reference: "James Tissot, «Jesús enseña a la gente junto al mar» (1886–1894, Brooklyn Museum, dominio público); Jean-François Millet, «El sembrador» (1850, MFA Boston, dominio público)",
    band: 3,
    label: "ficción",
  },
];

/**
 * The Sun's mural at the lower point (D31; at the apex until then; D15: out of the scale's rule, half the size it had,
 * T24's `beforeDeg`), with the stories in bands. FICCIÓN: our own composition after the Gospels (SUN_STORIES); no real painting could be brought in here (a
 * public-domain one of each `reference` can take its place with its source).
 */
export const SUN_MURAL = {
  id: "sol",
  name: "El Sol",
  diameter: 109.2,
  /** Its angular radius under T24 (Mercury's 10.5° × (109.2 / 0.383)^0.15), degrees. */
  beforeDeg: 10.5 * (109.2 / 0.383) ** 0.15,
  /** D15: «quizás la mitad». */
  shrink: 0.5,
  painting: {
    title: "Las historias de Jesús: curar, abrir los ojos, proteger a la mujer y contar parábolas",
    label: "ficción" as const,
    source: "Composición nuestra según los Evangelios (SUN_STORIES: Juan 5, Lucas 10, Lucas 19, Juan 8, Mateo 13)",
  },
} as const;

/** A mural's disc on the hall, as seen from MURAL_EYE: its middle, its angular radius, its shape (sx wide, sy tall). */
export interface MuralDisc {
  readonly id: string;
  readonly name: string;
  readonly thetaDeg: number;
  readonly phiDeg: number;
  readonly rhoDeg: number;
  readonly sx: number;
  readonly sy: number;
  readonly kind?: ArtKind;
  readonly scenes: readonly string[];
  /** Scenes a band (1 or 2). */
  readonly perBand: number;
}

/** A planet's angular radius, degrees: Mercury's times (diameter / Mercury's)^k. */
export const muralRadiusDeg = (diameter: number) => MURAL_SCALE.mercuryDeg * (diameter / MURAL_PLANETS[0]!.diameter) ** MURAL_SCALE.k;

/** The Sun at the lower point (D31; out of the rule: SUN_MURAL.shrink of what it was) and the eight planets. */
export function muralDiscs(): MuralDisc[] {
  return [
    { id: SUN_MURAL.id, name: SUN_MURAL.name, thetaDeg: 180, phiDeg: 90, rhoDeg: SUN_MURAL.beforeDeg * SUN_MURAL.shrink, sx: 1, sy: 1, scenes: SUN_STORIES.map((s) => s.id), perBand: 2 },
    ...MURAL_PLANETS.map((p): MuralDisc => ({ id: p.id, name: p.name, thetaDeg: p.thetaDeg, phiDeg: p.phiDeg, rhoDeg: muralRadiusDeg(p.diameter), sx: p.ring ?? 1, sy: 1, kind: p.kind, scenes: p.scenes, perBand: p.perBand ?? 1 })),
  ];
}

const RAD = Math.PI / 180;
const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a: Vec, b: Vec): Vec => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const unit = (a: Vec): Vec => {
  const l = Math.hypot(a.x, a.y, a.z);
  return { x: a.x / l, y: a.y / l, z: a.z / l };
};

/**
 * A disc's frame: its middle's direction, and up (towards the apex) and right as seen from the eye. A disc on an axis
 * point: at the apex, its top towards the south, as seen by whoever comes in by the south gates and looks up (facing
 * north, the screen's top goes past the apex, south); at the lower point (the Sun since D31), its top towards the north,
 * as seen by them looking down (the screen's top goes ahead, north). The planets under the lake, their top towards the
 * lake's surface: upright for whoever looks down at them from across the hall.
 */
function frame(d: MuralDisc): { c: Vec; up: Vec; right: Vec } {
  const t = d.thetaDeg * RAD;
  const f = d.phiDeg * RAD;
  const c: Vec = { x: Math.sin(t) * Math.cos(f), y: Math.cos(t), z: Math.sin(t) * Math.sin(f) };
  const up = t < 1e-9 ? { x: 0, y: 0, z: -1 } : Math.PI - t < 1e-9 ? { x: 0, y: 0, z: 1 } : unit({ x: -c.x * c.y, y: 1 - c.y * c.y, z: -c.z * c.y });
  return { c, up, right: cross(c, up) };
}

/** The direction from the eye of disc coordinates (u right, v up, in angular radii of the disc: 1 its body's edge). */
export function muralDir(d: MuralDisc, u: number, v: number): Vec {
  const { c, up, right } = frame(d);
  const r = Math.hypot(u, v) * d.rhoDeg * RAD;
  const b = Math.atan2(u, v);
  const s = Math.sin(r);
  const k = Math.cos(r);
  return {
    x: k * c.x + s * (Math.cos(b) * up.x + Math.sin(b) * right.x),
    y: k * c.y + s * (Math.cos(b) * up.y + Math.sin(b) * right.y),
    z: k * c.z + s * (Math.cos(b) * up.z + Math.sin(b) * right.z),
  };
}

/** The disc coordinates of a direction (the inverse of muralDir), and how far out it is (1 on the disc's outline). */
export function muralCoords(d: MuralDisc, q: Vec): { u: number; v: number; r: number } {
  const { c, up, right } = frame(d);
  const n = unit(q);
  const a = Math.acos(Math.max(-1, Math.min(1, dot(n, c)))) / (d.rhoDeg * RAD);
  const b = Math.atan2(dot(n, right), dot(n, up));
  const u = a * Math.sin(b);
  const v = a * Math.cos(b);
  return { u, v, r: Math.hypot(u / d.sx, v / d.sy) };
}

/** Where a ray from the eye meets the hall's walls or roof, or the lower half's walls and faces (D17, T35). */
export function hallHit(dir: Vec): Vec {
  const n = unit(dir);
  const E = MURAL_EYE;
  const inside = (t: number) => {
    const x = E.x + n.x * t;
    const y = E.y + n.y * t;
    const z = E.z + n.z * t;
    return Math.max(Math.abs(x - HOLLOW.x), Math.abs(z - HOLLOW.z)) < NAVE.half && y < ceilingAt(x, z) && y > floorAt(x, z);
  };
  let lo = 0;
  let hi = 4 * NAVE.apexY;
  for (let i = 0; i < 48; i++) {
    const t = (lo + hi) / 2;
    if (inside(t)) lo = t;
    else hi = t;
  }
  return { x: E.x + n.x * lo, y: E.y + n.y * lo, z: E.z + n.z * lo };
}

/** The world point of disc coordinates: on the hall's walls or roof, MURAL_SCALE.pullM towards the eye. */
export function muralPoint(d: MuralDisc, u: number, v: number): Vec {
  const n = unit(muralDir(d, u, v));
  const h = hallHit(n);
  const k = MURAL_SCALE.pullM;
  return { x: h.x - n.x * k, y: h.y - n.y * k, z: h.z - n.z * k };
}

/**
 * A planet's orbit (D17: «un hilo solo para ver las órbitas»): the circle `thetaDeg` from the apex round the axis through
 * Sagittarius A* (the apex) and the Sun (the lower point, D31), as seen from MURAL_EYE, on the hall's walls, faces or the lower half's, MURAL_SCALE.orbitPullM
 * in front of them: `n` points, a closed loop (from the east, counter-clockwise seen from above).
 */
export function orbitPoints(thetaDeg: number, n: number): Vec[] {
  const t = thetaDeg * RAD;
  const k = MURAL_SCALE.orbitPullM;
  return Array.from({ length: n }, (_, i) => {
    const f = (i * 2 * Math.PI) / n;
    const d: Vec = { x: Math.sin(t) * Math.cos(f), y: Math.cos(t), z: Math.sin(t) * Math.sin(f) };
    const h = hallHit(d);
    return { x: h.x - d.x * k, y: h.y - d.y * k, z: h.z - d.z * k };
  });
}

/** A rectangle on a wall: `u` m along it from its first corner (as the hall's walls are drawn), `y` m over the sea. */
export interface WallRect {
  readonly wall: number;
  readonly u0: number;
  readonly u1: number;
  readonly y0: number;
  readonly y1: number;
}

/** The four walls' corners, in the order the hall draws them (adapters/three/s3-mountain.ts), and their length. */
const X0 = HOLLOW.x - NAVE.half;
const X1 = HOLLOW.x + NAVE.half;
const Z0 = HOLLOW.z - NAVE.half;
const Z1 = HOLLOW.z + NAVE.half;
export const WALL_CORNERS: readonly { readonly x: number; readonly z: number }[] = [
  { x: X0, z: Z0 },
  { x: X1, z: Z0 },
  { x: X1, z: Z1 },
  { x: X0, z: Z1 },
];
export const WALL_LEN = 2 * NAVE.half;

/** World (x, y, z) of a point on a wall. */
export function wallPoint(wall: number, u: number, y: number): { x: number; y: number; z: number } {
  const a = WALL_CORNERS[wall]!;
  const b = WALL_CORNERS[(wall + 1) % 4]!;
  const t = u / WALL_LEN;
  return { x: a.x + (b.x - a.x) * t, y, z: a.z + (b.z - a.z) * t };
}

/** Where a box (world, x/y/z ranges) touches a wall (within `near` m of it), as a rectangle on that wall. */
export function wallRectOf(box: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }, near = 3): WallRect[] {
  const out: WallRect[] = [];
  const along = (wall: number, p0: number, p1: number) => {
    const a = WALL_CORNERS[wall]!;
    const b = WALL_CORNERS[(wall + 1) % 4]!;
    const horiz = a.z === b.z;
    const s = horiz ? Math.sign(b.x - a.x) : Math.sign(b.z - a.z);
    const o = horiz ? a.x : a.z;
    const u0 = (p0 - o) * s;
    const u1 = (p1 - o) * s;
    out.push({ wall, u0: Math.min(u0, u1), u1: Math.max(u0, u1), y0: box.y0, y1: box.y1 });
  };
  const spanX = box.x1 > X0 && box.x0 < X1;
  const spanZ = box.z1 > Z0 && box.z0 < Z1;
  const clampX = (v: number) => Math.min(X1, Math.max(X0, v));
  const clampZ = (v: number) => Math.min(Z1, Math.max(Z0, v));
  if (spanX && box.z0 <= Z0 + near && box.z1 >= Z0 - near) along(0, clampX(box.x0), clampX(box.x1));
  if (spanZ && box.x1 >= X1 - near && box.x0 <= X1 + near) along(1, clampZ(box.z0), clampZ(box.z1));
  if (spanX && box.z1 >= Z1 - near && box.z0 <= Z1 + near) along(2, clampX(box.x0), clampX(box.x1));
  if (spanZ && box.x0 <= X0 + near && box.x1 >= X0 - near) along(3, clampZ(box.z0), clampZ(box.z1));
  return out;
}

