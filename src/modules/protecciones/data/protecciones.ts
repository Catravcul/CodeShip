import { fact, type Fact } from "@modules/aerial-sanctuary/data/sources";
import { CENTRO_NUBES } from "@modules/aerial-sanctuary/data/pisos-nube";
import { BARRERA_FONDO, FENOMENOS_BARRERA, FENOMENOS_BORDE } from "@modules/aerial-sanctuary/data/limites-fondo";
import type { LimiteNatural } from "../domain/limite-escalonado";
import type { BarreraEsferica } from "../domain/barrera-esferica";
import type { BosqueCircular } from "../domain/bosque-en-circulos";
import type { TextosProteccion } from "../application/proteccion-viva";

/**
 * LA PROTECCIÓN DE CADA SANTUARIO (O7, O7b; Berón 2026-12-16 17:37: «estás corrientes son artificiales y sirven como
 * protección del sanctuary, cada sanctuary debe tener su protección natural/artificial… van en escalada de modo que
 * alguien que se acerque va sintiendo el movimiento y evita acercarse más, de ese modo ningún animal es afectado»).
 *
 * Todas con el mismo límite escalonado (`domain/limite-escalonado.ts`) y el mismo dibujo (columnas que giran y la
 * corriente alrededor de ella, `adapters/three/fondo-torbellinos.ts`, con la paleta de cada una): pasada la calma, una
 * banda de aviso que la mece y la empuja suave (menos que su paso más lento: se nota y se puede seguir), luego una banda
 * que empuja cada vez más y al final la devuelve (80 m/s: más que cualquier marcha, 72 m/s volando a ×9). Cada una,
 * calculada para que quepa todo lo que vive dentro (su guardián en su ronda, su fauna): ningún animal entra en ella
 * (`protecciones.test.ts`). Los fenómenos que imitan, reales con su fuente; su fuerza y su forma de anillo, nuestras.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;

/** El color del polvo de sus columnas y de la corriente (RGB 0–1) y el de sus chispas (una de cada siete motas). */
export interface PaletaProteccion {
  readonly polvo: readonly [number, number, number];
  readonly chispa: readonly [number, number, number];
}

/**
 * O17: cómo se ve su tormenta en el filtro de cámara (`adapters/three/tormenta-pantalla.ts`): las vetas que corren con
 * el viento y el velo que acaba casi tapándolo todo (RGB 0–1), lo que caen mientras corren (la nieve cae, el polvo
 * apenas), lo deprisa que corren (pantallas por segundo, a todo) y lo largas que son (fracción de la pantalla).
 */
export interface TormentaVista {
  readonly tipo: "nieve" | "arena" | "lluvia" | "nube" | "turbidez";
  readonly vetas: readonly [number, number, number];
  readonly velo: readonly [number, number, number];
  readonly caida: number;
  readonly rapidez: number;
  readonly largo: number;
  /** With lightning inside: a bolt and its glow now and then, more the nearer the edge. */
  readonly rayos?: boolean;
}

export interface Proteccion {
  /** La escena o área (`hielo`, `sabana`, `fondo`, `nave`, `reino`, `isla`, o el santuario aún sin construir). */
  readonly id: string;
  readonly santuario: 1 | 2 | 3 | 4 | 5 | 6 | 8;
  readonly nombre: string;
  readonly estado: "hecha" | "propuesta" | "no-hace-falta";
  /** Su escenario se retiró y ella se guarda por si vuelve (cuándo y por qué): ninguna escena la monta. */
  readonly guardada?: string;
  readonly tipo: "natural" | "artificial";
  /** Qué es y cómo se ve. */
  readonly que: string;
  /** Por qué esa y no otra (el fenómeno del sitio). */
  readonly porque: string;
  readonly fenomenos: readonly Fact<string>[];
  readonly limite?: LimiteNatural;
  /** O13: en vez del anillo, una esfera (el fondo del 2: `domain/barrera-esferica.ts`). */
  readonly barrera?: BarreraEsferica;
  /** Berón 2026-12-17: la selva, una esfera sin pared: el bosque que da vueltas (`domain/bosque-en-circulos.ts`). */
  readonly circulos?: BosqueCircular;
  readonly textos?: TextosProteccion;
  readonly paleta?: PaletaProteccion;
  /** O17: su tormenta en la pantalla (las que tienen borde que se ve). */
  readonly tormenta?: TormentaVista;
  /** Mece la cámara como un terremoto (sacudidas cortas y seguidas), no como el viento o el agua. */
  readonly temblor?: true;
}

const exagerado = (que: string): Fact<string> =>
  fact(`${que}: su fuerza (hasta 80 m/s), su anillo alrededor de todo y que crezca en escalada`, "ficcion", "nuestro (Berón 2026-12-16: «cada sanctuary debe tener su protección natural/artificial… van en escalada»)");

/** Las bandas comunes (m/s): el aviso, menos que su paso más lento (1,6 m/s andando); el tope, más que cualquier marcha. */
const AVISO_MS = 0.6;
const TOPE_MS = 80;

// ── El santuario 1, el hielo: el piteraq ──────────────────────────────────────────────────────────────────────────────

/**
 * El área polar del 1 (el estrecho de Nares): todo lo suyo cabe en ~1 210 m del centro (la anaconda en su recorrido,
 * el más lejano, con la S de su baile hacia fuera, O10; la fauna, hasta 740 m; los suelos, 813 m): la calma, hasta
 * 1 400 m. El mar llega a 4 km.
 */
export const LIMITE_HIELO: LimiteNatural = {
  centro: { x: 0, z: 0 },
  radioCalma: 1400,
  bandaAviso: 300,
  empujeAvisoMs: AVISO_MS,
  bandaLateral: 500,
  techoCalma: Infinity,
  bandaTecho: 0,
  empujeTopeMs: TOPE_MS,
  giro: 0.35,
  pasoTorbellino: 90,
  anchoTorbellino: 14,
};

const HIELO: Proteccion = {
  id: "hielo",
  santuario: 1,
  nombre: "El piteraq (el viento que baja del hielo)",
  estado: "hecha",
  guardada: "2026-12-26: el glaciar se retiró; su sitio lo tiene el polo del dragón, con la ventisca (`polo`)",
  tipo: "natural",
  que: "pasado el hielo y el mar de las ballenas, la nieve empieza a correr a ras del suelo y a girar en remolinos de nieve; más allá, la ventisca del viento catabático empuja de vuelta hacia el santuario, en tierra, en el agua y en el aire",
  porque: "el viento del Ártico de verdad: el aire frío y pesado que cae del casquete de Groenlandia por los fiordos (el piteraq) y se encauza por el estrecho de Nares",
  fenomenos: [
    fact("el piteraq: el viento catabático que baja del casquete de Groenlandia, de 50 a 80 m/s (el de Tasiilaq de 1970, ~90 m/s)", "real", `${W("Piteraq")}; ${W("Katabatic_wind")}`),
    fact("el viento encauzado por el estrecho de Nares: chorros de bajo nivel a lo largo del canal", "real", "Samelson y Barbour 2008, «Low-level jets, orographic effects, and extreme events in Nares Strait», Monthly Weather Review 136: 4746–4759"),
    fact("remolinos de nieve (snow devils): torbellinos como los de polvo, de nieve levantada", "real", W("Dust_devil")),
    fact("la ventisca (blizzard) y el «whiteout»: nieve soplada que baja la visibilidad a menos de 400 m, hasta no ver el horizonte ni el suelo", "real", `${W("Blizzard")}; ${W("Whiteout_(weather)")}`),
    exagerado("el viento"),
  ],
  limite: LIMITE_HIELO,
  textos: {
    lado: {
      1: "Piteraq: la nieve empieza a correr (la protección del santuario; los animales no pasan de aquí).",
      2: "Ventisca: te empuja de vuelta, más cuanto más te acercas.",
      3: "Ventisca cerrada: más allá no se pasa.",
    },
  },
  paleta: { polvo: [0.93, 0.96, 1], chispa: [0.7, 0.85, 1] },
  tormenta: { tipo: "nieve", vetas: [1, 1, 1], velo: [0.88, 0.91, 0.95], caida: 0.35, rapidez: 1.8, largo: 0.16 },
};

// ── El santuario 1, la sabana: los remolinos de polvo y el haboob ─────────────────────────────────────────────────────

/**
 * La sabana (cuadrada, de 15 km): un cuadrado de esquinas redondas (forma 6) para que quepan los kopjes de Moru en su
 * esquina (a 6 555 m en esa norma; el deinoterio, a 5 576 m): la calma, hasta 6 650 m; el tope, a 7 400 m, dentro del
 * terreno (7 500 m).
 */
export const LIMITE_SABANA: LimiteNatural = {
  centro: { x: 0, z: 0 },
  radioCalma: 6650,
  bandaAviso: 250,
  empujeAvisoMs: AVISO_MS,
  bandaLateral: 500,
  techoCalma: Infinity,
  bandaTecho: 0,
  empujeTopeMs: TOPE_MS,
  giro: 0.5,
  pasoTorbellino: 140,
  anchoTorbellino: 22,
  forma: 6,
};

const SABANA: Proteccion = {
  id: "sabana",
  santuario: 1,
  nombre: "Los remolinos de polvo y el haboob",
  estado: "hecha",
  tipo: "natural",
  que: "en el borde de la sabana, remolinos de polvo cada vez más grandes y, detrás, el muro de polvo de una tormenta que empuja de vuelta",
  porque: "lo que se ve en la sabana seca: las tolvaneras (remolinos de polvo) en las horas de calor y las tormentas de polvo de los frentes de tormenta; un río habría cortado la migración, y el viento no hiere a nadie",
  fenomenos: [
    fact("remolinos de polvo: de menos de 1 m a 90 m de ancho y de pocos metros a más de 1 km de alto, con vientos de ~20 m/s (los grandes, más de 27 m/s)", "real", W("Dust_devil")),
    fact("el haboob: el muro de polvo que levanta la corriente descendente de una tormenta", "real", W("Haboob")),
    fact("dentro del haboob la visibilidad cae a casi cero y el aire se vuelve del color del suelo levantado (pardo rojizo u ocre)", "real", `${W("Haboob")}; ${W("Dust_storm")}`),
    exagerado("los remolinos y el muro de polvo"),
  ],
  limite: LIMITE_SABANA,
  textos: {
    lado: {
      1: "Polvo: el viento se levanta (la protección del santuario; los animales no pasan de aquí).",
      2: "Tormenta de arena: te empuja de vuelta, más cuanto más te acercas.",
      3: "Haboob: más allá no se pasa.",
    },
  },
  paleta: { polvo: [0.74, 0.56, 0.36], chispa: [0.95, 0.82, 0.55] },
  tormenta: { tipo: "arena", vetas: [0.86, 0.68, 0.46], velo: [0.6, 0.42, 0.26], caida: 0.06, rapidez: 1.4, largo: 0.2 },
};

// ── El santuario 2: el fondo (O7) y la nave ───────────────────────────────────────────────────────────────────────────

const FONDO: Proteccion = {
  id: "fondo",
  santuario: 2,
  nombre: "La barrera de agua del fondo",
  estado: "hecha",
  tipo: "artificial",
  que: "el fondo de la fosa dentro de una esfera de agua turbia, como la nave (O13): masas de agua que chocan y se funden y cambian hacia dónde empujan; arrastran, expulsan y, en su capa de fuera, lanzan de vuelta; no dejan ver lo que hay al otro lado",
  porque: "Berón (O7): «estás corrientes son artificiales y sirven como protección del sanctuary»; (O13): «unos límites como si estuviera en una esfera… nubes que chocan y fusionan entre sí»; imitan remolinos, frentes, maelstroms y corrientes de turbidez",
  fenomenos: [FENOMENOS_BARRERA.corrientes, FENOMENOS_BARRERA.remolinos, FENOMENOS_BARRERA.maelstrom, FENOMENOS_BARRERA.turbidez, FENOMENOS_BARRERA.turbia, FENOMENOS_BARRERA.esfera, FENOMENOS_BORDE.artificial],
  barrera: BARRERA_FONDO,
  textos: {
    lado: {
      1: "El agua turbia te arrastra débilmente, hacia un lado y hacia otro: es la protección del santuario, una barrera de agua artificial que crece si sigues. Los animales no pasan de aquí.",
      2: "La corriente te expulsa hacia dentro, cada vez más fuerte: se puede luchar, pero no ganar.",
      3: "¡La barrera te lanza de vuelta a toda velocidad! Más allá no se pasa (la protección del santuario).",
    },
  },
  paleta: { polvo: [0.42, 0.4, 0.34], chispa: [0.35, 0.8, 1] },
  tormenta: { tipo: "turbidez", vetas: [0.46, 0.44, 0.36], velo: [0.16, 0.18, 0.16], caida: 0.03, rapidez: 0.35, largo: 0.08 },
};

const NAVE: Proteccion = {
  id: "nave",
  santuario: 2,
  nombre: "La montaña",
  estado: "no-hace-falta",
  tipo: "natural",
  que: "la nave está dentro de la montaña, llena de agua: su casco la cierra y solo se sale por las compuertas (la de arriba lleva al fondo, que tiene la suya)",
  porque: "no tiene borde abierto: nada que proteger más allá de su pared",
  fenomenos: [],
};

// ── El santuario 3: el reino de las nubes y la isla ───────────────────────────────────────────────────────────────────

/**
 * El reino, a 40 km: alrededor del centro de los pisos, el dragón ronda hasta 7 585 m (su cuerpo entero): la calma, hasta
 * 7 800 m. Sin techo (por debajo, la puerta a la isla).
 */
export const LIMITE_REINO: LimiteNatural = {
  centro: { x: CENTRO_NUBES.x, z: CENTRO_NUBES.z },
  radioCalma: 7800,
  bandaAviso: 400,
  empujeAvisoMs: AVISO_MS,
  bandaLateral: 800,
  techoCalma: Infinity,
  bandaTecho: 0,
  empujeTopeMs: TOPE_MS,
  giro: 0.6,
  pasoTorbellino: 160,
  anchoTorbellino: 30,
};

const REINO: Proteccion = {
  id: "reino",
  santuario: 3,
  nombre: "La tormenta eléctrica de la membrana",
  estado: "hecha",
  tipo: "artificial",
  que: "en el borde de la membrana del reino, la nube de una tormenta eléctrica que gira: primero sacude el aire en remolinos de cristales de hielo, luego se cierra, con sus chorros de luz azul subiendo, y la corriente la devuelve",
  porque: "el aire a 1 atm del reino es la membrana mágica de Cold Sanctuary (ficción): su borde es artificial; imita la tormenta eléctrica vista desde arriba (sus chorros azules llegan a la altura del reino), los vientos de la estratosfera tropical y la turbulencia en aire claro; es la misma catástrofe que lo guarda (Berón 2026-12-27: «en el mundo abierto limitan el mapa»)",
  fenomenos: [
    fact("los chorros azules (blue jets): descargas que suben de lo alto de una nube de tormenta hasta unos 50 km; el reino está a 40", "real", W("Upper-atmospheric_lightning")),
    fact("los vientos zonales de la estratosfera tropical: la oscilación cuasi bienal, de hasta ~30 m/s (el este más fuerte medido a 30 hPa, 29,6 m/s)", "real", `${W("Quasi-biennial_oscillation")}; Baldwin et al. 2001, «The quasi-biennial oscillation», Reviews of Geophysics 39: 179–229`),
    fact("la turbulencia en aire claro y las ondas de Kelvin-Helmholtz, donde dos capas de aire se cizallan", "real", `${W("Clear-air_turbulence")}; ${W("Kelvin–Helmholtz_instability")}`),
    fact("el borde es artificial: la membrana del reino (su aire a 1 atm, ficción) que mueve el aire de fuera en escalada", "ficcion", "Cold Sanctuary (la membrana mágica); Berón 2026-12-16 (O7): las protecciones, naturales o artificiales"),
    exagerado("el viento"),
  ],
  limite: LIMITE_REINO,
  textos: {
    lado: {
      1: "Tormenta eléctrica: el aire empieza a sacudirte (la protección del santuario; los animales no pasan de aquí).",
      2: "La nube se cierra, con rayos dentro: sus ráfagas te empujan de vuelta, más cuanto más te acercas.",
      3: "Tormenta cerrada: más allá no se pasa.",
    },
  },
  paleta: { polvo: [0.6, 0.67, 0.84], chispa: [0.7, 0.85, 1] },
  tormenta: { tipo: "nube", vetas: [0.8, 0.85, 0.96], velo: [0.38, 0.43, 0.58], caida: 0.04, rapidez: 1.5, largo: 0.22, rayos: true },
};

/**
 * La isla: alrededor de su cumbre, el quetzalcoatlus ronda hasta 7 136 m: la calma, hasta 7 300 m; el tope, a 8 500 m (el
 * mar del 3 llega hasta allí: `data/layout.ts` `SEA`).
 */
export const LIMITE_ISLA: LimiteNatural = {
  centro: { x: CENTRO_NUBES.x, z: CENTRO_NUBES.z },
  radioCalma: 7300,
  bandaAviso: 400,
  empujeAvisoMs: AVISO_MS,
  bandaLateral: 800,
  techoCalma: Infinity,
  bandaTecho: 0,
  empujeTopeMs: TOPE_MS,
  giro: 0.6,
  pasoTorbellino: 150,
  anchoTorbellino: 20,
};

const ISLA: Proteccion = {
  id: "isla",
  santuario: 3,
  nombre: "Las trombas marinas",
  estado: "hecha",
  tipo: "natural",
  que: "mar adentro, trombas marinas cada vez más grandes; la marejada y su viento la mecen y luego la devuelven hacia la isla, nadando o volando",
  porque: "en el mar tropical, las trombas de buen tiempo son lo que de verdad se levanta del agua en columnas; el viento no hiere a nadie",
  fenomenos: [
    fact("trombas marinas de buen tiempo: columnas de agua pulverizada que duran menos de 20 minutos, con vientos de menos de 30 m/s", "real", W("Waterspout")),
    exagerado("las trombas"),
  ],
  limite: LIMITE_ISLA,
  textos: {
    lado: {
      1: "Trombas: el mar se encrespa (la protección del santuario; los animales no pasan de aquí).",
      2: "Aguacero de las trombas: te empuja de vuelta, más cuanto más te acercas.",
      3: "Muro de agua: más allá no se pasa.",
    },
  },
  paleta: { polvo: [0.85, 0.92, 0.95], chispa: [0.55, 0.8, 0.95] },
  tormenta: { tipo: "lluvia", vetas: [0.86, 0.91, 0.96], velo: [0.55, 0.62, 0.68], caida: 0.7, rapidez: 2.2, largo: 0.2 },
};

// ── El santuario 3, las nubes de air/clouds: la misma tormenta eléctrica ──────────────────────────────────────────────

/** Las nubes en mundo abierto (modules/nubes-abierto): las diez islas llegan a ~1 400 m del centro; hacia arriba, lo que sube el vuelo para verlas enteras. */
export const LIMITE_NUBES: LimiteNatural = {
  centro: { x: 0, z: 0 },
  radioCalma: 1650,
  bandaAviso: 120,
  empujeAvisoMs: AVISO_MS,
  bandaLateral: 260,
  techoCalma: 1100,
  bandaTecho: 200,
  empujeTopeMs: TOPE_MS,
  giro: 0.5,
  pasoTorbellino: 120,
  anchoTorbellino: 24,
};
const NUBES_P: Proteccion = {
  ...REINO,
  id: "nubes",
  nombre: "La tormenta eléctrica de las nubes",
  que: "pasadas las diez islas, la nube de una tormenta eléctrica que gira: primero sacude el aire, luego se cierra con rayos dentro y la corriente la devuelve",
  porque: "es la catástrofe del santuario de las nubes, la misma que cierra el reino (Berón 2026-12-27: «en el mundo abierto limitan el mapa»)",
  fenomenos: [
    fact("la tormenta eléctrica: las corrientes de dentro de un cumulonimbo, que suben y bajan a decenas de m/s", "real", `${W("Thunderstorm")}; ${W("Cumulonimbus_cloud")}`),
    fact("la turbulencia en aire claro alrededor de las tormentas", "real", W("Clear-air_turbulence")),
    exagerado("el viento"),
  ],
  limite: LIMITE_NUBES,
  textos: {
    lado: REINO.textos!.lado,
    arriba: {
      1: "Arriba el aire se agita: la protección del santuario; los animales no pasan de aquí.",
      2: "La tormenta se cierra en lo alto: te baja de vuelta.",
      3: "Tormenta cerrada: más arriba no se pasa.",
    },
  },
};

// ── El santuario 1, earth medio: el muro de niebla ───────────────────────────────────────────────────────────────────

/** Earth medio (modules/earth-medium): su borde de tierra llega a ~1 060 m del centro, y de él cuelga la niebla; el terreno que se dibuja entero, a 1 440 m. */
export const LIMITE_EARTH_MEDIUM: LimiteNatural = {
  centro: { x: 0, z: 0 },
  radioCalma: 1160,
  bandaAviso: 80,
  empujeAvisoMs: AVISO_MS,
  bandaLateral: 160,
  techoCalma: 700,
  bandaTecho: 150,
  empujeTopeMs: TOPE_MS,
  giro: 0.5,
  pasoTorbellino: 100,
  anchoTorbellino: 20,
};
const EARTH_MEDIUM_P: Proteccion = {
  id: "earth-medium",
  santuario: 1,
  nombre: "El muro de niebla",
  estado: "hecha",
  tipo: "natural",
  que: "tras el borde de tierra, un banco de niebla densa que levantan juntos los minis de Tierra y de Aire: primero moja y mece, luego no deja ver y su viento la devuelve; fuera quedan las colinas de hoy, protegidas",
  porque: "la carpeta del santuario lo pide («borde con niebla densa», minis de Tierra y de Aire): los animales de dentro no deben salir a la naturaleza actual, ni la de hoy entrar",
  fenomenos: [
    fact("la niebla: la visibilidad baja de 1 km (en la densa, mucho menos)", "real", W("Fog")),
    fact("la niebla de valle: el aire frío se queda en el fondo entre las colinas, a veces varios días", "real", `${W("Fog")} (valley fog)`),
    fact("los frentes de racha: el viento frío que sale de una tormenta y llega de golpe", "real", W("Outflow_boundary")),
    exagerado("el viento que va con la niebla"),
  ],
  limite: LIMITE_EARTH_MEDIUM,
  textos: {
    lado: {
      1: "Niebla: el aire se enfría y se mueve (la protección del santuario; los animales no pasan de aquí).",
      2: "La niebla se cierra y su viento te empuja de vuelta, más cuanto más te acercas.",
      3: "Niebla cerrada: más allá no se pasa.",
    },
    arriba: {
      1: "Arriba la niebla se arremolina: la protección del santuario; los animales no pasan de aquí.",
      2: "La niebla se cierra en lo alto: te baja de vuelta.",
      3: "Niebla cerrada: más arriba no se pasa.",
    },
  },
  paleta: { polvo: [0.86, 0.9, 0.9], chispa: [0.96, 0.97, 0.95] },
  tormenta: { tipo: "nube", vetas: [0.94, 0.96, 0.96], velo: [0.8, 0.85, 0.84], caida: 0.03, rapidez: 1.1, largo: 0.2 },
};

// ── El santuario 1, la selva amazónica: el bosque que da vueltas ──────────────────────────────────────────────────────

/**
 * La selva (escenario `selva`): una esfera alrededor del centro de la várzea que cabe todas sus secciones (la más lejana,
 * la restinga, a ~185 m) y su fauna; las bandas, dentro del bosque dibujado (`SELVA.medio` 270 m).
 */
export const LIMITE_SELVA: BosqueCircular = { centro: { x: 0, y: 0, z: 0 }, radioCalma: 200, bandaAviso: 25, bandaGiro: 25, giroMax: 0.7 };

const SELVA_P: Proteccion = {
  id: "selva",
  santuario: 1,
  nombre: "El bosque que da vueltas",
  estado: "hecha",
  tipo: "natural",
  que: "una esfera sin pared: hacia el borde la niebla se espesa y el rumbo se tuerce sin notarlo hasta caminar en círculo; quien corre o vuela recto sale a la misma selva por donde entró, mirando al centro",
  porque: "en la várzea no hay viento ni corriente que sirva de borde (el agua sube y baja despacio); lo que de verdad pasa en un bosque cerrado es perderse: sin sol ni referencias la gente va en círculos",
  fenomenos: [
    fact("sin sol ni referencias, quien camina en un bosque va en círculos (algunos de menos de 20 m de diámetro)", "real", "Souman et al. 2009, «Walking straight into circles», Current Biology 19: 1538–1542"),
    fact("el dosel cerrado de la várzea tapa el sol: bajo él llega ~1–2 % de la luz", "real", W("Canopy_(biology)")),
    fact("la esfera, sus bandas y que se vuelva a entrar por donde se salió", "ficcion", "nuestro (Berón 2026-12-17 11:25: «una barrera más abstracta… perderse en el bosque e ir en círculos»)"),
  ],
  circulos: LIMITE_SELVA,
  textos: {
    lado: {
      1: "(La niebla se espesa… ¿por dónde venía?) La protección del santuario: el bosque da vueltas, los animales no pasan de aquí",
      2: "(Juraría que voy recto, pero el bosque gira conmigo)",
      3: "(¿No he pasado ya por aquí?) El bosque te ha devuelto",
    },
  },
};

// ── El santuario 1, el polo: la ventisca ─────────────────────────────────────────────────────────────────────────────

/**
 * El polo (escenario `polo`, el estrecho de Hinlopen): una esfera alrededor del centro del trozo que cabe sus seis
 * secciones (la más lejana, Alkefjellet, a ~525 m), su fauna y sus hábitats (el nunatak y las madrigueras, a ≤ 640 m);
 * el tope, en el borde de lo que se pisa (~700 m). Berón 2026-12-17 17:34: «se supone que la barrera debería ser la
 * ventisca»: la misma tormenta de borde que el hielo (O17: empuje que nunca deja llegar + nieve en la pantalla), con
 * techo, para que sea una esfera también hacia arriba (sobre los 100 m de Alkefjellet y el nunatak).
 */
export const LIMITE_POLO: LimiteNatural = {
  centro: { x: 0, z: 0 },
  radioCalma: 650,
  bandaAviso: 20,
  empujeAvisoMs: AVISO_MS,
  bandaLateral: 40,
  techoCalma: 450,
  bandaTecho: 120,
  empujeTopeMs: TOPE_MS,
  giro: 0.35,
  pasoTorbellino: 60,
  anchoTorbellino: 10,
};

const POLO_P: Proteccion = {
  id: "polo",
  santuario: 1,
  nombre: "La ventisca del estrecho",
  estado: "hecha",
  tipo: "natural",
  que: "una esfera sin pared: hacia el borde el viento levanta la nieve del hielo, que corre a ras del suelo y luego lo tapa todo; la ventisca empuja de vuelta hacia el centro, cada vez más fuerte, en el hielo, en el agua y en el aire, y nunca deja llegar al borde",
  porque: "en Svalbard el borde de verdad es la ventisca: el viento del este cae del casquete de Austfonna y se encauza por el estrecho de Hinlopen, levanta la nieve y con ella llega el whiteout, sin horizonte ni relieve",
  fenomenos: [
    fact("la ventisca (blizzard) y el «whiteout»: nieve soplada que baja la visibilidad a menos de 400 m, hasta no ver el horizonte ni el suelo", "real", `${W("Blizzard")}; ${W("Whiteout_(weather)")}`),
    fact("vientos catabáticos del casquete de Austfonna, y el viento encauzado por los estrechos de Svalbard (más fuerte que en mar abierto)", "real", `${W("Katabatic_wind")}; Skeie y Grønås 2000, «Strongly stratified easterly flows across Spitsbergen», Tellus A 52 (5)`),
    fact("la nieve que el viento arrastra a ras del suelo (drifting snow) y la que levanta por encima de los ojos, ~2 m (blowing snow), que tapa la vista", "real", W("Blowing_snow")),
    fact("la esfera, su techo y que nunca deje llegar al borde", "ficcion", "nuestro (Berón 2026-12-17: «el área debe estar limitada como una esfera»; 17:34: «la barrera debería ser la ventisca»)"),
    exagerado("el viento"),
  ],
  limite: LIMITE_POLO,
  textos: {
    lado: {
      1: "Nieve a ras del suelo: la protección del santuario; los animales no pasan de aquí.",
      2: "Ventisca: te empuja de vuelta, más cuanto más te acercas.",
      3: "Ventisca cerrada: más allá no se pasa.",
    },
    arriba: {
      1: "Arriba la nieve sopla: la protección del santuario también es un techo; los animales no pasan de aquí.",
      2: "Ventisca en lo alto: te baja de vuelta.",
      3: "Ventisca cerrada: más arriba no se pasa.",
    },
  },
  paleta: { polvo: [0.93, 0.96, 1], chispa: [0.7, 0.85, 1] },
  tormenta: { tipo: "nieve", vetas: [1, 1, 1], velo: [0.88, 0.91, 0.95], caida: 0.35, rapidez: 1.8, largo: 0.16 },
};

const PLANTA: Proteccion = {
  id: "planta",
  santuario: 2,
  nombre: "La roca",
  estado: "no-hace-falta",
  tipo: "natural",
  que: "la central está excavada en la roca junto a la nave: sus cavernas se cierran solas y solo se sale por la compuerta",
  porque: "no tiene borde abierto: la roca es su pared, como el casco de la nave",
  fenomenos: [],
};

const RING: Proteccion = {
  id: "ring",
  santuario: 8,
  nombre: "Los muros y la valla de la parcela",
  estado: "no-hace-falta",
  tipo: "artificial",
  que: "la Casa Santuario (con el ring en su sótano) es un edificio: cada planta tiene su fachada de cristal y su barandilla, el ring sus muros, y la plaza su valla con la verja a la calle",
  porque: "no tiene borde abierto: un edificio y su parcela vallada no necesitan más límite que sus muros y su valla",
  fenomenos: [],
};


/**
 * El oasis subterráneo (el 4; Berón 2026-12-28: «el catástrofe natural aquí será el terremoto»): un anillo dentro de la
 * caverna. Por el este la pared queda más cerca que él: ahí, donde se agarran los edificios, la roca está quieta. Su techo,
 * por encima de la bóveda: arriba para la roca.
 */
export const LIMITE_OASIS: LimiteNatural = {
  centro: { x: 0, z: 0 },
  radioCalma: 540,
  bandaAviso: 25,
  empujeAvisoMs: AVISO_MS,
  bandaLateral: 45,
  techoCalma: 300,
  bandaTecho: 60,
  empujeTopeMs: TOPE_MS,
  giro: 0.25,
  pasoTorbellino: 60,
  anchoTorbellino: 10,
};
const OASIS_P: Proteccion = {
  id: "oasis",
  santuario: 4,
  nombre: "El terremoto",
  estado: "hecha",
  tipo: "natural",
  que: "hacia la pared de la caverna la roca tiembla: primero un temblor que se nota en los pies; luego el suelo se sacude, cae polvo y arena de la bóveda y la empuja de vuelta, cada vez más fuerte, hasta no ver nada",
  porque: "el karst dinárico es tierra de terremotos: el de 1667 destruyó Dubrovnik, a unos 30 km de la cueva de Vjetrenica; y un terremoto avisa solo, porque su primera onda, la débil, llega antes que la que sacude",
  fenomenos: [
    fact("el terremoto de Dubrovnik de 1667, el mayor que se conoce en el sur de los Dinárides", "real", W("1667_Dubrovnik_earthquake")),
    fact("el terremoto de Ston–Slano, el 5 de septiembre de 1996: Mw 6,0, en el mismo karst que la cueva de Vjetrenica", "real", W("1996_Ston%E2%80%93Slano_earthquake")),
    fact("las ondas P llegan antes y sacuden poco; las S, después y con más fuerza: por eso hay unos segundos de aviso", "real", `${W("P_wave")}; ${W("Earthquake_early_warning_system")}`),
    fact("las cuevas guardan la huella de los terremotos: estalactitas rotas y bloques caídos de la bóveda", "real", `${W("Paleoseismology")}; Becker et al. 2006, «Speleoseismology: a critical perspective», J. Seismology 10: 371–388`),
    exagerado("el temblor"),
    fact("que tiemble siempre y solo junto a la pared, y que empuje hacia dentro", "ficcion", "nuestro (Berón 2026-12-28: «el catástrofe natural aquí será el terremoto»)"),
  ],
  limite: LIMITE_OASIS,
  textos: {
    lado: {
      1: "El suelo tiembla un poco: la protección del santuario; los animales no pasan de aquí.",
      2: "Terremoto: la roca se sacude y te devuelve, más cuanto más te acercas.",
      3: "Terremoto fuerte: más allá no se pasa.",
    },
    arriba: {
      1: "Arriba la bóveda cruje: la protección del santuario; los animales no pasan de aquí.",
      2: "La bóveda tiembla: te baja de vuelta.",
      3: "Terremoto fuerte: más arriba no se pasa.",
    },
  },
  paleta: { polvo: [0.62, 0.54, 0.5], chispa: [0.75, 0.68, 0.9] },
  tormenta: { tipo: "arena", vetas: [0.78, 0.7, 0.62], velo: [0.3, 0.25, 0.27], caida: 2.6, rapidez: 1.1, largo: 0.09 },
  temblor: true,
};

// ── Los santuarios aún sin construir: la propuesta, con su porqué ─────────────────────────────────────────────────────

const PROPUESTAS: readonly Proteccion[] = [
  {
    id: "nucleo",
    santuario: 5,
    nombre: "Las plumas de la lava",
    estado: "propuesta",
    tipo: "natural",
    que: "alrededor del castillo sobre el diamante, la lava empieza a hervir en burbujas y a levantar calor; más allá, plumas de convección que empujan de vuelta; en el mundo invertido, el viento del sol de plasma",
    porque: "un castillo que flota en lava: la convección de la lava (sus plumas y su corriente) es su borde natural",
    fenomenos: [fact("la convección del manto y las plumas", "real", `${W("Mantle_convection")}; ${W("Mantle_plume")}`)],
  },
  {
    id: "espacio",
    santuario: 6,
    nombre: "El escudo de partículas de Bennu",
    estado: "propuesta",
    tipo: "artificial",
    que: "lejos de la nodriza, la estación y los asteroides, una nube de partículas que choca suave con el traje (aviso) y luego los propulsores de la estación que la devuelven",
    porque: "en órbita no hay viento: Bennu suelta partículas de verdad (las vio OSIRIS-REx); el empuje, de propulsores, es artificial",
    fenomenos: [fact("Bennu expulsa partículas de su superficie", "real", "Lauretta et al. 2019, «Episodes of particle ejection from the surface of the active asteroid (101955) Bennu», Science 366: eaay3544")],
  },
  {
    id: "sol",
    santuario: 8,
    nombre: "Los bucles magnéticos",
    estado: "propuesta",
    tipo: "natural",
    que: "fuera de la región activa, el plasma empieza a fluir por los bucles del campo (aviso: tira de lado) y más allá los bucles la devuelven a lo largo de sus líneas",
    porque: "en el Sol el plasma sigue las líneas del campo magnético: los bucles coronales son el borde natural de una región activa",
    fenomenos: [fact("los bucles coronales: plasma atrapado a lo largo de las líneas del campo", "real", W("Coronal_loop"))],
  },
];

/** O7b: la de cada santuario y área (las hechas, con su límite, sus textos y su paleta). */
/**
 * La sabana nueva del 1 (SAB-MAP-001, modules/sabana): 8 × 8 km. Su anillo es un cuadrado de esquinas redondas (`forma`),
 * para que quepan las esquinas del mapa; su techo, alto, para verlo entero volando.
 */
export const LIMITE_SAB_MAP: LimiteNatural = {
  centro: { x: 0, z: 0 },
  radioCalma: 3760,
  bandaAviso: 40,
  empujeAvisoMs: AVISO_MS,
  bandaLateral: 90,
  techoCalma: 1400,
  bandaTecho: 160,
  empujeTopeMs: TOPE_MS,
  giro: 0.45,
  pasoTorbellino: 90,
  anchoTorbellino: 16,
  forma: 6,
};
const SAB_MAP_P: Proteccion = {
  id: "sab-map",
  santuario: 1,
  nombre: "La tormenta de polvo de la sabana",
  estado: "hecha",
  tipo: "natural",
  que: "una esfera sin pared: hacia el borde del mapa se levanta el polvo de la llanura en remolinos y, detrás, el muro pardo de la tormenta; empuja de vuelta hacia dentro, cada vez más fuerte, en el suelo y en el aire, y nunca deja llegar al borde",
  porque: "en una sabana el borde de verdad es el polvo: en la seca el viento levanta el suelo fino en remolinos y en las rachas de las tormentas, y tapa el horizonte; la sabana es un mapa nuestro, y su borde, el mismo fenómeno",
  fenomenos: [
    fact("remolinos de polvo (tolvaneras): de menos de 1 m a 90 m de ancho y de pocos metros a más de 1 km de alto, en las horas de calor de la sabana seca", "real", W("Dust_devil")),
    fact("el haboob: el muro de polvo que levanta la corriente descendente de una tormenta; dentro la visibilidad cae a casi cero y el aire toma el color del suelo", "real", `${W("Haboob")}; ${W("Dust_storm")}`),
    fact("la esfera, su techo y que nunca deje llegar al borde", "ficcion", "nuestro (Berón 2026-12-17: «el área debe estar limitada como una esfera»)"),
    exagerado("los remolinos y el muro de polvo"),
  ],
  limite: LIMITE_SAB_MAP,
  textos: {
    lado: {
      1: "Polvo: el viento se levanta (la protección del santuario; los animales no pasan de aquí).",
      2: "Tormenta de polvo: te empuja de vuelta, más cuanto más te acercas.",
      3: "Muro de polvo: más allá no se pasa.",
    },
    arriba: {
      1: "Arriba sopla el polvo: la protección del santuario también es un techo; los animales no pasan de aquí.",
      2: "Polvo en lo alto: te baja de vuelta.",
      3: "Muro de polvo: más arriba no se pasa.",
    },
  },
  paleta: { polvo: [0.8, 0.66, 0.46], chispa: [0.96, 0.86, 0.62] },
  tormenta: { tipo: "arena", vetas: [0.9, 0.76, 0.54], velo: [0.7, 0.55, 0.36], caida: 0.06, rapidez: 1.4, largo: 0.2 },
};

export const PROTECCIONES_SANTUARIOS: readonly Proteccion[] = [HIELO, SABANA, SELVA_P, EARTH_MEDIUM_P, POLO_P, SAB_MAP_P, FONDO, NAVE, PLANTA, REINO, ISLA, NUBES_P, OASIS_P, RING, ...PROPUESTAS];

/** La de un área con anillo (`hielo`, `sabana`, `reino`, `isla`; el fondo, con su esfera: `barreraDe`). */
export function proteccion(id: string): Proteccion & { readonly limite: LimiteNatural; readonly textos: TextosProteccion; readonly paleta: PaletaProteccion; readonly tormenta: TormentaVista } {
  const p = PROTECCIONES_SANTUARIOS.find((q) => q.id === id);
  if (!p?.limite || !p.textos || !p.paleta || !p.tormenta) throw new Error(`Sin protección hecha: ${id}`);
  return p as Proteccion & { readonly limite: LimiteNatural; readonly textos: TextosProteccion; readonly paleta: PaletaProteccion; readonly tormenta: TormentaVista };
}

/** O13: la de un área con esfera (`fondo`). */
export function barreraDe(id: string): Proteccion & { readonly barrera: BarreraEsferica; readonly textos: TextosProteccion; readonly paleta: PaletaProteccion; readonly tormenta: TormentaVista } {
  const p = PROTECCIONES_SANTUARIOS.find((q) => q.id === id);
  if (!p?.barrera || !p.textos || !p.paleta || !p.tormenta) throw new Error(`Sin barrera esférica: ${id}`);
  return p as Proteccion & { readonly barrera: BarreraEsferica; readonly textos: TextosProteccion; readonly paleta: PaletaProteccion; readonly tormenta: TormentaVista };
}
