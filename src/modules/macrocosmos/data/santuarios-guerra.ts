import { insigniasDe, type InsigniaDef } from "@modules/insignias/data/insignias";
import { catastrofeDe } from "./catastrofe";
import { edificio, type Edificio, type Grande } from "./ejercito";
import type { Esfera } from "./hechizos";
import { COMANDANTE } from "./mapa";
import { TERMINAL } from "./turismo";
import { actividad, type Actividad } from "./heroes";

/**
 * WHAT EACH SANCTUARY BRINGS TO A WAR (docs/design/macrocosmos.md §7, the canon's D-C4 «cada santuario con su propio
 * catálogo de edificios»): the light model of each building that already exists in its scene (tools/guerra/ligeros.mjs;
 * the others are drawn by code), who its masters, insignias, guardian and final boss are. A new sanctuary is one entry.
 */
/** What the commander of a key place carries per minute to each side with a building standing by it. */
export interface TraeClave {
  readonly agua: number;
  readonly energia: number;
}
/** Per minute: the water of a colossal, the energy its minis give to each of so many buildings, and the food of its fruit. */
export interface RindeColosal {
  readonly agua: number;
  readonly energia: number;
  readonly hasta: number;
  readonly alimentos?: number;
}
/**
 * HOW HARD A MAP IS (Berón 2027-01-01: «el de acantilados es el nivel fácil, el del prehistórico es nivel medio… a todas las
 * unidades neutras y al titán se les incrementa el nivel inicial en 1, y el nivel difícil lo aumentan en 2, se debe aplicar
 * la lógica de los hechizos pasivos de área de ataque y tal conforme a los nuevos niveles»): how many levels over the usual
 * ones everyone of nobody's side is BORN with in that land. Where a war joins several lands, each by its own.
 */
export type Dificultad = "facil" | "medio" | "dificil";
export const DIFICULTADES: Readonly<Record<Dificultad, { readonly nombre: string; readonly niveles: 0 | 1 | 2 }>> = {
  facil: { nombre: "Fácil", niveles: 0 },
  medio: { nombre: "Medio", niveles: 1 },
  dificil: { nombre: "Difícil", niveles: 2 },
};
export interface SantuarioGuerra {
  /** How hard its land is (`DIFICULTADES`); none: easy. */
  readonly dificultad?: Dificultad;
  readonly escenario: string;
  readonly nombre: string;
  /** The elemental sphere its master sorcerers throw (data/hechizos.ts `esfera-…`; the grimorio's four). */
  readonly esfera: Esfera;
  /** Building of the army (`EDIFICIOS` id) → its light model (public/modelos/guerra/<id>.glb.gz). */
  readonly modelos: Readonly<Record<string, string>>;
  /**
   * Its own colossal commander, where it is not BIO-001's of Water (`EDIFICIOS` «comandante»: the same cost and rules, but
   * for what it gives, `rinde`); its model, in `modelos.comandante`; the small form of its own that lights each building, in adapters/three/solar-guerra.ts.
   * `clave`: what the key places of its land bring, in place of `COMANDANTE.agua`.
   */
  readonly comandante?: { readonly nombre: string; readonly icono: string; readonly da: string; readonly simbiosis: { readonly nombre: string; readonly hace: string }; readonly rinde: RindeColosal; readonly clave: TraeClave };
  /**
   * The name, words and picture of its colossal, where it has a model of its own (`modelos.comandante`) but follows BIO-001's rules; `mini`, the light model of its small form, that stands at the key places of its land.
   * `agua`: what it supplies, where another colossal of its own gives the rest. `pareja`: at its key places stand two minis, one of each, in shapes that fit together (`minis`, light models that take turns), and what they bring.
   */
  readonly colosal?: { readonly nombre: string; readonly icono: string; readonly mini?: string; readonly agua?: number; readonly da: string; readonly simbiosis: { readonly nombre: string; readonly hace: string }; readonly pareja?: { readonly nombre: string; readonly minis: readonly string[]; readonly clave: TraeClave } };
  /**
   * Its colossal commanders, where they are not just BIO-001's «comandante»: the ids of `EDIFICIOS` marked `nucleo`, in
   * the order they take their plots. They stand from the start and losing any one of them ends the match (`colosalesDe`).
   */
  readonly colosales?: readonly string[];
  /**
   * The masters (level 2, their species) one sees when a master has no species of its own: in a match each is born of an
   * animal its side has beaten on the map, whatever its sanctuary (domain/partida.ts `especieDeMaestro`).
   */
  readonly maestros: readonly string[];
  /** Its six insignias (level 3), those of its law, in the order `jefe` tells them apart (insignias/data/insignias.ts). */
  readonly insignias: readonly InsigniaDef[];
  /**
   * Its habitats, recreated from its own scene: one per slot of the map (`HABITATS.huecos`, in that order: a pool, a
   * meadow, another clearing, a rock, another clearing, and the lair of its abomination, for her and hers alone). A rule of every war map (reglas.md §6.5).
   */
  readonly habitats: readonly HabitatGuerra[];
  /**
   * Its buildings float over the ground on a cloud, so high (m): low, to leave the view clear. Only how they look: they
   * take up the same ground and anyone reaches them, no edge over the others (Berón 2026-12-27).
   */
  readonly flotaM?: number;
  /** The same for those of its models that are a flying island with what holds it up already under it: lower, and with no cloud (Berón 2027-01-01). */
  readonly flotaIslaM?: number;
  /** Only a land to fight on: the one this other sanctuary had before (`TIERRAS_ANTERIORES`). */
  readonly antes?: string;
  /**
   * Its whole land is one colossal flying island: round it, its edge and the sea of clouds below (Berón 2027-01-01: «todo ese
   * mapa es de una isla voladora colosal… en casos de emergencia el colosal de gas podría sostener toda la isla en los
   * aires»). Seen where every side stands on it; a story, no rule of the war.
   */
  readonly islaVoladora?: true;
  /** What its land is called as a map to choose, if not as its scene (Berón 2027-01-01: «el de los acantilados y el del prehistórico»). */
  readonly mapa?: string;
  /** Its buildings float on the sea (Berón's base of the Polo, 2026-12-30): each in its pool of open water, with its broken ice round it. Only how they look, as `flotaM`; its colossal stands on the snow. */
  readonly enMar?: true;
  /** Its land is a gorge: rock walls where others have woods, and its roads their floors (domain/terreno.ts). */
  readonly canones?: true;
  /**
   * What its land lies under; none: the open air. «agua», under water; «subterraneo», inside the earth. Where two of them
   * meet stands the natural barrier (domain/terreno.ts `inunda`), and a building of the water out of it, or any other in
   * it, stands in a bubble of its own (domain/partida.ts `burbujaEn`). Berón 2026-12-27.
   */
  readonly medio?: "agua" | "subterraneo";
  /**
   * Its buildings float too, so high (m), but only out of its own land: those of the underground cling to walls and
   * ceilings, and on the surface there are none (Berón 2026-12-27).
   */
  readonly flotaFueraM?: number;
  /** `anda`: it has no wings, so it is drawn on the ground, striding over whatever there is (its model has the chimeras' poses). The rules are those of every guardian: nothing stops it. */
  readonly guardian: { readonly nombre: string; readonly modelo: string; readonly anda?: true };
  /** Its other guardian: the natural catastrophe of its edges, who changes shape (data/catastrofe.ts); `modelo`, its giant. */
  readonly catastrofe: { readonly nombre: string; readonly modelo: string };
  /**
   * Its final bosses, a man and a woman (modules/jefes/data/jefes.ts): `modelo`, their freed form's light model;
   * `humano`, the person they are in peace (interior/figure's name), whose light model in the field's poses is
   * public/modelos/guerra/<modelo>-humano.glb.gz (tools/guerra/heroes.mjs jefes). None: still to be designed with
   * Berón; then nobody plays level 5 in that war.
   */
  readonly jefes?: readonly { readonly nombre: string; readonly modelo: string; readonly humano: string; /** The building it is born of, where that is not the main one (one of its colossals, say). */ readonly casa?: string }[];
}

/** A habitat of a sanctuary's scene, as a war map recreates it. */
export interface HabitatGuerra {
  readonly id: string;
  readonly nombre: string;
  /** Where it comes from in the sanctuary's own scene (its design document). */
  readonly fuente: string;
  readonly fauna: readonly FaunaHabitat[];
}
/** Who lives in a habitat: a group of real size (`GRUPOS_REALES`), of real length (m). */
export interface FaunaHabitat {
  readonly especie: string;
  readonly n: number;
  /** How long a real one is (m). On the field its size goes by its level (data/partida.ts `largoDe`). */
  readonly largoM: number;
  /** How many of them are young (drawn smaller). */
  readonly crias?: number;
  /** Where in the habitat: all over its clearing (default), on the shore of its core, or in its water. */
  readonly donde?: "orilla" | "agua";
  /** Another habitat of its land it walks to now and then, and back (`id`). */
  readonly visita?: string;
  /**
   * Who goes with the group, and so how hard it is (`nivelGrupo`, data/grupos-fauna.ts); none: only the animals. Berón
   * 2026-12-30: «deben haber los grupos que solo tienen animales, los que tienen también quimeras y el último grupo que
   * sería de alta dificultad tendría a una abominación». Each land has groups of the three, and one abomination.
   */
  readonly con?: Grande;
  /**
   * It hunts: it really tears its prey (`ALIMENTACION`, «desgarrar-presa»; the test looks). Berón 2026-12-27: «tener en
   * cuenta los que atacan/están en pack»: the map and the field tell them from the others.
   */
  readonly caza?: true;
}
/** The levels of difficulty a group of animals may have (the map has a colour for each). */
export const NIVELES_FAUNA = 5;
/** The colour of each level, from the easiest: green, yellow, orange, red, purple. Ours. */
export const COLOR_NIVEL_FAUNA = ["#6ee06a", "#ffd23a", "#ff9a3a", "#ff5a46", "#c06bff"] as const;
/** From so many grown ones, a group goes in a herd (its young do not count). Ours. */
export const MANADA_DESDE = 3;
/** What a group is on the map: one that hunts, a herd, or neither (a loner that grazes, a mother with her young). */
export type ClaseFauna = "caza" | "manada";
export const claseFauna = (f: FaunaHabitat): ClaseFauna | undefined => (f.caza ? "caza" : f.n - (f.crias ?? 0) >= MANADA_DESDE ? "manada" : undefined);

export const esDeAgua = (s: SantuarioGuerra): boolean => s.medio === "agua";
export const esSubterraneo = (s: SantuarioGuerra): boolean => s.medio === "subterraneo";

/** The lair of the abomination of the clouds, in its land of now and in the one before. */
const NIDO_GIGANTE: HabitatGuerra = {
  id: "nido-gigante",
  nombre: "El nido gigante",
  fuente: "macrocosmos.md §7.1b (ficción, propuesta nuestra): un nido de ramas de pino azul sobre un pilar de roca, a la medida de quien lo habita; real: el buitre del Himalaya hace su nido de ramas en las repisas de los riscos. Su colonia lo ronda",
  fauna: [{ especie: "buitre", n: 5, largoM: 1.15, con: "abominacion" }],
};

export const SANTUARIOS_GUERRA: readonly SantuarioGuerra[] = [
  {
    escenario: "sabana",
    nombre: "La Sabana",
    esfera: "tierra",
    // Its six buildings with a plate (the RTS packages, docs/design/guerra-paquetes-rts.md) and the colossal Commander of Water (BIO-001).
    modelos: { principal: "sab-003", residencias: "sab-004", biblioteca: "sab-002", gimnasio: "sab-001", convivencia: "sab-005", campos: "sab-006", comandante: "bio-001" },
    maestros: ["leon", "elefante-africano", "cebra"],
    insignias: insigniasDe("sabana"),
    // The new savanna's «Fauna y hábitats» (docs/design/sabana-map.md): where each family lives there. Sizes of the groups, ours within the real ones.
    habitats: [
      {
        id: "charca",
        nombre: "La charca",
        fuente: "sabana-map.md: los elefantes en la orilla de la charca de la llanura (FAU-002), los hipopótamos en su poza (FAU-003), los facóqueros en las madrigueras de la charca (FAU-020)",
        fauna: [
          { especie: "elefante-africano", n: 4, largoM: 6.5, crias: 1, donde: "orilla", con: "quimera" },
          { especie: "hipopotamo", n: 5, largoM: 3.5, donde: "agua" },
          { especie: "facoquero", n: 4, largoM: 1.25, crias: 2 },
        ],
      },
      {
        id: "pradera",
        nombre: "La pradera de hierba corta",
        fuente: "sabana-map.md: los ñus en la pradera al sur del lago (FAU-004), las cebras en la del oeste (FAU-005), las gacelas en la hierba corta (FAU-013); real: pastan juntos y van al agua a diario (Wikipedia, Blue_wildebeest)",
        fauna: [
          { especie: "nu", n: 10, largoM: 2, visita: "charca", con: "quimera" },
          { especie: "cebra", n: 6, largoM: 2.3, visita: "charca" },
          { especie: "gacela-thomson", n: 6, largoM: 0.95 },
        ],
      },
      {
        id: "acacias",
        nombre: "El arbolado de acacias",
        fuente: "sabana-map.md: las jirafas en el bosque de acacias al este del lago (FAU-008)",
        fauna: [{ especie: "jirafa", n: 3, largoM: 4.3, visita: "charca", con: "quimera" }],
      },
      {
        id: "kopje",
        nombre: "El kopje",
        fuente: "sabana-map.md: los leones al pie sur del kopje del centro (FAU-001)",
        fauna: [{ especie: "leon", n: 4, largoM: 1.95, crias: 1, donde: "orilla", caza: true }],
      },
      {
        id: "llano",
        nombre: "El llano abierto",
        fuente: "sabana-map.md: los avestruces en el llano abierto del oeste (FAU-022), el guepardo en el del sureste (FAU-011)",
        fauna: [
          { especie: "avestruz", n: 5, largoM: 2.4, crias: 2 },
          { especie: "guepardo", n: 1, largoM: 1.25, caza: true },
        ],
      },
      {
        id: "baobab-hueco",
        nombre: "El baobab hueco",
        fuente: "macrocosmos.md §7.1b (ficción, propuesta nuestra): un baobab viejo y hueco en un corro de baobabs, con espinas de acacia a su pie; real: el tronco del baobab se ahueca con los siglos y da cobijo a animales. Los leones duermen a su sombra",
        fauna: [{ especie: "leon", n: 4, largoM: 1.95, crias: 1, donde: "orilla", caza: true, con: "abominacion" }],
      },
    ],
    guardian: { nombre: "El dragón de la sabana", modelo: "dragon" },
    catastrofe: catastrofeDe("sabana"),
    // Freed, beasts of bark and embers on the Wendigo's bones (adapters/three/guerra-completos.ts `BESTIAS_GUERRA`).
    jefes: [{ nombre: "El Wendigo de la Sabana", modelo: "wendigo-sabana", humano: "Sabana hombre" }, { nombre: "La Wendigo de la Sabana", modelo: "wendigo-sabana-ella", humano: "Sabana mujer" }],
  },
  {
    escenario: "polo-dragon",
    nombre: "El Polo del dragón",
    esfera: "agua",
    enMar: true,
    // Those of Berón's six plates of 2026-12-27 (tools/blender/rts_polo.py) and his colossal's study of 2026-12-30 (rts_polo_solar.py); the workshop, with no plate, is its scene's, simplified.
    modelos: { principal: "polo-rts-maestro", residencias: "polo-rts-residencias", taller: "polo-produccion", gimnasio: "polo-rts-entrenamiento", biblioteca: "polo-rts-ciencias", campos: "polo-rts-cultivo", convivencia: "polo-rts-convivencia", comandante: "polo-rts-comandante" },
    // Berón 2026-12-27: «el que sirva al santuario de hielo en lugar del de agua» (docs/design/comandante-solar.md).
    comandante: {
      nombre: "Comandante Solar",
      icono: "🪼",
      da: "La medusa colosal, el sol del santuario: derrite hielo y da algo de agua, las fresas de sus raíces dan alimento, cada edificio tuyo recibe energía de su propio mini (hasta diez), se defiende sola y de ella nacen las insignias (nivel 3) y los dos guardianes (nivel 4)",
      simbiosis: { nombre: "Simbiosis con el Comandante Solar", hace: "Bucea hasta las burbujas y coopera con la medusa" },
      // A third of BIO-001's water (60); the rest in energy and in the food of its strawberries (Berón 2026-12-30: enough
      // for everyone), at what each costs to get from its own building: the Gestión hídrica gives 40 of water for 200, the
      // Huerto solar 60 of energy for 180 (and 2 of water), the Centro de alimentación 60 of food and biomass for 100 (and
      // 12 of water). Ours; the test looks.
      rinde: { agua: 20, energia: 4, hasta: 10, alimentos: 30 },
      // Berón 2026-12-27: «los comandantes-solares serían los puntos de construcción en el mapa de hielo pues es lo que
      // provee del recurso que permite la vida». At the same prices: half the 30 of water a key place
      // of BIO-001 brings, the other half in energy (its krill carry no strawberries). Ours; the test looks.
      clave: { agua: 15, energia: 25 },
    },
    maestros: ["oso-polar", "zorro-artico", "reno"],
    insignias: insigniasDe("polo-dragon"),
    // The pole's «Dónde vive cada animal» and «una familia por animal, en su hogar» (docs/design/polo.md).
    habitats: [
      {
        id: "respiradero",
        nombre: "El respiradero de la banquisa",
        fuente: "polo.md: las focas anilladas junto a sus respiraderos; el oso caza al acecho junto a uno y da su vuelta por la banquisa (nómada)",
        fauna: [
          { especie: "foca-anillada", n: 4, largoM: 1.5, donde: "orilla" },
          { especie: "oso-polar", n: 1, largoM: 2.5, visita: "playa", caza: true },
        ],
      },
      {
        id: "tundra",
        nombre: "La tundra de musgo",
        fuente: "polo.md: los renos en la tundra de musgo de Torellneset",
        fauna: [{ especie: "reno", n: 8, largoM: 1.9, crias: 2, con: "quimera" }],
      },
      {
        id: "pedrera",
        nombre: "La pedrera de las madrigueras",
        fuente: "polo.md: la pareja de zorros con sus cachorros en su madriguera de la pedrera",
        fauna: [{ especie: "zorro-artico", n: 4, largoM: 0.6, crias: 2, caza: true }],
      },
      {
        id: "guarida",
        nombre: "El ventisquero de la guarida",
        fuente: "polo.md: la osa con dos oseznos a la puerta de su guarida de parto, en un ventisquero al pie del risco",
        fauna: [{ especie: "oso-polar", n: 3, largoM: 2.5, crias: 2, donde: "orilla", caza: true }],
      },
      {
        id: "playa",
        nombre: "La playa de grava",
        fuente: "polo.md: las morsas en la playa de grava de Torellneset",
        fauna: [{ especie: "morsa", n: 9, largoM: 3, crias: 2, con: "quimera" }],
      },
      {
        id: "jardin-verano",
        nombre: "El jardín de verano",
        fuente: "macrocosmos.md §7.1b (ficción, propuesta nuestra): un corro de témpanos en pie con la tundra en flor dentro, aunque alrededor sea invierno; real: los renos de Svalbard pastan donde la tundra está más verde",
        fauna: [{ especie: "reno", n: 5, largoM: 1.9, crias: 2, donde: "orilla", con: "abominacion" }],
      },
    ],
    guardian: { nombre: "El dragón de hielo", modelo: "dragon-hielo" },
    catastrofe: catastrofeDe("polo-dragon"),
    jefes: [{ nombre: "El Wendigo", modelo: "wendigo", humano: "Wendigo" }, { nombre: "La Wendigo", modelo: "wendigo-ella", humano: "Wendigo mujer" }],
  },
  {
    // Berón 2027-01-01: «en air/clouds ya tenemos primer diseño para edificios y terreno… reemplaza al de aire en las
    // guerras… pero mantén la existencia de los anteriores»: cast-love/air/clouds. Its land before, the gorge of the
    // Karakoram, is still a map to choose (`TIERRAS_ANTERIORES`), and its buildings before, in `?edificios`.
    escenario: "reino",
    dificultad: "medio",
    nombre: "El reino de las nubes",
    mapa: "Las nubes prehistóricas",
    islaVoladora: true,
    esfera: "aire",
    flotaM: 4.5,
    flotaIslaM: 1.4,
    // All ten have their plate (tools/blender/rts_nubes.py), each on its small Commander of the gas: the manta with bubbles of light in its wings.
    modelos: { principal: "nubes-maestro", residencias: "nubes-residencias", campos: "nubes-alimentacion", invernadero: "nubes-huerto", taller: "nubes-taller", depuradora: "nubes-hidrica", gimnasio: "nubes-entrenamiento", biblioteca: "nubes-ciencias", convivencia: "nubes-convivencia", hospital: "nubes-hospital", comandante: "nubes-dragon" },
    // The dragon of gas of Berón's plate «Santuario de las nubes» (2027-01-01), with the bubbles and veils of its minis in its body; its name is provisional.
    colosal: {
      nombre: "Comandante del Gas",
      icono: "🐉",
      mini: "nubes-mini-gas",
      da: "El dragón colosal de gas, con burbujas de luz en el cuerpo: condensa la humedad de las nubes y da agua, se defiende sola; en una emergencia podría sostener en el aire la isla entera; y de ella nacen las insignias (nivel 3) y los dos guardianes (nivel 4)",
      simbiosis: { nombre: "Simbiosis con el Comandante del Gas", hace: "Entra en la niebla de sus velos y coopera con el dragón" },
    },
    maestros: ["meganeura", "arthropleura", "hibbertopterus"],
    insignias: insigniasDe("reino"),
    // Provisional and ours (Berón 2026-12-27): docs/design/jefes-finales.md.
    jefes: [{ nombre: "El Wendigo de las Nubes", modelo: "wendigo-nubes", humano: "Nubes hombre" }, { nombre: "La Wendigo de las Nubes", modelo: "wendigo-nubes-ella", humano: "Nubes mujer" }],
    // The five habitats of its plate, with its own species (Berón 2027-01-01: «su fauna son esos insectos prehistóricos»): giant arthropods of the Carboniferous, all real (fauna/data/morfologia/prehistoricos.ts).
    habitats: [
      {
        id: "humedal-nubes",
        nombre: "Los humedales y lagunas",
        fuente: "macrocosmos.md §7.6 (lámina Terreno-Nubes_v01, H03, y «Santuario de las nubes»): lagunas de nenúfares entre colas de caballo; el acorazado que vadea y las libélulas gigantes sobre el agua",
        fauna: [
          { especie: "hibbertopterus", n: 4, largoM: 1.6, crias: 1, donde: "agua" },
          { especie: "meganeura", n: 3, largoM: 0.42, donde: "orilla" },
        ],
      },
      {
        id: "pradera-viento",
        nombre: "La pradera de viento y flores",
        fuente: "macrocosmos.md §7.6 (lámina Terreno-Nubes_v01, H02): hierba alta que mueve el viento, con flores violetas y conos pardos; los insectos de seis alas, que sorben las plantas, y los milpiés de espinas",
        fauna: [
          { especie: "mazothairos", n: 7, largoM: 0.26, visita: "humedal-nubes", con: "quimera" },
          { especie: "myriacantherpestes", n: 6, largoM: 0.3, crias: 2 },
        ],
      },
      {
        id: "bosque-niebla",
        nombre: "El bosque de niebla",
        fuente: "macrocosmos.md §7.6 (lámina Terreno-Nubes_v01, H01, y «Santuario de las nubes»): helechos arbóreos en la niebla; el milpiés gigante, entre la hojarasca",
        fauna: [{ especie: "arthropleura", n: 6, largoM: 2.3, crias: 2, con: "quimera" }],
      },
      {
        id: "farallones-nubes",
        nombre: "Los farallones y refugios",
        fuente: "macrocosmos.md §7.6 (lámina Terreno-Nubes_v01, H04): roca gris con cuevas y cristales violetas; el escorpión gigante, que caza de día, y las libélulas",
        fauna: [
          { especie: "pulmonoscorpius", n: 1, largoM: 0.7, donde: "orilla", caza: true },
          { especie: "meganeura", n: 4, largoM: 0.42 },
        ],
      },
      {
        id: "meseta-nubes",
        nombre: "La meseta de nubes",
        fuente: "macrocosmos.md §7.6 (lámina Terreno-Nubes_v01, H05): mesas altas en flor con las nubes a sus pies; los milpiés de espinas y los insectos de seis alas",
        fauna: [
          { especie: "myriacantherpestes", n: 7, largoM: 0.3, crias: 2, visita: "pradera-viento", con: "quimera" },
          { especie: "mazothairos", n: 5, largoM: 0.26 },
        ],
      },
      {
        id: "tronco-hueco",
        nombre: "El tronco hueco",
        fuente: "macrocosmos.md §7.1b (ficción, propuesta nuestra): el tocón hueco de un árbol de escamas gigante, con helechos dentro; real: la Arthropleura pudo mudar dentro de troncos huecos de licopodio (https://en.wikipedia.org/wiki/Arthropleura)",
        fauna: [{ especie: "arthropleura", n: 4, largoM: 2.3, crias: 1, donde: "orilla", con: "abominacion" }],
      },
    ],
    guardian: { nombre: "El dragón", modelo: "dragon" },
    catastrofe: catastrofeDe("reino"),
  },
  {
    // Berón 2026-12-27: «agrega el fondo-marino a las guerras… una barrera natural entre el mapa de agua y los demás».
    // The trench's floor at 7 300 m (docs/design/santuario2.md; aerial-sanctuary/data/fondo-hadal.ts).
    escenario: "fondo",
    nombre: "El fondo de la fosa",
    esfera: "agua",
    medio: "agua",
    // Those of Berón's plates and dossiers (tools/blender/rts_abismo.py, rts_abismo_ciudad.py), which already hang over the seabed; the rest, bubbles drawn by code.
    modelos: { principal: "abismo-maestro", residencias: "abismo-residencias", taller: "abismo-taller", gimnasio: "abismo-entrenamiento", biblioteca: "abismo-ciencias", campos: "abismo-cultivo", convivencia: "abismo-convivencia", comandante: "abismo-comandante" },
    colosal: {
      nombre: "Comandante del Fuego Abisal",
      icono: "🌋",
      // Berón 2026-12-28: «los comandantes-mini bajo el mar en el mapa deben ser los propios del santuario… los mini de fuego».
      mini: "abismo-mini",
      da: "El colosal del fuego de la tierra, en su burbuja, arraigado al lecho: destila y da agua, se defiende solo y de él nacen las insignias (nivel 3) y los dos guardianes (nivel 4)",
      simbiosis: { nombre: "Simbiosis con el Comandante del Fuego Abisal", hace: "Entra en su burbuja y coopera con el colosal" },
    },
    maestros: ["pez-caracol-hadal", "eurythenes-andhakarae", "bassozetus"],
    insignias: insigniasDe("fondo"),
    // Provisional and ours (Berón 2026-12-27): docs/design/jefes-finales.md.
    jefes: [{ nombre: "El Wendigo del Fondo Marino", modelo: "wendigo-mar", humano: "Mar hombre" }, { nombre: "La Wendigo del Fondo Marino", modelo: "wendigo-mar-ella", humano: "Mar mujer" }],
    // Each kind where its scene has it (`ESPECIES_HADAL`, `casas`). Sizes of the groups, ours within the real ones.
    habitats: [
      {
        id: "compuerta",
        nombre: "La compuerta",
        fuente: "santuario2.md (fondo-hadal.ts): el sedimento junto a la compuerta de la nave, con sus pepinos de mar y los anfípodos que acuden a su luz",
        fauna: [
          { especie: "elpidia", n: 7, largoM: 0.06, con: "quimera" },
          { especie: "hirondellea-dubia", n: 12, largoM: 0.03, donde: "orilla" },
        ],
      },
      {
        id: "xenofioforos",
        nombre: "El campo de xenofióforos",
        fuente: "santuario2.md (fondo-hadal.ts): las ofiuras entre los xenofióforos, y el pepino nadador sobre el sedimento",
        fauna: [
          { especie: "ofiura-hadal", n: 8, largoM: 0.12, con: "quimera" },
          { especie: "enypniastes", n: 1, largoM: 0.25, visita: "compuerta" },
        ],
      },
      {
        id: "carrona",
        nombre: "La carroña",
        fuente: "santuario2.md (fondo-hadal.ts): los anfípodos en enjambre sobre la carroña que cae, y los peces caracol que se los comen",
        fauna: [
          { especie: "pez-caracol-hadal", n: 5, largoM: 0.25, con: "quimera" },
          { especie: "bathycallisoma-schellenbergi", n: 10, largoM: 0.025 },
          { especie: "macellicephala", n: 1, largoM: 0.05 },
        ],
      },
      {
        id: "chimeneas",
        nombre: "Las chimeneas",
        fuente: "santuario2.md (fondo-hadal.ts): los anfípodos gigantes y el pez cusk junto a las chimeneas hidrotermales",
        fauna: [
          { especie: "eurythenes-andhakarae", n: 6, largoM: 0.1, visita: "carrona", con: "quimera" },
          { especie: "bassozetus", n: 1, largoM: 0.35, donde: "orilla" },
        ],
      },
      {
        id: "volcan",
        nombre: "Las lavas del volcán",
        fuente: "santuario2.md (fondo-hadal.ts): los pepinos de mar sobre el sedimento de las lavas almohadilladas, y el pez cusk que las ronda",
        fauna: [
          { especie: "elpidia", n: 6, largoM: 0.06 },
          { especie: "bassozetus", n: 1, largoM: 0.35, visita: "chimeneas" },
        ],
      },
      {
        id: "lirios-gigantes",
        nombre: "El corro de los lirios gigantes",
        fuente: "macrocosmos.md §7.1b (ficción, propuesta nuestra): un lirio de mar enorme entre otros menores, sobre un campo de xenofióforos; real: hay lirios de mar y ofiuras en el fondo de las fosas, y las ofiuras se suben a otros animales fijos",
        fauna: [{ especie: "ofiura-hadal", n: 8, largoM: 0.12, donde: "orilla", con: "abominacion" }],
      },
    ],
    guardian: { nombre: "El Ichthyotitan", modelo: "ichthyotitan" },
    catastrofe: catastrofeDe("fondo"),
  },
  {
    // Berón 2026-12-28: «con la ayuda de los colosales agua y fuego crearon un oasis artificial bajo tierra». Its look is his
    // plates' (docs/design/macrocosmos.md §7.9); who lives there, the real fauna of the caves of Vjetrenica and Popovo.
    escenario: "oasis",
    nombre: "El oasis subterráneo",
    esfera: "fuego",
    medio: "subterraneo",
    flotaFueraM: 4.5,
    // Those of Berón's plates (tools/blender/rts_oasis.py); the workshop, the water management and the hospital, with no plate, drawn by code.
    modelos: { principal: "oasis-maestro", residencias: "oasis-residencias", gimnasio: "oasis-entrenamiento", biblioteca: "oasis-ciencias", convivencia: "oasis-convivencia", campos: "oasis-alimentacion", invernadero: "oasis-cultivo", comandante: "oasis-comandante", "comandante-fuego": "oasis-comandante-fuego" },
    colosales: ["comandante", "comandante-fuego"],
    colosal: {
      nombre: "Comandante del Agua del oasis",
      icono: "💧",
      agua: 30,
      da: "El colosal del agua: con el del Fuego creó el oasis. Da agua, se defiende solo y de él nacen las insignias (nivel 3) y los dos guardianes (nivel 4)",
      simbiosis: { nombre: "Simbiosis con el Comandante del Agua", hace: "Entra en su manantial y coopera con el colosal" },
      // Berón 2026-12-28: «los puntos de construcción llevarán el conjunto de un mini de agua y uno de fuego». What they
      // bring, split like the Solar's and at the same prices: half BIO-001's water, the other half in energy. Ours; the test looks.
      pareja: { nombre: "Pareja de minis, del Agua y del Fuego", minis: ["oasis-minis", "oasis-minis-2", "oasis-minis-3"], clave: { agua: 15, energia: 25 } },
    },
    maestros: ["proteo", "murcielago-cueva", "escarabajo-cueva"],
    insignias: insigniasDe("oasis"),
    // The light of the oasis is the colossals' and the fungi's. Sizes of the groups, ours within the real ones.
    habitats: [
      {
        id: "lago-termal",
        nombre: "El lago del oasis",
        fuente: "macrocosmos.md §7.9: los proteos y las gaovicas en el agua de la cueva, con las gambas; real: comparten las aguas subterráneas de Popovo polje",
        fauna: [
          { especie: "proteo", n: 5, largoM: 0.25, donde: "agua", con: "quimera" },
          { especie: "pez-popovo", n: 9, largoM: 0.1, donde: "agua" },
          { especie: "gamba-cueva", n: 6, largoM: 0.03, donde: "orilla" },
        ],
      },
      {
        id: "bosque-hongos",
        nombre: "El bosque de hongos",
        fuente: "macrocosmos.md §7.9: los escarabajos y los isópodos en el micelio, entre los hongos gigantes de las láminas",
        fauna: [
          { especie: "escarabajo-cueva", n: 7, largoM: 0.007 },
          { especie: "isopodo-cueva", n: 6, largoM: 0.012 },
        ],
      },
      {
        id: "terrazas",
        nombre: "Las terrazas de travertino",
        fuente: "macrocosmos.md §7.9: los anfípodos en la película de agua de las terrazas",
        fauna: [{ especie: "anfipodo-cueva", n: 10, largoM: 0.03 }],
      },
      {
        id: "percha",
        nombre: "La percha de los murciélagos",
        fuente: "macrocosmos.md §7.9: la colonia de murciélagos de herradura, alrededor de la columna de la que cuelga",
        fauna: [{ especie: "murcielago-cueva", n: 7, largoM: 0.065, donde: "orilla", visita: "lago-termal", con: "quimera" }],
      },
      {
        id: "jardin-cristal",
        nombre: "El jardín de cristal",
        fuente: "macrocosmos.md §7.9: los isópodos y los escarabajos entre los corales violetas y los cristales de las láminas",
        fauna: [
          { especie: "isopodo-cueva", n: 7, largoM: 0.012, con: "quimera" },
          { especie: "escarabajo-cueva", n: 4, largoM: 0.007, visita: "bosque-hongos" },
        ],
      },
      {
        id: "hongo-madre",
        nombre: "El hongo madre",
        fuente: "macrocosmos.md §7.1b (ficción, propuesta nuestra): el hongo violeta más viejo del oasis, con su micelio encendido y cristales a su pie; real: los escarabajos de cueva comen lo que se pudre, hongos y restos",
        fauna: [{ especie: "escarabajo-cueva", n: 7, largoM: 0.007, donde: "orilla", con: "abominacion" }],
      },
    ],
    // Berón 2026-12-28: «la criatura es el dragón del santuario subterráneo».
    guardian: { nombre: "El dragón del oasis", modelo: "dragon-oasis" },
    catastrofe: catastrofeDe("oasis"),
    // Provisional and ours, but for whose child each one is (Berón 2026-12-28: «del de fuego saldrá la mujer y del de agua el hombre»): docs/design/jefes-finales.md.
    jefes: [
      { nombre: "El Wendigo del Oasis Subterráneo", modelo: "wendigo-oasis", humano: "Oasis hombre", casa: "comandante" },
      { nombre: "La Wendigo del Oasis Subterráneo", modelo: "wendigo-oasis-ella", humano: "Oasis mujer", casa: "comandante-fuego" },
    ],
  },
  {
    // Berón 2027-01-02: «earth nivel medio que va a reemplazar a amazonas, amazonas queda como mapa en guerras, earth-medium se
    // crea en mundo abierto y en las guerras»: cast-love/earth/Santuario-de-la-tierra. Hell Creek, Montana, 66 million years ago.
    escenario: "earth-medium",
    dificultad: "medio",
    nombre: "Earth medio",
    esfera: "tierra",
    // All ten have their plate (tools/blender/rts_tierra.py): an islet of earth and roots on the trunks that hold it up.
    modelos: { principal: "tierra-maestro", residencias: "tierra-residencias", campos: "tierra-alimentacion", invernadero: "tierra-energia", taller: "tierra-taller", depuradora: "tierra-hidrica", gimnasio: "tierra-entrenamiento", biblioteca: "tierra-ciencias", convivencia: "tierra-convivencia", hospital: "tierra-hospital", comandante: "tierra-comandante" },
    // The colossal of its plates, in the middle of its land; its name is provisional.
    colosal: {
      nombre: "Comandante de la Tierra",
      icono: "🌳",
      mini: "tierra-mini",
      da: "El colosal de tierra y raíces que sostiene el santuario: sus raíces sacan agua del subsuelo y la dan, se defiende solo y de él nacen las insignias (nivel 3) y los dos guardianes (nivel 4)",
      simbiosis: { nombre: "Simbiosis con el Comandante de la Tierra", hace: "Entra entre sus raíces y coopera con el colosal" },
    },
    maestros: ["triceratops", "ornitomimo", "anzu"],
    // Those of the Amazon, whose place it takes (levels/data/ley-santuarios.ts): none is known of an animal of Hell Creek that humans harmed.
    insignias: insigniasDe("selva"),
    // The four habitats of its terrain's plate (E01–E04, earth-medium/data/cretacico.ts) and its magnolias in flower. Who lives where and the sizes of the groups, ours within the real ones.
    habitats: [
      {
        id: "laguna-cretacica",
        nombre: "El río y sus lagunas",
        fuente: "macrocosmos.md §7.6b, earth-medium/data/cretacico.ts E03 (lámina del terreno): los campsosaurios, que pescan en el agua, y los edmontosaurios y el anzu en la orilla; real: la Formación Hell Creek fue una llanura de ríos y humedales (https://en.wikipedia.org/wiki/Hell_Creek_Formation)",
        fauna: [
          { especie: "campsosaurio", n: 5, largoM: 1.5, donde: "agua" },
          { especie: "edmontosaurio", n: 6, largoM: 11, crias: 2, donde: "orilla", con: "quimera" },
        ],
      },
      {
        id: "llanura-helechos",
        nombre: "La llanura de helechos",
        fuente: "macrocosmos.md §7.6b, earth-medium/data/cretacico.ts E02 (lámina del terreno; licencia: no hay pruebas de praderas de helechos en Hell Creek): los tricerátops pastan y los ornitomimos corren en manada",
        fauna: [
          { especie: "triceratops", n: 3, largoM: 8.5, crias: 1, visita: "laguna-cretacica", con: "quimera" },
          { especie: "ornitomimo", n: 7, largoM: 3.8, crias: 1 },
        ],
      },
      {
        id: "bosque-coniferas",
        nombre: "El bosque de coníferas",
        fuente: "macrocosmos.md §7.6b, earth-medium/data/cretacico.ts E01 (lámina del terreno): coníferas altas con helechos y cícadas debajo; los paquicefalosaurios, los tescelosaurios y el anquilosaurio, que anda solo",
        fauna: [
          { especie: "paquicefalosaurio", n: 5, largoM: 4.5, crias: 1, con: "quimera" },
          { especie: "tescelosaurio", n: 3, largoM: 3.5 },
          { especie: "anquilosaurio", n: 1, largoM: 7 },
        ],
      },
      {
        id: "colinas-franjas",
        nombre: "Las colinas de roca",
        fuente: "macrocosmos.md §7.6b, earth-medium/data/cretacico.ts E04 (lámina del terreno; licencia: así son hoy los badlands de Montana): el tiranosaurio, al pie de los escarpes a franjas",
        fauna: [{ especie: "tiranosaurio", n: 1, largoM: 12.3, donde: "orilla", caza: true }],
      },
      {
        id: "claro-magnolias",
        nombre: "El claro de las magnolias",
        fuente: "macrocosmos.md §7.6b, earth-medium/data/cretacico.ts (magnolia-k, lámina del terreno): árboles bajos en flor junto al bosque; los anzus, que comen de todo, y los tescelosaurios",
        fauna: [
          { especie: "anzu", n: 5, largoM: 3.5, crias: 1, visita: "laguna-cretacica", con: "quimera" },
          { especie: "tescelosaurio", n: 2, largoM: 3.5 },
        ],
      },
      {
        id: "secuoya-madre",
        nombre: "La secuoya madre",
        fuente: "macrocosmos.md §7.1b (ficción, propuesta nuestra): la conífera más vieja del valle, hueca por el rayo, con magnolias y cícadas entre las raíces; real: las secuoyas de hoy siguen vivas con el tronco hueco por el fuego (https://en.wikipedia.org/wiki/Sequoia_sempervirens)",
        fauna: [{ especie: "aquerorraptor", n: 3, largoM: 3.3, donde: "orilla", caza: true, con: "abominacion" }],
      },
    ],
    // Our proposal, for Berón to see: a colossal tyrannosaur with its land on its back (tools/blender/quimeras.py `guardian_tierra`). It walks.
    guardian: { nombre: "El tiranosaurio colosal", modelo: "tiranosaurio-colosal", anda: true },
    catastrofe: catastrofeDe("earth-medium"),
    // Provisional, without a plate yet (docs/design/jefes-finales.md): the same two as its open world's.
    jefes: [{ nombre: "El Wendigo de la Tierra", modelo: "wendigo-tierra", humano: "Tierra hombre" }, { nombre: "La Wendigo de la Tierra", modelo: "wendigo-tierra-ella", humano: "Tierra mujer" }],
  },
];

/**
 * THE LANDS A SANCTUARY HAD BEFORE (Berón 2027-01-01: «mantén la existencia de los anteriores»): no side comes from them,
 * but a whole war may be fought on one (the map, chosen apart from the sanctuaries). It has its own creatures
 * (chimera, abomination); its titan and its buildings drawn by code are those of `antes`.
 */
export const TIERRAS_ANTERIORES: readonly SantuarioGuerra[] = [
  {
    // Berón 2026-12-27: «un entorno montañoso con cañones… accesible para las civilizaciones terrestres». The
    // Hunza–Nagar gorge in the Karakoram, with BIO-001's commander of Water («más útil en este mapa que el solar»).
    ...SANTUARIOS_GUERRA.find((s) => s.escenario === "reino")!,
    escenario: "karakorum",
    nombre: "Los acantilados del Karakórum",
    mapa: undefined,
    islaVoladora: undefined,
    maestros: ["aguila", "leopardo", "ibice"],
    antes: "reino",
    dificultad: "facil",
    canones: true,
    flotaIslaM: undefined,
    colosal: undefined,
    modelos: { comandante: "bio-001" },
  // The fauna and flora of its first scene (docs/design/bioma-s3.md, aerial-sanctuary/data/bioma-karakorum.ts).
  habitats: [
    {
      id: "remanso",
      nombre: "El remanso del río",
      fuente: "bioma-s3.md (bioma-karakorum.ts): los ánsares indios, de paso, y las palomas nivales, junto al río y su espino amarillo",
      fauna: [
        { especie: "ansar", n: 7, largoM: 0.75, donde: "orilla" },
        { especie: "paloma", n: 8, largoM: 0.34 },
      ],
    },
    {
      id: "pradera-alpina",
      nombre: "La pradera alpina",
      fuente: "bioma-s3.md (bioma-karakorum.ts): los íbices bajan a pastar a la pradera de Kobresia, donde tienen su madriguera las marmotas",
      fauna: [
        { especie: "ibice", n: 8, largoM: 1.6, crias: 2, visita: "remanso", con: "quimera" },
        { especie: "marmota", n: 6, largoM: 0.55, crias: 2 },
      ],
    },
    {
      id: "pinar",
      nombre: "El pinar de pino azul",
      fuente: "bioma-s3.md (bioma-karakorum.ts): los markhores, en las laderas con bosque abierto de la garganta",
      fauna: [{ especie: "markhor", n: 6, largoM: 1.7, crias: 2, con: "quimera" }],
    },
    {
      id: "farallon",
      nombre: "El farallón",
      fuente: "bioma-s3.md (bioma-karakorum.ts): el leopardo de las nieves y la colonia de buitres del Himalaya, en el farallón",
      fauna: [
        { especie: "leopardo", n: 1, largoM: 1.15, donde: "orilla", caza: true },
        { especie: "buitre", n: 5, largoM: 1.15 },
      ],
    },
    {
      id: "canchal",
      nombre: "El canchal",
      fuente: "bioma-s3.md (bioma-karakorum.ts): los bharales, junto a la pedrera, y las perdices nivales, que comen cuesta arriba",
      fauna: [
        { especie: "bharal", n: 7, largoM: 1.5, crias: 2, visita: "remanso", con: "quimera" },
        { especie: "perdiz", n: 5, largoM: 0.65 },
      ],
    },
    NIDO_GIGANTE,
  ],
  },
  {
    // Berón 2027-01-02: «amazonas queda como mapa en guerras». The várzea of Mamirauá (docs/design/selva-amazonica.md), easy as the
    // other lands of before, with BIO-001's commander of Water.
    ...SANTUARIOS_GUERRA.find((s) => s.escenario === "earth-medium")!,
    escenario: "selva",
    nombre: "La selva amazónica",
    maestros: ["jaguar", "capibara", "hoatzin"],
    antes: "earth-medium",
    dificultad: "facil",
    colosal: undefined,
    jefes: undefined,
    modelos: { comandante: "bio-001" },
    // The sections of its scene (selva/domain/secciones.ts), each with its own fauna.
    habitats: [
      {
        id: "lago-varzea",
        nombre: "El lago de várzea",
        fuente: "selva-amazonica.md, selva/domain/secciones.ts «lago»: agua negra con victorias regias; el pirarucú, que sube a respirar, y los caimanes; los botos entran desde el paraná",
        fauna: [
          { especie: "pirarucu", n: 6, largoM: 2.2, donde: "agua" },
          { especie: "boto", n: 2, largoM: 2.3, donde: "agua" },
          { especie: "caiman-negro", n: 4, largoM: 4, donde: "orilla", con: "quimera" },
        ],
      },
      {
        id: "restinga",
        nombre: "La restinga",
        fuente: "selva-amazonica.md, selva/domain/secciones.ts «restinga»: el dique natural alto junto al paraná, seco incluso en la crecida; las capibaras",
        fauna: [
          { especie: "capibara", n: 10, largoM: 1.2, crias: 3, visita: "lago-varzea", con: "quimera" },
          { especie: "hoatzin", n: 5, largoM: 0.65 },
        ],
      },
      {
        id: "sumauma",
        nombre: "La sumaúma y el dosel",
        fuente: "selva-amazonica.md, selva/domain/secciones.ts «sumauma»: el bosque alto con su ceiba; los uacarís blancos",
        fauna: [{ especie: "uacari-blanco", n: 9, largoM: 0.45, crias: 2, con: "quimera" }],
      },
      {
        id: "playa-charapa",
        nombre: "El barranco y la playa de la charapa",
        fuente: "selva-amazonica.md, selva/domain/secciones.ts «praia»: el banco de arena donde anidan las charapas, al pie de la tierra que corta el río; el jaguar, que las acecha; real: el jaguar caza tortugas (https://en.wikipedia.org/wiki/Jaguar)",
        fauna: [
          { especie: "jaguar", n: 1, largoM: 1.5, donde: "orilla", caza: true },
          { especie: "charapa", n: 9, largoM: 0.7 },
        ],
      },
      {
        id: "chavascal",
        nombre: "El chavascal",
        fuente: "selva-amazonica.md, selva/domain/secciones.ts «chavascal»: el bosque inundado bajo, de açaís; los hoatzines, y la anaconda",
        fauna: [
          { especie: "hoatzin", n: 7, largoM: 0.65, crias: 2, con: "quimera" },
          { especie: "anaconda", n: 1, largoM: 4.6 },
        ],
      },
      {
        id: "ceiba-madre",
        nombre: "La ceiba madre",
        fuente: "macrocosmos.md §7.1b (ficción, propuesta nuestra): la ceiba más vieja de la várzea, con una puerta entre los contrafuertes; real: los contrafuertes de la ceiba miden varios metros (selva/domain/varzea.ts)",
        fauna: [{ especie: "uacari-blanco", n: 6, largoM: 0.45, donde: "orilla", con: "abominacion" }],
      },
    ],
  },
];

/** Its two guardians (level 4), in the order `jefe` tells them apart: the dragon and the catastrophe. */
export const guardianesDe = (s: SantuarioGuerra): readonly { readonly nombre: string; readonly modelo: string }[] => [s.guardian, s.catastrofe];
export const CATASTROFE = 1;

const POR_ESCENARIO: ReadonlyMap<string, SantuarioGuerra> = new Map([...SANTUARIOS_GUERRA, ...TIERRAS_ANTERIORES].map((s) => [s.escenario, s]));
export const santuarioGuerra = (escenario: string): SantuarioGuerra | undefined => POR_ESCENARIO.get(escenario);
/** How hard that land is, and how many levels over the usual its beings are born with. */
export const dificultadDe = (escenario: string): (typeof DIFICULTADES)[Dificultad] => DIFICULTADES[santuarioGuerra(escenario)?.dificultad ?? "facil"];
/** Whose buildings drawn by code a land has: its own sanctuary's. */
export const obrasDe = (escenario: string): string => santuarioGuerra(escenario)?.antes ?? escenario;
/** Those without a model that are drawn as an island too where the others are (guerra-modelos.ts `PROPIAS`): the terminal, until its plate comes. */
export const islaHecha = (tipo: string): boolean => tipo === TERMINAL.edificio;
const esIsla = (s: SantuarioGuerra, tipo: string): boolean => s.flotaIslaM !== undefined && (!!s.modelos[tipo] || islaHecha(tipo));
/**
 * How high a building of a sanctuary floats in the open (m): those on a cloud, `flotaM`; those that are an island on its own
 * gas mini, `flotaIslaM`, and their colossal not at all, for its lake is on the ground.
 */
export const flotaDe = (s: SantuarioGuerra, tipo?: string): number => (!tipo || !esIsla(s, tipo) ? s.flotaM ?? 0 : edificio(tipo)?.nucleo ? 0 : s.flotaIslaM!);
/** Whether it floats on a cloud of its own: not one that is an island already. */
export const sobreNube = (s: SantuarioGuerra, tipo: string): boolean => !esIsla(s, tipo);
/** The colossal commanders a sanctuary starts with (Berón 2026-12-28 04:53): one, BIO-001's or its own, unless it says more. */
export const colosalesDe = (escenario: string): readonly string[] => santuarioGuerra(escenario)?.colosales ?? ["comandante"];
/** A side by where it comes from and whose map it fights on (`tierra`; Berón 2026-12-30: «el santuario se adapta y pasa a tener el colosal que corresponda al mapa, también los mini»). */
export interface EnTierra {
  readonly santuario: string;
  readonly tierra: string;
}
/** Whose a building of that side is: its own sanctuary's, but for the colossals, the map's. */
export const origenDe = (b: EnTierra, tipo: string): string => (edificio(tipo)?.nucleo ? b.tierra : b.santuario);
/** The building a final boss is born of, where that is not the main one: its own colossal, or the map's only one. */
export function casaJefe(b: EnTierra, jefe: number): string | undefined {
  const casa = santuarioGuerra(b.santuario)?.jefes?.[jefe]?.casa;
  return casa && !colosalesDe(b.tierra).includes(casa) ? "comandante" : casa;
}
/** The final bosses of a side that are born of that building of its: what its sheet says of them. */
export const jefesDe = (b: EnTierra, tipo: string): readonly string[] =>
  (santuarioGuerra(b.santuario)?.jefes ?? []).filter((_, i) => (casaJefe(b, i) ?? "principal") === tipo).map((j) => j.nombre);
/** Whether two lands have the same small commanders: then a building keeps on one those it has on the other. */
export const mismosMinis = (a: string, b: string): boolean => comandanteDe(a).mini === comandanteDe(b).mini;
/** A building as a sanctuary has it: the same rules for all, its commander's own name, words and water. */
export function edificioDe(id: string, escenario: string): Edificio | undefined {
  const e = edificio(id);
  if (!e || id !== "comandante") return e;
  const { comandante: c, colosal } = santuarioGuerra(escenario) ?? {};
  return c ? { ...e, nombre: c.nombre, da: c.da, agua: c.rinde.agua } : colosal ? { ...e, nombre: colosal.nombre, da: colosal.da, agua: colosal.agua ?? e.agua! } : e;
}
/** Whose small form stands at a key place of this sanctuary's land: its own colossal's, or BIO-001's (also in nobody's land). `vez`: which of its key places, where its pairs take turns. */
export function comandanteDe(escenario: string | undefined, vez = 0): { readonly nombre: string; readonly mini?: string } {
  const s = escenario === undefined ? undefined : santuarioGuerra(escenario);
  const pareja = s?.colosal?.pareja;
  if (pareja) return { nombre: pareja.nombre, mini: pareja.minis[vez % pareja.minis.length]! };
  return s?.comandante ? { nombre: s.comandante.nombre } : s?.colosal?.mini ? s.colosal : { nombre: COMANDANTE.nombre, mini: COMANDANTE.modelo };
}
/** What a key place brings in this sanctuary's land: its own commander's, or BIO-001's water (also in nobody's land). */
export function traeClave(escenario: string | undefined): TraeClave {
  const s = escenario === undefined ? undefined : santuarioGuerra(escenario);
  return s?.comandante?.clave ?? s?.colosal?.pareja?.clave ?? { agua: COMANDANTE.agua, energia: 0 };
}
/** What a side's colossals give besides what `EDIFICIOS` says: the Solar's, or the water of one that shares it with another. */
export function rindeColosal(escenario: string): RindeColosal | undefined {
  const { comandante, colosal } = santuarioGuerra(escenario) ?? {};
  return comandante?.rinde ?? (colosal?.agua === undefined ? undefined : { agua: colosal.agua, energia: 0, hasta: 0 });
}
/** What the hero trains at, as their sanctuary has it. */
export function actividadDe(id: string, escenario: string): Actividad | undefined {
  const a = actividad(id);
  const s = a?.id === "simbiosis" ? santuarioGuerra(escenario) : undefined;
  const c = s?.comandante ?? s?.colosal;
  return a && c ? { ...a, ...c.simbiosis } : a;
}
/** Level 5 plays only when every sanctuary in the war has its final boss. */
export const conJefes = (escenarios: readonly string[]): boolean => escenarios.every((e) => !!santuarioGuerra(e)?.jefes?.length);
