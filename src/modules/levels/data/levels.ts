import type { Level } from "../domain/level";

/** Cold Sanctuary's world design: the five sanctuaries on the «depth = danger» axis (decided there on 2026-07-23). */
const COLD_SANCTUARY = "Cold Sanctuary, docs/world-topology-and-planes.md §3";

/** The levels' ids: what is kept per level (each one's loading drawing, ui/loading-pictures.ts) is keyed by them. */
export type LevelId = "terrestre" | "marino" | "aereo" | "subterraneo" | "nucleo" | "espacio" | "sol";

/**
 * The six levels of the start screen (Berón, 2026-11-18; docs/design/santuario3-iniciacion.md §5): the five
 * sanctuaries of Cold Sanctuary on its «depth = danger» axis, and Codeship's space above them. Their worlds are
 * fiction (reglas.md §1.2); what is built in them is real where the rules say so. Danger and shape: Cold
 * Sanctuary's table; the map places them as it says (the core and the rock at the bottom, the sea, the land in
 * the middle, the air above it, and space at the top).
 */
export const LEVELS: readonly (Level & { readonly id: LevelId })[] = [
  {
    id: "terrestre",
    number: 1,
    name: "Santuario Terrestre",
    danger: "bajo",
    topology: "unido alrededor de una plaza central",
    desc: "El origen y el centro permanente: los edificios-árbol de Cold Sanctuary en el hielo del polo, con su iniciación y sus misiones de jornada; la sabana y la selva. En construcción: los edificios de la sabana y su jefe final llegan después.",
    at: { x: 0, y: 0, z: 0 },
    geo: { lat: 79.8, lon: 18.9, r: 1, donde: "Estrecho de Hinlopen, Svalbard (docs/design/polo.md)" },
    state: "jugable",
    reality: "ficcion",
    source: COLD_SANCTUARY,
  },
  {
    id: "marino",
    number: 2,
    name: "Santuario Marino",
    danger: "medio a alto, según la profundidad",
    topology: "vertical, bajo el agua",
    desc: "La nave bajo el fondo más hondo del océano Austral: una esfera llena de agua con el Sol y los planetas en sus burbujas de aire y el agujero negro transparente donde nace el cangrejo herradura, vigilada por el kraken. Tiene el cuartel de entrenamiento de piloto (da el permiso del cohete del 3), una compuerta a la planta nuclear y otra al fondo de la fosa.",
    at: { x: 1.7, y: -1.1, z: 0.9 },
    geo: { lat: -60.5, lon: -25, r: 0.93, donde: "Bajo la fosa de las Sandwich del Sur, lo más hondo del océano Austral" },
    state: "jugable",
    reality: "ficcion",
    source: COLD_SANCTUARY,
  },
  {
    id: "aereo",
    number: 3,
    name: "Santuario Aéreo",
    danger: "medio",
    topology: "dos zonas: el reino de las nubes y la isla",
    desc: "El reino de las nubes a 40 km, con sus pisos de madera, la esfera donde nace la abeja, el dragón de drones y el lanzacohetes que lleva al 6; abajo, tras el mar de nubes, la isla con los molinos-árbol que suben hasta las nubes y la caída de agua. Todos vuelan: el único transporte es el cohete, y para tomarlo hace falta el permiso del 2. En construcción: que el dragón actúe como protector.",
    at: { x: -1.6, y: 1.4, z: -0.7 },
    geo: { lat: -0.6, lon: -90.5, r: 1.08, donde: "Sobre una isla de Galápagos: el reino de las nubes a 40 km" },
    state: "jugable",
    reality: "ficcion",
    source: COLD_SANCTUARY,
  },
  {
    id: "subterraneo",
    number: 4,
    name: "Santuario Subterráneo",
    danger: "alto",
    topology: "unido, en descenso vertical",
    desc: "El oasis que un colosal de agua y uno de fuego hicieron juntos en la roca: lago, terrazas calientes y un árbol que alumbra. Más abajo, un descenso cada vez más caliente que dará paso al Núcleo.",
    at: { x: -1.1, y: -2.3, z: 1.2 },
    geo: { lat: 42.85, lon: 17.98, r: 0.62, donde: "Bajo el karst dinárico (Herzegovina), la región con más vida subterránea conocida" },
    state: "jugable",
    reality: "ficcion",
    source: COLD_SANCTUARY,
  },
  {
    id: "nucleo",
    number: 5,
    name: "Santuario Núcleo",
    danger: "máximo",
    topology: "todo en un castillo, en dos capas",
    desc: "Un castillo sobre diamante flotando en la lava y, debajo, el mundo invertido alrededor de un sol de plasma.",
    at: { x: 0.4, y: -3.4, z: -0.6 },
    geo: { lat: 0, lon: 0, r: 0.12, donde: "En el núcleo de la Tierra" },
    state: "proximamente",
    reality: "ficcion",
    source: COLD_SANCTUARY,
  },
  {
    id: "espacio",
    number: 6,
    name: "Santuario Espacio",
    danger: "el de los asteroides",
    topology: "en órbita: la nodriza, la estación y los asteroides",
    desc: "La nodriza Starship, la estación y el módulo lunar junto a Bennu, con los asteroides y sus mentes: la partida de ahora.",
    at: { x: 0.6, y: 3.2, z: 0.4 },
    geo: { lat: -0.6, lon: -90.5, r: 1.45, donde: "En órbita, sobre el lanzacohetes del 3 (la distancia a Bennu, sin escala)" },
    state: "jugable",
    reality: "ficcion",
    source: "CastLove, docs/design/santuario3-iniciacion.md §5 (el sexto, encima de los cinco de Cold Sanctuary)",
  },
  {
    // D167 (Berón 2026-12-15): beside space, at its height. D168 (T126): a new game starts here (`FIRST_LEVEL`).
    id: "sol",
    number: 8,
    name: "Santuario Sol",
    danger: "el del plasma: no hay suelo",
    topology: "sobre la fotosfera, en vuelo",
    desc: "El Sol: una civilización de plasma sobre la fotosfera, con sus gránulos, sus manchas y sus edificios de plasma sostenidos por el campo magnético. Sus seres son ofanim, del tamaño de un elefante (un ojo central sin párpado, cuatro órbitas y un aro llenos de ojos y ocho alas de fuego) y piensan por hilos; Doménica es una de ellos. La primera misión del juego: bajar al núcleo del Sol.",
    at: { x: -2.3, y: 3.2, z: -1.1 },
    geo: { lat: 35, lon: -150, r: 1.9, donde: "El Sol (su distancia, sin escala)" },
    state: "jugable",
    reality: "ficcion",
    source: "CastLove, D167, docs/plan-2026-12-15.md y docs/design/santuario8-sol.md",
  },
];

/**
 * D168 (Berón 2026-12-15, T126: «Codeship empieza en el 8»): the level a new game starts in, picked when the start
 * screen opens if no kept game can be resumed (level.ts `firstPick`). Kept games keep their own level.
 */
export const FIRST_LEVEL: LevelId = "sol";
