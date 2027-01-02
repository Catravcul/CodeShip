/**
 * Aristotle's Lyceum (Berón 2026-11-29: «aquí podríamos colocar el microcosmos de Aristóteles, me parece que uno de sus
 * grandes libros es la ética, así que lo explicaríamos con las misiones como hemos hecho con la de Platón: acompañaremos
 * a Aristóteles como sus pupilos ayudándole a hacerse las preguntas para que nos dé las respuestas»). The last journey of
 * her initiation (data/iniciacion.ts).
 *
 * The place (real, aproximado): the Lykeion, the gymnasium of Apollo Lykeios east of Athens, outside the walls by the
 * Diochares gate, between the Ilissos and the Eridanos, where Aristotle taught from 335 to 323 a. C. walking up and down
 * its peripatos (hence «peripatéticos»: Diógenes Laercio V 2). Its palaestra was dug up in 1996 (Rigillis street,
 * ~48 × 48 m: Lygouri-Tolia, «Excavating an ancient palaestra in Athens», 2002); his library, the first great private
 * one (Estrabón XIII 1.54); Theophrastus' will (Diógenes Laercio V 51–57) names the garden, the peripatos, the houses
 * by the garden, the mouseion with the goddesses' statues and the maps (pínakes) in the lower stoa. The layout of the
 * rest: supuesto (Lynch, J. P., Aristotle's School, 1972). Set in 330 a. C. Flora and fauna: phase 2, as in the others.
 *
 * Metres, real: x to the east, z to the south. The gate is to the west, towards the city.
 */
import type { Procedure } from "@modules/sanctuary-one/data/retos";
import type { PasoHistoria } from "../domain/historia";
import type { Tramo } from "../domain/vida";
import { colonnade, g, room, thing, W, type Cosa, type Edificio, type Fuente, type Lugar, type Persona, type Realidad, type Sala } from "./academia";
import { casaOlinto, casaRect } from "./casa-olinto";
import { FUENTES, pieza, sala } from "./catalogo-griego";
import type { MicroDatos } from "./tipos";

const F = (source: string, reality: Realidad = "real"): Fuente => ({ source, reality });
const EN = (where: string): string => `Aristóteles, Ética a Nicómaco ${where}`;
const SRC = {
  liceo: "Lynch, J. P., Aristotle's School (1972); Diógenes Laercio V 2 (el perípato) y V 51–57 (testamento de Teofrasto)",
  palestra: "Lygouri-Tolia, E., «Excavating an ancient palaestra in Athens» (2002): la palestra del Liceo, calle Rigillis, 1996; Vitruvio V.11",
  biblioteca: "Estrabón XIII 1.54 (la biblioteca de Aristóteles, la primera gran colección); las 158 constituciones (Aristóteles, Constitución de los atenienses)",
} as const;

const HALF = 150;

/** The gymnasium's boundary wall (peribolos), with its gate to the city's road on the west. */
const PERI = { x0: -130, x1: 140, z0: -110, z1: 110, h: 3, t: 0.8, gate: { from: 25, to: 35 } };
const MUROS = [
  W("x", PERI.z0, PERI.x0, PERI.x1, PERI.h, undefined, PERI.t),
  W("x", PERI.z1, PERI.x0, PERI.x1, PERI.h, undefined, PERI.t),
  W("z", PERI.x0, PERI.z0, PERI.z1, PERI.h, [PERI.gate], PERI.t),
  W("z", PERI.x1, PERI.z0, PERI.z1, PERI.h, undefined, PERI.t),
];

const q = Math.PI / 2;

// --- The palaestra (the one dug up in 1996): a peristyle court, rooms round it (Vitruvius V.11) -----------------------
const PALESTRA: Edificio = casaRect({
  id: "palestra",
  label: "Palestra del Liceo",
  x0: -90,
  x1: -40,
  z0: -60,
  z1: -10,
  floor: 0.2,
  wallH: 5,
  color: 0xe8dcc6,
  painted: true,
  fuente: F(SRC.palestra),
  door: { side: "z1", from: -67, to: -63 },
  inner: [W("x", -50, -90, -40, 5, [g(-78, -76), g(-57, -55)]), W("z", -50, -50, -10, 5, [g(-32, -28)]), W("z", -80, -50, -10, 5, [g(-32, -28)])],
  rooms: [
    sala("vestuario", "palestra-vestuario", "Vestuario (apodyterion)", -90, -65, -60, -50),
    sala("aceite", "palestra-aceite", "Sala del aceite (elaiothesion)", -65, -40, -60, -50),
    sala("banos-gimnasio", "palestra-banos", "Baños (loutron)", -50, -40, -50, -10),
    sala("polvo", "palestra-polvo", "Sala del polvo y del saco (konisterion, korykeion)", -90, -80, -50, -10),
  ],
  courts: [room("palestra-patio", "Patio de la palestra", -78, -52, -46, -24)],
  columns: [...colonnade(-78, -47, -52, -47, 9, 0.55, 4.6), ...colonnade(-78, -23, -52, -23, 9, 0.55, 4.6)],
  things: [
    pieza("banco", "pal-bancos", -78, -59, { w: 18, label: "Bancos del vestuario" }),
    pieza("estante", "pal-perchas", -89.55, -55, { rot: q, w: 2.4, label: "Clavijas para la ropa" }),
    pieza("kibotos", "pal-arcon", -70, -50.8, { label: "Arcón de las toallas y los mantos" }),
    ...[-84, -80, -72].map((x, i) => pieza("diphros", `pal-taburete-${i}`, x, -57.5)),
    pieza("anforas", "pal-aceite", -52, -59, { w: 4, d: 1, h: 0.9, label: "Ánforas de aceite" }),
    pieza("estrigilos", "pal-estrigilos", -60, -59.6),
    pieza("mesa-trabajo", "pal-untarse", -60, -55, { label: "Mesa para untarse" }),
    pieza("anforas", "pal-aceite-2", -45, -59, { w: 3, d: 1, h: 0.9, label: "Ánforas de aceite" }),
    pieza("lekane", "pal-lekane", -63, -52.5, { label: "Barreño para mezclar el aceite con el polvo" }),
    pieza("lampadario", "pal-aceite-lampara", -64.5, -59.4),
    ...[-46, -40, -34, -18, -14].map((z, i) => pieza("louterion", `pal-pila-${i + 1}`, -41, z, { label: "Pila de los baños, con su caño" })),
    pieza("banera", "pal-tanque", -45.5, -11.2, { w: 2.4, d: 1.2, h: 0.8, label: "Tanque del baño frío (desagüe al Iliso)" }),
    pieza("kibotos", "pal-polvo", -85, -40, { w: 1.4, d: 1, label: "Arca del polvo fino" }),
    pieza("kiste", "pal-polvo-cesto", -87.5, -44, { label: "Cesto del polvo" }),
    pieza("kiste", "pal-polvo-cesto-2", -82.5, -44, { label: "Cesto del polvo" }),
    pieza("banco", "pal-polvo-banco", -89.4, -16, { rot: q, w: 3 }),
    pieza("korykos", "pal-saco", -85, -20, { y: 0.6 }),
    pieza("pesas", "pal-pesas", -89.5, -28, { rot: q }),
    thing("pal-foso", "Foso de arena (la lucha)", "foso", -65, -35, 6, 4, 0.05, { solid: false }),
    pieza("estatua", "pal-hermes", -76.5, -25.5, { label: "Estatua de Hermes, dios de la palestra" }),
    pieza("estatua", "pal-heracles", -53.5, -25.5, { label: "Estatua de Heracles" }),
    pieza("banco", "pal-efebeo-1", -75, -10.6, { w: 8, solid: false, label: "Banco del efebeo (las lecciones)" }),
    pieza("banco", "pal-efebeo-2", -55, -10.6, { w: 8, solid: false, label: "Banco del efebeo (las lecciones)" }),
  ],
});

// --- The peripatos: the covered walk where he taught walking -------------------------------------------------------
const PERIPATO: Edificio = {
  id: "peripato",
  label: "El perípato (paseo cubierto)",
  x0: -20,
  x1: 120,
  z0: -75,
  z1: -62,
  floor: 0.3,
  wallH: 5.5,
  color: 0xefe6d4,
  painted: true,
  stairs: [{ side: "z1", from: -20, to: 120 }],
  fuente: F(`${SRC.liceo}: de pasear enseñando les vino el nombre de peripatéticos`),
  walls: [W("x", -75, -20, 120, 5.5), W("z", -20, -75, -62, 5.5), W("z", 120, -75, -62, 5.5)],
  rooms: [room("peripato", "El perípato", -20, 120, -75, -62)],
  columns: colonnade(-18, -62.6, 118, -62.6, 35, 0.6, 5.2),
  things: [thing("peri-banco", "Banco del perípato", "banco", 50, -74.2, 120, 0.6, 0.45, { solid: false })],
};

// --- The library and the maps: cases of pigeonholes round the walls, two in the middle, reading tables -----------------
const BIBLIOTECA: Edificio = casaRect({
  id: "biblioteca",
  label: "Biblioteca de Aristóteles",
  x0: 20,
  x1: 60,
  z0: -40,
  z1: -10,
  floor: 0.4,
  wallH: 5,
  color: 0xf2ecdf,
  painted: true,
  // Berón 2026-12-07 («no podía pasar por la entrada»): its floor is higher than a step, so it needs its steps up.
  stairs: [{ side: "z1", from: 28, to: 36 }],
  fuente: F(`${SRC.biblioteca}; los mapas (pínakes) del testamento de Teofrasto (Diógenes Laercio V 51). Los muebles: ${FUENTES.biblio}; su sitio aquí: supuesto`),
  door: { side: "z1", from: 31, to: 33 },
  inner: [W("z", 45, -40, -10, 5, [g(-27, -23)])],
  rooms: [sala("biblioteca", "biblioteca", "Biblioteca", 20, 45, -40, -10), sala("biblioteca", "biblioteca-mesa", "Sala de los mapas y de las constituciones", 45, 60, -40, -10)],
  things: [
    ...[22.5, 26, 29.5, 33, 36.5, 40].map((x, i) => pieza("armario", `bib-rollos-n${i}`, x, -39.5, { label: ["Rollos: lógica (el Órganon)", "Rollos: física y el cielo", "Rollos: los animales", "Rollos: el alma y la memoria", "Rollos: metafísica", "Rollos: los presocráticos y Platón"][i]! })),
    ...[-36, -32, -28, -24, -20, -16].map((z, i) => pieza("armario", `bib-rollos-o${i}`, 20.5, z, { rot: q, label: ["Rollos: ética", "Rollos: política", "Rollos: retórica", "Rollos: poética", "Rollos: los poetas", "Rollos: los historiadores"][i]! })),
    ...[-36, -32, -17, -13].map((z, i) => pieza("armario", `bib-rollos-e${i}`, 44.5, z, { rot: -q, label: "Rollos: cartas, problemas y apuntes de las lecciones" })),
    ...[24, 40].map((x, i) => pieza("armario", `bib-rollos-s${i}`, x, -10.5, { rot: Math.PI, label: "Rollos recién copiados" })),
    pieza("armario-doble", "bib-central-1", 26, -28),
    pieza("armario-doble", "bib-central-2", 39, -28),
    pieza("tablillas", "bib-mesa", 27, -19, { label: "Mesa de lectura, con rollos abiertos y tablillas" }),
    pieza("tablillas", "bib-mesa-2", 37, -19, { label: "Mesa de copiar: cálamo, tintero y rollos en blanco" }),
    ...[26.4, 27.6, 36.4, 37.6].map((x, i) => pieza("klismos", `bib-silla-${i}`, x, -18.2, { rot: Math.PI })),
    pieza("capsa", "bib-capsa-1", 21, -12.5),
    pieza("capsa", "bib-capsa-2", 21.5, -13.2),
    pieza("lampadario", "bib-lampara-1", 43.8, -39.2),
    pieza("lampadario", "bib-lampara-2", 21, -38.6),
    pieza("lampadario", "bib-lampara-3", 34.5, -11),
    // The map room: the constitutions on the east wall, the maps hung on the north one, their table.
    ...[-31, -27, -23].map((z, i) => pieza("armario", `bib-constituciones-${i}`, 59.5, z, { rot: -q, label: "Las 158 constituciones de las ciudades griegas" })),
    ...[49.5, 55].map((x, i) => pieza("pinax", `bib-pinax-${i}`, x, -39.65, { y: 1, solid: false, label: i ? "Mapa del mundo habitado (pinax)" : "Mapa de Grecia y sus ciudades (pinax)" })),
    pieza("tablillas", "bib-mapas", 52, -34, { w: 3, d: 1.4, label: "Mesa con los mapas de la tierra (pínakes) para leer" }),
    pieza("klismos", "bib-mapas-silla", 52, -32.7, { rot: Math.PI }),
    pieza("diphros", "bib-mapas-taburete", 50, -32.8),
    pieza("lampadario", "bib-lampara-4", 46, -11),
  ],
});

// --- The mouseion and Apollo Lykeios' altar --------------------------------------------------------------------------
const MUSEO: Edificio = casaRect({
  id: "museo",
  label: "Mouseion (las Musas)",
  x0: 70,
  x1: 95,
  z0: -40,
  z1: -15,
  floor: 0.6,
  wallH: 5.5,
  color: 0xf4f0e6,
  painted: true,
  stairs: [{ side: "z1", from: 76, to: 89 }],
  fuente: F("Testamento de Teofrasto (Diógenes Laercio V 51–52): el mouseion y las estatuas de las diosas; su planta: supuesto", "supuesto"),
  door: { side: "z1", from: 81, to: 83 },
  rooms: [sala("santuario", "museo", "Mouseion", 70, 95, -40, -15)],
  things: [
    ...Array.from({ length: 5 }, (_, i) => pieza("estatua", `musa-${i}`, 73 + i * 4.8, -38.8, { w: 0.8, d: 0.8, label: "Estatua de una Musa" })),
    pieza("altar", "museo-altar", 82.5, -35.5, { label: "Altar de las Musas" }),
    pieza("mesa-trabajo", "museo-mesa", 82, -27, { w: 2.4, d: 1, h: 0.85, label: "Mesa de las reglas de los constructores (la regla de plomo de Lesbos)" }),
    pieza("banco", "museo-banco-1", 70.6, -27, { rot: q, w: 4, solid: false }),
    pieza("banco", "museo-banco-2", 94.4, -27, { rot: q, w: 4, solid: false }),
    pieza("capsa", "museo-capsa", 93.8, -35),
    pieza("lampadario", "museo-lampara", 72, -17),
    pieza("lampadario", "museo-lampara-2", 93, -17),
  ],
});

// --- The house by the garden (he lived as a metic, renting): an Olynthus house of 24 m (data/casa-olinto.ts) ------------
const CASA_OLINTO = casaOlinto({
  id: "casa",
  label: "La casa junto al jardín",
  x0: -110,
  z0: 50,
  lado: 24,
  puerta: 12,
  quien: "Herpilis",
  color: 0xdccaa8,
  fuente: F("Casas de patio del s. IV a. C. (Olinto: data/catalogo-griego.ts); «las casas junto al jardín» del testamento de Teofrasto (Diógenes Laercio V 52)", "supuesto"),
  extra: [pieza("mesa-trabajo", "cocina-mesa", -101, 71.2, { label: "Mesa con pasteles de miel y sésamo" })],
});
const CASA: Edificio = CASA_OLINTO.edificio;

const EDIFICIOS: readonly Edificio[] = [PALESTRA, PERIPATO, BIBLIOTECA, MUSEO, CASA];

const LUGARES_ABIERTOS: readonly (Sala & { readonly ground: number; readonly fuente: Fuente })[] = [
  { ...room("pista", "Pista de carreras (dromos)", -40, 100, 88, 100), ground: 0xd8c49a, fuente: F(SRC.liceo, "supuesto") },
  { ...room("jardin", "Jardín", 60, 120, 30, 70), ground: 0x8f9a5a, fuente: F("El jardín del testamento de Teofrasto (Diógenes Laercio V 52–53)") },
  { ...room("arboleda", "Arboleda de plátanos junto al río", 30, 90, 72, 86), ground: 0x9aa064, fuente: F("Los plátanos y el agua del Liceo (Platón, Fedro 229a, el Iliso; Teofrasto, Historia de las plantas I 7.1)") },
];

const ALTARES: readonly (Cosa & { readonly fuente: Fuente; readonly fire?: boolean })[] = [{ ...thing("altar-apolo", "Altar de Apolo Licio", "altar", 82, 4, 2.4, 1.4, 1.2), fire: true, fuente: F("El Liceo, santuario de Apolo Licio (Pausanias I 19.3)") }];
const AGUAS = [{ ...room("iliso", "El río Iliso", -130, 140, 103, 107), depth: 0.6, fuente: F("El Iliso, al sur del Liceo (Platón, Fedro 229a): real; su curso aquí, recto: supuesto", "supuesto") }];
const PUENTES = [room("puente-iliso", "Pasarela sobre el Iliso", 0, 4, 102.5, 107.5)];

const COSAS_FUERA: readonly Cosa[] = [
  thing("herma-puerta", "Herma de la puerta", "herma", -122, 38, 0.4, 0.4, 1.6),
  ...Array.from({ length: 6 }, (_, i) => thing(`jardin-bancal-${i}`, "Bancal de hortalizas y hierbas", "bancal", 70 + (i % 3) * 16, 40 + Math.floor(i / 3) * 18, 10, 6, 0.25, { solid: false })),
  thing("jardin-pozo", "Pozo del jardín", "pozo", 112, 34, 0.9, 0.9, 0.8),
  thing("pista-meta", "Postes de salida y meta", "poste", -38, 94, 0.2, 0.2, 1.4),
  thing("pista-meta-2", "Postes de salida y meta", "poste", 98, 94, 0.2, 0.2, 1.4),
  ...Array.from({ length: 4 }, (_, i) => thing(`arboleda-banco-${i}`, "Banco bajo los plátanos", "banco", 40 + i * 14, 84, 2.4, 0.5, 0.45, { solid: false })),
];

function trees() {
  const out: { kind: "platano" | "olivo"; x: number; z: number; s: number }[] = [];
  for (let i = 0; i < 6; i++) out.push({ kind: "platano", x: 34 + i * 10, z: 76 + (i % 2) * 5, s: 1 });
  for (let i = 0; i < 5; i++) out.push({ kind: "olivo", x: 64 + i * 12, z: 32, s: 0.8 });
  return out;
}

// --- Where people go ---------------------------------------------------------------------------------------------------
const IN = [[-120, 30], [-20, 30]] as const;
const LUGARES: readonly Lugar[] = [
  { id: "ciudad", x: -148, z: 12, r: 2, region: "fuera", path: [[-148, 12]] },
  { id: "carro", x: -147, z: 30, r: 2, region: "fuera", path: [[-147, 30]] },
  { id: "puerta", x: -124, z: 30, r: 3, region: "dentro", path: [[-124, 30]] },
  { id: "palestra-patio", x: -65, z: -35, r: 6, region: "dentro", path: [...IN, [-65, 0], [-65, -12], [-65, -35]] },
  { id: "palestra-vestuario", x: -77, z: -55, r: 2, region: "dentro", path: [...IN, [-65, 0], [-65, -12], [-65, -35], [-77, -45], [-77, -55]] },
  { id: "palestra-aceite", x: -56, z: -55, r: 2, region: "dentro", path: [...IN, [-65, 0], [-65, -12], [-65, -35], [-56, -44], [-56, -55]] },
  { id: "palestra-banos", x: -45, z: -30, r: 2, region: "dentro", path: [...IN, [-65, 0], [-65, -12], [-65, -30], [-45, -30]] },
  { id: "peripato", x: 40, z: -68, r: 30, region: "dentro", path: [...IN, [0, 30], [0, -55], [0, -68], [40, -68]] },
  { id: "biblioteca", x: 32, z: -26, r: 3, region: "dentro", path: [...IN, [0, 30], [32, 0], [32, -12], [32, -26]] },
  { id: "biblioteca-mesa", x: 52, z: -26, r: 2, region: "dentro", path: [...IN, [0, 30], [32, 0], [32, -12], [32, -25], [52, -25]] },
  { id: "museo", x: 82, z: -24, r: 3, region: "dentro", path: [...IN, [0, 30], [82, 0], [82, -10], [82, -24]] },
  { id: "altar", x: 78, z: 4, r: 2, region: "dentro", path: [...IN, [0, 30], [78, 8], [78, 4]] },
  ...CASA_OLINTO.lugares("dentro", [[-120, 30], [-98, 44]]),
  { id: "jardin", x: 90, z: 50, r: 12, region: "dentro", path: [...IN, [0, 30], [90, 50]] },
  { id: "arboleda", x: 60, z: 79, r: 10, region: "dentro", path: [...IN, [0, 30], [30, 70], [60, 79]] },
  { id: "pista", x: 30, z: 94, r: 60, region: "dentro", path: [...IN, [-20, 94], [30, 94]], pista: "x" },
];
const HUBS: Readonly<Record<string, readonly [number, number]>> = { dentro: [-120, 30], fuera: [-140, 30] };
const ENTRE = { "dentro>fuera": [[-120, 30], [-140, 30]] } as const;

// --- The people (330 a. C.) ---------------------------------------------------------------------------------------------
const PERSONAS: readonly Persona[] = [
  { id: "aristoteles", name: "Aristóteles", papel: "maestro", age: 54, robe: 0xe8e0cc, hair: 0x8a8078, beard: true, fuente: F("Aristóteles (384–322 a. C.) en el Liceo, 335–323: Diógenes Laercio V 1–11; corto de pelo, piernas delgadas, ojos pequeños, ropa cuidada y anillos (V 1)") },
  { id: "teofrasto", name: "Teofrasto", papel: "maestro", age: 41, robe: 0xd8d0bc, hair: 0x4a3a2a, beard: true, fuente: F("Teofrasto de Ereso (~371–287), su sucesor: Diógenes Laercio V 36–57") },
  { id: "eudemo", name: "Eudemo de Rodas", papel: "discipulo", age: 35, robe: 0xc8bea8, hair: 0x3a2a1e, beard: true, fuente: F("Eudemo de Rodas, discípulo (la Ética eudemia lleva su nombre)") },
  { id: "aristoxeno", name: "Aristóxeno", papel: "discipulo", age: 34, robe: 0xb8a888, hair: 0x2e2219, beard: true, fuente: F("Aristóxeno de Tarento, discípulo, teórico de la música") },
  { id: "dicearco", name: "Dicearco", papel: "discipulo", age: 30, robe: 0xa89878, hair: 0x3a2a1e, beard: true, fuente: F("Dicearco de Mesina, discípulo, geógrafo") },
  { id: "pitias", name: "Pitias", papel: "joven", age: 15, feminine: true, robe: 0xd0b8a0, hair: 0x2a1e14, fuente: F("Pitias, su hija (testamento de Aristóteles, Diógenes Laercio V 12–16); su edad aquí: supuesto", "supuesto") },
  { id: "nicomaco", name: "Nicómaco", papel: "nino", age: 7, robe: 0xe0d4bc, hair: 0x3a2a1e, fuente: F("Nicómaco, su hijo con Herpilis (Diógenes Laercio V 1, 12–13); la Ética a Nicómaco lleva su nombre; su edad: supuesto", "supuesto") },
  { id: "herpilis", name: "Herpilis", papel: "casa", age: 32, feminine: true, robe: 0xb89a7a, hair: 0x2a1e14, fuente: F("Herpilis, su compañera (testamento, Diógenes Laercio V 13–14)") },
  { id: "paidotriba", name: "El paidotriba", papel: "entrenador", age: 40, robe: 0x7a5a3a, hair: 0x2a2018, beard: true, fuente: F("El entrenador de la palestra (Ética a Nicómaco II 6: el entrenador y Milón)") },
  { id: "jardinero", name: "El jardinero", papel: "jardinero", age: 50, robe: 0x6a5a40, hair: 0x5a4a3a, beard: true, fuente: F("El jardín del testamento de Teofrasto; el jardinero: supuesto", "supuesto") },
  { id: "carretero", name: "El carretero", papel: "carretero", age: 38, robe: 0x6a5a40, hair: 0x2a2018, beard: true, fuente: F("El camino de la ciudad a la puerta del Liceo: supuesto", "supuesto") },
];

const FAMILIAS: MicroDatos["FAMILIAS"] = [
  { family: "Calipo", age: 24, robe: 0xc8bea8 },
  { family: "Menón", age: 19, robe: 0xb8a888 },
  { family: "Estratón", age: 16, robe: 0xd8ccb4 },
  { family: "Neleo", age: 28, robe: 0xa89878 },
  { family: "Demetrio", age: 12, robe: 0xd4c8ae },
  { family: "Clearco", age: 31, robe: 0xbcae90 },
  { family: "Mnasón", age: 45, robe: 0x9a8a6a },
  { family: "Tirtamo", age: 9, robe: 0xe0d4bc },
  { family: "Filón", age: 60, robe: 0xc8c0a8 },
  { family: "Eutidemo", age: 2, robe: 0xe4dcc8 },
];

const T = (from: number, what: Tramo["what"], at: string): Tramo => ({ from, what, at });
const JORNADA: MicroDatos["JORNADA"] = {
  maestro: [T(0, "dormir", "ciudad"), T(6.5, "llegar", "puerta"), T(7, "ensenar", "peripato"), T(10, "estudiar", "biblioteca"), T(12, "comer", "casa-andron"), T(14, "ensenar", "peripato"), T(17, "pasear", "arboleda"), T(19, "cenar", "casa-andron"), T(21, "volver", "ciudad")],
  discipulo: [T(0, "dormir", "ciudad"), T(6.5, "llegar", "puerta"), T(7, "aprender", "peripato"), T(10, "estudiar", "biblioteca-mesa"), T(12, "comer", "casa-andron"), T(13, "entrenar", "palestra-patio"), T(14.5, "aprender", "peripato"), T(17, "pasear", "jardin"), T(19, "cenar", "casa-andron"), T(21, "volver", "ciudad")],
  joven: [T(0, "dormir", "ciudad"), T(7, "entrenar", "palestra-patio"), T(9, "lavarse", "palestra-banos"), T(10, "correr", "pista"), T(12, "comer", "casa-cocina"), T(14, "aprender", "peripato"), T(17, "entrenar", "palestra-patio"), T(19, "volver", "ciudad")],
  nino: [T(0, "dormir", "ciudad"), T(8, "aprender", "museo"), T(10, "pasear", "jardin"), T(12, "comer", "casa-cocina"), T(15, "correr", "pista"), T(18, "volver", "ciudad")],
  entrenador: [T(0, "dormir", "ciudad"), T(6, "ensenar", "palestra-patio"), T(12, "comer", "palestra-vestuario"), T(13, "ensenar", "pista"), T(18, "volver", "ciudad")],
  jardinero: [T(0, "dormir", "ciudad"), T(6, "trabajar", "jardin"), T(12, "comer", "arboleda"), T(13, "trabajar", "jardin"), T(18, "volver", "ciudad")],
  casa: [T(0, "dormir", "ciudad"), T(7, "trabajar", "casa-cocina"), T(10, "cuidar", "casa-patio"), T(12, "comer", "casa-cocina"), T(14, "trabajar", "casa-cocina"), T(20, "volver", "ciudad")],
  carretero: [T(0, "dormir", "ciudad"), T(5, "trabajar", "carro"), T(20, "volver", "ciudad")],
  anciano: [T(0, "dormir", "ciudad"), T(8, "pasear", "peripato"), T(11, "aprender", "museo"), T(13, "volver", "ciudad")],
  bebe: [T(0, "dormir", "ciudad"), T(9, "cuidar", "casa-patio"), T(13, "dormir", "ciudad")],
};

// --- The Ethics, done with him: she asks, he answers by doing (as with Plato) ------------------------------------------
const p = (id: string, title: string, reward: Procedure["reward"], scenario: string, steps: readonly string[], wrong: readonly string[], source: string): Procedure => ({ id, title, kind: "trabajar", reward, scenario, steps, wrong, source, reality: "real" });

const RETOS: Readonly<Record<string, Procedure>> = {
  "lic-bien": p("lic-bien", "Todo tiende a un bien", "compania", "Paseando por el perípato, como siempre enseña, Aristóteles empieza su Ética: ¿qué buscamos con todo lo que hacemos?", [
    "todo arte, toda investigación y toda acción tienden a algún bien",
    "unos fines sirven a otros: la brida a la equitación, la equitación a la estrategia",
    "el fin último, que se busca por sí mismo, es la felicidad (eudaimonía)",
    "lo propio del ser humano es vivir según la razón",
    "la felicidad es la actividad del alma según la virtud, en una vida entera",
    "una golondrina no hace verano, ni un solo día hace feliz",
  ], ["la felicidad es tener mucho dinero", "el fin último es el placer del momento"], EN("I 1 1094a1–18; I 4 1095a17–20; I 7 1097a15–1098a20")),
  "lic-habito": p("lic-habito", "La virtud se hace con la costumbre", "fuerza", "En la palestra, entre los que entrenan, Aristóteles explica de dónde salen las virtudes del carácter", [
    "las virtudes no nacen con nosotros: nacemos capaces de recibirlas",
    "la piedra lanzada mil veces hacia arriba no se acostumbra a subir",
    "nos hacemos citaristas tocando la cítara",
    "nos hacemos justos haciendo cosas justas, y valientes haciendo cosas valientes",
    "por eso importa tanto acostumbrarse bien desde niños",
  ], ["unos nacen virtuosos y otros no", "basta con saber qué es la virtud"], EN("II 1 1103a14–b25")),
  "lic-medio": p("lic-medio", "El término medio, como en la dieta del atleta", "fuerza", "En la pista, junto al entrenador, Aristóteles explica la virtud como un término medio", [
    "en todo hay exceso, defecto y término medio",
    "si 10 minas de comida son mucho y 2 poco, el entrenador no manda {6|10|2} a todos",
    "a Milón el luchador, poco; al que empieza a entrenar, mucho",
    "el medio es relativo a nosotros, no a la cosa",
    "el valor está entre la cobardía y la temeridad",
    "acertar el medio es difícil: hay que alejarse del extremo más contrario",
  ], ["el medio es siempre la mitad exacta", "el valor es no tener miedo nunca"], EN("II 6 1106a26–b7; II 7 1107a33–b4; II 9 1109a24–35")),
  "lic-deliberar": p("lic-deliberar", "Deliberar y elegir", "compania", "En el jardín, mientras traza una figura en la tierra, Aristóteles explica cómo elegimos", [
    "elegimos lo que depende de nosotros y se puede hacer",
    "no deliberamos sobre los fines, sino sobre los medios",
    "el médico no delibera si curará, ni el orador si persuadirá",
    "se busca hacia atrás, como al resolver una figura, hasta lo primero que podemos hacer",
    "lo último del análisis es lo primero en hacerse",
  ], ["deliberamos sobre si queremos ser felices", "se elige lo imposible si se desea mucho"], EN("III 2–3 1111b20–1112b24")),
  "lic-justicia": p("lic-justicia", "La justicia y la regla de plomo", "compania", "En el mouseion, ante la mesa de los constructores, Aristóteles explica la justicia y la equidad", [
    "la justicia distributiva reparte según el mérito: es proporcional",
    "la correctiva iguala: el juez quita al que ganó y da al que perdió",
    "la ley habla en general y no prevé todos los casos",
    "la equidad corrige la ley donde falla por ser general",
    "como la regla de plomo de los constructores de Lesbos, que se adapta a la forma de la piedra",
  ], ["la justicia es dar a todos lo mismo siempre", "la ley no se equivoca nunca"], EN("V 3 1131a24–29; V 4 1132a6–30; V 10 1137b11–32")),
  "lic-prudencia": p("lic-prudencia", "La prudencia y las otras formas de saber", "compania", "En la biblioteca, entre sus rollos, Aristóteles distingue las maneras de saber", [
    "cinco modos de acertar con la verdad: arte, ciencia, prudencia, sabiduría e intelecto",
    "el arte produce cosas; la prudencia acierta en cómo vivir bien",
    "la prudencia trata de lo particular: hace falta experiencia",
    "por eso un joven puede ser buen geómetra, pero no prudente",
    "sabe más quien sabe que la carne de ave es sana que quien solo sabe que la ligera lo es",
    "sin prudencia no hay virtud completa, ni prudencia sin virtud",
  ], ["la prudencia se aprende solo en los libros", "el más listo es siempre el más prudente"], EN("VI 3 1139b15–17; VI 4–5 1140a1–b6; VI 7–8 1141b14–1142a16; VI 13 1144b30–32")),
  "lic-akrasia": p("lic-akrasia", "Saber y no hacer: el pastel de miel", "comida", "En la cocina, delante de los pasteles de miel, Aristóteles explica por qué a veces hacemos lo que sabemos que no conviene", [
    "el incontinente sabe que algo es malo y lo hace igual",
    "Sócrates decía que nadie obra mal sabiéndolo",
    "una razón dice: «no conviene probar lo dulce»",
    "otra: «lo dulce es agradable, y esto es dulce»; y el deseo empuja",
    "el saber está ahí, pero dormido, como en el que duerme o está borracho",
    "el continente siente el deseo y lo vence; el templado ya no lo desea así",
  ], ["el incontinente no sabe nada", "el templado tiene más deseos que nadie"], EN("VII 1–3 1145b8–1147b19; VII 9 1151b32–1152a3")),
  "lic-amistad": p("lic-amistad", "La amistad: otro yo", "compania", "En el andrón, en el banquete con sus discípulos, Aristóteles habla de la amistad", [
    "nadie querría vivir sin amigos, aunque tuviera todos los demás bienes",
    "hay tres clases: por utilidad, por placer y por virtud",
    "las de utilidad y placer se acaban cuando acaba lo que se buscaba",
    "la perfecta es la de los buenos, que quieren el bien del otro por él mismo",
    "pide tiempo y trato: hay que comer juntos muchas medidas de sal",
    "el amigo es otro yo",
  ], ["los amigos se tienen solo para pedir favores", "la amistad perfecta nace en un día"], EN("VIII 1 1155a5–6; VIII 3 1156a6–b29; IX 4 1166a31–32")),
  "lic-contemplar": p("lic-contemplar", "La vida feliz y lo que falta", "salud", "Bajo los plátanos, junto al río, Aristóteles cierra su Ética y abre la Política", [
    "si la felicidad es actividad según la virtud, la más alta es la del intelecto: contemplar",
    "contemplar es lo más continuo, lo más placentero y lo que más se basta a sí mismo",
    "aun así somos humanos: necesitamos salud, comida y amigos",
    "las palabras no bastan para hacer buenos: hacen falta costumbres y leyes",
    "por eso hay que estudiar las leyes y las constituciones: la Política",
  ], ["el sabio no necesita comer ni amigos", "basta con leer la Ética para ser bueno"], EN("X 7 1177a12–b26; X 8 1178b33–35; X 9 1179b4–1181b23")),
};

const PREGUNTAS: Readonly<Record<string, readonly string[]>> = {
  "lic-bien": ["¿Por qué hacemos lo que hacemos?", "¿Unos fines sirven a otros?", "¿Y cuál es el último?", "¿Qué es lo propio del ser humano?", "¿Entonces qué es ser feliz?", "¿Basta un día feliz?"],
  "lic-habito": ["¿Nacemos ya virtuosos?", "¿No se puede acostumbrar todo?", "¿Cómo se aprende un arte?", "¿Y la virtud?", "¿Desde cuándo?"],
  "lic-medio": ["¿Siempre hay un término medio?", "¿Cuánto debe comer un atleta?", "¿Lo mismo para todos?", "¿Entonces el medio de qué es?", "¿Y el valor?", "¿Es fácil acertar?"],
  "lic-deliberar": ["¿Sobre qué elegimos?", "¿Deliberamos sobre todo?", "¿Ni siquiera el médico?", "¿Cómo se delibera?", "¿Y por dónde se empieza?"],
  "lic-justicia": ["¿Cómo se reparte con justicia?", "¿Y si alguien perjudica a otro?", "¿La ley sirve para todo?", "¿Entonces qué hacemos?", "¿Cómo es eso?"],
  "lic-prudencia": ["¿Cuántas maneras hay de saber?", "¿Qué diferencia hay entre arte y prudencia?", "¿La prudencia se aprende en los libros?", "¿Por eso los jóvenes…?", "¿Un ejemplo?", "¿Y la virtud sin prudencia?"],
  "lic-akrasia": ["¿Por qué hacemos lo que sabemos que no conviene?", "¿Sócrates no decía otra cosa?", "¿Qué pasa ante este pastel?", "¿Y entonces?", "¿Dónde queda lo que sabíamos?", "¿Y el que se domina?"],
  "lic-amistad": ["¿Hacen falta amigos?", "¿Hay clases de amistad?", "¿Duran todas?", "¿Cuál es la mejor?", "¿Cómo se hace un amigo así?", "¿Qué es un amigo?"],
  "lic-contemplar": ["¿Cuál es la vida más feliz?", "¿Por qué esa?", "¿Y lo demás no importa?", "¿Basta con enseñar esto?", "¿Y entonces?"],
};

/** He acts each answer (partner); she asks and helps (her). */
const PASOS: MicroDatos["PASOS"] = {
  "lic-bien": { lead: "partner", her: ["pedir", "pedir", "respirar", "pedir", "pedir", "respirar"], partner: ["pedir", "guardia", "pedir", "pedir", "respirar", "pedir"] },
  "lic-habito": { lead: "partner", her: ["pedir", "pedir", "tocar-guitarra", "pedir", "respirar"], partner: ["pedir", "servir-plato", "tocar-guitarra", "guardia", "pedir"] },
  "lic-medio": { lead: "partner", her: ["pedir", "pedir", "respirar", "pedir", "guardia", "pedir"], partner: ["pedir", "servir-plato", "servir-plato", "pedir", "guardia", "correr"] },
  "lic-deliberar": { lead: "partner", her: ["pedir", "pedir", "respirar", "agacharse", "pedir"], partner: ["pedir", "pedir", "pedir", "agacharse", "agacharse"] },
  "lic-justicia": { lead: "partner", her: ["pedir", "pedir", "respirar", "pedir", "agacharse"], partner: ["emplatar-plato", "servir-plato", "pedir", "pedir", "emplatar-plato"] },
  "lic-prudencia": { lead: "partner", her: ["pedir", "pedir", "respirar", "pedir", "pedir", "respirar"], partner: ["emplatar-plato", "pedir", "pedir", "pedir", "servir-plato", "pedir"] },
  "lic-akrasia": { lead: "partner", her: ["pedir", "pedir", "respirar", "pedir", "pedir", "respirar"], partner: ["pedir", "pedir", "servir-plato", "servir-plato", "respirar", "pedir"] },
  "lic-amistad": { lead: "partner", her: ["dar-mano", "pedir", "respirar", "pedir", "pedir", "dar-mano"], partner: ["dar-mano", "pedir", "pedir", "pedir", "servir-plato", "dar-mano"] },
  "lic-contemplar": { lead: "partner", her: ["pedir", "respirar", "pedir", "pedir", "respirar"], partner: ["respirar", "respirar", "pedir", "pedir", "pedir"] },
};

const HISTORIA: readonly PasoHistoria[] = [
  { id: "bien", icon: "🌅", at: "peripato", reto: "lic-bien", with: "aristoteles", text: "Aristóteles te espera en el perípato: pasea con él y pregúntale qué buscamos con todo lo que hacemos" },
  { id: "habito", icon: "🤼", at: "palestra-patio", reto: "lic-habito", with: "aristoteles", text: "En la palestra: de dónde salen las virtudes" },
  { id: "medio", icon: "⚖️", at: "pista", reto: "lic-medio", with: "aristoteles", text: "En la pista, con el entrenador: el término medio" },
  { id: "deliberar", icon: "🧭", at: "jardin", reto: "lic-deliberar", with: "aristoteles", text: "En el jardín: cómo deliberamos y elegimos" },
  { id: "justicia", icon: "📏", at: "museo", reto: "lic-justicia", with: "aristoteles", text: "En el mouseion: la justicia y la equidad" },
  { id: "prudencia", icon: "📜", at: "biblioteca", reto: "lic-prudencia", with: "aristoteles", text: "En la biblioteca: la prudencia y las otras maneras de saber" },
  { id: "akrasia", icon: "🍯", at: "casa-cocina", reto: "lic-akrasia", with: "aristoteles", text: "En la cocina, ante un pastel de miel: saber y no hacer" },
  { id: "amistad", icon: "🤝", at: "casa-andron", reto: "lic-amistad", with: "aristoteles", text: "En el andrón, en el banquete: la amistad" },
  { id: "contemplar", icon: "🌳", at: "arboleda", reto: "lic-contemplar", with: "aristoteles", text: "Bajo los plátanos, junto al río: la vida feliz" },
];

export const LICEO: MicroDatos = {
  id: "aristoteles-liceo",
  nombre: "El Liceo",
  FECHA: { label: "El Liceo de Aristóteles · Atenas, 330 a. C.", year: -330, startHour: 7.5 },
  HALF,
  EDIFICIOS,
  PERIBOLO: PERI,
  PERIBOLO_MUROS: MUROS,
  LUGARES_ABIERTOS,
  ALTARES,
  AGUAS,
  PUENTES,
  COSAS_FUERA,
  trees,
  FONDO: [
    { id: "licabeto", label: "El Licabeto", kind: "colina", x: 40, z: -420, r: 90, h: 60 },
    { id: "acropolis", label: "La Acrópolis (al oeste)", kind: "acropolis", x: -560, z: 220, r: 90, h: 70 },
    { id: "murallas", label: "Las murallas de Atenas y la puerta de Diocares", kind: "murallas", x: -420, z: 30, r: 150, h: 9 },
  ],
  CAMINO: { x0: -520, x1: -HALF, z0: 25, z1: 35, ground: 0xc9b48e },
  PORTAL: { x: -144, z: 46, r: 2.4 },
  CARRO: { id: "carro", label: "Carro del camino de la puerta de Diocares", from: { x: -147, z: 30 }, to: { x: -105, z: 30 }, speed: 1.2, fuente: F("El camino de la ciudad al Liceo por la puerta de Diocares (Lynch 1972): real; el carro: supuesto", "supuesto") },
  LUGARES,
  HUBS,
  ENTRE,
  CENTRO: "dentro",
  PERSONAS,
  FAMILIAS,
  HISTORIA,
  RETOS,
  PASOS,
  DIALOGOS: {},
  JORNADA,
  PREGUNTAS,
  COMPANERO: "aristoteles",
  SUELO: { llanura: 0xa89a6e, distrito: 0xb9a77a, patio: 0xe9d6a6 },
  CIELO: 0xa9cbe6,
  LLEGADA: "El Liceo de Aristóteles, Atenas, 330 a. C. Aristóteles va contigo: pregúntale y él responde haciéndolo. El portal, junto al camino, te devuelve al santuario.",
  FIN: "Has recorrido la Ética con Aristóteles. Vuelve por el portal cuando quieras.",
};
