/**
 * THE TITANS (Berón 2026-12-31: «los titanes deben verse como los seres más poderosos del santuario, estaba pensando en que
 * podrían tener aspecto interplanetario»; docs/design/macrocosmos.md §7.8c). One per sanctuary at war, level 10, fiction: a
 * body of night sky with a real world of the Solar System for its head and its armour, akin to its sanctuary's element, and
 * its light model (tools/blender/titanes.py → public/modelos/guerra/<id>.glb.gz). Their looks and which world each one is,
 * our proposal. What they do in a match is not here (the neutral side's).
 */
export interface Titan {
  /** Its species on the field and its model's file. */
  readonly id: string;
  readonly escenario: string;
  readonly nombre: string;
  readonly que: string;
  /** The world it is made of. */
  readonly astro: string;
  /** What its body takes from that world, real, each with its source. */
  readonly rasgos: readonly RasgoTitan[];
}
export interface RasgoTitan {
  readonly rasgo: string;
  readonly da: string;
  readonly real: string;
  readonly fuente: string;
}

/** The level they are born with and keep. */
export const NIVEL_TITAN = 10;

const ESA_MARTE = "ESA, Geography of Mars (https://m.esa.int/Our_Activities/Space_Science/Mars_Express/Geography_of_Mars)";
const NASA_ENCELADO = "NASA, Cassini: Enceladus (https://science.nasa.gov/mission/cassini/science/enceladus)";
const JPL_HEXAGONO = "NASA/JPL, Saturn's hexagon (https://www.jpl.nasa.gov/news/nasas-cassini-spacecraft-obtains-best-views-of-saturn-hexagon/)";
const NASA_NEPTUNO = "NASA, Neptune: Facts (https://science.nasa.gov/neptune/facts)";
const SLAC_DIAMANTES = "SLAC 2017, «diamond rain» (https://www6.slac.stanford.edu/news/2017-08-21-scientists-create-diamond-rain-forms-interior-icy-giant-planets)";
const NASA_IO = "NASA, Io: Facts (https://science.nasa.gov/jupiter/jupiter-moons/io/facts)";
const NASA_TYCHO = "NASA, Tycho Crater on the Moon (https://science.nasa.gov/resource/tycho-crater-on-the-moon-labeled/)";
const NASA_LUNA = "NASA, Moon: Facts (https://science.nasa.gov/moon/facts/)";

export const TITANES: readonly Titan[] = [
  {
    id: "titan-sabana",
    escenario: "sabana",
    nombre: "El titán de Marte",
    que: "Un desierto entero puesto en pie, con un volcán en cada hombro y sus dos lunas dándole vueltas.",
    astro: "Marte",
    rasgos: [
      { rasgo: "Monte Olimpo", da: "los volcanes de los hombros", real: "El mayor volcán conocido: 26 km sobre la llanura que lo rodea. Hoy no echa lava; la del titán es ficción", fuente: ESA_MARTE },
      { rasgo: "Valles Marineris", da: "la grieta del pecho y la de la boca", real: "Una grieta de 4000 km de largo y 7 km de hondo", fuente: ESA_MARTE },
    ],
  },
  {
    id: "titan-polo-dragon",
    escenario: "polo-dragon",
    nombre: "El titán de Encélado",
    que: "Una luna de hielo que guarda un mar dentro: sus géiseres le nacen de la espalda como alas.",
    astro: "Encélado, luna de Saturno",
    rasgos: [
      { rasgo: "Géiseres", da: "los chorros de la espalda", real: "Lanzan vapor y hielo del océano que hay bajo la corteza, a unos 1300 km/h", fuente: NASA_ENCELADO },
      { rasgo: "Rayas de tigre", da: "las cuatro grietas azules del pecho", real: "Cuatro fracturas de unos 135 km en el polo sur, de donde salen los chorros", fuente: NASA_ENCELADO },
      { rasgo: "Anillo E", da: "el hielo que le rodea la cadera", real: "El anillo de Saturno que alimenta el hielo de sus géiseres", fuente: NASA_ENCELADO },
    ],
  },
  {
    id: "titan-reino",
    escenario: "reino",
    nombre: "El titán de Saturno",
    que: "Un mundo hecho de nubes: lleva sus anillos por corona, una capa de tormenta y rayos en las manos.",
    astro: "Saturno",
    rasgos: [
      { rasgo: "Anillos", da: "el halo de la cabeza y los de los brazos", real: "De dentro afuera, C, B, la división de Cassini, A y F", fuente: "NASA, Cassini: Saturn (https://solarsystem.nasa.gov/missions/cassini-hds/science/saturn)" },
      { rasgo: "Hexágono", da: "la coronilla de seis lados", real: "Una corriente de viento de seis lados y unos 30 000 km de ancho en su polo norte, a unos 320 km/h", fuente: JPL_HEXAGONO },
    ],
  },
  {
    id: "titan-fondo",
    escenario: "fondo",
    nombre: "El titán de Neptuno",
    que: "El azul más hondo que hay: corona de diamantes, un huracán en el pecho y los vientos por capa.",
    astro: "Neptuno",
    rasgos: [
      { rasgo: "Gran Mancha Oscura", da: "la tormenta del pecho", real: "Vista en 1989, tan grande que la Tierra cabía dentro; ya no está, y han salido otras", fuente: NASA_NEPTUNO },
      { rasgo: "Vientos", da: "las cintas de la espalda", real: "Pasan de 2000 km/h", fuente: NASA_NEPTUNO },
      { rasgo: "Tritón", da: "la luna rosada", real: "La única luna grande que gira al revés que su planeta", fuente: NASA_NEPTUNO },
      { rasgo: "Lluvia de diamantes", da: "la corona y las púas", real: "Hipótesis: el laboratorio ha formado diamantes a la presión de su interior", fuente: SLAC_DIAMANTES },
    ],
  },
  {
    id: "titan-oasis",
    escenario: "oasis",
    nombre: "El titán de Ío",
    que: "Una luna que arde por dentro: de los hombros le brotan penachos de azufre como hongos de fuego.",
    astro: "Ío, luna de Júpiter",
    rasgos: [
      { rasgo: "Volcanes", da: "los cráteres negros y los penachos", real: "El mundo con más volcanes activos del Sistema Solar: cientos", fuente: NASA_IO },
      { rasgo: "Azufre", da: "los amarillos y los rojos de la piel", real: "Sus colores se explican por el azufre y sus compuestos", fuente: NASA_IO },
      { rasgo: "Lagos de lava", da: "el lago del pecho", real: "La lava llena los cráteres y rehace la superficie", fuente: NASA_IO },
    ],
  },
  {
    id: "titan-earth-medium",
    escenario: "earth-medium",
    nombre: "El titán de la Luna",
    que: "La Luna que vieron los dinosaurios, puesta en pie: un cráter con sus rayos en el pecho y la Tierra, pequeña, sobre el hombro.",
    astro: "la Luna",
    rasgos: [
      { rasgo: "Tycho", da: "el cráter del pecho, con sus rayos", real: "Un cráter de 85 km cuyos rayos cruzan casi toda la cara visible. Se cree que tiene unos 108 millones de años: los animales de Hell Creek, que son de hace 66, ya lo verían", fuente: NASA_TYCHO },
      { rasgo: "Mares lunares", da: "las manchas oscuras de la cabeza y de la armadura", real: "Cuencas de impacto que se llenaron de lava hace entre 4200 y 1200 millones de años", fuente: NASA_LUNA },
      { rasgo: "Cráteres", da: "los hoyos de toda la piel", real: "Se conservan miles de millones de años: guardan la historia de los golpes que recibió", fuente: NASA_LUNA },
    ],
  },
];

export const titanDe = (escenario: string): Titan | undefined => TITANES.find((t) => t.escenario === escenario);
export const titan = (id: string): Titan | undefined => TITANES.find((t) => t.id === id);
