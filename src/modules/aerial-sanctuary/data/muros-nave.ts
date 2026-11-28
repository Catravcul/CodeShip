import { HOLLOW, NAVE, ceilingAt } from "./montana";
import { PLANETS as CEL_PLANETS } from "@modules/celestial/data/planets";
import { NUEVA_POLANA, POLANA_MEMBERS } from "@modules/celestial/data/nueva-polana";
import { julianDateFromUtc, keplerElementsAt, positionFromElements, type KeplerElements, type OsculatingElements } from "@modules/celestial/domain/orbit";

/**
 * THE ART ON THE HALL'S WALLS AND ROOF (docs/design/montana-hueca.md «Muros: murales en registros y el sistema solar»).
 *
 * Berón 2026-11-28: «geroglíficos gigantes… pinturas o florituras griegas… sus dioses olímpicos… juntar los paneles para
 * formar soles y planetas»; ronda 5: «los dioses griegos se ven muy similares entre sí y muy básicos… una pared de alguna
 * pirámide egipcia… toda llena de jeroglíficos contando historias con humanos y humanos con cabezas de animales… podríamos
 * tener más de un nivel… los mayas… murales budistas o de yoga o de los incas… el sistema solar se debería pintar centrado
 * en la cúpula donde estaría el sol… las órbitas se pueden hacer reales y se pueden colocar los asteroides principales de
 * sanctuary6».
 *
 * The composition (nuestro): the walls keep the station's panels (one 40 m panel a tile, `WALL_ART.panelM`). Four
 * murals a wall, each four panels wide and three high (160 × 120 m, 40–160 m over the sea), with four panels of bare wall
 * between them; each mural is three registers (40 m each, top to bottom), a scene each, as on a temple's or a tomb's
 * wall. The north wall (in front on coming in by the south gates) is all Egypt: twelve scenes of real tombs and papyri;
 * the south wall Greece (the Parthenon's frieze) and the Inca (their masonry and tocapus: they hardly painted walls); the
 * east wall Mesoamerica (Bonampak, Teotihuacan); the west wall the Buddhist murals of Ajanta and Dunhuang. A meander
 * (greca) runs along the walls' top as a cornice. The sun is at the roof's apex and the planets and sanctuary 6's
 * asteroids lie on their real orbits round it, down the four faces (`solarGroup`). Whatever stands on a wall keeps its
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
export type ArtKind = "egipcio" | "griego" | "inca" | "maya" | "teotihuacan" | "ajanta" | "dunhuang";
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
  inca: {
    name: "Inca",
    works: "Casi sin murales: su arte de muro es la cantería (piedra de doce ángulos de Hatun Rumiyoc, Sacsayhuamán, Qorikancha), las hornacinas trapezoidales pintadas (Tambo Colorado) y los tocapus de sus tejidos",
    source: "J.-P. Protzen, Inca Architecture and Construction at Ollantaytambo (Oxford, 1993); UNESCO 273 (Cusco); túnica real inca, Dumbarton Oaks PC.B.518",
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
  sc("inca", "hatun-rumiyoc", "Muro de piedras poligonales; la piedra de doce ángulos", "Hatun Rumiyoc, Cusco", ["poligonal"]),
  sc("inca", "hornacinas", "Hornacinas trapezoidales pintadas de rojo, amarillo y blanco", "Tambo Colorado, Pisco", ["hornacinas"]),
  sc("inca", "tocapus", "Tocapus: la cuadrícula de signos de la túnica real", "Túnica real inca, Dumbarton Oaks PC.B.518", ["tocapus"]),
  sc("inca", "sacsayhuaman", "Los grandes bloques de Sacsayhuamán en zigzag", "Sacsayhuamán, Cusco", ["zigzag"]),
  sc("inca", "qorikancha", "Sillería fina del Qorikancha, que estuvo forrada de láminas de oro", "Qorikancha, Cusco", ["sillar"]),
  sc("inca", "chakana", "Tocapus y la chakana escalonada", "Túnicas y keros incas (Museo Larco)", ["tocapus"]),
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

/** A planet's real diameter (Earth = 1) and colour. REAL (NASA); its orbit, JPL's mean elements (celestial/data/planets.ts). */
export interface Planet {
  readonly id: string;
  readonly name: string;
  readonly diameter: number;
  readonly colour: number;
  readonly ring?: boolean;
}
export const PLANETS: readonly Planet[] = [
  { id: "mercurio", name: "Mercurio", diameter: 0.383, colour: 0x9c9a96 },
  { id: "venus", name: "Venus", diameter: 0.949, colour: 0xe2c37a },
  { id: "tierra", name: "Tierra", diameter: 1, colour: 0x3f78c9 },
  { id: "marte", name: "Marte", diameter: 0.532, colour: 0xc1502a },
  { id: "jupiter", name: "Júpiter", diameter: 11.21, colour: 0xd3a06c },
  { id: "saturno", name: "Saturno", diameter: 9.45, colour: 0xe0c98a, ring: true },
  { id: "urano", name: "Urano", diameter: 4.01, colour: 0x9bd3dc },
  { id: "neptuno", name: "Neptuno", diameter: 3.88, colour: 0x4766d1 },
];
export const PLANET_SOURCE =
  "NASA, Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/planet_table_ratio.html): diámetros; E. M. Standish, JPL (https://ssd.jpl.nasa.gov/planets/approx_pos.html): órbitas";

/**
 * Sanctuary 6's main asteroids (celestial/data/nueva-polana.ts): 142 Polana, the New Polana family's parent, with its
 * JPL elements; Bennu, which comes from that family; and the family's six members the sanctuary flies among.
 */
const SBDB = (d: string) => `https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(d)}`;
export interface SolarAsteroid {
  readonly id: string;
  readonly name: string;
  readonly elements: OsculatingElements;
  /** real: JPL's elements; "orbita real, posición nuestra": the orbit is real, where it stands on it is ours. */
  readonly label: string;
  readonly source: string;
}
const polana = NUEVA_POLANA.anchor.value;
/** Bennu's osculating elements (JPL SBDB, solution 2011-01-01 epoch, JD 2455562.5): a, e, i, Ω, ω real; M ours. */
const BENNU_EL: OsculatingElements = { aAU: 1.1264, e: 0.2037, iDeg: 6.035, nodeDeg: 2.061, periDeg: 66.22, meanAnomalyDeg: 120, epochJd: polana.epochJd, meanMotionDegPerDay: 0.8245 };
export const ASTEROIDS: readonly SolarAsteroid[] = [
  { id: "142-polana", name: "142 Polana", elements: polana, label: "real (JPL)", source: NUEVA_POLANA.anchor.source },
  { id: "101955-bennu", name: "101955 Bennu", elements: BENNU_EL, label: "órbita real (JPL SBDB), posición nuestra", source: SBDB("101955") },
  ...POLANA_MEMBERS.map((m, i): SolarAsteroid => ({
    id: m.id,
    name: m.name,
    // The family shares Polana's orbit (a 2.41–2.43 AU, i < 3°: the query in nueva-polana.ts): a few degrees apart on it.
    elements: { ...polana, meanAnomalyDeg: polana.meanAnomalyDeg + (i % 2 ? 1 : -1) * 4 * (1 + Math.floor(i / 2)) },
    label: "familia de Polana: su órbita, posición nuestra",
    source: SBDB(m.id),
  })),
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
    ["griego", "inca", "inca", "griego"],
    ["maya", "teotihuacan", "teotihuacan", "maya"],
    ["egipcio", "egipcio", "egipcio", "egipcio"],
    ["ajanta", "dunhuang", "dunhuang", "ajanta"],
  ] as const,
  /** The cornice's meander along the walls' top. */
  cornice: { h: 12, depth: 0.8 },
  /** Room left around whatever stands on a wall. */
  clear: 6,
} as const;

/**
 * The solar system on the roof (nuestro: its scale): the sun at the apex, every orbit seen from under it as it is, a real
 * ellipse in the ecliptic, at `mPerAU` m of plan for each AU (Neptune's aphelion, 30.3 AU, ~20 m short of the walls),
 * laid on the four faces (`ceilingAt`). Where each body stands: its JPL position on the game's date.
 */
export const SOLAR = {
  mPerAU: 20,
  sunR: 3.6,
  rays: { n: 12, r0: 3.8, r1: 4.4 },
  /** A body's drawn radius, m: it cannot be to scale (the sun would be 0.09 m); outer planets bigger (more room, and seen from ~1 km). */
  r: (diameter: number, aAU: number) => 0.8 + 2 * Math.sqrt(diameter * aAU),
  asteroidR: 1.2,
  /** An orbit's line, m wide: thin near the sun, wider far out. */
  orbitW: (aM: number) => 0.6 + aM / 60,
  /** How far under the roof its panels hang. */
  depth: 0.8,
  /** The game's date (celestial/data/nueva-polana.ts). */
  dateUtcMs: NUEVA_POLANA.gameDateUtcMs,
} as const;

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
  /** The cornice's stretches (along the walls' top, broken where something stands on the wall). */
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
  // The cornice: each wall's top, cut around what stands on it.
  const cornice: WallRect[] = [];
  const y1 = NAVE.wallTopY;
  const y0 = y1 - WALL_ART.cornice.h;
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

/** Which face of the roof is over plan point (dx, dz) from the middle (as the walls: 0 south, 1 east, 2 north, 3 west). */
export function roofFace(dx: number, dz: number): number {
  if (Math.abs(dz) >= Math.abs(dx)) return dz < 0 ? 0 : 2;
  return dx > 0 ? 1 : 3;
}
/** World (x, y, z) on the roof's underside over plan point (dx, dz) from the middle, `depth` m under it. */
export function roofPoint(dx: number, dz: number, depth: number = SOLAR.depth): { x: number; y: number; z: number } {
  const x = HOLLOW.x + dx;
  const z = HOLLOW.z + dz;
  return { x, y: ceilingAt(x, z) - depth, z };
}

export interface SolarBody {
  readonly id: string;
  readonly name: string;
  readonly kind: "planeta" | "asteroide";
  /** Plan offset from the apex, m (x east, z north: the ecliptic's x and y). */
  readonly dx: number;
  readonly dz: number;
  /** Its drawn radius (a ring's outer radius for Saturn), m. */
  readonly r: number;
  readonly outer: number;
  readonly colour: number;
  readonly ring: boolean;
  /** Its orbit: semi-major axis (AU and m of plan) and the ellipse, a closed loop of plan points. */
  readonly aAU: number;
  readonly e: number;
  readonly orbit: readonly { readonly dx: number; readonly dz: number }[];
}

const plan = (k: KeplerElements) => {
  const p = positionFromElements(k);
  return { dx: p.x * SOLAR.mPerAU, dz: p.y * SOLAR.mPerAU };
};
const loop = (k: KeplerElements, n: number) => Array.from({ length: n }, (_, i) => plan({ ...k, M: (i * 2 * Math.PI) / n - Math.PI }));

/** The sun at the apex and the planets and sanctuary 6's asteroids on their real orbits, where they are on the game's date. */
export function solarGroup(): { readonly sun: { readonly r: number; readonly outer: number }; readonly bodies: readonly SolarBody[] } {
  const jd = julianDateFromUtc(SOLAR.dateUtcMs);
  const planets = PLANETS.map((p): SolarBody => {
    const k = keplerElementsAt(CEL_PLANETS.find((c) => c.id === p.id)!.orbit.value, jd);
    const r = SOLAR.r(p.diameter, k.aAU);
    return { id: p.id, name: p.name, kind: "planeta", ...plan(k), r, outer: p.ring ? r * 2.1 : r, colour: p.colour, ring: !!p.ring, aAU: k.aAU, e: k.e, orbit: loop(k, 192) };
  });
  const asteroids = ASTEROIDS.map((a, i): SolarBody => {
    const k = keplerElementsAt(a.elements, jd);
    // Polana's family share one orbit: only Polana's and Bennu's are drawn.
    return { id: a.id, name: a.name, kind: "asteroide", ...plan(k), r: SOLAR.asteroidR, outer: SOLAR.asteroidR, colour: i === 1 ? 0x4a4440 : 0x6a6258, ring: false, aAU: k.aAU, e: k.e, orbit: i < 2 ? loop(k, 128) : [] };
  });
  return { sun: { r: SOLAR.sunR, outer: SOLAR.rays.r1 }, bodies: [...planets, ...asteroids] };
}
