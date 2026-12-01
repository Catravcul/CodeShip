/**
 * The Republic: the city Plato imagined (Berón 2026-11-29: «quiero que se explique el libro de la República… entraremos
 * en la mente de Platón y mostraremos como sería esa república que él describía… un nuevo tipo de microcosmos con su
 * mundo que siga las reglas de microcosmos… de momento solo se trata de crear a los humanos y las arquitecturas de la
 * ciudad»). Calípolis (República VII 527c, «la ciudad bella»), entered from the Academy's last step, inside his mind.
 *
 * What it is: ficción, Plato's design in the Republic; what it is made of: real, the architecture of a Greek city of the
 * 4th c. a. C. (a Hippodamian grid like Piraeus, Olynthus's courtyard houses, a stoa, a temple, a gymnasium). Each
 * building and each rule with the passage it comes from. The flora and the fauna (the herds, the dogs) are phase 2.
 *
 * Metres, real, on the plan: x to the east, z to the south. The south gate opens on the fields; the guardians' camp and
 * the rulers' house are to the north, like an acropolis («donde mejor puedan contener a los de dentro y rechazar a los de
 * fuera», III 415d–e).
 */
import type { Procedure, RetoKind, Reward } from "@modules/sanctuary-one/data/retos";
import type { PasoHistoria } from "../domain/historia";
import type { Tramo } from "../domain/vida";
import { g, room, thing, W, colonnade, type Cosa, type Edificio, type Fuente, type Lugar, type Persona, type Realidad, type Sala } from "./academia";
import type { MicroDatos } from "./tipos";

const R = (passage: string): string => `Platón, República ${passage}`;
const F = (source: string, reality: Realidad = "ficcion"): Fuente => ({ source, reality });
const ARQ = {
  hipodamo: "Aristóteles, Política II 8 y VII 11 (Hipódamo de Mileto y la ciudad en cuadrícula); el Pireo y Olinto, s. V–IV a. C.",
  olinto: "Cahill, N., Household and City Organization at Olynthus (2002): casas de patio",
  stoa: "Camp, J. M., The Athenian Agora (1986): la stoa, pórtico abierto al ágora",
  templo: "Templo próstilo dórico (como el Museo de la Academia); Vitruvio III–IV",
  palestra: "Vitruvio, De architectura V.11; la palestra de la Academia (data/academia.ts)",
  muralla: "Murallas de sillares del s. IV a. C. (Mesene, Atenas); su trazado aquí: supuesto",
} as const;

/** The district's half side (300 × 300 m, the microcosm's rule). */
const HALF = 150;

// --- The city wall, with its gate to the fields -----------------------------------------------------------------------
const MURO = { x0: -140, x1: 140, z0: -140, z1: 110, h: 6, t: 1.5, gate: { from: -7, to: 7 } };
const MUROS = [
  W("x", MURO.z1, MURO.x0, MURO.x1, MURO.h, [MURO.gate], MURO.t),
  W("x", MURO.z0, MURO.x0, MURO.x1, MURO.h, undefined, MURO.t),
  W("z", MURO.x0, MURO.z0, MURO.z1, MURO.h, undefined, MURO.t),
  W("z", MURO.x1, MURO.z0, MURO.z1, MURO.h, undefined, MURO.t),
];

/** A plain rectangular building: its four walls (with their doors), rooms and things. */
type Puerta = { readonly side: "x0" | "x1" | "z0" | "z1"; readonly from: number; readonly to: number };
export function casaRect(o: Omit<Edificio, "walls"> & { readonly door: Puerta | readonly Puerta[]; readonly inner?: Edificio["walls"] }): Edificio {
  const h = o.wallH;
  const doors: readonly Puerta[] = Array.isArray(o.door) ? o.door : [o.door as Puerta];
  const gap = (side: Puerta["side"]) => {
    const gs = doors.filter((d) => d.side === side).map((d) => g(d.from, d.to));
    return gs.length ? gs : undefined;
  };
  const { door: _door, inner, ...rest } = o;
  return {
    ...rest,
    walls: [W("x", o.z0, o.x0, o.x1, h, gap("z0")), W("x", o.z1, o.x0, o.x1, h, gap("z1")), W("z", o.x0, o.z0, o.z1, h, gap("x0")), W("z", o.x1, o.z0, o.z1, h, gap("x1")), ...(inner ?? [])],
  };
}

// --- The guardians' camp: their common dormitories, the common mess and the armoury (III 415d–417b) -------------------
const CUARTEL: Edificio = casaRect({
  id: "cuartel",
  label: "Campamento de los guardianes",
  x0: -120,
  x1: -70,
  z0: -120,
  z1: -80,
  floor: 0.2,
  wallH: 4.5,
  color: 0xd8ccb0,
  painted: true,
  fuente: F(`${R("III 415d–417b (viven juntos en un campamento, sin casa ni almacén que no pueda abrir quien quiera; comen juntos como soldados)")}. La planta: supuesto, con salas de cuartel griego`),
  door: [{ side: "z1", from: -106, to: -104 }, { side: "z1", from: -81, to: -79 }],
  inner: [W("x", -100, -120, -70, 4.5, [g(-106, -104), g(-81, -79)]), W("z", -90, -100, -80, 4.5), W("z", -95, -120, -100, 4.5)],
  rooms: [
    room("cuartel-dormitorio", "Dormitorio común (oeste)", -120, -95, -120, -100),
    room("cuartel-dormitorio-2", "Dormitorio común (este)", -95, -70, -120, -100),
    room("cuartel-syssition", "Mesa común (syssition)", -120, -90, -100, -80),
    room("cuartel-armeria", "Armería", -90, -70, -100, -80),
  ],
  things: [
    ...Array.from({ length: 8 }, (_, i) => thing(`cama-o-${i}`, "Lecho de campaña", "cama", -118 + (i % 4) * 6, -117 + Math.floor(i / 4) * 12, 0.9, 2, 0.4)),
    ...Array.from({ length: 8 }, (_, i) => thing(`cama-e-${i}`, "Lecho de campaña", "cama", -93 + (i % 4) * 6, -117 + Math.floor(i / 4) * 12, 0.9, 2, 0.4)),
    thing("mesa-comun-1", "Mesa larga de la comida común", "mesa", -113, -92, 10, 1.2, 0.8),
    thing("mesa-comun-2", "Mesa larga de la comida común", "mesa", -113, -87, 10, 1.2, 0.8),
    thing("bancos-comun-1", "Banco corrido", "banco", -113, -93.4, 10, 0.5, 0.45, { solid: false }),
    thing("bancos-comun-2", "Banco corrido", "banco", -113, -85.6, 10, 0.5, 0.45, { solid: false }),
    thing("hogar-comun", "Hogar de la cocina común", "hogar", -94, -98.6, 2, 1, 0.6),
    thing("tinajas-comun", "Tinajas: cebada, aceite, vino (lo que dan los labradores)", "anforas", -118, -98.6, 3, 1.2, 1.2),
    thing("lanzas", "Lanzas y escudos (hoplon)", "estante", -71, -90, 0.6, 16, 2),
    thing("armaduras", "Corazas y grebas", "estante", -89, -96, 0.6, 6, 1.8),
  ],
});

// --- The gymnasium: men and women train together (V 452a–457b) --------------------------------------------------------
const GIMNASIO: Edificio = {
  id: "gimnasio",
  label: "Gimnasio (de hombres y mujeres)",
  x0: -50,
  x1: -10,
  z0: -130,
  z1: -90,
  floor: 0.2,
  wallH: 5,
  color: 0xe6dcc8,
  painted: true,
  fuente: F(`${R("V 452a–457b (las mujeres guardianas reciben la misma gimnasia y música, en el mismo gimnasio)")}. El edificio: ${ARQ.palestra}`),
  walls: [
    W("x", -130, -50, -10, 5),
    W("x", -90, -50, -10, 5, [g(-32, -28)]),
    W("z", -50, -130, -90, 5),
    W("z", -10, -130, -90, 5),
    W("x", -124, -50, -16, 5, [g(-32, -28)]),
    W("z", -16, -124, -90, 5, [g(-108, -104)]),
  ],
  rooms: [
    room("gimnasio-vestuario", "Vestuario y sala del aceite", -50, -10, -130, -124),
    room("gimnasio-banos", "Baños", -16, -10, -124, -90),
    room("gimnasio-portico", "Pórtico", -50, -16, -124, -90),
  ],
  courts: [room("gimnasio-patio", "Patio de arena", -44, -22, -118, -96)],
  columns: [...colonnade(-44, -118, -22, -118, 8, 0.55, 4.6), ...colonnade(-44, -96, -22, -96, 8, 0.55, 4.6), ...colonnade(-44, -115.25, -44, -98.75, 6, 0.55, 4.6), ...colonnade(-22, -115.25, -22, -98.75, 6, 0.55, 4.6)],
  things: [
    thing("gim-bancos", "Bancos del vestuario", "banco", -30, -129, 20, 0.5, 0.45),
    thing("gim-aceite", "Ánforas de aceite", "anforas", -46, -128.6, 3, 1, 0.9),
    thing("gim-foso", "Foso de arena (la lucha)", "foso", -33, -107, 6, 4, 0.05, { solid: false }),
    thing("gim-pila-1", "Pila para lavarse", "pila", -11, -112, 1, 1, 0.9),
    thing("gim-pila-2", "Pila para lavarse", "pila", -11, -100, 1, 1, 0.9),
    thing("gim-pesas", "Pesas de salto, discos y jabalinas", "estante", -49.2, -108, 1, 8, 1.6),
  ],
};

// --- The music school: lyre and kithara, the Dorian and Phrygian modes, the poets' stories (II 376e–III 403c) -----------
const MUSICA: Edificio = casaRect({
  id: "musica",
  label: "Escuela de música y letras",
  x0: 0,
  x1: 24,
  z0: -125,
  z1: -100,
  floor: 0.2,
  wallH: 5,
  color: 0xf0e6d0,
  painted: true,
  fuente: F(`${R("II 376e–III 403c (música para el alma; lira, cítara y siringa, no el aulós; los modos dorio y frigio)")}. El aula: como las escuelas de los vasos áticos (copa de Duris, ~485 a. C.), supuesto`),
  door: { side: "z1", from: 11, to: 13 },
  rooms: [room("musica", "Escuela de música", 0, 24, -125, -100)],
  things: [
    ...Array.from({ length: 4 }, (_, i) => thing(`musica-banco-${i}`, "Banco de los alumnos", "banco", 12, -116 + i * 3.5, 14, 0.5, 0.45, { solid: false })),
    thing("musica-silla", "Silla del maestro (klismos)", "silla", 12, -122.5, 0.6, 0.6, 0.9, { solid: false }),
    thing("liras", "Liras y cítaras colgadas", "estante", 1, -112, 0.4, 12, 1.8),
    thing("musica-rollos", "Rollos de Homero y Hesíodo, los que se pueden contar", "rollos", 23, -112, 0.5, 6, 2),
  ],
});

// --- The rulers' house: their studies (arithmetic, geometry, astronomy, harmony, dialectic) and the council -------------
const CONSEJO: Edificio = casaRect({
  id: "consejo",
  label: "Casa de los gobernantes (estudio y consejo)",
  x0: 40,
  x1: 80,
  z0: -130,
  z1: -100,
  floor: 0.6,
  wallH: 5.5,
  color: 0xf2ede2,
  painted: true,
  stairs: [{ side: "z1", from: 46, to: 54 }],
  fuente: F(`${R("V 473c–d (los filósofos gobiernan); VII 521c–541b (sus estudios y edades)")}. El edificio, como un bouleuterion con biblioteca: supuesto`),
  door: { side: "z1", from: 49, to: 51 },
  inner: [W("z", 60, -130, -100, 5.5, [g(-116, -114)])],
  rooms: [room("consejo-sala", "Sala del consejo y de la dialéctica", 40, 60, -130, -100), room("consejo-biblioteca", "Biblioteca y sala de estudio", 60, 80, -130, -100)],
  things: [
    ...Array.from({ length: 7 }, (_, i) => {
      const a = Math.PI + Math.PI * (i / 6);
      return thing(`consejo-banco-${i}`, "Banco del consejo", "banco", 50 + Math.cos(a) * 6, -118 + Math.sin(a) * -6, 2.6, 0.6, 0.45, { rot: -a + Math.PI / 2, solid: false });
    }),
    thing("consejo-ley", "Tablas de las leyes", "estela", 50, -129, 1.4, 0.4, 2),
    thing("biblio-rollos-1", "Rollos: aritmética y geometría", "rollos", 66, -129.2, 4, 0.5, 2.1),
    thing("biblio-rollos-2", "Rollos: astronomía y armonía", "rollos", 74, -129.2, 4, 0.5, 2.1),
    thing("biblio-mesa-1", "Mesa con tablillas de cálculo", "mesa", 66, -118, 2.4, 1, 0.8),
    thing("biblio-mesa-2", "Mesa con el monocordio (las razones de la armonía)", "mesa", 74, -118, 2.4, 1, 0.8),
    thing("biblio-esfera", "Esfera de los astros", "basa", 70, -108, 1, 1, 1.2),
  ],
});

// --- The common nursery, «in a quarter of its own» (V 460c–d) -----------------------------------------------------------
const CRIANZA: Edificio = casaRect({
  id: "crianza",
  label: "Crianza común (el redil de los niños)",
  x0: 95,
  x1: 135,
  z0: -70,
  z1: -30,
  floor: 0.2,
  wallH: 4,
  color: 0xe9dcc4,
  painted: true,
  fuente: F(`${R("V 460c–d (los hijos de los guardianes, criados en común por nodrizas en una parte aparte de la ciudad; las madres dan el pecho sin saber a quién)")}. La planta, una casa de patio grande: supuesto (${ARQ.olinto})`),
  door: { side: "x0", from: -45, to: -41 },
  inner: [W("x", -55, 95, 135, 4, [g(104, 106), g(124, 126)]), W("z", 115, -55, -30, 4, [g(-44, -40)])],
  rooms: [room("crianza-cunas", "Sala de las cunas", 95, 135, -70, -55), room("crianza-lactancia", "Sala de las nodrizas", 95, 115, -55, -30)],
  courts: [room("crianza-patio", "Patio de juegos", 115, 135, -55, -30)],
  things: [
    ...Array.from({ length: 12 }, (_, i) => thing(`cuna-${i}`, "Cuna", "cama", 98 + (i % 6) * 6.5, -66 + Math.floor(i / 6) * 6, 0.6, 1, 0.5)),
    thing("lact-sillas", "Sillas de las nodrizas", "banco", 105, -32, 16, 0.6, 0.45, { solid: false }),
    thing("lact-hogar", "Hogar (el agua tibia)", "hogar", 112, -53.8, 1.4, 0.8, 0.5),
    thing("lact-vasos", "Biberones de barro (guttus) y cuencos", "mesa", 100, -50, 2, 0.8, 0.8),
    thing("patio-juegos", "Tabas, aros y trompos", "arca", 125, -35, 1.6, 1, 0.5),
    thing("patio-pila", "Pila de agua", "pila", 132, -52, 1, 1, 0.8),
  ],
});

// --- The cave (VII 514a–517a): inside his mind, built ------------------------------------------------------------------
const CUEVA: Edificio = {
  id: "cueva",
  label: "La caverna",
  x0: -138,
  x1: -112,
  z0: -40,
  z1: 6,
  floor: 0,
  wallH: 6,
  color: 0x5a5046,
  fuente: F(`${R("VII 514a–517a (la alegoría: presos atados mirando al fondo, un muro bajo, un fuego, figuras que pasan, la subida a la luz)")}. Construida: ficción`),
  walls: [
    W("x", -40, -138, -112, 6, undefined, 1.2),
    W("x", 6, -138, -112, 6, [g(-127, -123)], 1.2),
    W("z", -138, -40, 6, 6, undefined, 1.2),
    W("z", -112, -40, 6, 6, undefined, 1.2),
    // The low wall the figures are carried behind (like a puppeteers' screen), and the cave's narrowing to the way out.
    W("x", -24, -138, -112, 1.2, [g(-116, -113)], 0.4),
    W("x", -8, -138, -112, 6, [g(-127, -123)], 1.2),
  ],
  rooms: [room("cueva-fondo", "El fondo de la cueva (las sombras)", -138, -112, -40, -24), room("cueva-fuego", "El fuego y el muro bajo", -138, -112, -24, -8), room("cueva-salida", "La subida a la luz", -138, -112, -8, 6)],
  things: [
    thing("cueva-presos", "Banco de los presos, atados del cuello y las piernas", "banco", -125, -34, 18, 0.6, 0.45, { solid: false }),
    thing("cueva-hogar", "El fuego", "hogar", -125, -14, 3, 1.4, 0.6),
    thing("cueva-figura-1", "Figura de un caballo, llevada sobre el muro", "estatua", -130, -22.5, 0.5, 0.5, 1.6),
    thing("cueva-figura-2", "Figura de un hombre, llevada sobre el muro", "estatua", -120, -22.5, 0.5, 0.5, 1.6),
    thing("cueva-antorcha", "Antorcha", "lampadario", -114, -6, 0.3, 0.3, 1.6),
  ],
};

// --- The agora: the stoa, the market (II 371b–d), the fountain; the temple of Apollo (IV 427b) ----------------------
const STOA: Edificio = {
  id: "stoa",
  label: "Stoa del ágora",
  x0: -35,
  x1: 35,
  z0: -28,
  z1: -15,
  floor: 0.4,
  wallH: 6,
  color: 0xefe8da,
  painted: true,
  stairs: [{ side: "z1", from: -35, to: 35 }],
  fuente: F(`${ARQ.stoa}. ${R("II 371b–d (el mercado y la moneda)")}`, "real"),
  walls: [W("x", -28, -35, 35, 6), W("z", -35, -28, -15, 6), W("z", 35, -28, -15, 6)],
  rooms: [room("stoa", "Stoa (pórtico)", -35, 35, -28, -15)],
  columns: colonnade(-33, -15.6, 33, -15.6, 16, 0.7, 5.6),
  things: [thing("stoa-banco", "Banco de la stoa", "banco", 0, -27.2, 60, 0.6, 0.45, { solid: false }), thing("stoa-pesas", "Pesos y medidas oficiales", "estante", -30, -27.4, 4, 0.5, 1.6)],
};

const TEMPLO: Edificio = {
  id: "templo",
  label: "Templo de Apolo",
  x0: 48,
  x1: 64,
  z0: -8,
  z1: 14,
  floor: 1,
  wallH: 7,
  color: 0xf4f0e6,
  painted: true,
  stairs: [{ side: "x0", from: -6, to: 12 }],
  fuente: F(`${R("IV 427b–c (de los templos y los cultos decide Apolo de Delfos)")}. ${ARQ.templo}`),
  walls: [W("z", 52, -8, 14, 7, [g(1, 5)]), W("z", 64, -8, 14, 7), W("x", -8, 52, 64, 7), W("x", 14, 52, 64, 7)],
  rooms: [room("templo", "Cella de Apolo", 52, 64, -8, 14), room("templo-pronaos", "Pórtico del templo", 48, 52, -8, 14)],
  columns: [{ x: 48.8, z: -4, d: 0.8, h: 6.6 }, { x: 48.8, z: 2, d: 0.8, h: 6.6 }, { x: 48.8, z: 8, d: 0.8, h: 6.6 }],
  things: [thing("apolo", "Estatua de Apolo con la lira", "estatua", 62, 3, 1, 1, 3.2, { rot: -Math.PI / 2 }), thing("templo-lampara", "Lampadario", "lampadario", 54, -6, 0.3, 0.3, 1.4)],
};

// --- The producers: their workshops (II 370c–d) and two courtyard houses (they keep house and property, III 417a) ------
const OFICIOS = [
  { id: "herreria", label: "Herrería", kinds: [["hogar", "Fragua", 1.6, 1.2, 0.9], ["arca", "Yunque", 0.6, 0.5, 0.8], ["pila", "Pila de templar", 1, 0.8, 0.7]] },
  { id: "alfareria", label: "Alfarería", kinds: [["molino", "Torno de alfarero", 0.9, 0.9, 0.6], ["hogar", "Horno", 2, 2, 1.6], ["anforas", "Vasijas secándose", 4, 1, 0.9]] },
  { id: "telar", label: "Taller de tejer", kinds: [["telar", "Telar vertical", 2, 0.4, 2], ["telar", "Telar vertical", 2, 0.4, 2], ["arca", "Cestos de lana", 1.4, 0.8, 0.6]] },
  { id: "zapateria", label: "Zapatería", kinds: [["mesa", "Mesa del zapatero, con hormas", 1.6, 0.8, 0.75], ["banco", "Banqueta", 1, 0.4, 0.45], ["estante", "Cueros y sandalias", 0.4, 3, 1.8]] },
  { id: "carpinteria", label: "Carpintería", kinds: [["mesa", "Banco de carpintero", 2.4, 0.9, 0.85], ["estante", "Sierras, azuelas y barrenas", 0.4, 3, 1.8], ["arca", "Tablones", 3, 1, 0.5]] },
] as const;
const TALLERES: Edificio = casaRect({
  id: "talleres",
  label: "Calle de los talleres",
  x0: -90,
  x1: -20,
  z0: 50,
  z1: 75,
  floor: 0.15,
  wallH: 4,
  color: 0xd6c4a2,
  fuente: F(`${R("II 370c–d (carpinteros, herreros y muchos artesanos así)")}. Talleres en fila, como los del Cerámico y del ágora de Atenas: real (Camp 1986); su disposición aquí: supuesto`),
  door: OFICIOS.map((_, i) => ({ side: "z0" as const, from: -84 + i * 14, to: -82 + i * 14 })),
  inner: [-76, -62, -48, -34].map((x) => W("z", x, 50, 75, 4)),
  rooms: OFICIOS.map((o, i) => room(`talleres-${o.id}`, o.label, -90 + i * 14, -76 + i * 14, 50, 75)),
  things: OFICIOS.flatMap((o, i) => o.kinds.map(([kind, label, w, d, h], k) => thing(`${o.id}-${k}`, label, kind, -86 + i * 14 + k * 3.4, 66 + (k % 2) * 4, w, d, h))),
});

function casaPatio(id: string, label: string, x0: number, who: string): Edificio {
  const z0 = 50;
  return casaRect({
    id,
    label,
    x0,
    x1: x0 + 18,
    z0,
    z1: z0 + 18,
    floor: 0.15,
    wallH: 4,
    color: 0xd9c7a6,
    painted: true,
    fuente: F(`${ARQ.olinto}. ${R("III 417a y IV 419a (los productores tienen casa, tierras y familia)")}`, "supuesto"),
    door: { side: "z0", from: x0 + 8, to: x0 + 10 },
    inner: [W("x", z0 + 9, x0, x0 + 18, 4, [g(x0 + 4, x0 + 6), g(x0 + 13, x0 + 15)]), W("z", x0 + 9, z0 + 9, z0 + 18, 4)],
    rooms: [room(`${id}-cocina`, `Cocina de ${who}`, x0, x0 + 9, z0 + 9, z0 + 18), room(`${id}-dormitorio`, `Dormitorio de ${who}`, x0 + 9, x0 + 18, z0 + 9, z0 + 18)],
    courts: [room(`${id}-patio`, `Patio de ${who}`, x0, x0 + 18, z0, z0 + 9)],
    things: [
      thing(`${id}-hogar`, "Hogar", "hogar", x0 + 4.5, z0 + 17.2, 1.6, 1, 0.5),
      thing(`${id}-molino`, "Molino de mano", "molino", x0 + 2, z0 + 13, 0.8, 0.5, 0.5),
      thing(`${id}-mesa`, "Mesa", "mesa", x0 + 6, z0 + 12.5, 1.2, 1.6, 0.8),
      thing(`${id}-cama-1`, "Cama", "cama", x0 + 11, z0 + 15, 1, 2, 0.5),
      thing(`${id}-cama-2`, "Cama", "cama", x0 + 16, z0 + 15, 1, 2, 0.5),
      thing(`${id}-pozo`, "Boca de la cisterna", "pozo", x0 + 3, z0 + 6, 0.9, 0.9, 0.7),
      thing(`${id}-tinajas`, "Tinajas", "anforas", x0 + 3, z0 + 2, 3, 1, 1.1),
    ],
  });
}

const EDIFICIOS: readonly Edificio[] = [CUARTEL, GIMNASIO, MUSICA, CONSEJO, CRIANZA, CUEVA, STOA, TEMPLO, TALLERES, casaPatio("casa-labrador", "Casa de una familia de labradores", 20, "los labradores"), casaPatio("casa-artesano", "Casa de una familia de artesanos", 45, "los artesanos")];

const LUGARES_ABIERTOS: readonly (Sala & { readonly ground: number; readonly fuente: Fuente })[] = [
  { ...room("agora", "Ágora", -40, 40, -15, 40), ground: 0xd8ccb0, fuente: F(`${ARQ.hipodamo}; ${R("II 371b–d")}`, "real") },
  { ...room("avenida", "Avenida de la puerta", -7, 7, 40, 110), ground: 0xcdbb94, fuente: F(ARQ.hipodamo, "real") },
  { ...room("calle-norte", "Calle de los guardianes", -60, 100, -75, -62), ground: 0xcdbb94, fuente: F(ARQ.hipodamo, "real") },
  { ...room("campos", "Campos de cereal", -140, -15, 113, 150), ground: 0x9c9a5a, fuente: F(R("II 369d–370e (los labradores)")) },
  { ...room("redil", "Redil de las manadas", 30, 70, 118, 142), ground: 0x8f8a5a, fuente: F(`${R("II 370d–e (vaqueros y pastores: bueyes para arar, lana y cuero)")}. Los animales: fase 2`) },
];

const ALTARES: readonly (Cosa & { readonly fuente: Fuente; readonly fire?: boolean })[] = [
  { ...thing("altar-apolo", "Altar de Apolo", "altar", 42, -6, 2.4, 1.4, 1.2), fire: true, fuente: F(R("IV 427b–c")) },
  { ...thing("altar-hestia", "Altar de Hestia en el ágora (el hogar de la ciudad)", "altar", -32, -6, 1.6, 1.2, 1), fuente: F("El hogar común de las ciudades griegas (Hestia del pritaneo): real; aquí: supuesto", "supuesto") },
];

const AGUAS = [{ ...room("fuente-agora", "Fuente del ágora", 22, 26, 20, 22), depth: 0.7, basin: true, fuente: F("Las fuentes públicas del ágora (la Fuente Sudeste de Atenas, s. VI a. C.): real; aquí: supuesto", "supuesto") }];

const COSAS_FUERA: readonly Cosa[] = [
  // The market: stalls in the agora (II 371c–d: the shopkeepers in the market).
  ...Array.from({ length: 8 }, (_, i) => thing(`puesto-${i}`, ["Puesto de cereal", "Puesto de aceite", "Puesto de vasijas", "Puesto de telas", "Puesto de sandalias", "Puesto de pescado seco", "Puesto de higos y queso", "Cambista (la moneda)"][i]!, "mesa", -32 + (i % 4) * 7, 14 + Math.floor(i / 4) * 7, 2.4, 1, 0.9)),
  // The guardians' watch at the gate.
  thing("garita-o", "Torre de la puerta", "basa", -10, 106, 3, 3, 8),
  thing("garita-e", "Torre de la puerta", "basa", 10, 106, 3, 3, 8),
  // The redil's fence and trough (the herds are phase 2).
  ...Array.from({ length: 14 }, (_, i) => (i < 7 ? thing(`valla-n-${i}`, "Valla del redil", "poste", 30 + i * 6.6, 118, 0.2, 0.2, 1.2) : thing(`valla-s-${i}`, "Valla del redil", "poste", 30 + (i - 7) * 6.6, 142, 0.2, 0.2, 1.2))),
  thing("redil-pila", "Abrevadero", "pila", 50, 128, 3, 1, 0.6),
  thing("redil-choza", "Choza del pastor", "estante", 66, 138, 3, 2, 2.2),
  // The rulers' lessons outside: the gnomon and the sand to draw figures (astronomy and geometry, VII 526c–527c).
  thing("gnomon-consejo", "Gnomon", "gnomon", 62, -92, 0.12, 0.12, 1.5),
  thing("arena-consejo", "Arena para las figuras", "foso", 50, -92, 3, 2, 0.04, { solid: false }),
  thing("herma-puerta", "Herma de la puerta", "herma", -9, 100, 0.4, 0.4, 1.6),
  // The fields: furrows (bancales) of barley and wheat.
  ...Array.from({ length: 6 }, (_, i) => thing(`surco-${i}`, "Bancal de cebada y trigo", "bancal", -120 + i * 18, 132, 14, 22, 0.25, { solid: false })),
];

/** A few trees (more, and the city's own, are phase 2): the planes Cimon planted in the agora of Athens. */
function trees() {
  const out: { kind: "platano" | "olivo"; x: number; z: number; s: number }[] = [];
  for (const x of [-36, -18, 18, 36]) out.push({ kind: "platano", x, z: 36, s: 0.8 });
  for (let i = 0; i < 6; i++) out.push({ kind: "olivo", x: -130 + i * 20, z: 116, s: 0.9 });
  return out;
}

// --- Where people go: two regions, the city and the fields beyond the gate --------------------------------------------
const N = [[0, 40], [40, 32], [40, -68]] as const;
const NO = [[0, 40], [-40, 32], [-40, -68]] as const;
const LUGARES: readonly Lugar[] = [
  { id: "ciudad", x: 128, z: 95, r: 3, region: "ciudad", path: [[100, 95], [128, 95]] },
  { id: "puerta", x: 0, z: 104, r: 4, region: "ciudad", path: [[0, 104]] },
  { id: "guardia-puerta", x: 0, z: 100, r: 5, region: "ciudad", path: [[0, 100]] },
  { id: "agora", x: 0, z: 10, r: 18, region: "ciudad", path: [[0, 40], [0, 10]] },
  { id: "mercado", x: -20, z: 21, r: 6, region: "ciudad", path: [[0, 40], [-20, 21]] },
  { id: "fuente-agora", x: 24, z: 18.8, r: 1.2, region: "ciudad", path: [[0, 40], [18, 17], [24, 18.8]] },
  { id: "stoa", x: 2, z: -21, r: 10, region: "ciudad", path: [[0, 40], [2, -10], [2, -21]] },
  { id: "templo", x: 57, z: 3, r: 2, region: "ciudad", path: [[0, 40], [40, 3], [47, 3], [53, 3], [57, 3]] },
  { id: "cuartel-syssition", x: -105, z: -90, r: 3, region: "ciudad", path: [...NO, [-105, -68], [-105, -79], [-105, -90]] },
  { id: "cuartel-dormitorio", x: -110, z: -110, r: 3, region: "ciudad", path: [...NO, [-105, -68], [-105, -79], [-105, -99], [-110, -110]] },
  { id: "cuartel-dormitorio-2", x: -84, z: -110, r: 3, region: "ciudad", path: [...NO, [-80, -68], [-80, -79], [-80, -99], [-80, -102], [-84, -103.5], [-84, -110]] },
  { id: "cuartel-armeria", x: -80, z: -90, r: 2, region: "ciudad", path: [...NO, [-80, -68], [-80, -79], [-80, -90]] },
  { id: "gimnasio-patio", x: -33, z: -107, r: 5, region: "ciudad", path: [...NO, [-31.6, -68], [-31.6, -89], [-31.6, -97], [-33, -107]] },
  { id: "gimnasio-banos", x: -13, z: -106, r: 1, region: "ciudad", path: [...NO, [-31.6, -68], [-31.6, -89], [-31.6, -93], [-19, -93], [-19, -106], [-13, -106]] },
  { id: "musica", x: 12, z: -114, r: 4, region: "ciudad", path: [...N, [12, -68], [12, -99], [12, -114]] },
  { id: "consejo-sala", x: 50, z: -118, r: 3, region: "ciudad", path: [...N, [50, -68], [50, -99], [50, -112]] },
  { id: "consejo-biblioteca", x: 70, z: -118, r: 3, region: "ciudad", path: [...N, [50, -68], [50, -99], [50, -115], [60, -115], [70, -118]] },
  { id: "consejo-patio", x: 56, z: -90, r: 3, region: "ciudad", path: [...N, [56, -80], [56, -90]] },
  { id: "crianza-lactancia", x: 103, z: -43, r: 3, region: "ciudad", path: [[0, 40], [40, 32], [75, 25], [90, -43], [94, -43], [103, -43]] },
  { id: "crianza-cunas", x: 112, z: -62, r: 5, region: "ciudad", path: [[0, 40], [40, 32], [75, 25], [90, -43], [94, -43], [105, -50], [105, -56], [112, -62]] },
  { id: "crianza-patio", x: 125, z: -42, r: 5, region: "ciudad", path: [[0, 40], [40, 32], [75, 25], [90, -43], [94, -43], [112, -42], [118, -42], [125, -42]] },
  { id: "cueva-salida", x: -125, z: 0, r: 2, region: "ciudad", path: [[0, 40], [-40, 32], [-125, 14], [-125, 7], [-125, 0]] },
  { id: "cueva-fuego", x: -120, z: -15, r: 2, region: "ciudad", path: [[0, 40], [-40, 32], [-125, 14], [-125, 7], [-125, -8], [-120, -15]] },
  { id: "cueva-fondo", x: -125, z: -33, r: 2, region: "ciudad", path: [[0, 40], [-40, 32], [-125, 14], [-125, 7], [-125, -8], [-114.5, -18], [-114.5, -26], [-125, -33]] },
  ...OFICIOS.map((o, i): Lugar => ({ id: `talleres-${o.id}`, x: -83 + i * 14, z: 62, r: 2, region: "ciudad", path: [[0, 40], [-83 + i * 14, 45], [-83 + i * 14, 51], [-83 + i * 14, 62]] })),
  ...(["casa-labrador", "casa-artesano"] as const).flatMap((id, k): Lugar[] => {
    const x0 = k ? 45 : 20;
    const door: [number, number][] = [[0, 40], [x0 + 9, 45], [x0 + 9, 51]];
    return [
      { id: `${id}-patio`, x: x0 + 9, z: 55, r: 2, region: "ciudad", path: [...door, [x0 + 9, 55]] },
      { id: `${id}-cocina`, x: x0 + 5, z: 63, r: 1.5, region: "ciudad", path: [...door, [x0 + 5, 55], [x0 + 5, 63]] },
      { id: `${id}-dormitorio`, x: x0 + 14, z: 62, r: 1.5, region: "ciudad", path: [...door, [x0 + 14, 55], [x0 + 14, 62]] },
    ];
  }),
  { id: "campos", x: -70, z: 132, r: 30, region: "campo", path: [[-20, 124], [-70, 132]] },
  { id: "redil", x: 50, z: 130, r: 8, region: "campo", path: [[20, 124], [32, 130], [50, 130]] },
  { id: "carro", x: 5, z: 140, r: 2, region: "campo", path: [[5, 140]] },
];
const HUBS: Readonly<Record<string, readonly [number, number]>> = { ciudad: [0, 100], campo: [0, 122] };
const ENTRE = { "ciudad>campo": [[0, 100], [0, 122]] } as const;

// --- The people: Plato with her; the Republic's speakers as its people (ficción); the three classes -------------------
const PERSONAS: readonly Persona[] = [
  { id: "platon", name: "Platón", papel: "maestro", age: 52, robe: 0xe9e2d0, hair: 0x9a9088, beard: true, fuente: F("Platón hacia 375 a. C., cuando escribe la República (nació en 428/427): real", "real") },
  { id: "socrates", name: "Sócrates", papel: "gobernante", age: 60, robe: 0xc8bea8, hair: 0xb8b0a4, beard: true, fuente: F("Quien habla en la República; aquí, gobernante filósofo de la ciudad que describe: ficción") },
  { id: "glaucon", name: "Glaucón", papel: "guardian", age: 22, robe: 0x8a3a2a, hair: 0x3a2a1e, beard: true, fuente: F("Hermano de Platón, interlocutor de la República; aquí, guardián: ficción") },
  { id: "adimanto", name: "Adimanto", papel: "guardian", age: 26, robe: 0x6a4a3a, hair: 0x2e2219, beard: true, fuente: F("Hermano de Platón, interlocutor de la República; aquí, guardián: ficción") },
  { id: "hipareta", name: "Hipareta", papel: "guardian", age: 24, feminine: true, robe: 0x7a3a3a, hair: 0x2a1e14, fuente: F(`Una guardiana (${R("V 456a–b")}); su nombre: ficción`) },
  { id: "cefalo", name: "Céfalo", papel: "anciano", age: 75, robe: 0xa89878, hair: 0xe0dcd4, beard: true, fuente: F("Anciano de la República (I 328b–331d), meteco del Pireo; aquí, un productor anciano: ficción") },
  { id: "polemarco", name: "Polemarco", papel: "herrero", age: 40, robe: 0x5a4a3a, hair: 0x2a2018, beard: true, fuente: F("Hijo de Céfalo, interlocutor de la República; su familia tenía un taller de escudos (Lisias XII 19): aquí, herrero") },
  { id: "nodriza", name: "Una nodriza", papel: "nodriza", age: 34, feminine: true, robe: 0xb8a890, hair: 0x3a2a1e, fuente: F(R("V 460c–d (las nodrizas de la crianza común)")) },
  { id: "pastor", name: "El pastor", papel: "pastor", age: 45, robe: 0x7a6a4a, hair: 0x4a3a2a, beard: true, fuente: F(R("II 370d–e")) },
  { id: "carretero", name: "El boyero", papel: "carretero", age: 38, robe: 0x6a5a40, hair: 0x2a2018, beard: true, fuente: F("El carro de bueyes del campo al ágora: supuesto", "supuesto") },
];

/** Lines that live at the microcosm's pace (domain/vida.ts), each grown into one of the city's kinds of people. */
const FAMILIAS: MicroDatos["FAMILIAS"] = [
  { family: "Aristón", age: 52, robe: 0xe0d8c4, adulto: "gobernante" },
  { family: "Calícrates", age: 58, robe: 0xd8d0bc, adulto: "gobernante" },
  { family: "Lisandra", age: 30, robe: 0x8a4a3a, adulto: "guardian", feminine: true },
  { family: "Dexipo", age: 27, robe: 0x7a3a2a, adulto: "guardian" },
  { family: "Timarete", age: 21, robe: 0x9a5a4a, adulto: "guardian", feminine: true },
  { family: "Hegémon", age: 17, robe: 0x8a4a3a, adulto: "guardian" },
  { family: "Ctesias", age: 12, robe: 0xd0c4a8, adulto: "guardian" },
  { family: "Eumelo", age: 8, robe: 0xd4c8ae, adulto: "labrador" },
  { family: "Bión", age: 3, robe: 0xe4dcc8, adulto: "guardian" },
  { family: "Lampis", age: 1, robe: 0xe4dcc8, adulto: "artesano", feminine: true },
  { family: "Gorgias", age: 44, robe: 0x8e7e60, adulto: "labrador" },
  { family: "Eutiquia", age: 36, robe: 0x9e8a6a, adulto: "labrador", feminine: true },
  { family: "Mnesíloco", age: 39, robe: 0x7a6a4a, adulto: "alfarero" },
  { family: "Filina", age: 33, robe: 0xb0a080, adulto: "tejedor", feminine: true },
  { family: "Simón", age: 48, robe: 0x6a5a40, adulto: "zapatero" },
  { family: "Tecton", age: 35, robe: 0x7e6e50, adulto: "carpintero" },
  { family: "Dioniso", age: 41, robe: 0xa08a60, adulto: "comerciante" },
  { family: "Melisa", age: 29, robe: 0xc0b090, adulto: "nodriza", feminine: true },
  { family: "Nicias", age: 66, robe: 0xc8c0a8, adulto: "labrador" },
];

/**
 * Their days (the hours: supuesto). The guardians train, learn music, keep watch and eat together; the rulers study
 * and govern; the producers work, eat at home and buy in the market; the nurses never leave the babies (V 460c–d); the
 * children learn music, gymnastics and «through play» (VII 536e–537a).
 */
const T = (from: number, what: Tramo["what"], at: string): Tramo => ({ from, what, at });
const taller = (k: string): readonly Tramo[] => [T(0, "dormir", "ciudad"), T(6, "trabajar", `talleres-${k}`), T(12, "comer", "casa-artesano-cocina"), T(13, "trabajar", `talleres-${k}`), T(18, "comprar", "mercado"), T(19.5, "cenar", "casa-artesano-cocina"), T(21, "volver", "ciudad")];
const JORNADA: MicroDatos["JORNADA"] = {
  bebe: [T(0, "dormir", "crianza-cunas"), T(9, "aprender", "crianza-patio"), T(12, "dormir", "crianza-cunas"), T(16, "aprender", "crianza-patio"), T(19, "dormir", "crianza-cunas")],
  nino: [T(0, "dormir", "crianza-cunas"), T(7, "musica", "musica"), T(9, "entrenar", "gimnasio-patio"), T(12, "comer", "cuartel-syssition"), T(13, "aprender", "consejo-patio"), T(16, "pasear", "crianza-patio"), T(19, "dormir", "crianza-cunas")],
  joven: [T(0, "dormir", "cuartel-dormitorio-2"), T(6, "entrenar", "gimnasio-patio"), T(9, "musica", "musica"), T(11, "vigilar", "guardia-puerta"), T(12, "comer", "cuartel-syssition"), T(13, "entrenar", "gimnasio-patio"), T(16, "aprender", "consejo-patio"), T(19, "cenar", "cuartel-syssition"), T(21, "dormir", "cuartel-dormitorio-2")],
  guardian: [T(0, "dormir", "cuartel-dormitorio"), T(6, "entrenar", "gimnasio-patio"), T(8.5, "lavarse", "gimnasio-banos"), T(9, "musica", "musica"), T(11, "vigilar", "guardia-puerta"), T(12, "comer", "cuartel-syssition"), T(13, "vigilar", "guardia-puerta"), T(16, "trabajar", "cuartel-armeria"), T(17.5, "entrenar", "gimnasio-patio"), T(19, "cenar", "cuartel-syssition"), T(21, "dormir", "cuartel-dormitorio")],
  gobernante: [T(0, "dormir", "cuartel-dormitorio-2"), T(6, "entrenar", "gimnasio-patio"), T(7.5, "lavarse", "gimnasio-banos"), T(8, "gobernar", "consejo-sala"), T(12, "comer", "cuartel-syssition"), T(13.5, "estudiar", "consejo-biblioteca"), T(16, "ensenar", "consejo-patio"), T(18.5, "cenar", "cuartel-syssition"), T(21, "dormir", "cuartel-dormitorio-2")],
  labrador: [T(0, "dormir", "casa-labrador-dormitorio"), T(5, "trabajar", "campos"), T(12, "comer", "casa-labrador-cocina"), T(13, "trabajar", "campos"), T(18, "comprar", "mercado"), T(19, "cenar", "casa-labrador-cocina"), T(21, "dormir", "casa-labrador-dormitorio")],
  pastor: [T(0, "dormir", "ciudad"), T(5, "cuidar", "redil"), T(12, "comer", "redil"), T(13, "cuidar", "redil"), T(19, "volver", "ciudad")],
  herrero: taller("herreria"),
  artesano: taller("herreria"),
  alfarero: taller("alfareria"),
  tejedor: taller("telar"),
  zapatero: taller("zapateria"),
  carpintero: taller("carpinteria"),
  comerciante: [T(0, "dormir", "ciudad"), T(6, "trabajar", "mercado"), T(12, "comer", "stoa"), T(13, "trabajar", "mercado"), T(18, "pasear", "agora"), T(20, "volver", "ciudad")],
  nodriza: [T(0, "cuidar", "crianza-cunas"), T(6, "cuidar", "crianza-lactancia"), T(10, "cuidar", "crianza-patio"), T(13, "comer", "crianza-lactancia"), T(14, "cuidar", "crianza-cunas"), T(17, "cuidar", "crianza-patio"), T(20, "cuidar", "crianza-cunas")],
  anciano: [T(0, "dormir", "ciudad"), T(8, "pasear", "stoa"), T(11, "aprender", "agora"), T(13, "volver", "ciudad")],
  maestro: [T(0, "ensenar", "agora")],
  carretero: [T(0, "dormir", "ciudad"), T(5, "trabajar", "carro"), T(20, "volver", "ciudad")],
};

// --- The story: Plato shows her his city; she asks, he answers by doing (as in the Academy) -----------------------------
const p = (id: string, title: string, kind: RetoKind, reward: Reward, scenario: string, steps: readonly string[], wrong: readonly string[], source: string): Procedure => ({ id, title, kind, reward, scenario, steps, wrong, source, reality: "real" });

const RETOS: Readonly<Record<string, Procedure>> = {
  "rep-manadas": p("rep-manadas", "Pastores, rebaños y perros guardianes", "alimentar-animal", "compania", "En el redil, Platón cuenta por qué su ciudad necesita pastores y qué tienen que ver los perros con los guardianes", [
    "el labrador necesita bueyes para arar",
    "el tejedor y el zapatero, lana y cuero: hacen falta vaqueros y pastores",
    "el perro guarda el rebaño: manso con los suyos y bravo con los extraños",
    "distingue al amigo del enemigo porque lo conoce: es «amigo del saber»",
    "los guardianes de la ciudad serán como esos perros",
  ], ["los perros mandan sobre el pastor", "el pastor deja el rebaño solo de noche"], R("II 370d–e (pastores y vaqueros) y II 375a–376c (el perro de buena raza, filósofo)")),
  "rep-necesidades": p("rep-necesidades", "Cómo nace una ciudad", "trabajar", "comida", "En el mercado, Platón construye la ciudad desde sus necesidades, como en el libro II", [
    "nadie se basta a sí mismo: nos juntamos para ayudarnos",
    "lo primero: comida, casa y ropa",
    "un labrador, un albañil, un tejedor y un zapatero",
    "cada uno hace un solo oficio, el que mejor le va",
    "carpinteros y herreros para hacer arados y telares",
    "en el mercado se cambia lo que cada uno hace, con moneda",
  ], ["cada uno hace de todo para sí", "se prohíbe la moneda"], R("II 369b–371e")),
  "rep-metales": p("rep-metales", "El mito de los metales", "trabajar", "compania", "Junto al templo, Platón cuenta el relato que todos aprenden de niños: el «noble mito»", [
    "todos nacieron de la tierra, como hermanos",
    "el dios mezcló oro en los que pueden gobernar",
    "plata en los auxiliares, los guardianes",
    "hierro y bronce en labradores y artesanos",
    "si un hijo nace de otro metal, se le pone en su sitio, arriba o abajo",
    "así cuidan de la ciudad y de los demás como de hermanos",
  ], ["el oro pasa siempre de padres a hijos", "los de hierro mandan en la guerra"], R("III 414b–415d")),
  "rep-guardianes": p("rep-guardianes", "La vida de los guardianes", "cocinar", "comida", "En la mesa común del campamento, Platón explica cómo viven los que guardan la ciudad", [
    "viven en el campamento, sin casa propia ni puerta cerrada",
    "no tienen oro ni plata: el suyo lo llevan en el alma",
    "comen juntos en la mesa común, como soldados",
    "los demás les dan la comida justa, a cambio de guardarlos",
    "se busca la felicidad de toda la ciudad, no la de un grupo",
  ], ["cada guardián guarda su oro en casa", "comen aparte, cada uno en su casa"], R("III 416d–417b y IV 419a–421c")),
  "rep-musica": p("rep-musica", "La música y los poetas", "trabajar", "compania", "En la escuela de música, Platón toma la lira y explica qué se canta y qué no en su ciudad", [
    "música para el alma y gimnasia para el cuerpo",
    "solo historias que muestran a los dioses buenos y veraces",
    "los modos dorio y frigio: fuera los lastimeros y los blandos",
    "lira y cítara en la ciudad, la siringa para los pastores; fuera el aulós",
    "al poeta que lo imita todo se le despide con honores, ungido de mirra",
  ], ["se cantan los lamentos de Aquiles", "el aulós es el instrumento de los guardianes"], R("II 376e–III 403c")),
  "rep-gimnasio": p("rep-gimnasio", "Guardianes y guardianas", "ejercicio", "fuerza", "En el gimnasio entrenan juntos hombres y mujeres: Platón explica por qué", [
    "como las perras guardianas, ellas cazan y vigilan como ellos",
    "aprenden la misma música y la misma gimnasia",
    "entrenan en el mismo gimnasio, juntos",
    "lo ridículo cambia con la costumbre: lo útil es lo bello",
    "van juntos a la guerra y guardan la ciudad",
  ], ["las mujeres no pueden ser guardianas", "entrenan solo los más jóvenes"], R("V 451c–457b")),
  "rep-crianza": p("rep-crianza", "Los hijos de todos", "atender-paciente", "salud", "En la crianza común, Platón explica la parte más extraña de su ciudad", [
    "las mujeres y los hijos de los guardianes son comunes: nadie sabe cuál es el suyo",
    "las parejas se forman en fiestas, por un sorteo que preparan los gobernantes",
    "como el criador de perros y caballos, quiere que tengan hijos los mejores",
    "ellas de los {20|15|30} a los 40 años, ellos de los 25 a los 55",
    "los bebés vienen a esta crianza, en un barrio aparte, con nodrizas",
    "las madres dan el pecho sin saber a quién; las nodrizas velan de noche",
    "todos se llaman hermanos, padres e hijos según su edad",
  ], ["cada madre se lleva a su hijo a casa", "los niños se crían en el campamento con las armas"], R("V 457c–461e")),
  "rep-caverna": p("rep-caverna", "La caverna", "trabajar", "compania", "Dentro de la cueva, Platón te hace vivir su imagen más famosa", [
    "los presos miran la pared del fondo, atados desde niños",
    "detrás hay un muro bajo y un fuego; sobre el muro pasan figuras",
    "los presos creen que las sombras son las cosas de verdad",
    "suelta a uno y lo gira hacia el fuego: le duelen los ojos",
    "sube con él por la cuesta hasta la salida",
    "fuera, el sol: la idea del bien, que hace ver y da la vida",
    "hay que volver a bajar a ayudar a los demás, aunque cueste",
  ], ["las sombras son la verdad y no hay que salir", "el que sale se queda fuera para siempre"], R("VII 514a–521b")),
  "rep-filosofos": p("rep-filosofos", "Los reyes filósofos y la justicia", "trabajar", "compania", "En la casa de los gobernantes, Platón cuenta cómo se forma quien gobierna y qué es la justicia", [
    "gobiernan los filósofos, o los reyes que filosofen de verdad",
    "de los 20 a los 30 años: aritmética, geometría, astronomía y armonía",
    "de los 30 a los {35|40|25}: la dialéctica",
    "quince años de cargos y de guerra, para ganar experiencia",
    "desde los 50, por turnos, gobiernan como un deber y vuelven a estudiar",
    "la justicia: que cada uno haga lo suyo y no se meta en lo de los demás",
  ], ["gobierna el más rico", "gobiernan desde los 20 años"], R("V 473c–d; VII 535a–540c; IV 433a–b")),
};

const PREGUNTAS: Readonly<Record<string, readonly string[]>> = {
  "rep-manadas": ["¿Por qué hay pastores en tu ciudad?", "¿Y la lana y el cuero?", "¿Quién cuida el rebaño del lobo?", "¿Cómo sabe a quién ladrar?", "¿Y eso qué tiene que ver con la ciudad?"],
  "rep-necesidades": ["¿Por qué nace una ciudad?", "¿Qué hace falta primero?", "¿Quién lo hace?", "¿Cada uno hace de todo?", "¿Y las herramientas?", "¿Cómo cambian lo que hacen?"],
  "rep-metales": ["¿Cómo sabe cada uno cuál es su sitio?", "¿Somos todos iguales?", "¿Y los guardianes?", "¿Y los demás?", "¿Y sus hijos?", "¿Para qué sirve el mito?"],
  "rep-guardianes": ["¿Dónde viven los guardianes?", "¿Tienen oro?", "¿Qué comen?", "¿Quién les paga?", "¿Son felices así?"],
  "rep-musica": ["¿Qué aprenden los niños?", "¿Se cuentan todas las historias?", "¿Qué música?", "¿Qué instrumentos?", "¿Y los poetas que imitan de todo?"],
  "rep-gimnasio": ["¿Las mujeres también guardan la ciudad?", "¿Qué estudian?", "¿Dónde entrenan?", "¿No se reirá la gente?", "¿Y en la guerra?"],
  "rep-crianza": ["¿Los guardianes tienen familia?", "¿Cómo se forman las parejas?", "¿Por qué así?", "¿A qué edad tienen hijos?", "¿Y los bebés?", "¿Y las madres?", "¿Cómo se llaman entre sí?"],
  "rep-caverna": ["¿Dónde estamos?", "¿Qué hay detrás?", "¿Qué creen los presos?", "¿Qué hacemos?", "¿Adónde vamos?", "¿Qué es esa luz?", "¿Y los demás?"],
  "rep-filosofos": ["¿Quién gobierna tu ciudad?", "¿Qué estudian?", "¿Y después?", "¿Ya gobiernan entonces?", "¿Y luego?", "¿Qué es la justicia?"],
};

/** Plato acts each answer (partner); she asks (her). */
const PASOS: MicroDatos["PASOS"] = {
  "rep-manadas": { lead: "partner", her: ["pedir", "pedir", "respirar", "pedir", "pedir"], partner: ["agacharse", "pedir", "guardia", "pedir", "pedir"] },
  "rep-necesidades": { lead: "partner", her: ["pedir", "respirar", "pedir", "respirar", "pedir", "pedir"], partner: ["pedir", "servir-plato", "pedir", "golpear", "golpear", "servir-plato"] },
  "rep-metales": { lead: "partner", her: ["pedir", "pedir", "respirar", "pedir", "pedir", "respirar"], partner: ["agacharse", "pedir", "pedir", "pedir", "pedir", "respirar"] },
  "rep-guardianes": { lead: "partner", her: ["pedir", "pedir", "respirar", "pedir", "pedir"], partner: ["pedir", "pedir", "servir-plato", "emplatar-plato", "pedir"] },
  "rep-musica": { lead: "partner", her: ["pedir", "pedir", "respirar", "pedir", "pedir"], partner: ["tocar-guitarra", "cantar", "tocar-guitarra", "tocar-guitarra", "pedir"] },
  "rep-gimnasio": { lead: "partner", her: ["pedir", "estirar", "pedir", "respirar", "guardia"], partner: ["guardia", "estirar", "salto", "pedir", "correr"] },
  "rep-crianza": { lead: "partner", her: ["pedir", "pedir", "respirar", "pedir", "pedir", "respirar", "pedir"], partner: ["pedir", "pedir", "pedir", "pedir", "agacharse", "agacharse", "pedir"] },
  "rep-caverna": { lead: "partner", her: ["pedir", "respirar", "pedir", "agacharse", "correr", "estirar", "pedir"], partner: ["pedir", "pedir", "pedir", "agacharse", "correr", "estirar", "pedir"] },
  "rep-filosofos": { lead: "partner", her: ["pedir", "pedir", "respirar", "pedir", "pedir", "respirar"], partner: ["pedir", "emplatar-plato", "pedir", "guardia", "pedir", "pedir"] },
};

const HISTORIA: readonly PasoHistoria[] = [
  { id: "manadas", icon: "🐑", at: "redil", reto: "rep-manadas", with: "platon", text: "Junto al redil de las manadas, Platón cuenta qué tienen que ver los perros con los guardianes" },
  { id: "necesidades", icon: "⚖️", at: "mercado", reto: "rep-necesidades", with: "platon", text: "Entrad por la puerta hasta el mercado: cómo nace una ciudad" },
  { id: "metales", icon: "🥇", at: "templo", reto: "rep-metales", with: "platon", text: "Junto al templo de Apolo, el mito de los metales" },
  { id: "guardianes", icon: "🛡️", at: "cuartel-syssition", reto: "rep-guardianes", with: "platon", text: "En la mesa común del campamento, la vida de los guardianes" },
  { id: "musica", icon: "🎼", at: "musica", reto: "rep-musica", with: "platon", text: "En la escuela de música, qué se canta en la ciudad y qué se hace con los poetas" },
  { id: "gimnasio", icon: "🤸", at: "gimnasio-patio", reto: "rep-gimnasio", with: "platon", text: "En el gimnasio, guardianes y guardianas entrenan juntos" },
  { id: "crianza", icon: "🍼", at: "crianza-lactancia", reto: "rep-crianza", with: "platon", text: "En la crianza común, los hijos de todos" },
  { id: "caverna", icon: "🕳️", at: "cueva-fondo", reto: "rep-caverna", with: "platon", text: "En la caverna, del fondo de las sombras a la luz" },
  { id: "filosofos", icon: "👑", at: "consejo-sala", reto: "rep-filosofos", with: "platon", text: "En la casa de los gobernantes, los reyes filósofos y la justicia" },
];

const CARRO: MicroDatos["CARRO"] = {
  id: "carro",
  label: "Carro de bueyes del campo al ágora",
  from: { x: 5, z: 140 },
  to: { x: 5, z: 40 },
  speed: 1.1,
  fuente: F("Carros de bueyes del campo griego (Burford, «Heavy Transport in Classical Antiquity», 1960); aquí: supuesto", "supuesto"),
};

export const REPUBLICA: MicroDatos = {
  id: "republica-platon",
  nombre: "Calípolis",
  FECHA: { label: "La República · Calípolis, la ciudad que imagina Platón (escrita hacia 375 a. C.)", year: -375, startHour: 8 },
  HALF,
  EDIFICIOS,
  PERIBOLO: MURO,
  PERIBOLO_MUROS: MUROS,
  LUGARES_ABIERTOS,
  ALTARES,
  AGUAS,
  PUENTES: [],
  COSAS_FUERA,
  trees,
  FONDO: [
    { id: "acropolis", label: "La acrópolis de Calípolis (ficción)", kind: "acropolis", x: 0, z: -420, r: 80, h: 50 },
    { id: "colina-o", label: "Colinas", kind: "colina", x: -330, z: -120, r: 90, h: 25 },
    { id: "colina-e", label: "Colinas", kind: "colina", x: 340, z: 40, r: 110, h: 30 },
  ],
  CAMINO: { x0: -7, x1: 7, z0: HALF, z1: 520, ground: 0xc9b48e },
  PORTAL: { x: -14, z: 140, r: 2.4 },
  CARRO,
  LUGARES,
  HUBS,
  ENTRE,
  CENTRO: "ciudad",
  PERSONAS,
  FAMILIAS,
  HISTORIA,
  RETOS,
  PASOS,
  DIALOGOS: {},
  JORNADA,
  PREGUNTAS,
  COMPANERO: "platon",
  SUELO: { llanura: 0x9a9a62, distrito: 0xc2b086, patio: 0xe9d6a6 },
  CIELO: 0xb8c8e8,
  LLEGADA: "Estás dentro de la mente de Platón: Calípolis, la ciudad de la República. Platón va contigo; pregúntale. El portal, junto al camino, te devuelve al santuario.",
  FIN: "Has recorrido la República con Platón. Vuelve por el portal cuando quieras.",
};

/** The papers of every place of the city (for the docs and the review list). */
export const REPUBLICA_FUENTES: readonly { readonly id: string; readonly fuente: Fuente }[] = EDIFICIOS.map((e) => ({ id: e.id, fuente: e.fuente }));
