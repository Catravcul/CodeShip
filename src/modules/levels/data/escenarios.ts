import type { LevelId } from "./levels";

/**
 * LOS ESCENARIOS (Berón 2026-12-16 21:07: «en mi mente cada sanctuary tiene varios escenarios, por ejemplo el de tierra
 * tiene la sabana y el glaciar, el agua tiene el fondo marino y la nave… el de aire tiene el reino de nubes y la isla…
 * en el mapa mundi mejor mostremos directamente los puntos… de cada escenario… solo la opción de ir a cualquier
 * escenario»; «cada escenario debe ser independiente para cargarse directamente desde la portada de inicio»).
 *
 * Cada escenario es un punto del mapa del mundo y se carga solo (`carga`, boot.ts): el santuario de hielo, la nave del 2,
 * el reino y la isla del 3, la órbita del 6 y el Sol, cada uno su página; la sabana, la planta y el fondo de la fosa, en
 * src/escena-suelta.ts, sin cargar antes el santuario que los contiene. Sus `area` son las de sus portadas
 * (ui/loading-pictures.ts `PORTADAS`: una prueba lo vigila), así que un escenario nuevo necesita su portada.
 */
export type CargaEscenario = "s1-sabana" | "s1-selva" | "s1-earth-medium" | "s1-polo-dragon" | "s1-terreno-polar" | "edificio-ring" | "s2-nave" | "s2-planta" | "s2-fondo" | "s3-reino" | "s3-isla" | "s3-nubes" | "s4-oasis" | "s6" | "s8";

export interface Escenario {
  /** Its area id, the same as its cover's. */
  readonly id: string;
  readonly nivel: LevelId;
  readonly nombre: string;
  /** A short line: what it is. */
  readonly desc: string;
  /** Where it is in words, and on the globe: degrees and Earth radii (1 the surface; heights exaggerated to be seen). */
  readonly donde: string;
  /** The same, in a few words, for its card on the map; and its weather, in a word or two. */
  readonly lugar: string;
  readonly clima: string;
  /** Its line on that card, instead of `desc`, when Berón has given one. */
  readonly lema?: string;
  readonly geo: { readonly lat: number; readonly lon: number; readonly r: number };
  readonly carga: CargaEscenario;
  /** Another has taken its place in the open world: on no menu there, but a game kept in it still opens, and the wars have it. */
  readonly soloGuerras?: true;
}

export const ESCENARIOS: readonly Escenario[] = [
  {
    id: "polo-dragon",
    nivel: "terrestre",
    nombre: "El polo del dragón de hielo",
    desc: "El hielo a la deriva del estrecho de Hinlopen, con sus icebergs azules, el acantilado de aves y la playa de las morsas; los edificios-árbol con sus humanos, un maestro por especie, el Wendigo, y el dragón de hielo con la morsa, la insignia, bailando su ronda alrededor.",
    donde: "Estrecho de Hinlopen, Svalbard (79,8° N, 18,9° E; reserva natural de Nordaustlandet)",
    lugar: "Svalbard, océano Ártico",
    clima: "Polar",
    geo: { lat: 79.8, lon: 18.9, r: 1 },
    carga: "s1-polo-dragon",
  },
  {
    // The same ice sanctuary recreated with the polar buildings of cast-love/earth/ice (docs/design/terreno-polar.md): its
    // law, its guardian and its insignias are the pole of the dragon's (ley-santuarios.ts has one entry for both).
    id: "terreno-polar",
    nivel: "terrestre",
    nombre: "El Terreno Polar (el santuario de hielo nuevo)",
    desc: "El mismo estrecho de Hinlopen con los seis edificios polares, torres que flotan alrededor de su tronco de mar: Entrenamiento con sus salas, Ciencias, Cultivo, Convivencia, Residencia y el Edificio Maestro, cada uno en su nodo del plano; se sube a bordo por los muelles y, de piso en piso, en alfombra.",
    donde: "Estrecho de Hinlopen, Svalbard (79,8° N, 18,9° E); los edificios y su plano, de la carpeta earth/ice (propuesta)",
    lugar: "Svalbard, océano Ártico",
    clima: "Polar",
    geo: { lat: 79.8, lon: 22.5, r: 1 },
    carga: "s1-terreno-polar",
  },
  {
    id: "sabana",
    nivel: "terrestre",
    nombre: "La Sabana (Santuario 01)",
    desc: "El diseño nuevo de la sabana, 8 × 8 km: las mesetas, la cordillera con su valle colgado y su cascada, el lago central, los ríos y los humedales, con los edificios-árbol lejos unos de otros (el primero, SAB-002, con sus salas aparte).",
    donde: "Un mapa nuestro (SAB-MAP-001); su sol, el de una sabana de África oriental (2,3° S)",
    lugar: "África oriental",
    clima: "Cálido",
    lema: "La majestuosidad de la sabana se refleja en un santuario donde la vida prospera en equilibrio.",
    geo: { lat: -2.3, lon: 34.8, r: 1 },
    carga: "s1-sabana",
  },
  {
    id: "selva",
    nivel: "terrestre",
    nombre: "La selva amazónica (Mamirauá)",
    desc: "La várzea: el bosque que se inunda 10-12 m cada año, el río de aguas blancas, el lago con las victorias regias y la anaconda.",
    donde: "Reserva Mamirauá, entre el Solimões y el Japurá, Amazonas, Brasil (2,3° S, 65,7° O; sitio Ramsar 623)",
    lugar: "Amazonas, Brasil",
    clima: "Cálido y húmedo",
    geo: { lat: -2.27, lon: -65.68, r: 1 },
    carga: "s1-selva",
    // (Berón 2027-01-02: «earth nivel medio… va a reemplazar a amazonas, amazonas queda como mapa en guerras».)
    soloGuerras: true,
  },
  {
    // The sanctuary of the folder «Santuario-de-la-tierra» (docs/design/earth-medium.md): it took the selva's place in the open world.
    id: "earth-medium",
    nivel: "terrestre",
    nombre: "Earth medio (el santuario del Cretácico)",
    desc: "La naturaleza de Hell Creek hace 66 millones de años: bosque de coníferas, llanura de helechos, río con lagunas y lomas de colores; alrededor, once islas de tierra sostenidas por árboles, una por edificio, con la fauna pasando por debajo, y un muro de niebla que lo cierra.",
    donde: "Hell Creek, Montana (47,6° N, 107° O), a finales del Cretácico; el terreno y los edificios, de la carpeta Santuario-de-la-tierra (propuesta)",
    lugar: "Hell Creek, Montana",
    clima: "Templado y húmedo",
    geo: { lat: 47.6, lon: -107, r: 1 },
    carga: "s1-earth-medium",
  },
  {
    id: "nave",
    nivel: "marino",
    nombre: "La nave de agua",
    desc: "La esfera llena de agua bajo el fondo, con el Sol y los planetas en sus burbujas y el kraken.",
    donde: "Bajo el fondo de la fosa de las Sandwich del Sur, en la roca",
    lugar: "Bajo la fosa de las Sandwich del Sur",
    clima: "Interior, a cubierto",
    geo: { lat: -60.5, lon: -25, r: 0.93 },
    carga: "s2-nave",
  },
  {
    id: "planta",
    nivel: "marino",
    nombre: "La planta nuclear",
    desc: "Las cavernas de la central, excavadas en la roca tras la compuerta de la nave.",
    donde: "En la roca junto a la nave de agua (nuestro)",
    lugar: "En la roca, junto a la nave de agua",
    clima: "Interior, a cubierto",
    geo: { lat: -58.5, lon: -29, r: 0.9 },
    carga: "s2-planta",
  },
  {
    id: "fondo",
    nivel: "marino",
    nombre: "El fondo de la fosa",
    desc: "El fondo hadal a ~7 300 m: las chimeneas, el volcán, el pez borrón y el Ichthyotitan.",
    donde: "La fosa de las Sandwich del Sur, lo más hondo del océano Austral (~8 265 m)",
    lugar: "Fosa de las Sandwich del Sur",
    clima: "Agua casi helada, sin luz",
    geo: { lat: -60.5, lon: -25, r: 0.975 },
    carga: "s2-fondo",
  },
  {
    id: "reino",
    nivel: "aereo",
    nombre: "El reino de las nubes",
    desc: "Los pisos de madera a 40 km, la esfera de la abeja, el dragón y el lanzacohetes.",
    donde: "Sobre Galápagos, a ~40 km, por encima del mar de nubes",
    lugar: "Sobre Galápagos, a 40 km",
    clima: "Frío, con el aire muy fino",
    geo: { lat: -0.6, lon: -90.5, r: 1.12 },
    carga: "s3-reino",
  },
  {
    id: "isla",
    nivel: "aereo",
    nombre: "La isla",
    desc: "La isla de Galápagos bajo las nubes: los molinos-árbol, la caída de agua y el Quetzalcoatlus.",
    donde: "Una isla de Galápagos, al nivel del mar",
    lugar: "Islas Galápagos",
    clima: "Cálido",
    geo: { lat: -0.6, lon: -90.5, r: 1 },
    carga: "s3-isla",
  },
  {
    // The sanctuary of cast-love/air/clouds (docs/design/nubes-abierto.md): another escenario of the 3; the kingdom and the island stay.
    id: "nubes",
    nivel: "aereo",
    nombre: "Las nubes (el santuario de aire nuevo)",
    desc: "Un territorio natural que flota, con bosque de niebla, pradera, humedal, farallones y meseta, y a su alrededor diez islas, una por edificio, cada una sostenida por su mini Comandante del Gas; sobre ellas vuela el colosal, un dragón de gas. De una a otra se va volando.",
    donde: "Un cielo nuestro, sobre un mar de nubes; el territorio y los edificios, de la carpeta air/clouds (propuesta)",
    lugar: "Sobre el mar de nubes",
    clima: "Templado, con brisa",
    geo: { lat: 6, lon: -84, r: 1.12 },
    carga: "s3-nubes",
  },
  {
    id: "oasis",
    nivel: "subterraneo",
    nombre: "El oasis subterráneo",
    desc: "Una caverna de más de un kilómetro que un colosal de agua y uno de fuego ahuecaron juntos: un lago para bucear, terrazas de agua caliente, un gran árbol violeta que alumbra, y los edificios agarrados a la pared.",
    donde: "Bajo el karst dinárico, junto a la cueva Vjetrenica y el polje de Popovo (Herzegovina, 42,8° N, 18,0° E); la caverna, nuestra",
    lugar: "Bajo Herzegovina, en el karst dinárico",
    clima: "Templado y húmedo, sin sol",
    geo: { lat: 42.85, lon: 17.98, r: 0.9 },
    carga: "s4-oasis",
  },
  {
    id: "espacio",
    nivel: "espacio",
    nombre: "La órbita (Starship, estación y módulo)",
    desc: "La nodriza Starship, la estación y el módulo lunar junto a Bennu, con los asteroides y sus mentes.",
    donde: "En órbita, sobre el lanzacohetes del 3 (la distancia a Bennu, sin escala)",
    lugar: "En órbita",
    clima: "Sin aire",
    geo: { lat: -0.6, lon: -90.5, r: 1.45 },
    carga: "s6",
  },
  {
    id: "fotosfera",
    nivel: "sol",
    nombre: "La fotosfera del Sol",
    desc: "La civilización de plasma de los ofanim sobre la región activa 13664; la primera misión baja al núcleo.",
    donde: "El Sol (su distancia, sin escala)",
    lugar: "El Sol",
    clima: "Plasma a unos 5500 °C",
    geo: { lat: 35, lon: -150, r: 1.9 },
    carga: "s8",
  },
  {
    id: "ring",
    nivel: "sol",
    nombre: "La Casa Santuario",
    desc: "El edificio autosuficiente (Berón 2026-12-18: el ring ampliado): torre de cristal con terrazas ajardinadas; en el sótano el octágono de MMA donde Doménica despierta del sueño del Sol, el restaurante con grandes ventanales, campos, hospital, residencia, acogida de perros y gatos, gimnasio y yoga, cada planta un compartimento.",
    donde: "En una ciudad de la Tierra (por definir, Berón); su punto, provisional, en Manaos",
    lugar: "Manaos (provisional)",
    clima: "Cálido y húmedo",
    geo: { lat: -3.1, lon: -60.0, r: 1 },
    carga: "edificio-ring",
  },
];
/** Those of the world map: where one can go in the open world. */
export const ESCENARIOS_ABIERTOS: readonly Escenario[] = ESCENARIOS.filter((e) => !e.soloGuerras);


/** Every escenario by name. */
export const nombreEscenario = (id: string): string => ESCENARIOS.find((e) => e.id === id)?.nombre ?? id;

/** The escenario of an id. */
export const escenario = (id: string | undefined): Escenario | undefined => ESCENARIOS.find((e) => e.id === id);
