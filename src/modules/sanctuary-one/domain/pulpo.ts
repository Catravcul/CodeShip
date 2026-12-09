/**
 * The octopus egg in the whales' globe, from the egg to the newborn that leaves for the sea (Berón 2026-11-24: «que se
 * vaya desarrollando para nacer… siguiendo sus fases… la transición debe ser fluida… el tiempo por setting»; rehecho de
 * cero el 2026-12-07, T12: «se deforma mucho… cuando realiza el volteo vertical sobresale del huevo… los tentáculos
 * empiezan a crecer y abrirse mientras el resto del cuerpo se encoge, ¿es así en la vida real?… que el huevo sea lo
 * suficientemente grande y que no quede un espacio allí cuando haya nacido… se veía muy diferente el pulpo que bajaba
 * por la boquilla… al ya nacido sobre el agua»). Pure: what happens at a moment `k` (0 laid … 1 hatching … LIFE.gone in
 * the sea). The body is ONE model all along, the morphology library's octopus (fauna/data/morfologia/pulpo.ts) with the
 * proportions of its age (`dias`); research in docs/research/pulpo-desarrollo.md.
 *
 * Real (Octopus vulgaris; Deryckere et al. 2020, BMC Dev. Biol. 20: 7, stages after Naef 1928): it hatches after ~1 month
 * at 19 °C (here k 0 → 1 is those 30 days). The blastodisc forms at the micropyle, the free end (the eggs hang from the
 * den's roof by their stalks: here the stalk is up); at stage VII the embryo moves over the yolk to the stalk end (first
 * reversal, 7–36 h); it grows there, arms towards the yolk, using it up (outer yolk 1:1 of the embryo at XIV, 1:3 XVI,
 * 1:4 XVIII, 1:6 XIX, none at hatching); at XIX it turns over (second reversal) and ~7 days later hatches: the hatching
 * gland at the tip of its mantle dissolves the chorion and the mantle comes out first. The newborn has short arms (a third
 * of its mantle) that grow after birth, never before; nothing shrinks.
 *
 * Here, after hatching, the paralarva swims down mantle first (by jet, its arms behind) to the globe's nozzle and through
 * it into the sea (it fits easily: since T39 the nozzle is wider than the grown octopus), where it lives on as a member (pulpo-miembro.ts,
 * drawn the same by adapters/three/s1-pulpo.ts). The globe stays empty an hour of real time, then a new egg.
 */
import { advanceCycle, ramp, smooth, stageIn, type EmbryoStage } from "@modules/fauna/domain/globe-embryo";
import { DIAS, largoRecto, proporciones } from "@modules/fauna/data/morfologia/pulpo";

export interface PulpoStage extends EmbryoStage {
  /** Naef's stages it covers. */
  readonly naef: string;
}

/** Days from laying to hatching at 19 °C (Deryckere et al. 2020: «hatched after approximately 1 month at 19 °C»). */
export const DIAS_HUEVO = -DIAS.huevo;
/** The moment k of a day of development (negative: before hatching). */
export const kDe = (dias: number): number => 1 + dias / DIAS_HUEVO;

export const STAGES: readonly PulpoStage[] = [
  { at: 0, naef: "I–VI", label: "Segmentación: el blastodisco, un casquete de células sobre el vitelo, en el extremo libre del huevo" },
  { at: 0.18, naef: "VII", label: "Primera inversión: el embrión rodea el vitelo y pasa al extremo del pedúnculo" },
  { at: kDe(DIAS.esbozo), naef: "VIII–X", label: "Esbozos de los órganos: manto, ojos y brazos, que miran al vitelo" },
  { at: 0.42, naef: "XI–XIII", label: "Los ojos se pigmentan; los brazos tienen sus tres primeras ventosas" },
  { at: 0.58, naef: "XIV–XVI", label: "Primeros cromatóforos; el vitelo externo, de su tamaño a un tercio" },
  { at: 0.72, naef: "XVII–XVIII", label: "Late el corazón y respira con el manto; el saco de la tinta" },
  { at: 0.8, naef: "XIX", label: "Segunda inversión: se da la vuelta, el manto hacia el extremo libre" },
  { at: 0.92, naef: "XX", label: "A punto de nacer: casi sin vitelo; la glándula de eclosión, lista en la punta del manto" },
  { at: 1, naef: "—", label: "Eclosión: la glándula de la punta del manto disuelve el corion y sale, el manto primero" },
  { at: 1.02, naef: "—", label: "Recién nacido (paralarva, brazos cortos): baja nadando a chorro hacia la boquilla" },
  { at: 1.075, naef: "—", label: "Pasa por la boquilla al mar (le sobra sitio: la boquilla es tres veces más ancha que él)" },
  { at: 1.1, naef: "—", label: "El globo, vacío: el siguiente huevo, dentro de una hora" },
];

/**
 * After hatching: out of the chorion (k 1 → OUT), down through the globe to the nozzle (→ NOZZLE) and through it into
 * the sea (→ GONE), where it lives on as a member; the globe stays empty for an hour of real time, then a new egg.
 */
export const LIFE = { out: 1.02, nozzle: 1.075, gone: 1.1 } as const;
/** Real minutes the globe stays empty before the next egg. */
export const NEXT_EGG_MINUTES = 60;
/** Its life in the globe after hatching (k from 1), for the egg's duration `minutes`: leaving and the hour empty. */
export const lifeShare = (minutes: number): number => LIFE.gone - 1 + NEXT_EGG_MINUTES / Math.max(1e-6, minutes);
/** For the look's ramps (the leaving ends at LIFE.gone whatever the wait). */
export const LIFE_SHARE = LIFE.gone - 1;

/**
 * Its size (ficción, Berón 2026-11-22 and 2026-12-07: «que el huevo sea lo suficientemente grande»): the newborn's
 * length, straight with its arms together (mantle, head and arms), in metres. It was 0,4 of the T27 globe across (548,8
 * m); since T39 (Berón 2026-12-09, D25: «lo más importante es que el pulpo adulto pueda entrar entero») it is the other
 * way round: the octopus keeps that size and the globe is made to hold it (data/globo.ts). Everything else is the real
 * octopus' proportions at its age.
 */
export const RECIEN_NACIDO_M = 0.4 * 548.8;

/**
 * The egg (chorion), in newborn lengths: 1,25 long as in reality (~2,5 mm for a ~2 mm newborn); 0,6 wide, a little
 * wider than the real one (~1 mm, 0,5; supuesto) so that it turns over inside without squeezing (second reversal).
 */
export const EGG = { length: 1.25, width: 0.6 } as const;

/** The newborn's mantle length in newborn lengths (its proportions at day 0: the morphology library). */
export const ML_NEWBORN = 1 / largoRecto(proporciones(0));
/** Its mantle length (m) at an age (days): ~134 m at birth, ~161 m grown up (`ML_ADULTO`). */
export const mantoM = (dias: number): number => RECIEN_NACIDO_M * ML_NEWBORN * proporciones(dias).ml;
export const ML_ADULTO = mantoM(DIAS.adulto);

/** What to draw at a moment: sizes in newborn lengths, angles in radians. */
export interface PulpoLook {
  readonly stage: PulpoStage;
  /** Its age in days from hatching (negative in the egg): the morphology's proportions (`proporciones(dias)`). */
  readonly dias: number;
  /** The embryo's body shows (from stage VIII). */
  readonly body: boolean;
  /** The blastodisc: its diameter (0 once it is the embryo), and where round the yolk (0 the free end, down … π the stalk end, up). */
  readonly cap: number;
  readonly capPole: number;
  /** The outer yolk: its length and width. */
  readonly yolk: number;
  readonly yolkW: number;
  /** The second reversal: 0 mantle to the stalk (up) … 1 turned over, mantle to the free end (down). */
  readonly turn: number;
  /** How curled it is while it turns (0 … 1): the mantle folds over the head, the arms gather. */
  readonly curl: number;
  /** The mantle's breathing (heart and mantle from stage XVII). */
  readonly beat: number;
  /** Chromatophores: 0 clear … 1 coloured. Eyes: 0 clear … 1 dark (pigmented retina). */
  readonly chromato: number;
  readonly eyeDark: number;
  /** The chorion: 1 whole … 0 gone (the empty shell fades after hatching). */
  readonly chorion: number;
  /** Hatching: 0 inside … 1 all out under the egg. */
  readonly out: number;
  /** Swimming down to the nozzle (0 … 1) and through it into the sea (0 … 1). */
  readonly down: number;
  readonly nozzle: number;
  /** Swimming by jet (0 … 1): from hatching on. */
  readonly jet: number;
}

/** The stage at a moment (after 1, its life in the globe). */
export function stageAt(k: number): PulpoStage {
  return stageIn(STAGES, k);
}

/** The look at `k` (0 laid … 1 hatching … LIFE.gone in the sea). Every value changes continuously. */
export function pulpoAt(k: number): PulpoLook {
  const kk = Math.max(0, Math.min(1 + LIFE_SHARE, k));
  const esbozo = kDe(DIAS.esbozo);
  // Curls up first, turns over curled, then stretches out again (so it turns inside the egg without squeezing).
  const turn = smooth((kk - 0.805) / 0.03);
  // The outer yolk (real ratios to the embryo, Deryckere et al. 2020): it fills the egg until the embryo forms.
  const yolk = kk < 0.58 ? ramp(kk, esbozo, 0.58, 1.12, 0.62) : kk < 0.8 ? ramp(kk, 0.58, 0.8, 0.62, 0.26) : ramp(kk, 0.8, 0.99, 0.26, 0);
  return {
    stage: stageAt(kk),
    dias: kk < 1 ? (kk - 1) * DIAS_HUEVO : 0,
    body: kk >= esbozo,
    cap: ramp(kk, 0, 0.18, 0.12, 0.3) * (1 - smooth((kk - esbozo + 0.02) / 0.06)),
    capPole: ramp(kk, 0.18, esbozo - 0.02, 0, Math.PI),
    yolk,
    yolkW: Math.min(EGG.width * 0.92, yolk * 0.55),
    turn,
    curl: smooth((kk - 0.795) / 0.015) * (1 - smooth((kk - 0.83) / 0.015)),
    beat: ramp(kk, 0.72, 0.78, 0, 1),
    chromato: ramp(kk, 0.58, 0.95, 0, 1),
    eyeDark: ramp(kk, 0.42, 0.55, 0, 1),
    chorion: 1 - ramp(kk, 1.01, 1.05, 0, 1),
    out: ramp(kk, 1, LIFE.out, 0, 1),
    down: ramp(kk, LIFE.out, LIFE.nozzle, 0, 1),
    nozzle: ramp(kk, LIFE.nozzle, LIFE.gone, 0, 1),
    jet: ramp(kk, 0.995, 1.01, 0, 1),
  };
}

/** The egg is a solid one bumps into only while it is whole (before hatching): no invisible box once it has hatched. */
export const eggSolid = (k: number): boolean => k < 1;

/**
 * The clock of the egg: advances by real seconds (the setting's minutes to hatching), then out and an hour empty, then a
 * new egg, but only into a free globe (`libre`; T40, D28: one tenant at a time, domain/anaconda.ts `puedeEntrar`): while
 * the anaconda or the octopus is in it, the new egg waits.
 */
export function advance(k: number, dtSeconds: number, minutes: number, libre = true): number {
  const tail = lifeShare(minutes);
  const next = advanceCycle(k, dtSeconds, minutes, tail);
  return next < k && !libre ? 1 + tail : next;
}

/** Seconds until the next egg, while the globe is empty (undefined otherwise). */
export function nextEggIn(k: number, minutes: number): number | undefined {
  return k >= LIFE.gone ? Math.max(0, (1 + lifeShare(minutes) - k) * minutes * 60) : undefined;
}

/**
 * Its span with its arms open (hovering), m, at `dias` from hatching: small at birth (short arms), it reaches two thirds
 * of the T27 globe (366 m; Berón 2026-11-28) as a juvenile, when its arms have grown (real allometry).
 */
export function span(dias: number): number {
  const p = proporciones(dias);
  return 2 * (p.cabeza * 0.22 + p.brazo * 0.85) * p.ml * ML_NEWBORN * RECIEN_NACIDO_M;
}
