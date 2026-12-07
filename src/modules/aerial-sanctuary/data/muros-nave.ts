import { HOLLOW, NAVE } from "./montana";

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
 * The composition (nuestro): the walls keep the station's panels (one 40 m panel a tile, `WALL_ART.panelM`). Four
 * murals a wall, each four panels wide and three high (160 × 120 m, 40–160 m over the sea), with four panels of bare wall
 * between them; each mural is three registers (40 m each, top to bottom), a scene each, as on a temple's or a tomb's
 * wall. The north wall (in front on coming in by the south gates) is all Egypt: twelve scenes of real tombs and papyri;
 * the south wall Greece (the Parthenon's frieze) and Song China (the Qingming scroll, whole, section by section over its
 * six registers: a handscroll made to be read in stretches; it replaced the Inca masonry and tocapus, which were not
 * paintings, docs/research/cielo-nave-y-pinturas.md); the east wall Mesoamerica (Bonampak, Teotihuacan); the west wall
 * the Buddhist murals of Ajanta and Dunhuang. A meander (greca) runs along the walls' top as a cornice. Whatever stands on a wall keeps its
 * place: a register or cornice stretch that would touch it is left out (`wallArt` keepOut), and its scenes go to the
 * others of its culture.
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

/** The composition's sizes, m (nuestro). */
export const WALL_ART = {
  /** One wall panel (a tile of the texture). */
  panelM: 40,
  /** The murals' band: three registers of one panel row each, over the floors born from the walls' foot (≤ 62 m). */
  register: { y0: 40, y1: 160 },
  /** The registers, top first (as one reads a tomb's wall). */
  rows: [
    { y0: 120, y1: 160 },
    { y0: 80, y1: 120 },
    { y0: 40, y1: 80 },
  ],
  /** A mural: 4 panels wide; its first panel column on each wall (of 32), and how far it stands out (relief). */
  plaqueCols: 4,
  slots: [2, 10, 18, 26],
  depth: 1.2,
  /** Each wall's murals, left to right as one sees it from inside (walls: 0 south, 1 east, 2 north, 3 west). */
  pattern: [
    ["griego", "song", "song", "griego"],
    ["maya", "teotihuacan", "teotihuacan", "maya"],
    ["egipcio", "egipcio", "egipcio", "egipcio"],
    ["ajanta", "dunhuang", "dunhuang", "ajanta"],
  ] as const,
  /** The cornice's meander, on the murals' top (over it, the sky: data/cielo-nave.ts). */
  cornice: { h: 12, depth: 0.8 },
  /** Room left around whatever stands on a wall. */
  clear: 6,
} as const;

/** Where the hall's sky starts on the walls (data/cielo-nave.ts): just over the cornice on the murals, m over the sea. */
export const SKY_FROM_Y = WALL_ART.register.y1 + WALL_ART.cornice.h;

/** A rectangle on a wall: `u` m along it from its first corner (as the hall's walls are drawn), `y` m over the sea. */
export interface WallRect {
  readonly wall: number;
  readonly u0: number;
  readonly u1: number;
  readonly y0: number;
  readonly y1: number;
}

export interface Plaque extends WallRect {
  readonly id: string;
  readonly kind: ArtKind;
  /** Its register in the mural (0 top). */
  readonly row: number;
  /** Its scenes (MURAL_SCENES ids): one, or more side by side when registers of its culture were left out. */
  readonly content: readonly string[];
}

export interface WallArtPlan {
  /** The registers (each one panel row of a mural). */
  readonly plaques: readonly Plaque[];
  /** The cornice's stretches (along the murals' top, broken where something stands on the wall). */
  readonly cornice: readonly WallRect[];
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

const touches = (a: WallRect, b: WallRect, m: number) =>
  a.wall === b.wall && a.u0 < b.u1 + m && b.u0 < a.u1 + m && a.y0 < b.y1 + m && b.y0 < a.y1 + m;

/** Deal `items` over `n` bins in order: as evenly as possible, and when there are fewer items than bins, again round. */
function deal<T>(items: readonly T[], n: number): T[][] {
  if (n === 0 || items.length === 0) return Array.from({ length: n }, () => []);
  if (items.length < n) return Array.from({ length: n }, (_, k) => [items[k % items.length]!]);
  const bins: T[][] = Array.from({ length: n }, () => []);
  items.forEach((it, i) => bins[Math.floor((i * n) / items.length)]!.push(it));
  return bins;
}

/**
 * The murals' registers and the cornice, leaving out what touches `keepOut` (whatever stands on a wall). Every scene is
 * shown however many registers are left: a culture's scenes are dealt over its registers, top first, mural by mural.
 */
export function wallArt(keepOut: readonly WallRect[] = []): WallArtPlan {
  const P = WALL_ART.panelM;
  const free = (r: WallRect) => !keepOut.some((k) => touches(r, k, WALL_ART.clear));
  const cells: (WallRect & { kind: ArtKind; row: number; col: number })[] = [];
  for (let wall = 0; wall < 4; wall++)
    WALL_ART.slots.forEach((col, i) =>
      WALL_ART.rows.forEach((y, row) => {
        const r = { wall, u0: col * P, u1: (col + WALL_ART.plaqueCols) * P, ...y };
        if (free(r)) cells.push({ ...r, kind: WALL_ART.pattern[wall]![i]!, row, col });
      }),
    );
  const content = new Map<object, string[]>();
  for (const kind of Object.keys(CULTURES) as ArtKind[]) {
    const mine = cells.filter((c) => c.kind === kind);
    const dealt = deal(MURAL_SCENES.filter((s) => s.kind === kind).map((s) => s.id), mine.length);
    mine.forEach((c, k) => content.set(c, dealt[k]!));
  }
  const plaques = cells.map((cell): Plaque => {
    const { col, ...c } = cell;
    return { ...c, id: `${c.kind}-${c.wall}-${col}-${c.row}`, content: content.get(cell) ?? [] };
  });
  // The cornice: on the murals' top along each wall (the sky starts over it), cut around what stands on it.
  const cornice: WallRect[] = [];
  const y0 = WALL_ART.register.y1;
  const y1 = SKY_FROM_Y;
  for (let wall = 0; wall < 4; wall++) {
    const cuts = keepOut
      .filter((k) => k.wall === wall && k.y1 > y0 - WALL_ART.clear && k.y0 < y1 + WALL_ART.clear)
      .map((k) => [k.u0 - WALL_ART.clear, k.u1 + WALL_ART.clear] as const)
      .sort((a, b) => a[0] - b[0]);
    let u = 0;
    for (const [c0, c1] of cuts) {
      if (c0 > u) cornice.push({ wall, u0: u, u1: c0, y0, y1 });
      u = Math.max(u, c1);
    }
    if (u < WALL_LEN) cornice.push({ wall, u0: u, u1: WALL_LEN, y0, y1 });
  }
  return { plaques, cornice };
}
