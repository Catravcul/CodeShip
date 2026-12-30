/**
 * LAS RESERVAS DEL TERRENO POLAR (Berón 2026-12-30: la carpeta de hielo trae «un plano del mapa y hábitats»): las celdas
 * de la matriz de earth/ice (`Terreno-Polar/Matriz-habitats-y-especies_v01.md`) y de su zonificación v04, puestas sobre
 * el estrecho de este escenario (docs/design/terreno-polar.md «Las reservas»).
 *
 * De la matriz, sin cambios: qué celdas hay, qué especies y rasgos pide cada una, y sus reglas (las reservadas se
 * dibujan primero y ninguna plataforma las reclama después; las dos especies de pingüino ocupan colonias distintas; el
 * árbol carnívoro, en una celda silvestre propia; lo pendiente no se dibuja). Etiqueta: en desarrollo.
 * Nuestro: el centro y el radio de cada celda (la matriz dice que no define coordenadas ni superficie; el plano v04 las
 * da como «celdas de intención, ubicación por validar») y, de la población, UNA familia por especie, como en el polo
 * (Berón 2026-12-17; la matriz: «la población total… se toma del plan de fauna vigente del juego»).
 * Puro.
 */
export type CeldaId = "M1" | "M2" | "M3" | "T1" | "T2" | "A1a" | "A1b" | "A1c" | "A2" | "W1";

export interface Celda {
  readonly id: CeldaId;
  readonly nombre: string;
  /** The matrix's species and organisms of the cell, as it names them. */
  readonly especies: readonly string[];
  /** What the habitat must have (matrix). */
  readonly rasgos: string;
  /** Its relation with buildings and transit (matrix). */
  readonly regla: string;
  /** Reserved first (matrix, rule 1: T1, M2, M3, A1 and W1): no platform, pier, station or route of ours is inside. */
  readonly reservada: boolean;
  /** Ours: the middle and the radius of the cell of intent, m. */
  readonly x: number;
  readonly z: number;
  readonly r: number;
  /** What this scenario has of it: the polo's own homes, what this round builds, or nothing yet. */
  readonly montado: string;
}

/** The Adelie colony (A1b): on the gravel of Torellneset's south shore, away from the walrus bulls' beach, inside the calm. */
export const COLONIA_ADELIA = { x: 376, z: 482, r: 14 } as const;
/** The emperor's colony (A1c): on the fast ice, in the lee of a pressure ridge; it makes no nest. */
export const COLONIA_EMPERADOR = { x: -30, z: 520, r: 12, nidos: 0 } as const;
/** The carnivorous ice tree's own cell, inside W1 (its swarm and its spiders stay in it). */
export const ARBOL_CARNIVORO = { x: -516, z: 324, r: 22, altoM: 11 } as const;
/** The snow petrels' perch in W1: a bare rock with ledges, outside the tree's cell. */
export const POSADERO_PETREL = { x: -476, z: 304, r: 7, altoM: 5 } as const;

/** W1's snowdrift with its cave, in the lee of its ridge: off the tree's cell, the perch and the melt ponds. */
export const VENTISQUERO_SILVESTRE = { x: -486, z: 318, largo: 8, ancho: 4, altoM: 2.6 } as const;

export const CELDAS_POLARES: readonly Celda[] = [
  {
    id: "M1", nombre: "Mar abierto y corredor pelágico", reservada: false, x: 120, z: -150, r: 420,
    especies: ["Ballena jorobada", "orca", "delfín mular", "bancos de peces", "kril y otros enjambres marinos"],
    rasgos: "Agua abierta continua, rutas de paso y zonas de alimentación; fitoplancton, kril y peces repartidos por luz, nutrientes y corrientes",
    regla: "El corredor rodea el anillo habitado, con desvíos alrededor de cada base: ningún animal queda forzado a cruzar una estación humana",
    montado: "del polo: la jorobada, las orcas y el krill del estrecho; las orcas rodean el témpano del colosal. Sin montar: el delfín mular y los bancos de peces",
  },
  {
    id: "M2", nombre: "Hielo fijo y borde de polinia", reservada: true, x: -400, z: 470, r: 190,
    especies: ["Foca de Weddell", "oso polar en caza sobre el hielo", "peces y kril bajo el hielo"],
    rasgos: "Borde de agua y hielo, grietas de marea, respiraderos y descansaderos; el agua, navegable bajo las placas",
    regla: "Sin edificios, luces invasivas ni tráfico rutinario; las rutas de maquinaria no cruzan respiraderos ni zonas de cría",
    montado: "del polo: los respiraderos y las guaridas de la foca anillada y el oso nómada. Sin montar: la foca de Weddell",
  },
  {
    id: "M3", nombre: "Bajíos y playa de grava (Torellneset)", reservada: true, x: 330, z: 420, r: 175,
    especies: ["Morsa", "almejas", "beluga si se incluye en la población activa"],
    rasgos: "Bajíos con lechos de bivalvos, grava submarina para frotarse, playa de grava y descansadero para salir del agua",
    regla: "Descanso y alimentación, aparte de los muelles de edificio; sin comederos que sustituyan la búsqueda de almejas",
    montado: "del polo: los machos de morsa en la playa, la familia en su témpano sobre el banco de almejas, y las belugas",
  },
  {
    id: "T1", nombre: "Tundra insular", reservada: true, x: 318, z: 424, r: 70,
    especies: ["Reno", "buey almizclero", "liebre ártica", "lobo ártico", "zorro ártico"],
    rasgos: "Juncia, algodón ártico, musgo, líquenes, sauce rastrero, camarina, abedul enano y saxífraga; charcas, lomas, sotavento, rocas y madrigueras",
    regla: "Sin plataformas de torre; los pasos de los grandes herbívoros unen pastos, bebida y refugios; madrigueras fuera de las rutas de maquinaria",
    montado: "del polo: los renos en la tundra de musgo de Torellneset y el zorro en su pedrera. Sin montar: el buey almizclero y la liebre ártica",
  },
  {
    id: "T2", nombre: "Borde de tundra y nieve profunda", reservada: true, x: -447, z: -268, r: 45,
    especies: ["Oso polar (guarida temporal)", "zorro y lobo donde la ficha lo permita"],
    rasgos: "Ventisqueros y refugios de roca, con la costa cerca para que el oso llegue a focas y peces",
    regla: "La guarida de tierra no es el hábitat principal del oso: su alimento y su caza siguen ligados al hielo y al mar",
    montado: "del polo: la guarida de parto de la osa en el ventisquero al pie de Alkefjellet",
  },
  {
    id: "A1a", nombre: "Alkefjellet: acantilado y pedrera", reservada: true, x: -490, z: -400, r: 105,
    especies: ["Araos", "petreles donde corresponda", "flora abonada por guano"],
    rasgos: "Acantilado de columnas con cornisas desnudas y pedrera al pie; ninguna colonia de Adelia en este acantilado",
    regla: "Colonias y acantilados, cerrados a edificios, estaciones y rutas de vehículos",
    montado: "del polo: la cornisa de los araos y la madriguera del zorro bajo ellos",
  },
  {
    id: "A1b", nombre: "Colonia de pingüino Adelia", reservada: true, x: COLONIA_ADELIA.x, z: COLONIA_ADELIA.z, r: 30,
    especies: ["Pingüino Adelia"],
    rasgos: "Playa de guijarros y nidos, en una celda costera de grava aparte, fuera del descansadero de las morsas",
    regla: "Reserva cerrada a edificios, estaciones y rutas; las dos especies de pingüino ocupan colonias distintas",
    montado: "nuevo: los nidos de guijarros en anillo y una familia (la pareja y sus dos pollos)",
  },
  {
    id: "A1c", nombre: "Colonia de pingüino emperador", reservada: true, x: COLONIA_EMPERADOR.x, z: COLONIA_EMPERADOR.z, r: 34,
    especies: ["Pingüino emperador"],
    rasgos: "Hielo fijo propio, protegido del viento y separado de la costa de grava; nunca sobre témpanos móviles",
    regla: "Reserva cerrada a edificios, estaciones y rutas; las dos especies de pingüino ocupan colonias distintas",
    montado: "nuevo: el abrigo de la cresta con sus bloques de hielo y una familia (el padre con el pollo sobre los pies y la madre)",
  },
  {
    id: "A2", nombre: "Frente glaciar e icebergs de visita", reservada: false, x: 540, z: -60, r: 150,
    especies: ["Foca", "pingüino Adelia y petrel de las nieves según temporada"],
    rasgos: "Témpano estable para cría y muda de focas, témpano a la deriva junto a agua productiva y posaderos para petreles",
    regla: "Paradas temporales, no hábitats permanentes ni islas fijas: los témpanos derivan y no sostienen edificios ni son frontera",
    montado: "del polo: el frente de Bråsvellbreen, sus icebergs y la gaviota marfil en su nunatak. Las visitas de pingüino, sin montar (la matriz las da por provisionales)",
  },
  {
    id: "W1", nombre: "Casquete silvestre", reservada: true, x: -500, z: 312, r: 60,
    especies: ["Oso", "zorro", "lobo", "petrel", "árbol carnívoro de hielo", "abejas de las nieves", "arañas de las nieves"],
    rasgos: "Crestas de presión, cuevas y roca, ventisqueros, posaderos, manchas de flora baja y áreas de vuelo; el árbol carnívoro y su red de miel y abejas, en una celda silvestre propia",
    regla: "Sin torres, paneles, rutas de servicio ni puntos de alimentación humana; no es un bosque templado",
    montado: "nuevo: la cresta, el ventisquero, el posadero con su pareja de petreles y la celda del árbol carnívoro con su enjambre y sus arañas",
  },
];

export const celdaPolar = (id: CeldaId): Celda => CELDAS_POLARES.find((c) => c.id === id)!;

/** The cell a point is in: the smallest one that holds it (the Adelie colony is inside the gravel spit's circle too). */
export function celdaEn(x: number, z: number): Celda | undefined {
  let mejor: Celda | undefined;
  for (const c of CELDAS_POLARES) if (Math.hypot(c.x - x, c.z - z) <= c.r && (!mejor || c.r < mejor.r)) mejor = c;
  return mejor;
}

/** What the matrix leaves without a place (its «inventario con ubicación pendiente»): not drawn. */
export const PENDIENTES_MATRIZ: readonly { readonly que: string; readonly porque: string }[] = [
  { que: "pulpo", porque: "la matriz no le asigna zona: roca sumergida y refugio solo tras comprobar su ficha" },
  { que: "lemming", porque: "recomendado como especie futura, sin población aprobada" },
  { que: "búho nival", porque: "recomendación futura, fuera del plano base" },
  { que: "foca leopardo", porque: "recomendación futura, fuera del plano base" },
  { que: "bosque de algas australes", porque: "pendiente en el territorio polar: no se dibuja como confirmado" },
];

const NZ_ADELIA = "NZ Birds Online, «Adelie penguin» (pone 2 huevos, de 1 a 3, en una pequeña depresión forrada de guijarros que recoge o roba de los nidos vecinos; cría donde hay suelo sin hielo accesible desde la costa): https://nzbirdsonline.org.nz/species/adelie-penguin";
const AAD_EMPERADOR = "Australian Antarctic Program, «Emperor penguin» (la mayoría de las colonias, sobre el hielo fijo trabado entre islas o icebergs varados; solo el macho incuba; los machos cierran filas para compartir calor y así pierden hasta la mitad menos): https://www.antarctica.gov.au/about-antarctica/animals/penguins/emperor-penguin/";

/** A pebble nest of the colony: its middle and its radius, m (ours: 0,45 m of nest ×2 as everything alive outdoors, reglas §6.3). */
export interface NidoAdelia {
  readonly x: number;
  readonly z: number;
  readonly r: number;
  /** The family's own (the others are the colony's, empty: one family per kind). */
  readonly suyo: boolean;
}
const NIDO_R = 0.9;
/** The colony's nests in rings (Cold Sanctuary, territorio-polar.md: «nidos en anillo»): the family's in the middle. */
export function nidosAdelia(): readonly NidoAdelia[] {
  const out: NidoAdelia[] = [{ x: COLONIA_ADELIA.x, z: COLONIA_ADELIA.z, r: NIDO_R, suyo: true }];
  for (const [n, r] of [[6, 3.4], [11, 6.6]] as const)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r;
      out.push({ x: COLONIA_ADELIA.x + Math.cos(a) * r, z: COLONIA_ADELIA.z + Math.sin(a) * r, r: NIDO_R, suyo: false });
    }
  return out;
}

export interface FamiliaReserva {
  /** Its figure in the library (fauna/data/morfologia), or ours for the fiction of the tree's cell. */
  readonly especie: string;
  readonly nombre: string;
  readonly celda: CeldaId;
  readonly x: number;
  readonly z: number;
  /** Where its kind is from: the sanctuary is artificial and joins both poles, and says so. */
  readonly procede: "ártico" | "antártico" | "ficción";
  readonly miembros: readonly { readonly rol: string; readonly escala: number }[];
  readonly desc: string;
  readonly fuente: string;
}

/** One family per kind, each in its cell (the polo's own families are in hogares.ts and are not doubled here). */
export const FAMILIAS_RESERVAS: readonly FamiliaReserva[] = [
  {
    especie: "pinguino", nombre: "Pingüino de Adelia", celda: "A1b", x: COLONIA_ADELIA.x, z: COLONIA_ADELIA.z, procede: "antártico",
    miembros: [{ rol: "madre", escala: 1 }, { rol: "padre", escala: 1 }, { rol: "pollo", escala: 0.55 }, { rol: "pollo", escala: 0.5 }],
    desc: "La pareja y sus dos pollos en su nido de guijarros, en la grava de la orilla sur de Torellneset",
    fuente: NZ_ADELIA,
  },
  {
    especie: "pinguino-emperador", nombre: "Pingüino emperador", celda: "A1c", x: COLONIA_EMPERADOR.x, z: COLONIA_EMPERADOR.z, procede: "antártico",
    miembros: [{ rol: "padre", escala: 1 }, { rol: "madre", escala: 0.97 }, { rol: "pollo", escala: 0.4 }],
    desc: "El padre con el pollo sobre los pies y la madre, en el hielo fijo, al abrigo de la cresta",
    fuente: `${AAD_EMPERADOR}; un solo huevo: Wikipedia, https://en.wikipedia.org/wiki/Emperor_penguin`,
  },
  {
    especie: "petrel-niveo", nombre: "Petrel de las nieves", celda: "W1", x: POSADERO_PETREL.x, z: POSADERO_PETREL.z, procede: "antártico",
    miembros: [{ rol: "madre", escala: 1 }, { rol: "padre", escala: 1 }],
    desc: "La pareja en su repisa de roca sin nieve, en el posadero del casquete silvestre",
    fuente: "La matriz de earth/ice (A1 y W1: grietas y repisas rocosas sin nieve, posaderos); su figura y sus medidas, en fauna/data/morfologia/santuario1.ts",
  },
  {
    especie: "abeja-nieves", nombre: "Abejas de las nieves", celda: "W1", x: ARBOL_CARNIVORO.x, z: ARBOL_CARNIVORO.z, procede: "ficción",
    miembros: [{ rol: "enjambre", escala: 1 }],
    desc: "El enjambre que anida en el árbol carnívoro y hace su miel: un grupo, no abejas una a una",
    fuente: "Ficción del santuario (docs/cold-sanctuary/fauna/ice-sanctuary-ecology.md §2–3: anidan en el árbol y hacen los nidos con los nutrientes de lo que muere junto a él); la matriz: los enjambres se muestran como grupos",
  },
  {
    especie: "arana-nieves", nombre: "Arañas de las nieves", celda: "W1", x: ARBOL_CARNIVORO.x + 4, z: ARBOL_CARNIVORO.z - 3, procede: "ficción",
    miembros: [{ rol: "madre", escala: 1 }, { rol: "padre", escala: 0.7 }, { rol: "cría", escala: 0.35 }],
    desc: "La familia de arañas que caza abejas en las ramas bajas del árbol",
    fuente: "Ficción del santuario (docs/cold-sanctuary/fauna/ice-sanctuary-ecology.md §3: caza abejas cerca del árbol, adaptada al frío)",
  },
];
