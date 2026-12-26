/**
 * The Greek catalogue (Berón 2026-12-07: «¿tenemos catálogo para la arquitectura/decoración/distribución griega?»):
 * what a Greek building of the 5th–4th c. a. C. was made of, what furniture and things stood in it and how its rooms
 * were laid out, each with its source and its label (real: excavated or written then; supuesto: our reading or our
 * size). The microcosms furnish their rooms from it (`pieza`), and each kind of room (`ESTANCIAS`) says what it must
 * hold, which the tests check (application/recorrido.test.ts, catalogo-griego.test.ts). The research and its links:
 * docs/research/catalogo-griego.md.
 *
 * Sizes are real metres: w along x, d along z, h up (a quarter turn, `rot`, swaps w and d on the plan).
 */
import { thing, type Cosa, type Fuente, type Realidad, type Sala } from "./academia";

export const FUENTES = {
  olintoMit: "MIT 21H.405, «The Greek House» y «House A vii 4» (Olinto): casas de ~15–17 m de lado en manzanas de 2 × 5, patio con pórtico al norte, andrón pintado, despensa con un pithos de ~190 l, tienda en la esquina",
  olintosProject: "Olynthos Project (Universidad de Míchigan), «Olynthian houses»: patio con la pastas (pórtico de postes), la unidad del oikos con su fumero y un baño con bañera de terracota, andrón cuadrado de puerta descentrada, enlucidos rojo, amarillo o blanco, suelos de mortero o de mosaico de guijarros",
  casasGr: "Houses and Households in Ancient Greece (eCampusOntario): una sola entrada al patio y las salas abiertas a él; el andrón, con bordes elevados para las klinai, antesala y puerta descentrada; braseros, hornillos y pesas de telar por toda la casa (Nevett 1995; Lisias I 9–10)",
  andrianou: "Andrianou, D., «Chairs, Beds, and Tables» (Hesperia 75, 2006) y The Furniture and Furnishings of Ancient Greek Houses and Tombs (2009): kline de ~2 m, diphros sin respaldo, mesas rectangulares de tres patas que caben bajo la kline (Estelas Áticas; Pritchett), salas de 3, 5, 7, 9 o 10 lechos",
  richter: "Richter, G. M. A., The Furniture of the Greeks, Etruscans and Romans (1966): thronos, klismos, diphros, kline, trapeza, cofres (kibotos, kiste, larnax) para la ropa y los objetos",
  klismos: "Klismos: silla de respaldo curvo y patas curvadas hacia fuera, en vasos y relieves desde mediados del s. V a. C. (Wikipedia, «Klismos»)",
  vitruvio: "Vitruvio, De architectura V.11: peristilo de la palestra con exedras de asientos; el efebeo en medio del pórtico doble; coriceo, conisterio, baño frío, eleoteso; el xisto cubierto; arboledas con asientos; el estadio detrás",
  delfos: "El gimnasio de Delfos (h. 330 a. C.): xisto cubierto de ~186 × 9 m con arena, paradromis al aire libre, palestra de patio cuadrado con salas, piscina redonda de 10 m y 1,8 m de hondo y diez pilas de piedra (Wikipedia, «Gymnasium at Delphi»)",
  liceo: "La palestra del Liceo, calle Rigillis (Lygouri-Tolia, 1996–97): ~48 m de ancho, patio con pórticos, sala de untarse, tanques de baño frío y caliente, desagüe al Iliso; último cuarto del s. IV a. C.",
  biblio: "Villa de los Papiros (Herculano): rollos en capsae, en estantes a lo largo de las paredes y en un armario de dos caras en medio de la sala; Clark, The Care of Books (1901): nichos (nidi) con las puntas de los rollos a la vista y su etiqueta (sillybos), carpintería de ~1,8 m de alto en Herculano",
  eschara: "Eschara: brasero de terracota con asadores, s. VI–IV a. C., Museo del Ágora de Atenas (World History Encyclopedia)",
  vasos: "Las formas de los vasos áticos y su uso (Museo del Ágora; Wikipedia, «Pottery of ancient Greece»)",
  aristoteles: "Estrabón XIII 1.54 (la biblioteca de Aristóteles); testamento de Teofrasto, Diógenes Laercio V 51 (los mapas, pínakes, en el pórtico)",
} as const;

export type Categoria = "arquitectura" | "mueble" | "objeto" | "material";

export interface Pieza {
  readonly nombre: string;
  /** Its Greek name, transliterated. */
  readonly griego?: string;
  readonly categoria: Categoria;
  /** How the scene draws it (adapters/three/academia-art.ts drawThing); architecture has none. */
  readonly kind?: string;
  /** Its size (real metres) and whether it stops her. */
  readonly w?: number;
  readonly d?: number;
  readonly h?: number;
  readonly solid?: boolean;
  /** What it is and where it stood. */
  readonly nota: string;
  readonly fuente: Fuente;
}

const F = (source: string, reality: Realidad = "real"): Fuente => ({ source, reality });
const P = FUENTES;

export const CATALOGO = {
  // --- Architecture ------------------------------------------------------------------------------------------------
  "casa-patio": { nombre: "Casa de patio", categoria: "arquitectura", nota: "~15–17 m de lado, en manzanas de dos filas de cinco; una sola puerta de la calle al patio y todas las salas abiertas a él; ventanas altas a la calle", fuente: F(`${P.olintoMit}; ${P.casasGr}`) },
  patio: { nombre: "Patio", griego: "aulē", categoria: "arquitectura", nota: "La sala más grande, al sur de la casa: de tierra, mortero o empedrado, con su desagüe a la calle; el altar de Zeus Herkeios, la cisterna; allí se teje y se trabaja", fuente: F(`${P.olintoMit}; ${P.olintosProject}`) },
  pastas: { nombre: "Pórtico de la casa", griego: "pastas", categoria: "arquitectura", nota: "Pórtico de postes de madera al norte del patio, abierto a él; se guardan la vajilla y se trabaja (telar, balanza)", fuente: F(`${P.olintoMit} (A vii 4); ${P.olintosProject}`) },
  andron: { nombre: "Sala de los hombres (del banquete)", griego: "andrōn", categoria: "arquitectura", nota: "Cuadrada, de ~4,5–5,5 m, cerca de una esquina; un borde elevado alrededor para las klinai (número impar: la puerta descentrada ocupa el sitio de una), antesala, suelo de mosaico o mortero; la única sala pintada", fuente: F(`${P.olintosProject}; ${P.casasGr}; ${P.andrianou}`) },
  oikos: { nombre: "Cocina y sala de estar", griego: "oikos", categoria: "arquitectura", nota: "La sala grande de la unidad del oikos, con dos pequeñas al lado: el fumero (ceniza, el humo del hogar) y el baño", fuente: F(P.olintosProject) },
  despensa: { nombre: "Despensa", griego: "tameion", categoria: "arquitectura", nota: "Pithoi de grano, aceite y vino (en A vii 4, uno de ~190 l)", fuente: F(P.olintoMit) },
  gineceo: { nombre: "Salas de las mujeres", griego: "gynaikōnitis", categoria: "arquitectura", nota: "La citan Lisias (I 9) y Jenofonte; en las casas excavadas el telar, la cocina y los útiles de ellas están en el patio y en las salas comunes: más una costumbre que unas salas fijas", fuente: F(P.casasGr) },
  "piso-alto": { nombre: "Piso alto", griego: "hyperōon", categoria: "arquitectura", nota: "Escalera de madera sobre una base de piedra en el patio; arriba, dormitorios y almacén (de allí cayeron objetos)", fuente: F(`${P.olintosProject}; ${P.casasGr}`) },
  tienda: { nombre: "Tienda o taller", griego: "ergastērion", categoria: "arquitectura", nota: "Sala en la esquina con puerta a la calle y al patio (A vii 4); balanzas y pesas por la casa", fuente: F(P.olintoMit) },
  stoa: { nombre: "Pórtico público", griego: "stoa", categoria: "arquitectura", nota: "Pórtico largo abierto a la plaza, con columnas y muro de fondo; bancos, salas detrás", fuente: F("Camp, J. M., The Athenian Agora (1986)") },
  peristilo: { nombre: "Peristilo", categoria: "arquitectura", nota: "Patio rodeado de columnas: el corazón de la palestra (Vitruvio) y de las casas ricas del s. IV", fuente: F(P.vitruvio) },
  palestra: { nombre: "Palestra", categoria: "arquitectura", nota: "Peristilo cuadrado con las salas alrededor: efebeo (en medio del pórtico doble), coriceo (el saco), conisterio (el polvo), baño frío, eleoteso (el aceite), exedras con asientos", fuente: F(`${P.vitruvio}; ${P.liceo}`) },
  exedra: { nombre: "Exedra", categoria: "arquitectura", nota: "Sala o nicho abierto con asientos alrededor, para filósofos y maestros", fuente: F(P.vitruvio) },
  xisto: { nombre: "Pista cubierta", griego: "xystos", categoria: "arquitectura", nota: "Pórtico largo de un estadio para correr en invierno, con arena; al lado la pista al aire libre (paradromis)", fuente: F(`${P.vitruvio}; ${P.delfos}`) },
  loutron: { nombre: "Baños del gimnasio", griego: "loutrōn", categoria: "arquitectura", nota: "Pilas de piedra con caños en fila y una piscina fría; el agua corre a un desagüe", fuente: F(`${P.delfos}; ${P.liceo}`) },
  biblioteca: { nombre: "Biblioteca", griego: "bibliothēkē", categoria: "arquitectura", nota: "Estantes de nichos a lo largo de las paredes y un armario de dos caras en medio, con las puntas de los rollos a la vista; mesas y asientos para leer. La de Aristóteles, la primera gran colección privada: su planta es supuesto", fuente: F(`${P.biblio}; ${P.aristoteles}`) },

  // --- Furniture -----------------------------------------------------------------------------------------------------
  kline: { nombre: "Lecho del banquete", griego: "klinē", categoria: "mueble", kind: "kline", w: 1.9, d: 0.85, h: 0.7, nota: "De madera con patas torneadas, colchón y cojín en la cabecera; ~2 m; en el andrón, sobre su borde, una tras otra", fuente: F(P.andrianou) },
  cama: { nombre: "Cama", griego: "klinē, skimpous", categoria: "mueble", kind: "cama", w: 0.95, d: 1.9, h: 0.5, nota: "La misma kline para dormir, con su colchón y su manta; los pobres, un jergón (skimpous)", fuente: F(`${P.andrianou}; ${P.richter}`) },
  trapeza: { nombre: "Mesa", griego: "trapeza", categoria: "mueble", kind: "mesa", w: 0.9, d: 0.5, h: 0.5, nota: "Rectangular, de tres patas, tan baja que se mete bajo la kline; se saca para comer", fuente: F(P.andrianou) },
  "mesa-trabajo": { nombre: "Mesa de trabajo", griego: "trapeza", categoria: "mueble", kind: "mesa", w: 1.4, d: 0.7, h: 0.8, nota: "Más alta, para la cocina, el cambista o el taller", fuente: F(P.andrianou, "supuesto") },
  klismos: { nombre: "Silla", griego: "klismos", categoria: "mueble", kind: "silla", w: 0.5, d: 0.55, h: 0.9, solid: false, nota: "Respaldo curvo y patas curvadas hacia fuera; asiento de cuerda o cuero con cojín", fuente: F(P.klismos) },
  diphros: { nombre: "Taburete", griego: "diphros", categoria: "mueble", kind: "taburete", w: 0.45, d: 0.4, h: 0.45, solid: false, nota: "Sin brazos ni respaldo, de cuatro patas (o plegable, de tijera): el asiento de todos los días", fuente: F(P.andrianou) },
  thronos: { nombre: "Sillón", griego: "thronos", categoria: "mueble", kind: "sillon", w: 0.7, d: 0.7, h: 1.1, nota: "Con brazos y respaldo recto: el asiento de honor (uno de mármol en un patio de Delos)", fuente: F(`${P.richter}; ${P.andrianou}`) },
  kibotos: { nombre: "Arcón de la ropa", griego: "kibōtos", categoria: "mueble", kind: "arca", w: 1.1, d: 0.55, h: 0.6, nota: "Cofre de madera para la ropa, las mantas y lo de valor; también sirve de asiento", fuente: F(`${P.richter}; ${P.andrianou}`) },
  kiste: { nombre: "Cesta o cofrecillo", griego: "kistē", categoria: "mueble", kind: "cesto", w: 0.5, d: 0.5, h: 0.45, solid: false, nota: "Cesta de mimbre o caja cilíndrica: la lana, el pan, los rollos (capsa)", fuente: F(P.richter) },
  estante: { nombre: "Estante de pared", categoria: "mueble", kind: "estante", w: 1.6, d: 0.35, h: 1.6, nota: "Los muebles de las salas pequeñas usaban la pared más que el suelo: estantes y alacenas; clavijas para colgar vasos, ropa y herramientas", fuente: F(P.andrianou) },
  armario: { nombre: "Estante de nichos para rollos", griego: "bibliothēkē", categoria: "mueble", kind: "rollos", w: 2.4, d: 0.45, h: 1.8, nota: "Nichos con los rollos tumbados y su etiqueta (sillybos) colgando; ~1,8 m de alto", fuente: F(P.biblio) },
  "armario-doble": { nombre: "Armario de rollos de dos caras", categoria: "mueble", kind: "rollos", w: 3.6, d: 0.9, h: 1.6, nota: "En medio de la sala, con nichos por las dos caras", fuente: F(P.biblio) },
  capsa: { nombre: "Caja de rollos", griego: "kistē (capsa)", categoria: "mueble", kind: "capsa", w: 0.4, d: 0.4, h: 0.55, nota: "Caja cilíndrica de cuero o madera con los rollos de pie, para llevarlos o guardarlos", fuente: F(P.biblio) },
  telar: { nombre: "Telar de pesas", griego: "histos", categoria: "mueble", kind: "telar", w: 2, d: 0.45, h: 2, nota: "Dos postes apoyados en la pared, la urdimbre tensada con pesas de barro; sus pesas aparecen en el patio, la pastas y las salas", fuente: F(`${P.olintoMit} (16 pesas en el patio de A vii 4); ${P.casasGr}`) },
  lampadario: { nombre: "Lampadario", griego: "lychnouchos", categoria: "mueble", kind: "lampadario", w: 0.3, d: 0.3, h: 1.4, nota: "Pie alto de bronce o madera para la lámpara de aceite", fuente: F(P.richter) },
  lampara: { nombre: "Lámpara de aceite", griego: "lychnos", categoria: "objeto", kind: "lampara", w: 0.3, d: 0.3, h: 0.6, nota: "De barro, sobre un pie o una repisa", fuente: F(P.olintoMit) },
  brasero: { nombre: "Brasero", griego: "eschara", categoria: "mueble", kind: "brasero", w: 0.6, d: 0.45, h: 0.35, nota: "De terracota, con asadores; la casa griega se calentaba y cocinaba con braseros que iban de sala en sala", fuente: F(`${P.eschara}; ${P.casasGr}`) },
  hogar: { nombre: "Hogar", griego: "hestia", categoria: "mueble", kind: "hogar", w: 1.4, d: 0.9, h: 0.5, nota: "Fuego fijo de piedra o barro en el oikos, con el humo al fumero", fuente: F(P.olintosProject) },
  molino: { nombre: "Molino de mano", categoria: "mueble", kind: "molino", w: 0.8, d: 0.5, h: 0.5, nota: "Piedra de moler y su moleta (el de tolva de Olinto, más tarde); y un mortero para el grano", fuente: F(`${P.olintoMit} (el mortero de la cocina)`) },
  banera: { nombre: "Bañera de terracota", griego: "pyelos", categoria: "mueble", kind: "banera", w: 1.1, d: 0.6, h: 0.55, nota: "Bañera de asiento, en la salita del baño junto a la cocina", fuente: F(P.olintosProject) },
  escalera: { nombre: "Escalera al piso alto", griego: "klimax", categoria: "mueble", kind: "escalera", w: 0.9, d: 2.6, h: 3, nota: "De madera, sobre su base de piedra en el patio o la pastas", fuente: F(P.olintosProject) },
  banco: { nombre: "Banco de piedra", categoria: "mueble", kind: "banco", w: 2.4, d: 0.5, h: 0.45, nota: "En las exedras, los pórticos y el vestuario", fuente: F(P.vitruvio) },
  cuna: { nombre: "Cuna", griego: "liknon", categoria: "mueble", kind: "cama", w: 0.6, d: 1, h: 0.5, nota: "El liknon era una canasta de mimbre de fondo plano; también cunas de madera que se mecían", fuente: F(P.richter, "supuesto") },

  // --- Things ---------------------------------------------------------------------------------------------------------
  pithos: { nombre: "Tinaja", griego: "pithos", categoria: "objeto", kind: "anforas", w: 1, d: 1, h: 1.3, nota: "Tinaja enorme, medio enterrada o de pie: grano, aceite, vino (~190 l en A vii 4)", fuente: F(P.olintoMit) },
  anforas: { nombre: "Ánforas", griego: "amphoreus", categoria: "objeto", kind: "anforas", w: 2, d: 0.6, h: 0.8, nota: "Para llevar y guardar vino y aceite, apoyadas en fila contra la pared", fuente: F(P.vasos) },
  hidria: { nombre: "Cántaro del agua", griego: "hydria", categoria: "objeto", kind: "vasija", w: 0.4, d: 0.4, h: 0.5, nota: "Tres asas: dos para levantarla, una para verter; se llena en la fuente o la cisterna", fuente: F(P.vasos) },
  cratera: { nombre: "Crátera", griego: "kratēr", categoria: "objeto", kind: "vasija", w: 0.6, d: 0.6, h: 0.6, nota: "Donde se mezcla el vino con agua en el banquete, en medio del andrón", fuente: F(`${P.vasos}; ${P.casasGr}`) },
  louterion: { nombre: "Pila sobre pie", griego: "louterion", categoria: "objeto", kind: "pila", w: 0.9, d: 0.9, h: 0.9, nota: "Para lavarse, en la palestra, el baño y el patio", fuente: F(`${P.vasos}; ${P.delfos}`) },
  lekane: { nombre: "Barreño", griego: "lekanē", categoria: "objeto", kind: "vasija", w: 0.5, d: 0.5, h: 0.25, solid: false, nota: "Cuenco ancho para lavar, amasar o fregar", fuente: F(P.vasos) },
  balanza: { nombre: "Balanza y pesas", categoria: "objeto", kind: "balanza", w: 0.6, d: 0.4, h: 0.9, nota: "Balanzas y pesas de bronce en la tienda y en la pastas (A vii 4)", fuente: F(P.olintoMit) },
  pesas: { nombre: "Pesas de salto, discos y jabalinas", griego: "halteres", categoria: "objeto", kind: "estante", w: 1, d: 0.5, h: 1.6, nota: "Colgados o apoyados en el almacén de la palestra", fuente: F(P.vitruvio, "supuesto") },
  estrigilos: { nombre: "Aríbalos y estrígilos", categoria: "objeto", kind: "estante", w: 1.6, d: 0.3, h: 1.8, nota: "El frasquito del aceite y la rasqueta de bronce para quitárselo con el polvo, colgados de clavijas", fuente: F(P.vitruvio, "supuesto") },
  korykos: { nombre: "Saco de golpear", griego: "kōrykos", categoria: "objeto", kind: "saco", w: 0.7, d: 0.7, h: 1.2, nota: "Saco de cuero lleno de arena o higos, colgado del techo del coriceo", fuente: F(P.vitruvio) },
  rollos: { nombre: "Rollos de papiro", griego: "biblia", categoria: "objeto", nota: "Los libros: rollos de papiro con su etiqueta; en los estantes de nichos o en cajas", fuente: F(P.biblio) },
  tablillas: { nombre: "Mesa con tablillas de cera y rollos", categoria: "objeto", kind: "mesa", w: 1.6, d: 0.8, h: 0.78, nota: "Tablillas de cera con su estilo, rollos abiertos, el tintero de barro y el cálamo", fuente: F(`${P.biblio}; Copa de Duris (Berlín F 2285, h. 485 a. C.)`) },
  pinax: { nombre: "Tabla pintada (mapa)", griego: "pinax", categoria: "objeto", kind: "pinax", w: 2.4, d: 0.12, h: 1.4, nota: "Tablas de madera pintadas colgadas en la pared: los mapas de la tierra del Liceo", fuente: F(P.aristoteles) },
  estatua: { nombre: "Estatua", griego: "agalma", categoria: "objeto", kind: "estatua", w: 0.7, d: 0.7, h: 2.2, nota: "De mármol pintado, sobre su basa", fuente: F(P.vitruvio, "supuesto") },
  herma: { nombre: "Herma", categoria: "objeto", kind: "herma", w: 0.4, d: 0.4, h: 1.5, nota: "Pilar con la cabeza de Hermes, a la puerta de la casa y del gimnasio", fuente: F("Las hermas de las puertas de Atenas (Tucídides VI 27)") },
  altar: { nombre: "Altar del patio", griego: "bōmos", categoria: "objeto", kind: "altar", w: 0.8, d: 0.8, h: 0.9, nota: "De Zeus Herkeios, el de la cerca, en el patio", fuente: F(P.olintoMit) },
  cisterna: { nombre: "Boca de la cisterna", categoria: "objeto", kind: "pozo", w: 0.9, d: 0.9, h: 0.7, nota: "El agua de lluvia del tejado, recogida bajo el patio", fuente: F(P.olintosProject, "supuesto") },
  yunque: { nombre: "Yunque", categoria: "objeto", kind: "yunque", w: 0.6, d: 0.4, h: 0.8, nota: "Sobre su tronco, junto a la fragua; martillos y tenazas (vasos con la fragua de Hefesto)", fuente: F("Fragua en vasos áticos (copa de la fundición, Berlín F 2294, h. 490 a. C.)") },
  torno: { nombre: "Torno de alfarero", categoria: "objeto", kind: "torno", w: 0.9, d: 0.9, h: 0.6, nota: "Rueda baja que un ayudante hace girar a mano", fuente: F("Alfareros en vasos y pínakes corintios (Penteskouphia, s. VI a. C.)") },
  horno: { nombre: "Horno de alfarero", categoria: "objeto", kind: "horno", w: 2, d: 2, h: 1.8, nota: "De cúpula, con la boca de la leña abajo", fuente: F("Pínakes de Penteskouphia (Corinto, s. VI a. C.): el horno con su cúpula") },
  fragua: { nombre: "Fragua", categoria: "objeto", kind: "hogar", w: 1.6, d: 1.2, h: 0.9, nota: "Hogar alto de barro con el fuelle de piel", fuente: F("Fragua en vasos áticos (copa de la fundición, Berlín F 2294)") },
} as const satisfies Record<string, Pieza>;

export type PiezaId = keyof typeof CATALOGO;

/** A piece of the catalogue set in a room (real metres): its look, size and solidity from it; `o` may change any. */
export function pieza(cat: PiezaId, id: string, x: number, z: number, o: Partial<Cosa> = {}): Cosa {
  const p: Pieza = CATALOGO[cat];
  if (!p.kind) throw new Error(`«${cat}» es arquitectura, no una pieza`);
  return { ...thing(id, p.griego ? `${p.nombre} (${p.griego})` : p.nombre, p.kind, x, z, p.w ?? 1, p.d ?? 1, p.h ?? 1, { solid: p.solid ?? true }), cat, ...o };
}

/** What each kind of room must hold (catalogue ids: at least one of each), from the same sources. */
export const ESTANCIAS = {
  andron: { nombre: "Andrón", debe: ["kline", "trapeza", "cratera"], fuente: F(`${FUENTES.olintosProject}; ${FUENTES.andrianou}`) },
  antesala: { nombre: "Antesala del andrón", debe: ["lampadario"], fuente: F(FUENTES.casasGr) },
  cocina: { nombre: "Cocina (oikos)", debe: ["hogar", "molino", "hidria"], fuente: F(FUENTES.olintosProject) },
  bano: { nombre: "Baño", debe: ["banera", "hidria"], fuente: F(FUENTES.olintosProject) },
  despensa: { nombre: "Despensa", debe: ["pithos"], fuente: F(FUENTES.olintoMit) },
  dormitorio: { nombre: "Dormitorio", debe: ["cama", "kibotos"], fuente: F(FUENTES.richter, "supuesto") },
  pastas: { nombre: "Pórtico de la casa (pastas)", debe: ["telar"], fuente: F(FUENTES.olintoMit) },
  "patio-casa": { nombre: "Patio de la casa", debe: ["cisterna", "altar"], fuente: F(FUENTES.olintoMit) },
  taller: { nombre: "Taller", debe: ["mesa-trabajo", "diphros"], fuente: F(FUENTES.olintoMit, "supuesto") },
  biblioteca: { nombre: "Biblioteca", debe: ["armario", "tablillas", "klismos", "lampadario"], fuente: F(FUENTES.biblio) },
  vestuario: { nombre: "Vestuario (apodyterion)", debe: ["banco", "estante"], fuente: F(FUENTES.vitruvio, "supuesto") },
  aceite: { nombre: "Sala del aceite (elaiothesion)", debe: ["anforas", "estrigilos"], fuente: F(`${FUENTES.vitruvio}; ${FUENTES.liceo}`) },
  polvo: { nombre: "Sala del polvo (konisterion)", debe: ["kibotos"], fuente: F(FUENTES.vitruvio) },
  "banos-gimnasio": { nombre: "Baños del gimnasio (loutron)", debe: ["louterion"], fuente: F(`${FUENTES.delfos}; ${FUENTES.liceo}`) },
  "dormitorio-comun": { nombre: "Dormitorio común", debe: ["cama", "kibotos"], fuente: F(FUENTES.richter, "supuesto") },
  "comedor-comun": { nombre: "Comedor común", debe: ["mesa-trabajo", "hidria"], fuente: F(FUENTES.andrianou, "supuesto") },
  armeria: { nombre: "Armería", debe: ["estante", "kibotos"], fuente: F(FUENTES.richter, "supuesto") },
  aula: { nombre: "Aula", debe: ["diphros", "klismos"], fuente: F("Copa de Duris (Berlín F 2285): el maestro en su klismos, los alumnos en taburetes, liras y rollos colgados", "real") },
  consejo: { nombre: "Sala del consejo", debe: ["banco", "thronos"], fuente: F("Bouleuterion: gradas de bancos alrededor del que habla (Camp 1986)", "supuesto") },
  santuario: { nombre: "Santuario", debe: ["estatua", "lampadario"], fuente: F(FUENTES.vitruvio, "supuesto") },
  cunas: { nombre: "Sala de las cunas", debe: ["cuna", "kibotos"], fuente: F(FUENTES.richter, "supuesto") },
  nodrizas: { nombre: "Sala de las nodrizas", debe: ["diphros", "telar", "hidria"], fuente: F(FUENTES.casasGr, "supuesto") },
} as const satisfies Record<string, { nombre: string; debe: readonly PiezaId[]; fuente: Fuente }>;

export type TipoEstancia = keyof typeof ESTANCIAS;

/** A room of a known kind (its tipo says what it must hold). */
export const sala = (tipo: TipoEstancia, id: string, label: string, x0: number, x1: number, z0: number, z1: number): Sala => ({ id, label, x0, x1, z0, z1, tipo });

/** How a house and a gymnasium were laid out (in order, as one goes in). */
export const DISTRIBUCION = {
  casa: [
    "Una sola puerta de la calle, a menudo con un vestíbulo; da al patio, que es la sala más grande y está al sur",
    "Al norte del patio, la pastas: un pórtico de postes, abierto, donde se guarda la vajilla y se teje",
    "Detrás de la pastas, las salas: la unidad del oikos (cocina con hogar, el fumero y un baño con bañera) y la despensa con los pithoi",
    "El andrón, cuadrado, en una esquina cerca de la calle, con antesala, puerta descentrada, borde elevado para un número impar de klinai, y pintado (rojo con banda amarilla y zócalo blanco en A vii 4)",
    "Una escalera de madera al piso alto: dormitorios y almacén",
    "A veces una tienda en la esquina, con puerta a la calle y al patio",
    "Pocos muebles y muchos de quita y pon: braseros, taburetes, cestas; lo demás colgado de la pared o en estantes",
  ],
  gimnasio: [
    "La palestra: un peristilo cuadrado (el del Liceo, ~48 m) con pórticos y, alrededor, las salas",
    "En medio del pórtico doble (el del sur, contra la lluvia), el efebeo: una exedra grande con asientos",
    "A un lado, el coriceo (el saco), el conisterio (el polvo) y el baño frío; al otro, el eleoteso (el aceite)",
    "En los otros pórticos, exedras con asientos para los filósofos y maestros",
    "Fuera de la palestra, el xisto cubierto de un estadio y la paradromis al aire libre, arboledas con asientos y, detrás, el estadio",
    "El agua: pilas con caños en fila y una piscina fría (Delfos), con su desagüe al río (el Liceo)",
  ],
} as const;

/** Materials and colours. */
export const MATERIALES = [
  { nombre: "Adobe sobre zócalo de piedra", nota: "Muros de ladrillo secado al sol sobre un zócalo de piedra, enlucidos y pintados", fuente: F(FUENTES.olintoMit) },
  { nombre: "Tejas de barro", nota: "Tejado de tejas a una o dos aguas; el patio, abierto", fuente: F(FUENTES.olintoMit) },
  { nombre: "Suelos", nota: "De tierra o de mortero (a menudo rojo); en el andrón, mosaico de guijarros; el patio, empedrado con su desagüe", fuente: F(FUENTES.olintosProject) },
  { nombre: "Enlucidos pintados", nota: "Rojo, amarillo o blanco; en A vii 4, la antesala amarilla con banda roja y zócalo negro, el andrón rojo con banda amarilla y zócalo blanco", fuente: F(`${FUENTES.olintosProject}; ${FUENTES.olintoMit}`) },
  { nombre: "Madera con bronce y marfil", nota: "Los muebles, de madera (casi nada se conserva); sus herrajes de bronce, marfil y vidrio", fuente: F(FUENTES.andrianou) },
  { nombre: "Mármol pintado", nota: "Estatuas, hermas, altares y columnas de los edificios públicos, pintados", fuente: F(FUENTES.vitruvio, "supuesto") },
] as const;
