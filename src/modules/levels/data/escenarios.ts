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
export type CargaEscenario = "s1-hielo" | "s1-sabana" | "s1-selva" | "s1-polo" | "s1-polo-dragon" | "s1-lengai" | "edificio-ring" | "edificio-casa" | "s2-nave" | "s2-planta" | "s2-fondo" | "s3-reino" | "s3-isla" | "s6" | "s8";

export interface Escenario {
  /** Its area id, the same as its cover's. */
  readonly id: string;
  readonly nivel: LevelId;
  readonly nombre: string;
  /** A short line: what it is. */
  readonly desc: string;
  /** Where it is in words, and on the globe: degrees and Earth radii (1 the surface; heights exaggerated to be seen). */
  readonly donde: string;
  readonly geo: { readonly lat: number; readonly lon: number; readonly r: number };
  readonly carga: CargaEscenario;
}

export const ESCENARIOS: readonly Escenario[] = [
  {
    id: "santuario",
    nivel: "terrestre",
    nombre: "El glaciar (santuario de hielo)",
    desc: "Los casquetes, la lengua del glaciar, la laguna y los edificios-árbol de Cold Sanctuary.",
    donde: "Noreste de Groenlandia, frente al glaciar 79N (docs/design/santuario1.md)",
    geo: { lat: 79.5, lon: -22, r: 1 },
    carga: "s1-hielo",
  },
  {
    id: "sabana",
    nivel: "terrestre",
    nombre: "La sabana del Serengeti",
    desc: "La segunda área del 1: la migración, los depredadores, el deinoterio que la ronda y la esfera del pangolín.",
    donde: "El Serengeti, Tanzania (2,3° S, 34,8° E; UNESCO, sitio 156)",
    geo: { lat: -2.3, lon: 34.8, r: 1 },
    carga: "s1-sabana",
  },
  {
    id: "selva",
    nivel: "terrestre",
    nombre: "La selva amazónica (Mamirauá)",
    desc: "La várzea: el bosque que se inunda 10-12 m cada año, el río de aguas blancas, el lago con las victorias regias y la anaconda.",
    donde: "Reserva Mamirauá, entre el Solimões y el Japurá, Amazonas, Brasil (2,3° S, 65,7° O; sitio Ramsar 623)",
    geo: { lat: -2.27, lon: -65.68, r: 1 },
    carga: "s1-selva",
  },
  {
    id: "polo",
    nivel: "terrestre",
    nombre: "El polo (estrecho de Hinlopen)",
    desc: "El hielo a la deriva entre Spitsbergen y Nordaustlandet: témpanos, la banquisa con sus charcas, los icebergs azules, el acantilado de aves de Alkefjellet, el frente de Austfonna y la playa de las morsas.",
    donde: "Estrecho de Hinlopen, Svalbard (79,8° N, 18,9° E; reserva natural de Nordaustlandet)",
    geo: { lat: 79.8, lon: 18.9, r: 1 },
    carga: "s1-polo",
  },
  {
    id: "polo-dragon",
    nivel: "terrestre",
    nombre: "El polo del dragón de hielo",
    desc: "Una copia del polo de Hinlopen con los edificios-árbol del 1 en claros del estrecho, sus pisos cerrados en cristal con puertas para las alfombras, y el dragón de hielo, su guardián, bailando su ronda alrededor.",
    donde: "Estrecho de Hinlopen, Svalbard (su copia: 80,1° N, 20,4° E; nuestro)",
    geo: { lat: 80.1, lon: 20.4, r: 1 },
    carga: "s1-polo-dragon",
  },
  {
    id: "lengai",
    nivel: "terrestre",
    nombre: "La sabana recreada (Ol Doinyo Lengai)",
    desc: "Los kopjes de granito de Gol en la llanura dorada, la charca de los elefantes con su baobab, el bosque de acacias de parasol y el volcán blanco de Ol Doinyo Lengai al fondo: una familia por especie, cada una en su hogar.",
    donde: "Kopjes de Gol, este del Serengeti, Área de Conservación del Ngorongoro, Tanzania (2,7° S, 35,1° E)",
    geo: { lat: -2.68, lon: 35.13, r: 1 },
    carga: "s1-lengai",
  },
  {
    id: "nave",
    nivel: "marino",
    nombre: "La nave de agua",
    desc: "La esfera llena de agua bajo el fondo, con el Sol y los planetas en sus burbujas y el kraken.",
    donde: "Bajo el fondo de la fosa de las Sandwich del Sur, en la roca",
    geo: { lat: -60.5, lon: -25, r: 0.93 },
    carga: "s2-nave",
  },
  {
    id: "planta",
    nivel: "marino",
    nombre: "La planta nuclear",
    desc: "Las cavernas de la central, excavadas en la roca tras la compuerta de la nave.",
    donde: "En la roca junto a la nave de agua (nuestro)",
    geo: { lat: -58.5, lon: -29, r: 0.9 },
    carga: "s2-planta",
  },
  {
    id: "fondo",
    nivel: "marino",
    nombre: "El fondo de la fosa",
    desc: "El fondo hadal a ~7 300 m: las chimeneas, el volcán, el pez borrón y el Ichthyotitan.",
    donde: "La fosa de las Sandwich del Sur, lo más hondo del océano Austral (~8 265 m)",
    geo: { lat: -60.5, lon: -25, r: 0.975 },
    carga: "s2-fondo",
  },
  {
    id: "reino",
    nivel: "aereo",
    nombre: "El reino de las nubes",
    desc: "Los pisos de madera a 40 km, la esfera de la abeja, el dragón y el lanzacohetes.",
    donde: "Sobre Galápagos, a ~40 km, por encima del mar de nubes",
    geo: { lat: -0.6, lon: -90.5, r: 1.12 },
    carga: "s3-reino",
  },
  {
    id: "isla",
    nivel: "aereo",
    nombre: "La isla",
    desc: "La isla de Galápagos bajo las nubes: los molinos-árbol, la caída de agua y el Quetzalcoatlus.",
    donde: "Una isla de Galápagos, al nivel del mar",
    geo: { lat: -0.6, lon: -90.5, r: 1 },
    carga: "s3-isla",
  },
  {
    id: "espacio",
    nivel: "espacio",
    nombre: "La órbita (Starship, estación y módulo)",
    desc: "La nodriza Starship, la estación y el módulo lunar junto a Bennu, con los asteroides y sus mentes.",
    donde: "En órbita, sobre el lanzacohetes del 3 (la distancia a Bennu, sin escala)",
    geo: { lat: -0.6, lon: -90.5, r: 1.45 },
    carga: "s6",
  },
  {
    id: "fotosfera",
    nivel: "sol",
    nombre: "La fotosfera del Sol",
    desc: "La civilización de plasma de los ofanim sobre la región activa 13664; la primera misión baja al núcleo.",
    donde: "El Sol (su distancia, sin escala)",
    geo: { lat: 35, lon: -150, r: 1.9 },
    carga: "s8",
  },
  {
    id: "ring",
    nivel: "sol",
    nombre: "El edificio del ring",
    desc: "Donde Doménica despierta del sueño del Sol: la arena con el octágono de MMA y, tras su puerta, el restaurante con la cocina en el centro.",
    donde: "En una ciudad de la Tierra (por definir, Berón); su punto, provisional, en Manaos",
    geo: { lat: -3.1, lon: -60.0, r: 1 },
    carga: "edificio-ring",
  },
  {
    id: "casa",
    nivel: "sol",
    nombre: "La Casa Santuario",
    desc: "El edificio autosuficiente: torre de cristal con terrazas ajardinadas; campos, hospital, residencia, acogida de perros y gatos, gimnasio y yoga, cada planta un compartimento.",
    donde: "En la misma ciudad de la Tierra que el ring (provisional, Manaos)",
    geo: { lat: -3.3, lon: -59.6, r: 1 },
    carga: "edificio-casa",
  },
];

/** The escenario of an id. */
export const escenario = (id: string | undefined): Escenario | undefined => ESCENARIOS.find((e) => e.id === id);
