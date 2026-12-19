import { escalaAnaconda, tamanoAnaconda, type TamanoAnaconda } from "@modules/sanctuary-one/domain/anaconda";
import { ML_ADULTO } from "@modules/sanctuary-one/domain/pulpo";
import { DIAS, proporciones } from "@modules/fauna/data/morfologia/pulpo";
import { fact } from "../data/sources";

/**
 * THE PROTECTOR OF SANCTUARY 2: THE KRAKEN, A GIANT OCTOPUS OF HUGE HEAD (D150, D151, T115; before, D133–D134, T103;
 * docs/design/emblemas-y-protectores.md). Berón, 2026-12-14: «el kraken debe comportarse como un pulpo, tener muchos
 * tentáculos y una cabeza gigante porque resaltará sobre todo por su enorme intelecto… para fase 2 se explotaría la
 * posibilidad de colocarle placas encima que harían de armadura» (his picture: a colossal grey-blue octopus with glowing
 * amber eyes and many long curling arms, by a submarine; docs/design/referencias/kraken-pulpo.webp).
 *
 * FICCIÓN, built on the real octopus (Octopus vulgaris, the same data as the maestro's, fauna/data/morfologia/pulpo.ts):
 * - its HEAD (the mantle) is twice a real octopus' for its arms (real: arms ~3 mantle lengths, Jereb et al. 2016; the
 *   kraken's, 1,5): its intellect. The real octopus has ~500 million neurons, two thirds of them in its arms, and a
 *   central brain wrapped round its oesophagus like a doughnut (Hochner 2012); it learns by watching another (Fiorito and
 *   Scotto 1992) and uses tools (it carries coconut shells to hide in, Finn et al. 2009);
 * - FOURTEEN ARMS (ours: «muchos tentáculos»; the maestro octopus has eight), long, with suckers, that crawl, explore with
 *   their tips and curl;
 * - grey-blue rough skin that changes colour and texture (Hanlon 2007), amber eyes that glow.
 * The legend stays as its story (Pontoppidan 1755: the sea monster of the Norwegian fishermen, «LEYENDA_KRAKEN»).
 *
 * Its size (D134, kept; D164): as long as the anaconda of the 1 as she is in the game (3 569 m): mantle, head and arm,
 * her length; since D164 no mouth (its arms close all over its head's base), its arms twice as thick and 1,6 times as long
 * for its body as before, the whole rescaled to her length.
 *
 * Where it goes (D166, T124; before, T115, it clung to the dome): it swims a round through the WHOLE ship (data/
 * ronda-kraken.ts) as a real octopus jets (Berón 2026-12-16; before, D171, face first): its mantle first, its head behind
 * it and its arms together trailing in its wake, its mantle pulsing (`MODOS_KRAKEN`): over the planets' plane, by every floors' bubble, the Sun, the
 * gates and the black hole (the emblem's cradle), clear of all of them and of the axis' column. K2: it receives the
 * crab at its birth by the black hole and takes it along in its wake; by night it lies in wait, still. Its brains and hearts (D165) glow
 * through its skin: a nerve cord down each arm with a ganglion per sucker, and its three hearts in its mantle. Pure.
 */
export const FUENTES_KRAKEN = {
  pontoppidan: "Pontoppidan, E. 1755, The Natural History of Norway, Londres: A. Linde, parte II, cap. VIII («Of certain Sea-Monsters», el kraken), https://archive.org/details/naturalhistoryNc1Pont",
  britannica: "Encyclopaedia Britannica, 2.ª ed. 1778, «Kraken» (resume a Pontoppidan: el lomo de milla y media, los brazos como mástiles, las 20–30 brazas, el remolino, los peces), https://jimclifford.ca/early_encyclopedia_britannica/articles/1778/eb_2nd_1778_008554.html",
  wiki: "Wikipedia, Kraken, https://en.wikipedia.org/wiki/Kraken (Pontoppidan 1753; la hafgufa del Konungs skuggsjá, c. 1250; Linneo, Microcosmus, 1735; Tennyson, «The Kraken», 1830)",
  hochner: "Hochner, B. 2012, An embodied view of octopus neurobiology, Current Biology 22: R887–R892, https://doi.org/10.1016/j.cub.2012.09.001",
  cerebro: "Wikipedia, Octopus (Nervous system and senses: ~500 millones de neuronas, dos tercios en los brazos; el cerebro central rodea el esófago), https://en.wikipedia.org/wiki/Octopus",
  fiorito: "Fiorito, G. y Scotto, P. 1992, Observational learning in Octopus vulgaris, Science 256: 545–547, https://doi.org/10.1126/science.256.5056.545",
  finn: "Finn, J. K., Tregenza, T. y Norman, M. D. 2009, Defensive tool use in a coconut-carrying octopus, Current Biology 19: R1069–R1070, https://doi.org/10.1016/j.cub.2009.10.052",
  hanlon: "Hanlon, R. 2007, Cephalopod dynamic camouflage, Current Biology 17: R400–R404, https://doi.org/10.1016/j.cub.2007.03.034",
  mather: "Mather, J. A. 1994, «Home» choice and modification by juvenile Octopus vulgaris: specialized intelligence and tool use?, Journal of Zoology 233: 359–368, https://doi.org/10.1111/j.1469-7998.1994.tb05270.x",
  wells: "Wells, M. J. 1978, Octopus: Physiology and Behaviour of an Advanced Invertebrate, Londres: Chapman & Hall (reptar con los brazos y el chorro del sifón)",
  medeiros: "Medeiros, S. L. de S. et al. 2021, Cyclic alternation of quiet and active sleep states in the octopus, iScience 24: 102223, https://doi.org/10.1016/j.isci.2021.102223",
  fao: "Jereb, Roper, Norman y Finn 2016, FAO Cephalopods of the World 3 (Octopus vulgaris: brazos de ~3 largos de manto)",
  huffard2006: "Huffard, C. L. 2006, Locomotion by Abdopus aculeatus (Cephalopoda: Octopodidae): walking the line between primary and secondary defenses, Journal of Experimental Biology 209: 3697–3707, https://doi.org/10.1242/jeb.02435 (a chorro, el manto por delante y los brazos juntos detrás; reptar con los brazos; andar sobre dos)",
  huffard2005: "Huffard, C. L., Boneka, F. y Full, R. J. 2005, Underwater bipedal locomotion by octopuses in disguise, Science 307: 1927, https://doi.org/10.1126/science.1109616",
  levy2015: "Levy, G., Flash, T. y Hochner, B. 2015, Arm coordination in octopus crawling involves unique motor control strategies, Current Biology 25: 1195–1200, https://doi.org/10.1016/j.cub.2015.02.064 (repta empujando con los brazos, el cuerpo encima, en cualquier dirección sin girarlo)",
  wells1990: "Wells, M. J. 1990, Oxygen extraction and jet propulsion in cephalopods, Canadian Journal of Zoology 68: 815–824, https://doi.org/10.1139/z90-117 (el manto toma agua y la expulsa por el sifón: respira y nada con el mismo bombeo)",
  anderson2000: "Anderson, E. J. y DeMont, M. E. 2000, The mechanics of locomotion in the squid Loligo pealei: locomotory function and unsteady hydrodynamics of the jet and intramantle pressure, Journal of Experimental Biology 203: 2851–2863, https://doi.org/10.1242/jeb.203.18.2851 (cada ciclo: el manto se hincha y se llena, se contrae y expulsa el chorro; empuja al contraerse y planea al llenarse)",
  bartol2001: "Bartol, I. K., Patterson, M. R. y Mann, R. 2001, Swimming mechanics and behavior of the shallow-water brief squid Lolliguncula brevis, Journal of Experimental Biology 204: 3655–3682, https://doi.org/10.1242/jeb.204.21.3655 (a poca velocidad maniobra girando el sifón y abriendo los brazos)",
} as const;

/**
 * HOW A REAL OCTOPUS MOVES (real, cited; Berón 2026-12-16: «¿es así como se mueve un pulpo? Se debe recrear su movimiento
 * realista»: before, D171, it swam face first with its arms together ahead, which no octopus does at speed).
 */
export const MODOS_KRAKEN = {
  chorro: fact("a chorro, deprisa: el manto por delante y los brazos juntos arrastrados detrás, en estela; a pulsos: el manto se hincha al tomar agua y se contrae al expulsarla por el sifón (cada contracción, un empujón; luego planea)", "real", `${FUENTES_KRAKEN.huffard2006}; ${FUENTES_KRAKEN.anderson2000}; ${FUENTES_KRAKEN.wells1990}`),
  sifon: fact("despacio y al girar: dirige el sifón hacia un lado o hacia delante y abre un poco los brazos, que hacen de timón y freno", "real", `${FUENTES_KRAKEN.bartol2001}; ${FUENTES_KRAKEN.wells}`),
  repta: fact("sobre el fondo o una pared: repta con los brazos (las ventosas se agarran y empujan), el manto encima; también anda sobre dos brazos", "real", `${FUENTES_KRAKEN.levy2015}; ${FUENTES_KRAKEN.huffard2005}; ${FUENTES_KRAKEN.huffard2006}`),
  quieto: fact("quieto, solo respira: el manto se hincha y se deshincha despacio, moviendo agua por las branquias", "real", `${FUENTES_KRAKEN.wells1990}; ${FUENTES_KRAKEN.medeiros}`),
} as const;
export type ModoKraken = "chorro" | "sifon" | "quieto";

/** The legend (ficción, cited): what Pontoppidan wrote of it; now its story, not its shape. */
export const LEYENDA_KRAKEN = {
  brazos: "sus brazos salen del agua como cuernos que engordan al subir, tan altos y gruesos como los mástiles de un barco mediano; si cogieran al mayor navío de guerra lo hundirían",
  bajio: "donde está, los pescadores sondan 20–30 brazas en lugar de 80–100: el fondo ha subido; los peces se juntan encima",
  remolino: "al hundirse despacio levanta un oleaje y un remolino que tragan lo que hay alrededor",
  come: "unos meses come sin parar y otros vacía; esa agua espesa atrae a los peces, y entonces abre los brazos y se los traga",
  source: `${FUENTES_KRAKEN.pontoppidan}; ${FUENTES_KRAKEN.britannica}`,
  label: "ficcion",
} as const;

/** The real octopus' mind (real, cited): what its giant head stands for. */
export const MENTE_PULPO = {
  neuronas: 500e6,
  enBrazos: 2 / 3,
  cerebro: "el cerebro central, en forma de rosquilla, rodea el esófago",
  aprende: "aprende mirando a otro pulpo (Fiorito y Scotto 1992)",
  herramientas: "lleva cáscaras de coco para esconderse en ellas (Finn et al. 2009)",
  source: `${FUENTES_KRAKEN.hochner}; ${FUENTES_KRAKEN.cerebro}; ${FUENTES_KRAKEN.fiorito}; ${FUENTES_KRAKEN.finn}`,
  label: "real",
} as const;

/** D165's sources (real). */
export const FUENTES_KRAKEN_D165 = {
  hochner: FUENTES_KRAKEN.hochner,
  cerebro: FUENTES_KRAKEN.cerebro,
  young: "Young, J. Z. 1963, The number and sizes of nerve cells in Octopus, Proceedings of the Zoological Society of London 140: 229–254, https://doi.org/10.1111/j.1469-7998.1963.tb01862.x",
  wellsSmith: "Wells, M. J. y Smith, P. J. S. 1987, The performance of the octopus circulatory system: a triumph of engineering over design, Experientia 43: 487–499, https://doi.org/10.1007/BF02143577 (dos corazones branquiales y uno sistémico, en el manto)",
  wells1979: "Wells, M. J. 1979, The heartbeat of Octopus vulgaris, Journal of Experimental Biology 78: 87–104, https://doi.org/10.1242/jeb.78.1.87 (40–50 latidos por minuto, ~500 g, 22 °C)",
  kierSmith: "Kier, W. M. y Smith, K. K. 1985, Tongues, tentacles and trunks: the biomechanics of movement in muscular-hydrostats, Zoological Journal of the Linnean Society 83: 307–324, https://doi.org/10.1111/j.1096-3642.1985.tb01178.x",
  kierStella: "Kier, W. M. y Stella, M. P. 2007, The arrangement and function of octopus arm musculature and connective tissue, Journal of Morphology 268: 831–843, https://doi.org/10.1002/jmor.10548 (fibras longitudinales, transversales y oblicuas alrededor del cordón nervioso)",
} as const;

/** The anaconda of the 1 as she is in the game (s1-anaconda.ts: her head as wide as the grown octopus'): the reference. */
export const ANACONDA_JUEGO: TamanoAnaconda = tamanoAnaconda(escalaAnaconda(proporciones(DIAS.adulto).cabeza * ML_ADULTO));

/** How many arms (ficción, ours: «muchos tentáculos», more than the maestro octopus' eight). */
export const BRAZOS_KRAKEN = 14;
/** The real octopus' arms, in mantle lengths (pulpo.ts, Jereb et al. 2016: ~3). */
export const BRAZO_PULPO_REAL = proporciones(DIAS.adulto).brazo;
/** T115's kraken (D150), what D164 changes: arms of 1,5 mantles, as thick at their root as the anaconda; its head 0,3 L long. */
export const KRAKEN_T115 = { brazo: BRAZO_PULPO_REAL / 2, cabezaLargo: 0.3 } as const;
/**
 * D164 (Berón, 2026-12-15: «sin boca… los brazos ocupan toda la base… el doble de anchos y 1,6 veces más largos»): its arms,
 * for the same body, twice as thick and 1,6 times as long as T115's; then all of it rescaled to the anaconda's length (its
 * proportions change, not its length). Ficción, ours.
 */
export const D164 = { ancho: 2, largo: 1.6 } as const;
/** Its proportions in mantle lengths (ML; ours, from the real octopus: mantle 0,6 ML wide, head 0,5 — the kraken's, rounder). */
export const PROPORCION_KRAKEN = {
  brazo: D164.largo * KRAKEN_T115.brazo,
  manto: { ancho: 0.8, hondo: 0.6 },
  cabeza: { largo: KRAKEN_T115.cabezaLargo, ancho: 0.62, hondo: 0.48 },
  /** Its eyes' diameter (real adult: 0,12 ML, pulpo.ts). */
  ojo: proporciones(DIAS.adulto).ojo,
} as const;
/** Its head (mantle) for its arms, against the real octopus' (ficción: still bigger than a real one's for its arms). */
export const CABEZA_KRAKEN = BRAZO_PULPO_REAL / PROPORCION_KRAKEN.brazo;
/** Pieces of each arm and how much it thins to the tip (ours). */
export const PIEZAS_BRAZO = 32;
export const AFILA_BRAZO = 0.86;

export interface TallaKraken {
  readonly manto: { readonly largo: number; readonly ancho: number; readonly hondo: number };
  readonly cabeza: { readonly largo: number; readonly ancho: number; readonly hondo: number };
  readonly brazo: { readonly largo: number; readonly grosor: number };
  readonly ojo: number;
  readonly total: number;
}

/** T115's mantle length for a reference length (its arms 1,5 ML, its head 0,3). */
const mantoT115 = (largo: number): number => largo / (1 + KRAKEN_T115.cabezaLargo + KRAKEN_T115.brazo);

/**
 * THE RULE (D134, T115; D164): mantle, head and arm, the reference's length; an arm at its root, `D164.ancho` times as thick
 * for its body as T115's (which was as thick as the reference).
 */
export function tallaKraken(ref: { readonly largo: number; readonly grosor: number } = ANACONDA_JUEGO): TallaKraken {
  const P = PROPORCION_KRAKEN;
  const ml = ref.largo / (1 + P.cabeza.largo + P.brazo);
  return {
    manto: { largo: ml, ancho: P.manto.ancho * ml, hondo: P.manto.hondo * ml },
    cabeza: { largo: P.cabeza.largo * ml, ancho: P.cabeza.ancho * ml, hondo: P.cabeza.hondo * ml },
    brazo: { largo: P.brazo * ml, grosor: D164.ancho * ref.grosor * (ml / mantoT115(ref.largo)) },
    ojo: P.ojo * ml,
    total: ref.largo,
  };
}
export const TALLA_KRAKEN = tallaKraken();

/** Its scale: metres per L (its body's unit, the mantle length, as the octopus'). */
export const escalaKraken = (t: TallaKraken = TALLA_KRAKEN): number => t.manto.largo;

/** Its shape in L (the morphology library builds it from this: fauna/data/morfologia/santuario2-protector.ts). */
export const FORMA_KRAKEN = {
  manto: PROPORCION_KRAKEN.manto,
  cabeza: PROPORCION_KRAKEN.cabeza,
  brazo: PROPORCION_KRAKEN.brazo,
  grosor: TALLA_KRAKEN.brazo.grosor / TALLA_KRAKEN.manto.largo,
  ojo: PROPORCION_KRAKEN.ojo,
  /** D164: no mouth nor beak (its arms close over the head's base). */
  boca: false,
} as const;

/**
 * ITS ARMS' CROWN (D164): the ring of their roots, in L, so that the arms, side by side all round with no gap (`libre` 0°),
 * fill the head's whole base out to its rim; the middle, where a mouth would be, is closed by the web between them (real:
 * the octopus' interbrachial web; here it covers all, ficción).
 */
export const CORONA = { raiz: PROPORCION_KRAKEN.cabeza.ancho / 2 - FORMA_KRAKEN.grosor / 2, libre: 0, cerrada: true } as const;

/** Piece i's thickness, in L (thinning to the tip). */
export const grosorPieza = (i: number): number => FORMA_KRAKEN.grosor * (1 - (AFILA_BRAZO * i) / (PIEZAS_BRAZO - 1));

/** Each arm's angle round its crown (rad), evenly all round (D164: a closed crown). */
export const anguloBrazo = (k: number): number => (2 * Math.PI * k) / BRAZOS_KRAKEN + (CORONA.libre * Math.PI) / 180;

/**
 * D165 (Berón, 2026-12-15: «¿los tentáculos llevan cerebros y corazones?»): what is real and what we add.
 * - BRAINS, in part: two thirds of its ~500 million neurons are in its arms; each arm has an axial nerve cord down its
 *   middle with a ganglion over each sucker, that moves the arm without the central brain (real).
 * - HEARTS, not in its arms: three in its mantle, two branchial ones at the gills' bases and a systemic one between them
 *   (real); they beat at ~40–50 a minute in a 0,5 kg octopus at 22 °C (real, Wells 1979).
 * - MUSCLE: its arms are a muscular hydrostat (no bones: muscle that keeps its volume), with longitudinal, transverse and
 *   oblique fibres round the nerve cord (real); the mantle, circular fibres (real).
 * That the cords, the ganglia and the hearts glow through its skin is ours.
 */
export const NERVIOS_KRAKEN = {
  cordon: fact("un cordón nervioso axial por el centro de cada brazo, con un ganglio sobre cada ventosa, que mueve el brazo sin el cerebro central", "real", `${FUENTES_KRAKEN_D165.hochner}; ${FUENTES_KRAKEN_D165.young}`),
  enBrazos: fact(2 / 3, "real", `${FUENTES_KRAKEN_D165.hochner}; ${FUENTES_KRAKEN_D165.cerebro}`, "dos tercios de sus ~500 millones de neuronas"),
  /** Ganglia drawn per arm: one per sucker (two rows, one sucker each side of every piece). */
  gangliosPorBrazo: fact(2 * PIEZAS_BRAZO, "ficcion", "nuestro: una por ventosa dibujada (el real tiene ~240 ventosas por brazo)", "uno por ventosa, real"),
  brillan: fact(true, "ficcion", "nuestro (D165): brillan a través de la piel"),
} as const;
export const CORAZONES_KRAKEN = {
  branquiales: fact(2, "real", `${FUENTES_KRAKEN_D165.wellsSmith}; ${FUENTES_KRAKEN_D165.cerebro}`, "uno en la base de cada branquia: bombean la sangre por las branquias"),
  sistemico: fact(1, "real", `${FUENTES_KRAKEN_D165.wellsSmith}`, "entre los dos: la manda al cuerpo"),
  enBrazos: fact(0, "real", `${FUENTES_KRAKEN_D165.wellsSmith}`, "ninguno en los brazos"),
  latidosMin: fact(45, "real", FUENTES_KRAKEN_D165.wells1979, "40–50 por minuto, pulpo de ~500 g a 22 °C"),
  brillan: fact(true, "ficcion", "nuestro (D165): laten y brillan a través de la piel del manto"),
} as const;
export const MUSCULO_KRAKEN = {
  hidrostato: fact("sus brazos son un hidrostato muscular: sin huesos, músculo que guarda su volumen; al contraer las fibras transversales el brazo se alarga, las longitudinales lo acortan y lo doblan, las oblicuas lo tuercen", "real", `${FUENTES_KRAKEN_D165.kierSmith}; ${FUENTES_KRAKEN_D165.kierStella}`),
  fibras: fact(["longitudinales", "transversales", "oblicuas"] as const, "real", FUENTES_KRAKEN_D165.kierStella),
  manto: fact("el manto, de fibras circulares que lo cierran para el chorro", "real", FUENTES_KRAKEN.wells),
  marcado: fact(true, "ficcion", "nuestro (D165): las fibras se marcan en la piel de los brazos y el manto"),
} as const;

export interface P3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
export interface Esfera extends P3 {
  readonly r: number;
}
/** An ellipsoid: its middle, its three axes (unit) and its half sizes along them. */
export interface Elipsoide {
  readonly c: P3;
  readonly ejes: readonly [P3, P3, P3];
  readonly semi: readonly [number, number, number];
}

/**
 * THE AXIS' COLUMN in the upper half (T120; kept by D166): the kraken keeps out of the column of `eje` m round the axis
 * over `suelo` m above the sphere's middle (T120 left it for the grown crab's way up to the top hatch; K1: the crab stays
 * in the ship now; the column stays free, under the Mapa's lookout on the axis).
 */
export const NAVE_KRAKEN = { suelo: 900, eje: 250 } as const;

/**
 * How it moves (ours, from the octopus' own way, `MODOS_KRAKEN`). Jetting, mantle first, its arms trail together in a
 * bundle (`junta`, L, the least of each arm from its round's line): out of their closed crown, then in; between jets,
 * while its mantle fills and it glides, they part a little (`abre`, L, nuestro) and close again with the push; turning
 * (`sifon`), a little more (rudder and brake). They wave (a wave down them) and each explores with its tip (a slow sweep
 * of its own). `vivo` 0–1: how much they move (0, still).
 */
export const MUEVE_KRAKEN = { ola: 0.04, olaM: 700, olaS: 12, explora: 0.05, exploraS: 80, junta: 0.08, abre: 0.05, abreGiro: 0.12 } as const;
/** How far from its round's line each arm is at x (0–1 of its length), with no wave: out from its crown, then in, together. */
const rhoBrazo = (x: number, raiz: number, ml: number): number => {
  const u = Math.min(1, x / 0.5);
  return Math.max(raiz * (1 - (2 / 3) * u * u * (3 - 2 * u)), MUEVE_KRAKEN.junta * ml);
};
/** How far they part at x (0–1 of the arm), per unit of opening: nothing at the root, most past the middle. */
const abreBrazo = (x: number): number => Math.sin(Math.PI * Math.min(1, x * 0.8));

/**
 * ITS MANTLE'S PULSE (real cycle: `MODOS_KRAKEN.chorro`; its rhythm and sizes, nuestro, slowed for its 3,6 km): every
 * `periodoS` s it fills (the mantle swells, slowly) and then, the last `expulsa` of the cycle, contracts and jets (fast).
 * Its mantle's width and depth shrink `encoge` when empty; its speed (`velKraken`) is pushed `empuje` over its mean while
 * it jets and glides under it while it fills (its mean, VEL_KRAKEN). Still, it only breathes (`respira`, of the pulse).
 */
export const PULSO_KRAKEN = { periodoS: 6, expulsa: 0.3, encoge: 0.14, empuje: 0.7, respira: 0.3, ritmo: 0.45, ritmoS: 55, source: "nuestro: el ciclo real (llenar despacio, expulsar deprisa) a su escala; O10, su ritmo cambia" } as const;
const suave = (u: number): number => u * u * (3 - 2 * u);
/**
 * O10 (Berón 2026-12-16 19:18: its guard, a dance as it goes): ITS JET'S RHYTHM CHANGES. Its pulse runs on its own clock,
 * faster and slower by `ritmo` over `ritmoS` s (its pulses from ~4 s to ~11 s apart; nuestro): it never goes back.
 */
export const relojPulso = (t: number): number => {
  const P = PULSO_KRAKEN;
  return t - ((P.ritmo * P.ritmoS) / (2 * Math.PI)) * Math.sin((2 * Math.PI * t) / P.ritmoS);
};
/** Its mantle's pulse at time t: how full (0–1) and whether it jets now. */
export function pulsoKraken(t: number): { readonly llena: number; readonly expulsa: boolean; readonly fase: number } {
  const P = PULSO_KRAKEN;
  const fase = (((relojPulso(t) / P.periodoS) % 1) + 1) % 1;
  const toma = 1 - P.expulsa;
  if (fase < toma) return { llena: suave(fase / toma), expulsa: false, fase };
  return { llena: 1 - suave((fase - toma) / P.expulsa), expulsa: true, fase };
}
/**
 * O10 (Berón 2026-12-16: «muy amigables y juguetonas… sus guardias deberían ser como bailes»; 19:18: «mientras se mueven
 * por el mapa»): ITS SOMERSAULTS. Swimming, every `cadaS` s it rolls right round its round's line over `dura` s, its
 * mantle first and the roll running down its head and arms at `corre` m/s (they follow it a few seconds later, as an
 * octopus' trailing arms do). Rolling round its line, no part of it goes any farther from it. Nuestro.
 */
export const VOLTERETA_KRAKEN = { cadaS: 40, dura: 8, desde: 15, corre: 600, source: "nuestro (O10): sus volteretas en su ronda" } as const;
/** How far round it has rolled (rad, 0–2π) at time t (rolling from `desde` s of each `cadaS`). */
export function volteretaKraken(t: number): number {
  const V = VOLTERETA_KRAKEN;
  const k = ((((t - V.desde) % V.cadaS) + V.cadaS) % V.cadaS) / V.dura;
  return k >= 1 ? 0 : 2 * Math.PI * suave(k);
}

/** Below this radius of its round's bend (m) it manoeuvres with its siphon; above `recto`, it jets (between, a blend). */
export const GIRO_KRAKEN = { cerrado: 500, recto: 1100, source: "nuestro: sus curvas de menos de ~1 km, para su cuerpo de 3,6 km" } as const;
/** How it moves now: still (vivo under 0,5: it breathes), manoeuvring with its siphon in a tight bend, or jetting. */
export function modoKraken(vivo: number, radioCurva: number): ModoKraken {
  if (vivo < 0.5) return "quieto";
  return radioCurva < (GIRO_KRAKEN.cerrado + GIRO_KRAKEN.recto) / 2 ? "sifon" : "chorro";
}
/** How much it turns (0 straight, 1 tight) for its bend's radius. */
const cuantoGira = (radioCurva: number): number => suave(Math.max(0, Math.min(1, (GIRO_KRAKEN.recto - radioCurva) / (GIRO_KRAKEN.recto - GIRO_KRAKEN.cerrado))));
/** How much it jets (0 still, 1 swimming) for its `vivo`. */
const cuantoNada = (vivo: number): number => suave(Math.max(0, Math.min(1, (vivo - 0.35) / 0.4)));

export interface KrakenEnNave {
  /** Its crown's middle (the base of its head, where its arms meet: no mouth, D164). */
  readonly corona: P3;
  /** Where it swims to (unit), and its back (unit; away from the ship's middle). */
  readonly rumbo: P3;
  readonly dorso: P3;
  /** Its axes: across, along (head to mantle's tip: it swims this way) and its back. */
  readonly manto: Elipsoide;
  readonly cabeza: Elipsoide;
  /** Its eyes' middles and radius. */
  readonly ojos: readonly [P3, P3];
  readonly ojoR: number;
  /** Each arm's joints, root first and tip last (PIEZAS_BRAZO + 1 points, one piece apart). */
  readonly brazos: readonly (readonly P3[])[];
  /** Each piece's thickness, m. */
  readonly grosor: readonly number[];
  /** Where each joint's suckers face (unit; the arm's oral side, into the bundle). */
  readonly oral: readonly (readonly P3[])[];
  /** How it moves now (Berón 2026-12-16), how full its mantle is (0–1), where its siphon jets (unit) and towards where
   * it turns (unit, towards its bend's middle; nothing on the straight). */
  readonly modo: ModoKraken;
  readonly llena: number;
  readonly sifon: P3;
  readonly giro: P3;
  /** Its three hearts (D165): the branchial ones and the systemic one, in its mantle, and their radius (m). */
  readonly corazones: readonly { readonly id: "branquial-izq" | "branquial-der" | "sistemico"; readonly c: P3; readonly r: number }[];
}

const add = (a: P3, b: P3, k = 1): P3 => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k });
const sub = (a: P3, b: P3): P3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const sc = (a: P3, k: number): P3 => ({ x: a.x * k, y: a.y * k, z: a.z * k });
const len = (a: P3): number => Math.hypot(a.x, a.y, a.z);
const norm = (a: P3): P3 => sc(a, 1 / (len(a) || 1));
const cross = (a: P3, b: P3): P3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const dot = (a: P3, b: P3): number => a.x * b.x + a.y * b.y + a.z * b.z;
const lerp = (a: P3, b: P3, f: number): P3 => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f });
/** v turned round the unit axis u by angle a. */
const gira = (v: P3, u: P3, a: number): P3 => add(add(sc(v, Math.cos(a)), cross(u, v), Math.sin(a)), u, dot(u, v) * (1 - Math.cos(a)));
/** (The same, by another name where `gira` is its bend.) */
const rota = gira;

/**
 * ITS ROUND (D166): a closed smooth way through the ship (Catmull-Rom through its waypoints), every `paso` m, with its
 * frame at each point: where it goes, its back (away from the ship's middle, carried along without twisting) and across.
 */
export interface RondaKraken {
  readonly centro: P3;
  readonly paso: number;
  /** Its length, m. */
  readonly largo: number;
  readonly p: readonly P3[];
  readonly t: readonly P3[];
  readonly a: readonly P3[];
  readonly b: readonly P3[];
}

export function rondaCerrada(way: readonly P3[], centro: P3, paso = 20): RondaKraken {
  const n = way.length;
  const P = (i: number): P3 => way[((i % n) + n) % n]!;
  // Centripetal Catmull-Rom (no cusps nor loops), densely.
  const denso: P3[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = P(i - 1);
    const p1 = P(i);
    const p2 = P(i + 1);
    const p3 = P(i + 2);
    const t1 = Math.sqrt(len(sub(p1, p0))) || 1e-6;
    const t2 = t1 + (Math.sqrt(len(sub(p2, p1))) || 1e-6);
    const t3 = t2 + (Math.sqrt(len(sub(p3, p2))) || 1e-6);
    const m = 80;
    for (let k = 0; k < m; k++) {
      const u = t1 + ((t2 - t1) * k) / m;
      const A1 = add(sc(p0, (t1 - u) / t1), p1, u / t1);
      const A2 = add(sc(p1, (t2 - u) / (t2 - t1)), p2, (u - t1) / (t2 - t1));
      const A3 = add(sc(p2, (t3 - u) / (t3 - t2)), p3, (u - t2) / (t3 - t2));
      const B1 = add(sc(A1, (t2 - u) / t2), A2, u / t2);
      const B2 = add(sc(A2, (t3 - u) / (t3 - t1)), A3, (u - t1) / (t3 - t1));
      denso.push(add(sc(B1, (t2 - u) / (t2 - t1)), B2, (u - t1) / (t2 - t1)));
    }
  }
  denso.push(denso[0]!);
  // Every `paso` m along it.
  const acc = [0];
  for (let i = 1; i < denso.length; i++) acc.push(acc[i - 1]! + len(sub(denso[i]!, denso[i - 1]!)));
  const total = acc[acc.length - 1]!;
  const N = Math.max(8, Math.round(total / paso));
  const d = total / N;
  const p: P3[] = [];
  let j = 1;
  for (let i = 0; i < N; i++) {
    const s = i * d;
    while (j < acc.length - 1 && acc[j]! < s) j++;
    const f = (s - acc[j - 1]!) / (acc[j]! - acc[j - 1]! || 1);
    p.push(lerp(denso[j - 1]!, denso[j]!, f));
  }
  const t = p.map((_, i) => norm(sub(p[(i + 1) % N]!, p[(i - 1 + N) % N]!)));
  // Its back: away from the middle at the start, then carried along (each the one before, square to the new heading),
  // and the twist left at the end spread over the round so it closes.
  const fuera = (i: number): P3 => {
    const r = sub(p[i]!, centro);
    return norm(sub(r, sc(t[i]!, dot(r, t[i]!))));
  };
  const a: P3[] = [fuera(0)];
  for (let i = 1; i <= N; i++) {
    const ti = t[i % N]!;
    const prev = a[i - 1]!;
    a.push(norm(sub(prev, sc(ti, dot(prev, ti)))));
  }
  const fin = a[N]!;
  const giro = Math.atan2(dot(cross(fin, a[0]!), t[0]!), dot(fin, a[0]!));
  const aa = a.slice(0, N).map((v, i) => norm(gira(v, t[i]!, (giro * i) / N)));
  // Kept turned towards «away from the middle» (its back to the wall, its belly to the ship's middle) where that is clear.
  const af = aa.map((v, i) => {
    const r = sub(p[i]!, centro);
    const q = sub(r, sc(t[i]!, dot(r, t[i]!)));
    const w = len(q) / (len(r) || 1);
    return w > 0.3 ? norm(add(sc(v, 1 - w), norm(q), w)) : v;
  });
  // (Smoothed a little, so its back never swings fast.)
  const suave = af.map((_, i) => {
    let acc2: P3 = { x: 0, y: 0, z: 0 };
    for (let k = -6; k <= 6; k++) acc2 = add(acc2, af[(i + k + N) % N]!);
    const ti = t[i]!;
    return norm(sub(acc2, sc(ti, dot(acc2, ti))));
  });
  const b = suave.map((v, i) => norm(cross(t[i]!, v)));
  return { centro, paso: d, largo: total, p, t, a: suave, b };
}

/** Where on its round at `s` m (wrapping round): the point and its frame. */
export function enRonda(R: RondaKraken, s: number): { p: P3; t: P3; a: P3; b: P3 } {
  const N = R.p.length;
  const u = ((((s / R.paso) % N) + N) % N);
  const i = Math.floor(u);
  const f = u - i;
  const k = (i + 1) % N;
  const t = norm(lerp(R.t[i]!, R.t[k]!, f));
  const a0 = lerp(R.a[i]!, R.a[k]!, f);
  const a = norm(sub(a0, sc(t, dot(a0, t))));
  return { p: lerp(R.p[i]!, R.p[k]!, f), t, a, b: norm(cross(t, a)) };
}

/** How far, along its way, its mantle's middle is from its head's (m): overlapping 15 %. */
const posManto = (T: TallaKraken): number => 0.85 * (T.cabeza.largo / 2 + T.manto.largo / 2);

/** The farthest any of it gets from the line of its round (m): its mantle's half width, or an arm at its widest. */
export function radioKraken(T: TallaKraken = TALLA_KRAKEN): number {
  const ml = T.manto.largo;
  const M = MUEVE_KRAKEN;
  let brazo = 0;
  for (let i = 0; i <= 40; i++) brazo = Math.max(brazo, rhoBrazo(i / 40, CORONA.raiz * ml, ml) + Math.max(M.abre, M.abreGiro) * ml * abreBrazo(i / 40) + (grosorPieza((i / 40) * (PIEZAS_BRAZO - 1)) * ml) / 2);
  brazo += (M.ola + M.explora) * ml;
  return Math.max(T.manto.ancho / 2, T.manto.hondo / 2, T.cabeza.ancho / 2, brazo);
}

/** Its round's bend at `s`: its radius (m) and towards its middle (unit; nothing on the straight). */
function curvaEn(R: RondaKraken, s: number, d = 400): { readonly r: number; readonly hacia: P3 } {
  const a = enRonda(R, s - d).t;
  const b = enRonda(R, s + d).t;
  const ang = Math.acos(Math.max(-1, Math.min(1, dot(a, b))));
  const h = sub(b, a);
  return ang > 1e-6 ? { r: (2 * d) / ang, hacia: norm(h) } : { r: Infinity, hacia: { x: 0, y: 0, z: 0 } };
}

/**
 * ITS BODY at `s` m along its round, at time `t` (s), moving `vivo` (0–1), as a real octopus jets (Berón 2026-12-16,
 * `MODOS_KRAKEN`): its mantle first, its tip at `s`, pulsing (`pulsoKraken`); its head behind (its eyes looking ahead, past
 * its mantle), its arms' crown at the head's base and its arms together trailing along its round behind it. In a tight
 * bend it manoeuvres (`modoKraken`): its siphon turned out of the bend, its arms a little apart.
 */
export function krakenEnRonda(R: RondaKraken, s: number, t = 0, vivo = 1, T: TallaKraken = TALLA_KRAKEN): KrakenEnNave {
  const ml = T.manto.largo;
  const P = PULSO_KRAKEN;
  const nadando = cuantoNada(vivo);
  const pulso = pulsoKraken(t);
  // Still, it only breathes (a slow, small pulse); swimming, its whole jet cycle.
  const respira = 0.5 + 0.5 * Math.sin((2 * Math.PI * t) / (2.5 * P.periodoS));
  const llena = nadando * pulso.llena + (1 - nadando) * (0.5 + P.respira * (respira - 0.5));
  const hincha = 1 - P.encoge * (1 - llena);
  // O10: its frames rolled with its somersault (swimming; still, it does not roll), the roll running down it from its tip.
  const rueda = nadando > 0.99;
  const marco = (sx: number): { p: P3; t: P3; a: P3; b: P3 } => {
    const f = enRonda(R, sx);
    const g = rueda ? volteretaKraken(t - (s - sx) / VOLTERETA_KRAKEN.corre) : 0;
    if (!g) return f;
    const a = norm(rota(f.a, f.t, g));
    return { p: f.p, t: f.t, a, b: norm(cross(f.t, a)) };
  };
  const cuerpo = (d: number, e: { ancho: number; hondo: number; largo: number }, k = 1): Elipsoide => {
    const f = marco(s - d);
    return { c: f.p, ejes: [f.b, f.t, f.a], semi: [(k * e.ancho) / 2, e.largo / 2, (k * e.hondo) / 2] };
  };
  const dManto = ml / 2;
  const manto = cuerpo(dManto, T.manto, hincha);
  const cabeza = cuerpo(dManto + posManto(T), T.cabeza);
  const L = T.brazo.largo;
  const sc0 = s - dManto - posManto(T) - T.cabeza.largo / 2;
  const fc = marco(sc0);
  const curva = curvaEn(R, s - dManto);
  const modo = modoKraken(vivo, curva.r);
  const gira = nadando * cuantoGira(curva.r);
  // Its eyes: on the head's sides, up (its back) and out, where they see past its mantle.
  const [ex, ey, ez] = cabeza.ejes;
  const ojos = ([-1, 1] as const).map((k) => add(add(add(cabeza.c, ex, k * cabeza.semi[0] * 0.7), ey, cabeza.semi[1] * 0.1), ez, cabeza.semi[2] * 0.68)) as unknown as [P3, P3];
  // Its hearts (D165, real places): the branchial ones at the gills' bases, on its sides towards its head, and the
  // systemic one between them, all on its belly's side of its mantle.
  const [mx, my, mz] = manto.ejes;
  const hr = T.manto.ancho * 0.07;
  const enManto = (x: number, y: number, z: number): P3 => add(add(add(manto.c, mx, x * manto.semi[0]), my, y * manto.semi[1]), mz, z * manto.semi[2]);
  const corazones = [
    { id: "branquial-izq" as const, c: enManto(-0.42, -0.45, -0.5), r: hr },
    { id: "branquial-der" as const, c: enManto(0.42, -0.45, -0.5), r: hr },
    { id: "sistemico" as const, c: enManto(0, -0.3, -0.55), r: hr * 1.3 },
  ];
  // Its siphon jets back, along its arms (it goes mantle first); in a bend, turned out of it (the jet pushes it in).
  const sifon = norm(add(add(sc(fc.t, -1), curva.hacia, -1.4 * gira), fc.a, -0.15));
  const l = L / PIEZAS_BRAZO;
  const Mv = MUEVE_KRAKEN;
  const raiz = CORONA.raiz * ml;
  const n = 220;
  const ds = (1.25 * L) / n;
  const marcos = Array.from({ length: n + 1 }, (_, j) => marco(sc0 - j * ds));
  // Its arms part a little while its mantle fills and it glides, and close with the push; more in a bend.
  const abre = vivo * (nadando * Mv.abre * llena * (1 - gira) + gira * Mv.abreGiro) * ml;
  const brazos: P3[][] = [];
  const oral: P3[][] = [];
  for (let k = 0; k < BRAZOS_KRAKEN; k++) {
    const th = anguloBrazo(k);
    const explora = vivo * Mv.explora * ml * Math.sin((2 * Math.PI * t) / Mv.exploraS + 1.7 * k);
    const linea: P3[] = [];
    for (let j = 0; j <= n; j++) {
      const d = j * ds;
      const x = Math.min(1, d / L);
      const f = marcos[j]!;
      const radial = add(sc(f.a, Math.cos(th)), f.b, Math.sin(th));
      const lado = add(sc(f.a, -Math.sin(th)), f.b, Math.cos(th));
      const ola = vivo * Mv.ola * ml * x * Math.sin((2 * Math.PI * d) / Mv.olaM - (2 * Math.PI * t) / Mv.olaS + 1.3 * k);
      const rho = rhoBrazo(x, raiz, ml) + explora * x * x + abre * abreBrazo(x);
      linea.push(add(add(f.p, radial, rho), lado, ola));
    }
    const cadena = caminar(linea, l, PIEZAS_BRAZO);
    brazos.push(cadena);
    // Its suckers face into the bundle (towards the line of its round).
    oral.push(cadena.map((q, i) => {
      const f = marcos[Math.min(n, Math.round((i * l) / ds))]!;
      const w = sub(f.p, q);
      const v = sub(w, sc(f.t, dot(w, f.t)));
      return len(v) > 1e-6 ? norm(v) : sc(add(sc(f.a, Math.cos(th)), f.b, Math.sin(th)), -1);
    }));
  }
  const grosor = Array.from({ length: PIEZAS_BRAZO }, (_, i) => grosorPieza(i) * ml);
  return { corona: fc.p, rumbo: enRonda(R, s).t, dorso: marco(s).a, manto, cabeza, ojos, ojoR: T.ojo / 2, brazos, grosor, oral, corazones, modo, llena, sifon, giro: sc(curva.hacia, gira) };
}

/**
 * Where each eye looks (unit; nuestro, on the real octopus' eyes, high on its head's sides, that turn to look where it
 * goes): ahead, where it swims, out to its side so that its mantle (ahead of them) does not hide it, a little up; in a
 * bend, into it. Never at the wall behind its back. The drawing turns its eyes this way (s2-kraken.ts).
 */
export function miradaKraken(K: KrakenEnNave): [P3, P3] {
  const [ex] = K.cabeza.ejes;
  return K.ojos.map((o) => {
    const lado = sc(ex, Math.sign(dot(sub(o, K.cabeza.c), ex)) || 1);
    return norm(add(add(add(sc(K.rumbo, 0.8), lado, 0.55), K.dorso, 0.12), K.giro, 0.35));
  }) as [P3, P3];
}

/** `n` pieces of length `l` from the polyline's first point, each ending on the polyline (a chain laid along it). */
export function caminar(linea: readonly P3[], l: number, n: number): P3[] {
  const out: P3[] = [linea[0]!];
  let J = linea[0]!;
  let i = 1;
  while (out.length <= n) {
    // The first vertex at l or more from J; the point between it and the one before at exactly l.
    while (i < linea.length && Math.hypot(linea[i]!.x - J.x, linea[i]!.y - J.y, linea[i]!.z - J.z) < l) i++;
    if (i >= linea.length) {
      const a = linea[linea.length - 2]!;
      const b = linea[linea.length - 1]!;
      const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) || 1;
      J = { x: J.x + ((b.x - a.x) / d) * l, y: J.y + ((b.y - a.y) / d) * l, z: J.z + ((b.z - a.z) / d) * l };
      out.push(J);
      continue;
    }
    const a = linea[i - 1]!;
    const b = linea[i]!;
    // |a + t(b − a) − J| = l, t in [0, 1].
    const d = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
    const w = { x: a.x - J.x, y: a.y - J.y, z: a.z - J.z };
    const A = d.x * d.x + d.y * d.y + d.z * d.z;
    const Bq = 2 * (d.x * w.x + d.y * w.y + d.z * w.z);
    const C = w.x * w.x + w.y * w.y + w.z * w.z - l * l;
    const t = A > 0 ? Math.max(0, Math.min(1, (-Bq + Math.sqrt(Math.max(0, Bq * Bq - 4 * A * C))) / (2 * A))) : 1;
    J = { x: a.x + d.x * t, y: a.y + d.y * t, z: a.z + d.z * t };
    out.push(J);
  }
  return out;
}

const segDist = (p: P3, a: P3, b: P3): number => {
  const d = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
  const L2 = d.x * d.x + d.y * d.y + d.z * d.z;
  const t = L2 > 0 ? Math.max(0, Math.min(1, ((p.x - a.x) * d.x + (p.y - a.y) * d.y + (p.z - a.z) * d.z) / L2)) : 0;
  return Math.hypot(p.x - a.x - d.x * t, p.y - a.y - d.y * t, p.z - a.z - d.z * t);
};

/** How far a point is from an ellipsoid (m; under 0, inside): along the ray from its middle (a slight overestimate off its axes). */
export function distanciaElipsoide(p: P3, e: Elipsoide): number {
  const d = { x: p.x - e.c.x, y: p.y - e.c.y, z: p.z - e.c.z };
  const l = e.ejes.map((a) => dot(d, a));
  const k = Math.hypot(l[0]! / e.semi[0], l[1]! / e.semi[1], l[2]! / e.semi[2]);
  const r = Math.hypot(l[0]!, l[1]!, l[2]!);
  return k > 0 ? r * (1 - 1 / k) : -Math.min(...e.semi);
}

/** How far a point is from its body (m; under 0, inside it): its arms' pieces (minus their half thickness), head and mantle. */
export function distanciaAlKraken(p: P3, K: KrakenEnNave): number {
  let best = Math.min(distanciaElipsoide(p, K.manto), distanciaElipsoide(p, K.cabeza));
  for (const b of K.brazos) for (let i = 0; i + 1 < b.length; i++) best = Math.min(best, segDist(p, b[i]!, b[i + 1]!) - K.grosor[i]! / 2);
  return best;
}

export type TareaKraken = "guarda" | "recibe" | "ronda" | "acecha";
export interface TramoKraken {
  readonly que: TareaKraken;
  readonly label: string;
  /** How much its arms move (0–1). */
  readonly vivo: number;
  /** Whether it swims its round (D166) or keeps still where it is. */
  readonly nada: boolean;
}
/** Its hours (ours): by day it swims its round, by night it lies in wait (the octopus' quiet sleep, Medeiros et al. 2021). */
export const NOCHE_KRAKEN = { desde: 20, hasta: 6 } as const;

/**
 * What it does at `hour`, with a horseshoe crab growing in the black hole (`cuna`). K2 (Berón 2026-12-15 16:55: «les
 * reciban y sean su primer contacto»): when it is about to hatch the kraken goes on along its round to the black hole
 * (`recibe` «va»: it swims, day or night) and waits there, still, until the newborn is with it («espera»); then the young
 * one goes in its wake, its round by day and still behind it by night (before, D172, only in its free time).
 */
export function tramoKraken(hour: number, cuna: boolean, recibe?: "va" | "espera"): TramoKraken {
  if (recibe === "va") return { que: "recibe", vivo: 0.8, nada: true, label: "Va a recibir al cangrejo herradura que está a punto de nacer: nada su ronda hasta el agujero negro, su cuna" };
  if (recibe === "espera") return { que: "recibe", vivo: 0.35, nada: false, label: "Recibe al cangrejo herradura que nace: quieto junto al agujero negro, lo espera para ser lo primero que vea; luego lo lleva consigo en su guardia" };
  if (cuna) return { que: "guarda", vivo: 0.7, nada: true, label: "Guarda la cuna del emblema y toda la nave: nada su ronda por el plano de los planetas, las burbujas de los pisos, el Sol, las compuertas y el agujero negro donde se gesta un cangrejo herradura, con el anterior, ya crecido, en su estela" };
  const h = ((hour % 24) + 24) % 24;
  if (h >= NOCHE_KRAKEN.desde || h < NOCHE_KRAKEN.hasta) return { que: "acecha", vivo: 0.12, nada: false, label: "De noche, al acecho: quieto donde está, oscuro y con la piel erizada en papilas (el camuflaje del pulpo), con el cangrejo herradura quieto detrás" };
  return { que: "ronda", vivo: 1, nada: true, label: "Ronda toda la nave con el cangrejo herradura jugando delante de su manto: nada a chorro como un pulpo, con el manto por delante, que se hincha y se contrae a cada empujón, y los catorce brazos juntos detrás, en estela; en las curvas gira el sifón y abre los brazos; por el plano de los planetas, los pisos, el Sol y las compuertas, y a ratos da un chorro más fuerte" };
}

/**
 * K2: WHERE ON ITS ROUND IT RECEIVES THE NEWBORN: the place (its arms' tips at `s` m) where its body comes nearest to
 * `punto` (the black hole's middle), sampled every `paso` m, and how near (m, to its skin).
 */
export function recibeEnRonda(R: RondaKraken, punto: P3, paso = 50, T: TallaKraken = TALLA_KRAKEN): { readonly s: number; readonly d: number } {
  let best = { s: 0, d: Infinity };
  for (let s = 0; s < R.largo; s += paso) {
    const d = distanciaAlKraken(punto, krakenEnRonda(R, s, 0, 1, T));
    if (d < best.d) best = { s, d };
  }
  return best;
}

/**
 * D172 (T133), K2: ITS YOUNG IN ITS WAKE. From its birth the 2's emblem, the horseshoe crab (`largo` × `ancho` m, from
 * the larva to the adult), swims the kraken's round behind it: on the line of its round, `ESTELA_KRAKEN.margen` m behind the end of its mantle
 * (its body, mantle first, lies along the line from its mantle's tip at `s` back), its head towards it; where the round bends,
 * a little farther back, so it never comes nearer. The line is clear of
 * everything for the kraken's whole body (`radioKraken`, ronda-kraken.test.ts), so for the crab too. Nuestro.
 */
export const ESTELA_KRAKEN = { margen: 100, source: "nuestro (D172): detrás del manto, por la línea de su ronda; O11, 40 m más por el juego de su cría a su alrededor (O2: 0,08 de su largo)" } as const;
/** How far its body reaches back along its round from its arms' tips (m). */
export const largoEnRonda = (T: TallaKraken = TALLA_KRAKEN): number => T.brazo.largo + T.cabeza.largo / 2 + posManto(T) + T.manto.largo / 2;
export interface AprendizKraken {
  readonly c: P3;
  readonly rumbo: P3;
  readonly dorso: P3;
  /** Balls covering it, from its head back. */
  readonly bolas: readonly BolaKraken[];
}
/** How far its apprentice keeps behind the least it may (`ESTELA_KRAKEN`), along its round: worked out every `paso` m. */
export interface EstelaKraken {
  readonly paso: number;
  /** Beyond the least distance behind (m), at each step of its round. */
  readonly extra: readonly number[];
}
/** A sphere round all the balls (centre = their mean; radius reaches every ball's far side). */
function envolver(B: readonly BolaKraken[]): { c: P3; R: number; B: readonly BolaKraken[] } {
  const n = Math.max(1, B.length);
  const c = { x: B.reduce((a, q) => a + q.x, 0) / n, y: B.reduce((a, q) => a + q.y, 0) / n, z: B.reduce((a, q) => a + q.z, 0) / n };
  const R = Math.max(0, ...B.map((q) => Math.hypot(q.x - c.x, q.y - c.y, q.z - c.z) + q.r));
  return { c, R, B };
}
const MEMO_ESTELA = new WeakMap<RondaKraken, Map<string, EstelaKraken>>();
/** How much its distance behind may change per m it swims (nuestro: so it never darts; its speed stays within ±50 %). */
const PENDIENTE_ESTELA = 0.5;
/**
 * Where its round bends, its mantle, head and arms do not lie along the line: there its apprentice keeps farther back,
 * past the last place where it would come within `ESTELA_KRAKEN.margen` of the balls round its body (a 20 m more, for
 * its arms' waving),
 * smoothed so its distance changes slowly (`PENDIENTE_ESTELA`). Worked out once per round and size.
 */
export function estelaKraken(R: RondaKraken, largo: number, ancho: number, T: TallaKraken = TALLA_KRAKEN, paso = 100): EstelaKraken {
  const key = `${largo}|${ancho}|${paso}|${T.total}`;
  const memo = MEMO_ESTELA.get(R) ?? new Map<string, EstelaKraken>();
  MEMO_ESTELA.set(R, memo);
  const hit = memo.get(key);
  if (hit) return hit;
  const r = ancho / 2;
  const m = ESTELA_KRAKEN.margen;
  const base = largoEnRonda(T) + m + largo / 2;
  const N = Math.max(8, Math.round(R.largo / paso));
  const d = R.largo / N;
  const req: number[] = [];
  // The moments of a somersault, from its start at the tip until it has run down to its arms' tips (s), and one without.
  const V = VOLTERETA_KRAKEN;
  const rollos: (number | undefined)[] = [undefined];
  for (let k = 0; k <= V.dura + T.total / V.corre; k += 0.5) rollos.push(V.desde + k);
  for (let i = 0; i < N; i++) {
    const s = i * d;
    // Revisión O11: its body as it swims and through a whole somersault (O10: rolling, its arms sweep round its line),
    // so its young keeps clear of it whenever it rolls (before, only at one moment: its arms went through it).
    const Bs = rollos.map((t) => envolver(bolasKraken(krakenEnRonda(R, s, t ?? s / VEL_KRAKEN, 1, T), 20)));
    // How much room the young has at `x` (m beyond the margin; < 0: it would touch). A whole body's balls skipped at
    // once when the point is clear of the sphere round them all (same answer, cheaper).
    const holgura = (x: number): number => {
      let h = Infinity;
      for (const k of [-1, 0, 1]) {
        const p = enRonda(R, s - base - x - k * (largo / 2 - r)).p;
        for (const { c, R: Rb, B } of Bs) {
          const lejos = Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z) - r - Rb - m;
          if (lejos >= h) continue;
          for (const q of B) h = Math.min(h, Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) - r - q.r - m);
        }
      }
      return h;
    };
    // Past the last place where it would touch (where the round curls back, a gap just behind the mantle may be free
    // and the stretch beyond it not: going from one to the other it would cross the body). Each 10 m step along the
    // round moves its points at most 10 m, so with `h` m of room the next ⌊h/10⌋ steps are free without looking.
    let x = 3000;
    while (x > 0) {
      const h = holgura(x - 10);
      if (h < 0) break;
      x -= 10 * Math.max(1, Math.floor(h / 10) + 1);
    }
    x = Math.max(x, 0);
    req.push(x);
  }
  // Its envelope: never under what is needed, and changing at most PENDIENTE_ESTELA m per m (round the loop, twice).
  // (Between two steps it may need what either needs.)
  const e = req.map((x, i) => Math.max(x, req[(i + 1) % N]!, req[(i - 1 + N) % N]!));
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < 2 * N; i++) e[i % N] = Math.max(e[i % N]!, e[(i - 1 + N) % N]! - PENDIENTE_ESTELA * d);
    for (let i = 2 * N; i > 0; i--) e[i % N] = Math.max(e[i % N]!, e[(i + 1) % N]! - PENDIENTE_ESTELA * d);
  }
  const out = { paso: d, extra: e };
  memo.set(key, out);
  return out;
}

/**
 * Its young at `s` m along its round (its arms' tips there): behind it, by its wake (`estelaKraken`). K2 (from its birth,
 * growing molt by molt): the wake of the size `de` (its adult's), worked out once, serves every smaller one: its head
 * keeps where the adult's would be, and all of it lies within the adult's body.
 */
export function aprendizDelKraken(R: RondaKraken, s: number, largo: number, ancho: number, T: TallaKraken = TALLA_KRAKEN, de: { readonly largo: number; readonly ancho: number } = { largo, ancho }): AprendizKraken {
  const r = ancho / 2;
  const E = estelaKraken(R, de.largo, de.ancho, T);
  const N = E.extra.length;
  const u = ((((s / E.paso) % N) + N) % N);
  const i = Math.floor(u);
  const x = E.extra[i]! + (E.extra[(i + 1) % N]! - E.extra[i]!) * (u - i);
  // (Its head where the adult's head would be: the adult's own margin of its width, `de.ancho / 2 - r`, kept.)
  const D = largoEnRonda(T) + ESTELA_KRAKEN.margen + largo / 2 + x + (de.ancho / 2 - r);
  const f = enRonda(R, s - D);
  const bolas = [-1, 0, 1].map((k) => ({ ...enRonda(R, s - D - k * (largo / 2 - r)).p, r }));
  return { c: f.p, rumbo: f.t, dorso: f.a, bolas };
}

/**
 * How fast it swims its round (ours). D171 (Berón: «a una velocidad que se note»): ~30 m/s (before 8: a body of 3,6 km
 * hardly seemed to move), its round in ~13 min, pulsing with its mantle (`PULSO_KRAKEN`) and a strong jet every 30 s, up to ~75 m/s.
 */
export const VEL_KRAKEN = 30;
export const CHORRO_KRAKEN = { cadaS: 30, dura: 0.2, vel: 75 } as const;
/** Its speed at time t (s): pulsing with its mantle (a push as it jets, gliding as it fills; mean VEL_KRAKEN), and a strong jet now and then. */
export const velKraken = (t: number): number => {
  const P = PULSO_KRAKEN;
  const p = pulsoKraken(t);
  // A bump while it jets (sin over its jet), the glide under the mean so that the mean stays VEL_KRAKEN.
  const media = (2 / Math.PI) * P.expulsa;
  const bump = p.expulsa ? Math.sin((Math.PI * (p.fase - (1 - P.expulsa))) / P.expulsa) : 0;
  const base = VEL_KRAKEN * (1 + P.empuje * (bump - media));
  const f = (((t % CHORRO_KRAKEN.cadaS) + CHORRO_KRAKEN.cadaS) % CHORRO_KRAKEN.cadaS) / CHORRO_KRAKEN.cadaS;
  return f < CHORRO_KRAKEN.dura ? base + (CHORRO_KRAKEN.vel - VEL_KRAKEN) * Math.sin((Math.PI * f) / CHORRO_KRAKEN.dura) : base;
};
/** Whether its siphon jets at time t (its mantle contracting). */
export const chorroKraken = (t: number): boolean => pulsoKraken(t).expulsa;
/** How far along its round it swims in dt at time t (m). */
export const avanceKraken = (dt: number, t = 0): number => velKraken(t) * dt;

/**
 * PHASE 2 (D151, prepared, OFF): armour plates over its mantle (Berón: «placas encima que harían de armadura»). Ours: rows
 * of overlapping plates on the mantle's back, like scales laid from the head back. While `activa` is false nothing is
 * drawn; the plates are worked out and checked (kraken.test.ts) so turning it on is one switch.
 */
export const ARMADURA_KRAKEN = { activa: false, filas: 5, porFila: 7, grosor: 18, cubre: 0.8 } as const;
export interface Placa {
  readonly c: P3;
  /** Its outward normal (from the body). */
  readonly n: P3;
  /** Its half sizes, m: across, along, thick. */
  readonly semi: readonly [number, number, number];
}
/** The plates of its armour (phase 2) on its mantle, laid over its back. */
export function placasArmadura(K: KrakenEnNave, A: { readonly filas: number; readonly porFila: number; readonly grosor: number; readonly cubre: number } = ARMADURA_KRAKEN): Placa[] {
  const e = K.manto;
  const out: Placa[] = [];
  for (let f = 0; f < A.filas; f++) {
    // Rows from the head end to the tip (the mantle's own −y to +y), over its back (its +z).
    const b = -A.cubre + (2 * A.cubre * (f + 0.5)) / A.filas;
    for (let i = 0; i < A.porFila; i++) {
      const a = (-0.4 + (0.8 * (i + 0.5)) / A.porFila) * Math.PI;
      const cb = Math.sqrt(Math.max(0, 1 - b * b));
      const l = [Math.sin(a) * cb, b, Math.cos(a) * cb];
      const pos = add(add(add(e.c, e.ejes[0], l[0]! * e.semi[0]), e.ejes[1], l[1]! * e.semi[1]), e.ejes[2], l[2]! * e.semi[2]);
      const n = norm(add(add(sc(e.ejes[0], l[0]! / e.semi[0]), e.ejes[1], l[1]! / e.semi[1]), e.ejes[2], l[2]! / e.semi[2]));
      const ancho = (Math.PI * 0.8 * e.semi[0] * cb) / A.porFila;
      const largo = (2 * A.cubre * e.semi[1]) / A.filas;
      out.push({ c: pos, n, semi: [ancho * 0.6, largo * 0.65, A.grosor / 2] });
    }
  }
  return out;
}

/**
 * T120 (D158): ITS BODY IS SOLID FOR THE OTHERS. Berón saw the deep-sea fauna and the swimming maestros go through it.
 * - `bolasKraken`: balls that cover all of it (each arm, two pieces a ball; its head and mantle, a ball as wide as their
 *   longest half), for whoever keeps out of balls (the fauna, application/fauna-abisal.ts `aire`). Conservative.
 * - `esquivaKraken`: a way (the maestros' and her flights, as polylines) bent so that it never comes within `margen` m
 *   of it (D166: it swims all over the ship, so round it by the first free detour, the shortest), and, given `libre`,
 *   clear of the rest too. Nuestro. Checked in kraken.test.ts.
 */
export interface BolaKraken {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly r: number;
}
export function bolasKraken(K: KrakenEnNave, margen = 0): BolaKraken[] {
  const out: BolaKraken[] = [];
  for (const e of [K.manto, K.cabeza]) out.push({ ...e.c, r: Math.max(...e.semi) + margen });
  for (const b of K.brazos)
    for (let i = 0; i + 1 < b.length; i += 2) {
      const a = b[i]!;
      const c = b[Math.min(b.length - 1, i + 2)]!;
      const m = { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2, z: (a.z + c.z) / 2 };
      out.push({ ...m, r: Math.hypot(c.x - a.x, c.y - a.y, c.z - a.z) / 2 + K.grosor[i]! / 2 + margen });
    }
  return out;
}

const ENVUELVE = new WeakMap<KrakenEnNave, BolaKraken>();
/** A ball round all of it. */
export function envuelveKraken(K: KrakenEnNave): BolaKraken {
  let e = ENVUELVE.get(K);
  if (!e) {
    const B = bolasKraken(K);
    const c = sc(B.reduce<P3>((s, b) => add(s, b), { x: 0, y: 0, z: 0 }), 1 / B.length);
    e = { ...c, r: Math.max(...B.map((b) => len(sub(b, c)) + b.r)) };
    ENVUELVE.set(K, e);
  }
  return e;
}

/** Does the segment a→b come within `margen` m of it? (Sampled every ~`margen` / 2 m, at least every 10 m.) */
export function cruzaKraken(a: P3, b: P3, K: KrakenEnNave, margen: number): boolean {
  // Nowhere near the ball round all of it: free.
  const e = envuelveKraken(K);
  if (segDist(e, a, b) > e.r + margen) return false;
  const L = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
  const n = Math.max(1, Math.ceil(L / Math.max(10, margen / 2)));
  for (let i = 0; i <= n; i++) {
    const p = lerp(a, b, i / n);
    if (distanciaAlKraken(p, K) < margen) return true;
  }
  return false;
}

/** Margin kept from it by the ways (m; ours: a little over half an arm's thickness at its root). */
export const MARGEN_KRAKEN = 60;

/** The way `pts` bent round it (see above): the same ends, no stretch within `margen` m of it (nor through what `libre` refuses). */
export function esquivaKraken<T extends P3>(pts: readonly T[], E: Esfera, K: KrakenEnNave, margen: number = MARGEN_KRAKEN, libre: (a: P3, b: P3) => boolean = () => true): P3[] {
  if (pts.length < 2) return [...pts];
  const dentro = (q: P3): boolean => len(sub(q, E)) < E.r - margen;
  const ok = (a: P3, b: P3): boolean => !cruzaKraken(a, b, K, margen) && libre(a, b);
  const dirs: P3[] = [];
  // Directions all round (a Fibonacci sphere).
  for (let i = 0; i < 40; i++) {
    const y = 1 - (2 * (i + 0.5)) / 40;
    const r = Math.sqrt(1 - y * y);
    const f = i * 2.399963;
    dirs.push({ x: Math.cos(f) * r, y, z: Math.sin(f) * r });
  }
  const rodeo = (a: P3, b: P3): P3[] | undefined => {
    const m = lerp(a, b, 0.5);
    let best: { w: P3[]; d: number } | undefined;
    // The nearest ring of points aside that has one free, and of it the shortest.
    for (const D of [400, 800, 1300, 2000, 2800]) {
      for (const u of dirs) {
        const q = add(m, u, D);
        if (!dentro(q) || !ok(a, q) || !ok(q, b)) continue;
        const d = len(sub(q, a)) + len(sub(b, q));
        if (!best || d < best.d) best = { w: [q], d };
      }
      if (best) return best.w;
    }
    return undefined;
  };
  const out: P3[] = [pts[0]!];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    if (!cruzaKraken(a, b, K, margen)) {
      out.push(b);
      continue;
    }
    // One point aside; if none, out of its reach first (from each end), then one point aside between.
    const w = rodeo(a, b);
    if (w) {
      out.push(...w, b);
      continue;
    }
    const sal = (p: P3): P3 | undefined => {
      for (const D of [150, 300, 600, 1000])
        for (const u of dirs) {
          const q = add(p, u, D);
          if (dentro(q) && ok(p, q) && distanciaAlKraken(q, K) > 2 * margen) return q;
        }
      return undefined;
    };
    const qa = sal(a) ?? a;
    const qb = sal(b) ?? b;
    const medio = ok(qa, qb) ? [] : (rodeo(qa, qb) ?? []);
    out.push(...(qa !== a ? [qa] : []), ...medio, ...(qb !== b ? [qb] : []), b);
  }
  return out;
}

/**
 * D1 (pendientes.md: «el vuelo libre con joystick atraviesa al kraken»): a point inside one of its covering balls
 * (`bolasKraken`) is pushed out along that ball's radius, `margen` m beyond its skin; a point outside them all, as it was.
 */
export function fueraDeBolas<T extends { readonly x: number; readonly y: number; readonly z: number }>(p: T, bolas: readonly BolaKraken[], margen = 1): T {
  let q = p;
  for (const b of bolas) {
    const dx = q.x - b.x;
    const dy = q.y - b.y;
    const dz = q.z - b.z;
    const d = Math.hypot(dx, dy, dz);
    const R = b.r + margen;
    if (d >= R) continue;
    const k = d > 1e-6 ? R / d : 0;
    q = d > 1e-6 ? { ...q, x: b.x + dx * k, y: b.y + dy * k, z: b.z + dz * k } : { ...q, y: b.y + R };
  }
  return q;
}
