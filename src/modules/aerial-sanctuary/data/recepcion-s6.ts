import type { Procedure } from "@modules/sanctuary-one/data/retos";
import type { Rect, Solid } from "../domain/walk";
import { buildTowers, type TowersLayout } from "@modules/sanctuary-one/data/layout";
import type { TowerSpec } from "@modules/sanctuary-one/data/site";
import { frenadoEnElReino, paracaidasEnElReino } from "../domain/recepcion";
import { safetyDistanceM } from "../domain/safety";
import { aire } from "../domain/caida-libre";
import { TREE } from "./facts";
import { REINO } from "./reino-nubes";
import { ESCALA_MOLINO, recorteReino } from "./molinos-arbol";
import { fact } from "./sources";
import { PISOS_FABRICA } from "./fabrica-reino";

/**
 * THE RECEPTION OF SANCTUARY 6 IN THE KINGDOM OF THE CLOUDS (D140, T107; Berón 2026-12-14: «en sanctuary6 se realizan
 * pedidos que lleguen de la tierra para provisiones y partes de naves o hasta naves enteras no? Investiga si nos falta
 * una fábrica en el reino de las nubes realista o si nos falta otra lanzadera o una estación para recibir los componentes
 * que sanctuary6 envíe del espacio»). The study and its answers: docs/design/recepcion-s6.md. What is built (D139: every
 * floor of the kingdom in a molino-árbol or in the launch pad):
 *
 * - The 39A's two free floors (data/lanzacohetes.ts) become the PAYLOAD PROCESSING FACILITY (as NASA's SSPF and
 *   SpaceX's PPF: the cargo Dragon on its stand, the clean room, the mass table, the hypergol cart) and the STORE (the
 *   ISS's cargo bags, the freezers, the forklift). Falcon 9 and Falcon Heavy orders leave from there.
 * - The launch pad's second pad: the STARSHIP TOWER (as Starbase's, and the one SpaceX builds at the 39A), two more
 *   columns that are sanctuary 1's tree-buildings, with their floors (the catch control, the cargo submarine's garage,
 *   the sample lab, the ships' workshop) under a deck with the launch mount, the 146 m tower with its chopsticks and the
 *   cargo Starship back from the 6 on its stand. It launches what the Falcons cannot lift and catches what comes back:
 *   at 40 km no parachute lands anything (domain/recepcion.ts), only a propulsive landing does.
 */

const GUINNESS = "Guinness World Records, «Tallest launch tower»: la torre de Starbase (Boca Chica, Texas), 146 m, usada por primera vez para apilar el 10 de febrero de 2022: https://www.guinnessworldrecords.com/world-records/694843-tallest-launch-tower";
const STARSHIP = "Wikipedia, «SpaceX Starship»: Super Heavy de 71 m y nave de 52,1 m (bloque 2), 9 m de diámetro, 1 500 t de propulsante en la nave; carga a LEO de 35 t (bloque 2) a 100 t (bloque 3): https://en.wikipedia.org/wiki/SpaceX_Starship";
const CAPTURAS = "Space.com (2024-10-13): la torre caza por primera vez un Super Heavy con sus brazos (vuelo 5); IBTimes (2026-11-16): el vuelo 15 trae la nave de vuelta a Starbase y la torre la caza, la primera etapa superior recuperada: https://www.ibtimes.co.uk/spacex-starship-first-upper-stage-catch-super-heavy-loss-1832512";
const DRAGON_BAJADA = "Spaceflight Now (2020-08-04), Demo-2: los drogues se abren a ~5,5 km y los cuatro principales a ~1,8 km, que la frenan de 191 a ~24 km/h antes de amerizar: https://spaceflightnow.com/2020/08/04/relive-the-final-descent-of-spacexs-crew-dragon-spacecraft/";
const MARTE = "NASA NSSDC, Mars Fact Sheet: densidad en la superficie ~0,016 kg/m³ (presión media 6,36 mb): https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html";
const VARDA = "Varda Space, W-3: la cápsula vuelve con su paracaídas al campo de Koonibba (Australia del Sur) el 13 de mayo de 2025: https://www.varda.com/mission/w-3";
const ROCKET_CARGO = "Wikipedia, «Rocket Cargo»: programa de la Fuerza Espacial (AFRL) para llevar ~100 t a cualquier punto en menos de una hora con cohetes que aterrizan propulsados; contrato con SpaceX en 2022 (102 M US$), demostración con Starship prevista desde 2026: https://en.wikipedia.org/wiki/Rocket_Cargo";

/** The real numbers the reception stands on. */
export const RECEPCION = {
  torreM: fact(146, "real", GUINNESS, "la torre de lanzamiento y captura de Starbase («Mechazilla»)"),
  superHeavyM: fact(71, "real", STARSHIP),
  naveM: fact(52.1, "real", STARSHIP, "bloque 2"),
  diametroM: fact(9, "real", STARSHIP),
  /** Propellant of a full stack (Super Heavy ~3 400 t + the ship's 1 500 t), kg. */
  propulsanteKg: fact(4900000, "real", STARSHIP, "Super Heavy ~3 400 t (aproximado) + nave 1 500 t"),
  cargaLeoKg: fact(100000, "en-desarrollo", STARSHIP, "bloque 3 (objetivo); el bloque 2 sube 35 t"),
  capturas: fact("booster: 2024-10-13 (vuelo 5); nave: 2026-11 (vuelo 15)", "real", CAPTURAS),
  /** The launch mount the stack stands on (Starbase's OLM: a ring on six legs over the water-cooled steel plate), m. */
  mesaM: fact(20, "licencia", "SpaceX Starbase, la mesa de lanzamiento (OLM) de seis patas con la placa de acero refrigerada por agua; su altura, aproximada", "nuestro: altura redondeada"),
  dragonParacaidasMs: fact(24 / 3.6, "real", DRAGON_BAJADA, "24 km/h bajo los cuatro principales"),
  densidadMarte: fact(0.016, "real", MARTE),
  varda: fact("W-1 (Utah, 2024), W-2 y W-3 (Koonibba, 2025)", "real", VARDA),
  rocketCargo: fact("~100 t en < 1 h, cohetes que aterrizan", "en-desarrollo", ROCKET_CARGO),
} as const;

/** The air of the kingdom, and what it does to what falls through it (domain/recepcion.ts). */
export const AIRE_REINO = aire(REINO.alturaM.value).rho;
export const DRAGON_EN_EL_REINO_MS = paracaidasEnElReino(RECEPCION.dragonParacaidasMs.value, REINO.alturaM.value);
/** A cargo Starship falling belly first (nuestro: ~100 t dry + 35 t back from the 6; 9 × 50 m, Cd 1), landing with its sea-level Raptors at ~350 s near vacuum. */
export const STARSHIP_DE_VUELTA = { masaKg: 135000, cdA: 450, isp: 350 } as const;
export const FRENADO_REINO = frenadoEnElReino(STARSHIP_DE_VUELTA, STARSHIP_DE_VUELTA.isp, REINO.alturaM.value);
/** Cold Sanctuary's safety distance for a full Starship on its mount (domain/safety.ts): the whole kingdom is emptied. */
export const DISTANCIA_STARSHIP_M = safetyDistanceM(RECEPCION.propulsanteKg.value);

/**
 * The flow both ways (real / en desarrollo / ficción / nuestro), as the doc's table says it: docs/design/recepcion-s6.md.
 * `donde` names the place in the kingdom (or out of it).
 */
export const FLUJO: readonly { readonly sentido: "subida" | "bajada"; readonly paso: string; readonly donde: string; readonly etiqueta: "real" | "en-desarrollo" | "ficcion" | "nuestro" }[] = [
  { sentido: "subida", paso: "El 6 pide a la Tierra (la ventana «Importar»: kits, piezas, naves enteras)", donde: "santuario 6", etiqueta: "nuestro" },
  // D160 (T123) corrects D140: not on Earth (the real planet) but in the kingdom's factory, beside the pads (data/fabrica-reino.ts).
  { sentido: "subida", paso: "Se fabrica en la fábrica del reino, junto a las plataformas (como la Starfactory de Starbase): estructuras, compuestos, motores, integración y pruebas", donde: "fábrica (torre de la Starship)", etiqueta: "nuestro" },
  { sentido: "subida", paso: "Lo que la fábrica no hace (fibra de carbono, chips, provisiones) sube de sus proveedores en una Starship de carga punto a punto y la torre la caza", donde: "torre de la Starship", etiqueta: "en-desarrollo" },
  { sentido: "subida", paso: "Se recibe, se revisa, se pesa y se guarda", donde: "almacén de recepción (39A)", etiqueta: "real" },
  { sentido: "subida", paso: "Se integra en su nave: en bolsas en la Dragon o la Cygnus, o en la bodega de la Starship", donde: "sala de integración de cargas (39A) o torre", etiqueta: "real" },
  { sentido: "subida", paso: "Despega: Falcon 9 o Falcon Heavy desde la 39A; Starship desde su torre", donde: "lanzacohetes", etiqueta: "real" },
  { sentido: "subida", paso: "En órbita baja, la Starship se recarga de propulsante para ir más allá", donde: "órbita baja", etiqueta: "en-desarrollo" },
  { sentido: "subida", paso: "Transferencia de Hohmann a 2,21 UA (372 días) y el brazo la atraca en la estación", donde: "santuario 6", etiqueta: "real" },
  { sentido: "bajada", paso: "El 6 devuelve muestras, piezas para reparar o la nave entera", donde: "santuario 6", etiqueta: "nuestro" },
  { sentido: "bajada", paso: "La Starship entra directa (≈ 12 km/s desde 2,2 UA) o se frena antes con pasadas de aerofrenado", donde: "atmósfera", etiqueta: "real" },
  { sentido: "bajada", paso: "Encendido de frenado: a 40 km cae a más de 1 km/s y los motores la paran; la torre la caza", donde: "torre de la Starship", etiqueta: "real" },
  { sentido: "bajada", paso: "Lo pequeño vuelve en cápsula (Dragon, Varda): cruza el reino con sus paracaídas y amerriza junto a la isla", donde: "mar de la isla", etiqueta: "real" },
  { sentido: "bajada", paso: "Las muestras se abren en nitrógeno; las piezas y la nave pasan al taller", donde: "sala de muestras y taller de naves (torre)", etiqueta: "real" },
  { sentido: "bajada", paso: "Lo que el taller no arregla vuelve a la fábrica: se rehace, o su metal se funde de nuevo; el metal de asteroide que manda el 6 entra en el horno", donde: "fábrica (torre de la Starship)", etiqueta: "nuestro" },
  { sentido: "bajada", paso: "La carga baja por el tronco de agua en el submarino de obra", donde: "garaje del submarino de carga", etiqueta: "ficcion" },
];

/** The Starship pad's design (nuestro): two columns as the 39A's, the deck at the 39A's height (the same rule), the mount, the tower, the ship stand. */
export const TORRE_STARSHIP = {
  columnas: 2,
  separacion: 180,
  grosor: 14,
  /** The deck's half width (x) and how far it runs past each trunk (z), m. */
  medioAncho: 34,
  margen: 50,
  /** The tower's side, its axis's distance from the rocket's, the chopsticks' length, m (nuestro, from photos of Starbase). */
  torreLado: 12,
  torreDesdeCohete: 24,
  brazoLargo: 30,
  /** The returned ship's stand: its height and where it stands from the deck's middle, m. */
  soporteNaveM: 8,
} as const;

/**
 * The Starship pad's floors (D139): what a catch tower needs beside it (nuestro, from Starbase and NASA JSC): the launch
 * and catch control, the garage of the work submarine that brings the cargo down the trunk (Cold Sanctuary's), the
 * lab where the 6's samples are opened and the workshop of the ships that come back.
 */
export const PISOS_TORRE: readonly (readonly { readonly name: string; readonly desc: string; readonly furnish: string }[])[] = [
  [
    { name: "Control de captura", desc: "La sala de la torre: el muro de vídeo, dos filas de consolas, la radio con la nave y los puestos de dinámica de vuelo y meteorología; desde aquí se lanza al 6 y se caza lo que vuelve", furnish: "control-captura" },
    { name: "Garaje del submarino de carga", desc: "El submarino de obra baja la carga de la cubierta por el tronco de agua hasta los pisos (ficción de Cold Sanctuary)", furnish: "garaje-submarino" },
    // D160 (T123): the factory, a level more on each column (data/fabrica-reino.ts).
    PISOS_FABRICA.estructuras,
    PISOS_FABRICA.motores,
  ],
  [
    { name: "Sala de muestras del 6", desc: "Las muestras que manda el 6 se abren en guanteras de nitrógeno seco, como las de Bennu en Houston: microscopios, congeladores criogénicos y la vitrina", furnish: "muestras-s6" },
    { name: "Taller de naves del 6", desc: "Lo que vuelve se repara: motores Raptor en sus soportes, plataformas de tijera hasta el casco y losetas nuevas para el escudo térmico", furnish: "taller-naves-s6" },
    PISOS_FABRICA.compuestos,
    PISOS_FABRICA.ait,
  ],
];

/** The 39A's two free floors (data/lanzacohetes.ts): the payload processing facility and the store. */
export const PISOS_39A_RECEPCION = {
  integracion: { name: "Sala de integración de cargas", desc: "Como la SSPF de Kennedy: la Dragon de carga en su soporte, la sala limpia, la mesa que pesa la carga y mide su centro de gravedad y el carro de hipergólicos; aquí se meten los pedidos del 6 en su nave", furnish: "integracion-cargas" },
  almacen: { name: "Almacén de recepción", desc: "Las bolsas de carga de la ISS (CTB y M-01) en sus estanterías y palés, los congeladores de −80 °C, la carretilla y el puesto del inventario con su código de barras: lo que llega y lo que vuelve del 6", furnish: "almacen-recepcion" },
} as const;

export function columnasTorre(roofY: number): TowerSpec[] {
  const half = TORRE_STARSHIP.separacion / 2;
  return Array.from({ length: TORRE_STARSHIP.columnas }, (_, i) => {
    const floors = PISOS_TORRE[i] ?? [];
    const levels = Math.max(1, Math.ceil(floors.length / 2));
    return {
      id: `torre-starship-columna-${i + 1}`,
      building: "Lanzacohetes · torre de la Starship",
      x: 0,
      z: -half + i * TORRE_STARSHIP.separacion,
      size: { x: 40, z: 40 },
      quarter: i,
      firstY: roofY - (levels - 1) * TREE.levelGap.value - (TREE.tipRise.value + TREE.ringH.value + 7),
      tipGap: 0,
      floors,
      tip: "Frutales (vacíos al lanzar: la regla de distancia)",
      source: "nuestro (D140, T107): una columna de la torre de la Starship hecha como los edificios-árbol del santuario 1 (Cold Sanctuary, TreeBuilding), con sus pisos (D139)",
    };
  });
}

export interface TorreStarshipPlan {
  readonly arbol: TowersLayout;
  readonly en: { readonly x: number; readonly y: number; readonly z: number };
  readonly cubiertaY: number;
  readonly cubierta: Rect;
  readonly roofY: number;
  /** The stack's axis on the mount and the mount's top (world). */
  readonly cohete: { readonly x: number; readonly y: number; readonly z: number };
  readonly torre: { readonly x: number; readonly z: number; readonly lado: number; readonly alto: number };
  /** The chopsticks' height over the deck (at the booster's catch points, near its top). */
  readonly brazosY: number;
  /** The cargo Starship back from the 6 on its stand (its axis, the stand's top). */
  readonly nave: { readonly x: number; readonly y: number; readonly z: number };
}

/** The Starship pad round `o` (world plan), its columns' bases on the sea, its deck at `cubiertaY` (the 39A's). */
export function planTorreStarship(o: { readonly x: number; readonly z: number }, cubiertaY: number): TorreStarshipPlan {
  const T = TORRE_STARSHIP;
  // D144 (T109): its columns come up from the sea (y = 0), cut where the kingdom ends (as the launch pad's).
  const base = 0;
  const roofLocal = cubiertaY - base - T.grosor;
  const arbol = recorteReino(buildTowers(columnasTorre(roofLocal), 1, undefined, { carpets: false }), ESCALA_MOLINO.corteReino - base);
  const half = T.separacion / 2;
  const cubierta: Rect = { x0: o.x - T.medioAncho, x1: o.x + T.medioAncho, z0: o.z - half - T.margen, z1: o.z + half + T.margen };
  // The stack over the first column's side of the middle, the tower beside it to the east; the returned ship over the second.
  const cz = o.z - 40;
  const cohete = { x: o.x - 6, y: cubiertaY + RECEPCION.mesaM.value, z: cz };
  const torre = { x: cohete.x + T.torreDesdeCohete, z: cz, lado: T.torreLado, alto: RECEPCION.torreM.value };
  return {
    arbol,
    en: { x: o.x, y: base, z: o.z },
    cubiertaY,
    cubierta,
    roofY: base + roofLocal,
    cohete,
    torre,
    brazosY: RECEPCION.mesaM.value + RECEPCION.superHeavyM.value - 8,
    nave: { x: o.x - 6, y: cubiertaY + T.soporteNaveM, z: o.z + 70 },
  };
}

/** What stands on its deck and must not be walked through (world). */
export function solidosTorre(p: TorreStarshipPlan): Solid[] {
  const r = RECEPCION.diametroM.value / 2 + 0.3;
  const c = p.cohete;
  const t = p.torre;
  const n = p.nave;
  const y = p.cubiertaY;
  const pila = RECEPCION.superHeavyM.value + RECEPCION.naveM.value;
  return [
    { x0: c.x - 10, x1: c.x + 10, z0: c.z - 10, z1: c.z + 10, y0: y, y1: c.y },
    { x0: c.x - r, x1: c.x + r, z0: c.z - r, z1: c.z + r, y0: c.y, y1: c.y + pila },
    { x0: t.x - t.lado / 2, x1: t.x + t.lado / 2, z0: t.z - t.lado / 2, z1: t.z + t.lado / 2, y0: y, y1: y + t.alto },
    { x0: n.x - r, x1: n.x + r, z0: n.z - r, z1: n.z + r, y0: y, y1: n.y + RECEPCION.naveM.value },
  ];
}

/** Whether a floor or water of this area is drawn with the Starship pad (adapters/three/s3-recepcion.ts). */
export const delaTorreStarship = (area: string): boolean => area.includes("torre-starship-columna") || area === "recepcion:cubierta";

const SRC_RETO = "docs/design/recepcion-s6.md";
const r = (q: Omit<Procedure, "reality">): Procedure => ({ reality: "real", ...q });

/**
 * The reception's challenges (the orange button at each machine; in sanctuary 3 each is traced as its compound,
 * data/retos-trazos.ts). Real procedures, one step at a time, with the common mistakes among the options.
 */
export const RETOS_RECEPCION: Readonly<Record<string, Procedure>> = {
  "recepcion-captura": r({ id: "s3-recepcion-captura", title: "Cazar la Starship que vuelve del 6", kind: "trabajar", reward: "fuerza", palabra: "Captura", scenario: `Vuelve del 6 una Starship de carga: a 40 km el aire es ${(AIRE_REINO * 1000).toFixed(1).replace(".", ",")} g/m³ y cae a ~${Math.round(FRENADO_REINO.vTerminal)} m/s; ningún paracaídas la para`, steps: ["confirma que el reino está despejado (la regla de distancia)", "la nave entra de panza y se frena con el aire", "enciende los motores para el frenado de llegada", "gira a vertical sobre la torre", "baja despacio entre los brazos abiertos", "cierra los brazos bajo sus puntos de apoyo", "apaga los motores y asegura la nave"], wrong: ["abre los paracaídas a 40 km", "cierra los brazos antes de que llegue", "deja gente en la cubierta"], source: `${CAPTURAS}; ${SRC_RETO}` }),
  "recepcion-integracion": r({ id: "s3-recepcion-integracion", title: "Integrar un pedido del 6 en la Dragon de carga", kind: "procesar", reward: "fuerza", palabra: "Carga", scenario: "Ha llegado un pedido de kits para el 6: se mete en la Dragon antes de llevarla a la plataforma", steps: ["revisa la carga en la sala limpia", "pésala y mide su centro de gravedad", "métela en sus bolsas de carga con su código de barras", "sujeta las bolsas en los soportes de la cápsula", "carga los hipergólicos con el traje de protección", "cierra la escotilla y lleva la Dragon a la plataforma"], wrong: ["métela sin pesar", "carga los hipergólicos sin traje"], source: `NASA KSC, Space Station Processing Facility; ${SRC_RETO}` }),
  "recepcion-almacen": r({ id: "s3-recepcion-almacen", title: "Recibir y guardar lo que baja del 6", kind: "trabajar", reward: "compania", palabra: "Almacén", scenario: "La Dragon ha amerizado junto a la isla y su carga ha subido: hay que guardarla antes de que se caliente", steps: ["lee el código de barras de cada bolsa", "comprueba en el inventario qué es y adónde va", "lo frío, primero a los congeladores de −80 °C", "las muestras, a la sala de muestras", "el resto, a su estantería con la carretilla", "cierra el registro del inventario"], wrong: ["deja lo frío para el final", "guárdalo sin leer el código"], source: `NASA, Cargo Transfer Bags, Polar y MELFI de la ISS; ${SRC_RETO}` }),
  "recepcion-losetas": r({ id: "s3-recepcion-losetas", title: "Cambiar losetas del escudo térmico", kind: "trabajar", reward: "fuerza", palabra: "Losetas", scenario: "La Starship ha vuelto del 6 con losetas rotas por la entrada a 12 km/s", steps: ["revisa el escudo desde la plataforma de tijera", "marca las losetas rotas o que faltan", "quita la loseta rota de sus pernos", "limpia el soporte y pon la manta aislante", "monta la loseta nueva en sus pernos", "comprueba que queda a ras de las de al lado"], wrong: ["deja un hueco hasta el próximo vuelo", "pega la loseta sin la manta"], source: `${STARSHIP}; ${SRC_RETO}` }),
  "recepcion-lanzar": r({ id: "s3-recepcion-lanzar", title: "Lanzar un pedido al 6 desde la torre", kind: "trabajar", reward: "compania", palabra: "Despegue", scenario: `Una nave entera para el 6 no cabe en un Falcon: sale en Starship. Con ${Math.round(RECEPCION.propulsanteKg.value / 1000)} t de propulsante la regla pide ${(DISTANCIA_STARSHIP_M / 1000).toFixed(1).replace(".", ",")} km: el reino entero se vacía`, steps: ["la carga, integrada y en la bodega", "vacía todos los pisos del reino (la distancia de seguridad)", "los brazos apilan la nave sobre el Super Heavy", "carga el metano y el oxígeno líquidos", "enciende los 33 Raptor y suelta los anclajes", "en órbita, la recarga de propulsante", "encendido de salida hacia el 6"], wrong: ["lanza con los pisos llenos", "sale hacia el 6 sin recargar"], source: `${STARSHIP}; Cold Sanctuary LaunchHeightRule (FAA 14 CFR 420); ${SRC_RETO}` }),
};
