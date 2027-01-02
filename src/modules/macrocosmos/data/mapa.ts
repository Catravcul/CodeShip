/**
 * EL MAPA DE UNA GUERRA (Berón 2026-12-27; docs/design/macrocosmos.md §7.1): «más grandes y con vegetación y animales y
 * quedar oscuro donde no tenga unidades que me den visión… montañas y árboles que obliguen a mover las unidades por
 * diversas vías en lugar de ir recto… un mini comandante de agua más grande que cualquier edificio, en partes clave del
 * mapa, y se puede construir alrededor». Los números son nuestros. Metros de la partida.
 */
export const MAPA = {
  /** The terrain's cell (m): what one can stand on or not. */
  celdaM: 4,
  /** Between two neighbouring main buildings: with few sides, and with four or more (the middle grows by itself). */
  entreBasesM: { pocos: 420, muchos: 380 },
  /** From a main building to the edge of the field, behind it. */
  detrasM: 150,
  /** The open ground of a base, and the wall round it. */
  claroBaseM: 76,
  muroBaseM: 24,
  /** The two ways out of a base, turned this much from the way to the middle: the front is closed, and so is the side the nearest neighbour lies on. */
  salida: { pocos: 1.05, muchos: 0.5 },
  /** Half the width of a road, and of the passes into the middle. */
  caminoM: 13,
  pasoM: 9,
  /** The wall round the middle's key place. */
  muroCentroM: 22,
  /** Where water and air meet: so many cells on each side of the border, what was wood is reef (domain/terreno.ts `inunda`). */
  arrecifeCeldas: 2,
  /** A pocket of water or of air smaller than this (cells) is none. */
  charcoCeldas: 60,
} as const;

/** The key places: BIO-001's small water commander (canon: its extensions carry water), and the plots round it. */
export const COMANDANTE = {
  nombre: "Comandante del agua",
  /** Bigger than any building (`MEDIDAS`: the main one, 10.5 m of radius and 19.5 tall), but not by much: it leaves its plots clear. */
  radioM: 12,
  altoM: 32,
  solares: 6,
  solaresM: 37,
  /** Its open ground. */
  claroM: 52,
  /** Water per minute it carries to each side with a building standing by it (`agua` of `EDIFICIOS`). */
  agua: 30,
  /** Its light model (public/modelos/guerra/<id>.glb.gz); until it arrives, and if it fails, one made by code stands for it. */
  modelo: "bio-001-mini" as string | undefined,
} as const;

/** What one sees (m): the fog of war is lifted round one's own. */
export const VISION = {
  celdaM: 8,
  /** Every so many steps of the match. */
  cadaPasos: 5,
  unidadM: 44,
  /** The guardian flies: it sees far and over the mountains. */
  guardianM: 72,
  edificioM: 44,
  principalM: 96,
} as const;

/**
 * THE HABITATS (Berón 2026-12-27: «sería ideal que tuvieran sus hábitats recreados… como si fuesen la sabana original o
 * polo original y sería regla para creación de futuros mapas»): each side's land has one of each of these slots, at the
 * same place turned round, so nobody's ground differs. A clearing off the roads with its own path; some have a core one
 * cannot walk on (water, rock). What each one is, and who lives there, its sanctuary says (`habitats` of
 * santuarios-guerra.ts). The numbers are ours.
 * The last one is the lair of the land's abomination (Berón 2026-12-31: «se crean hábitats especiales para las
 * abominaciones en los mapas»; macrocosmos.md §7.1b): its core, «guarida», is flat ground its landmark stands on.
 */
export type Nucleo = "agua" | "roca" | "guarida";
export const HABITATS = {
  huecos: [
    { nucleo: "agua", radioM: 42, nucleoM: 15 },
    { radioM: 42, nucleoM: 0 },
    { radioM: 36, nucleoM: 0 },
    { nucleo: "roca", radioM: 38, nucleoM: 12 },
    { radioM: 38, nucleoM: 0 },
    { nucleo: "guarida", radioM: 34, nucleoM: 8 },
  ] as readonly { readonly nucleo?: Nucleo; readonly radioM: number; readonly nucleoM: number }[],
  /** How thick the woods round a lair are. */
  cercoM: 14,
  /** Half the width of the path from the nearest road. */
  sendaM: 6,
  /** Between a habitat's edge and the nearest road's: no less, no more. */
  juntoM: [8, 170],
  /** Between two habitats' edges, at least. */
  entreM: 10,
} as const;
