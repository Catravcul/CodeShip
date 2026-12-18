import { fact } from "@modules/aerial-sanctuary/data/sources";
import { DRAGON_REAL, RONDA_DRAGON, VUELO_REAL } from "@modules/aerial-sanctuary/data/dragon";
import { escalaProtector } from "@modules/fauna/domain/protector";

/**
 * EL DRAGÓN GUARDIÁN DE LA SABANA (Berón 2026-12-18: «Crea a detalle el dragón para que sea guardián de la sabana», con su
 * imagen: docs/design/referencias/dragon-sabana.jpg). Un dragón de cuatro patas y alas de murciélago (el de la heráldica,
 * como el del 3) hecho de la sabana: la cabeza de un elefante africano (trompa, colmillos de marfil, orejas enormes
 * abiertas como una gola) con los cuernos del búfalo cafre y cuernos menores en las mejillas; la piel, corteza de acacia
 * de parasol cuarteada con líquenes y musgo; por el lomo y la cola, lascas de corteza y matas de hierba roja (Themeda)
 * agostada; las alas, membrana ámbar con venas que se enciende a contraluz como una hoja seca al atardecer.
 *
 * Su cuerpo vuela como el del dragón del 3 (el mismo volador: la masa, el ala y el aleteo del Quetzalcoatlus,
 * aerial-sanctuary/data/dragon.ts) y tiene la talla de los protectores (la anaconda, fauna/domain/protector.ts). Las
 * piezas de la sabana, reales y con fuente; que sea un dragón y que guarde la sabana, ficción.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;

export const FUENTES_DRAGON_SABANA = {
  imagen: "Berón 2026-12-18: su imagen del dragón sobre la sabana al atardecer (docs/design/referencias/dragon-sabana.jpg)",
  planos: "Berón 2026-12-18: sus planos del dragón en metros, DR-001 a DR-015 (docs/design/referencias/dragon-sabana-planos-*.jpg; y los de cada sección, dragon-sabana-DR-*.jpg)",
  elefante: `${W("African_bush_elephant")} (la cabeza alta y abombada; la trompa, de labio superior y nariz, con dos «dedos» en la punta; los colmillos, incisivos de marfil que crecen toda la vida, de 1,5–2,4 m en los machos; las orejas, las mayores de los animales, con forma del mapa de África, que agita para refrescarse y cuando está excitado o juega); Shoshani 1998, «Understanding proboscidean evolution», TREE 13(12): 480–487`,
  trompa: `${W("Elephant_trunk")} (sin huesos: unas 40 000 haces de músculo; se enrolla, se estira y se mueve en todas direcciones; los anillos de la piel); Wu et al. 2018, «Elephant trunks form joints to squeeze together small objects», J. R. Soc. Interface 15: 20180377`,
  bufalo: `${W("African_buffalo")} (los cuernos del búfalo cafre: nacen en una base ancha sobre la frente, «el escudo», bajan hacia los lados y suben curvados hacia dentro, de hasta ~1 m de punta a punta)`,
  corteza: `${W("Vachellia_tortilis")} (la acacia de parasol: corteza gris oscura a parda, áspera y cuarteada en tiras longitudinales); ${W("Lichen")} (los líquenes crustáceos grises y verdosos sobre la corteza)`,
  hierba: `${W("Themeda_triandra")} (la hierba roja, la dominante de las llanuras del Serengeti: matas de ~1 m que se agostan rojizas y doradas en la seca); McNaughton 1985, «Ecology of a grazing ecosystem: the Serengeti», Ecol. Monogr. 55(3): 259–294`,
  ala: `${W("Bat_wing_development")} (el ala de murciélago: membrana tendida entre el brazo, el antebrazo y cuatro dedos largos, con el pulgar libre y su garra; vasos que se ven a contraluz)`,
  deinoterio: `${W("Deinotherium")} (Deinotherium bozasi, proboscídeo de Olduvai que vivió junto a los primeros humanos: el guardián que se pensó para la sabana del Serengeti, K7; de él, que el guardián de la sabana tenga trompa)`,
} as const;

/**
 * Su cuerpo de vida, en metros: el de los planos de Berón (2026-12-18, «DR-001 Conjunto general»: 18,5 m de largo, 24 m
 * de envergadura, 6,8 m de alto; cabeza 2,9, cuello 2,5, torso 4,2 y cola 10,5 m).
 */
export const DRAGON_SABANA_REAL = {
  largoM: fact(18.5, "ficcion", `${FUENTES_DRAGON_SABANA.planos}: DR-001`, "18,5 m del morro a la punta de la cola"),
  envergaduraM: fact(24, "ficcion", `${FUENTES_DRAGON_SABANA.planos}: DR-001 y DR-006`, "24 m: 12 m cada ala"),
  masaKg: fact(DRAGON_REAL.masaKg.value, "real", "la del mayor volador conocido (aerial-sanctuary/data/dragon.ts)", "250 kg: un elefante de verdad (6 t) no podría volar; su cabeza es de corteza ligera (ficción)"),
  /** El ancho del pecho (m de vida): un tórax de elefante en pequeño, más ancho que el del dragón del 3. */
  anchoM: fact(3, "ficcion", `${FUENTES_DRAGON_SABANA.planos}: DR-005`, "3 m de torso, 2,85 m de alto"),
  colmilloM: fact(0.85, "ficcion", `${FUENTES_DRAGON_SABANA.planos}: DR-002/DR-003`, "0,85 m: el colmillo principal (par), curvado hacia arriba"),
  orejaM: fact(1.5, "real", `${FUENTES_DRAGON_SABANA.elefante}: la oreja del macho, ~1,5–1,8 m de alto`, "1,5 m"),
  trompaM: fact(2.1, "real", FUENTES_DRAGON_SABANA.trompa, "2,1 m: la de un elefante adulto, ~2 m"),
  cuernoM: fact(1.4, "ficcion", `${FUENTES_DRAGON_SABANA.planos}: DR-002/DR-003`, "1,4 m: el cuerno principal (par); 4 secundarios de 0,75 m y 4 menores de 0,35 m"),
} as const;

/** Su escala: la de los protectores (D134), tan largo como la anaconda del 1 de la trompa a la cola. */
export const ESCALA_DRAGON_SABANA = escalaProtector(DRAGON_SABANA_REAL.largoM.value);

/** Su talla en la escena, m. */
export const TALLA_DRAGON_SABANA = {
  largo: DRAGON_SABANA_REAL.largoM.value * ESCALA_DRAGON_SABANA,
  envergadura: DRAGON_SABANA_REAL.envergaduraM.value * ESCALA_DRAGON_SABANA,
  ancho: DRAGON_SABANA_REAL.anchoM.value * ESCALA_DRAGON_SABANA,
} as const;

/** Su vuelo de vida (el del dragón del 3: la misma ala y la misma masa). */
export const VUELO_DRAGON_SABANA = VUELO_REAL;

/**
 * Su ronda y su jornada (nuestro): alrededor de la sabana por fuera de la tormenta de polvo, bajo, como en la imagen,
 * pero con la punta del ala de dentro siempre por encima de la llanura (a `holguraSueloM` en lo más hondo de su aletazo y
 * de su alabeo). Ronda 8 min y descansa 4 planeando dormido más alto, como el del 3.
 */
export const RONDA_DRAGON_SABANA = {
  ...RONDA_DRAGON,
  /** De la tormenta de polvo hacia fuera (m), además de su media envergadura. */
  margen: 160,
  /** Su aletazo y su alabeo, más cortos que los del 3 (sus alas son más largas: así la punta no baja tanto). */
  aleteoAmp: 0.45,
  alabeoMax: 0.25,
  /** Planea con las alas altas en V (la imagen), no casi planas como el del 3. */
  diedro: 0.35,
  /** Empieza al noreste, entre la sabana y el volcán (grados). */
  azInicioDeg: 40,
  holguraSueloM: 120,
  subeDescanso: 450,
  source: "nuestro: la ronda alrededor de la sabana recreada, por fuera de su tormenta de polvo; la jornada, la del dragón del 3",
} as const;
