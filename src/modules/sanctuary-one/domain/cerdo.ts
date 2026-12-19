/**
 * THE GIANT PIG OF SANCTUARY 1, FROM THE EMBRYO TO THE PIGLET THAT LEAVES ITS NEST (T63; Berón 2026-12-11, D67: «los
 * cerdos son muy inteligentes y también las gallinas… encajan aún más con la tierra además de ser animales que son
 * torturados diariamente y merecen justicia y visibilidad»). It takes the place of the octopus of the water globe (which
 * went to sanctuary 2, D66: domain/pulpo.ts stays, unhooked, for it); docs/design/cerdo-gigante.md.
 *
 * D80 (Berón 2026-12-11 08:10: «el cerdo reemplazaría al pulpo de modo que nacería en el globo de agua y se vería como pasa
 * por sus fases prenatales»): the amniotic sac hangs in the WATER GLOBE's middle, where the octopus egg hung (data/globo.ts
 * `GLOBE.huevo`), and the embryo grows there through its real stages (ficción: without a mother; the amniotic fluid and
 * the globe's water, one). At birth the sac breaks and the piglet swims down the globe's nozzle to the sea: a new member
 * of the sanctuary (cerdo-miembro.ts; D93: it swims the sea in its giant form and sleeps in a bed of the Residencia in
 * its human form; the oak wood, its nest and its hens are gone, D93 and D97). The globe then has no sac for an hour of real
 * time, then a new one.
 *
 * Pure: what happens at a moment `k` (0 conceived … 1 born … LIFE.gone out of the nest). Its body is ONE model all along,
 * the morphology library's pig (fauna/data/morfologia/cerdo.ts), scaled to its length at that age.
 */
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import type { VientreEmblema } from "@modules/fauna/domain/vientre";
import { advanceCycle, ramp, stageIn, type EmbryoStage } from "@modules/fauna/domain/globe-embryo";
import { CERDO_L } from "@modules/fauna/data/morfologia/cerdo";
import { ALARGA, conceptoAt, tramos, type Concepto } from "./cerdo-concepto";

export interface CerdoStage extends EmbryoStage {
  /** The day of gestation it starts. */
  readonly dia: number;
}

/** Days of gestation (Wikipedia, Domestic pig: ~114 days, «three months, three weeks and three days»). */
export const GESTACION_DIAS = 114;
const k = (dia: number): number => dia / GESTACION_DIAS;

/**
 * Its real stages (D127, T100: each with its day; their sizes and sources in cerdo-concepto.ts and `largoReal`): the cell
 * stages in the oviduct, the blastocyst, its astonishing elongation into a thread (days 11–12), implantation, the embryo
 * with its somites and limb buds, the fetus and its features, and the newborn piglet. Days: van der Weijden et al. 2021
 * (BMC Genomics 22: 139); Ross et al. 2003 (Reprod. Biol. Endocrinol. 1: 23); UNSW Embryology «Pig Development»
 * (Carnegie stages in pig days); Penn State Extension «Developmental milestones during pig gestation» (bones 35–45,
 * placenta 77, fully formed 90, reserves 110–115); Evans y Sack 1973 (Anat. Histol. Embryol. 2: 11; 5 cm at 40 days,
 * 21 cm at 80).
 */
export const STAGES: readonly CerdoStage[] = [
  { at: 0, dia: 0, label: "Cigoto: una sola célula de 0,15 mm, con su envoltura (la zona pelúcida)" },
  { at: k(1), dia: 1, label: "2 células: la primera división, en el oviducto" },
  { at: k(2), dia: 2, label: "4 células: baja por el oviducto hacia el útero" },
  { at: k(3), dia: 3, label: "8 células: empiezan a compactarse" },
  { at: k(4), dia: 4, label: "Mórula: una bola maciza de 16 a 32 células" },
  { at: k(5), dia: 5, label: "Blastocisto: una bola hueca con un grupo de células dentro (el futuro cerdo)" },
  { at: k(7), dia: 7, label: "Sale de la zona pelúcida (eclosión) y crece: de 0,2 mm a 1 cm en cuatro días" },
  { at: k(ALARGA.desde), dia: 11, label: "Se alarga: de bola de 1 cm a tubo de 3 cm y a hilo de 15 cm en 2–3 horas" },
  { at: k(ALARGA.hilo + 0.3), dia: 12, label: "Un hilo de hasta un metro, plegado; avisa a la madre de que está preñada" },
  { at: k(14), dia: 14, label: "Se fija (implantación); el embrión, un disco de 2 mm con sus primeras somitas" },
  { at: k(16), dia: 16, label: "Se curva; el tubo neural se cierra y el corazón empieza a latir" },
  { at: k(17.5), dia: 17, label: "Yemas de los miembros (delanteros el 17, traseros el 18) y ~30 somitas" },
  { at: k(21.5), dia: 21, label: "1 cm: ojos, las placas de las manos, la cola" },
  { at: k(32.5), dia: 32, label: "Feto (2,5 cm): ya tiene hocico, orejas y dedos" },
  { at: k(40), dia: 40, label: "5 cm: los huesos se calcifican (días 35–45)" },
  { at: k(52), dia: 52, label: "Las pezuñas, el disco del hocico y las orejas; se mueve" },
  { at: k(80), dia: 80, label: "21 cm; crece deprisa: gana dos tercios de su peso en el último mes" },
  { at: k(95), dia: 95, label: "Formado del todo, con pelo fino; guarda energía para nacer" },
  { at: 1, dia: 114, label: "Parto: nace el lechón (~1,4 kg y ~28 cm), con los ojos abiertos; se rompe la bolsa en la esfera de agua" },
  { at: 1.03, dia: 114, label: "El lechón baja nadando de la esfera de agua al mar y nada por el mar" },
  { at: 1.1, dia: 114, label: "La esfera, sin bolsa: la siguiente, dentro de una hora" },
];

/** After birth: out of the sac (k 1 → OUT), swimming down the globe's nozzle into the sea (→ GONE). */
export const LIFE = { out: 1.02, gone: 1.1 } as const;
/** Real minutes the nest stays empty before the next one. */
export const NEXT_MINUTES = 60;
export const lifeShare = (minutes: number): number => LIFE.gone - 1 + NEXT_MINUTES / Math.max(1e-6, minutes);

/**
 * Its size (ficción, D67: the giant pig; D85: at the anaconda's scale, `ESCALA_EMBLEMA`): `ESCALA` times a real pig. The real one: ~1,6 m head and body grown up (the
 * library's `CERDO_L`); a newborn piglet ~1,1–1,5 kg and ~28 cm crown–rump (`RECIEN_NACIDO_REAL`, Wikipedia, Domestic pig; UNSW: 900–1600 g). So
 * here ~217 m at birth and ~1,2 km grown up; its sac, 326 m, in the floating water sphere sized for it (K9: 406 m; the globe's was 560).
 */
export const ESCALA = ESCALA_EMBLEMA;
export const RECIEN_NACIDO_REAL = 0.28;
export const RECIEN_NACIDO_M = RECIEN_NACIDO_REAL * ESCALA;
export const ADULTO_M = CERDO_L * ESCALA;

/**
 * Its real length (m, crown–rump) on a day of gestation, from the first body (the embryonic disc, day 13,5) to birth:
 * ~2 mm on day 14 and ~1 cm on 21,5 (supuesto, the Carnegie stages' sizes at UNSW's pig days), 11,7–14 mm on day 22
 * (Keibel 1897), 5 cm on 40 and 21 cm on 80 (Evans y Sack 1973), ~28 cm at birth (`RECIEN_NACIDO_REAL`); between them,
 * straight lines (supuesto). Before day 13,5 there is no body (the conceptus: cerdo-concepto.ts).
 */
const CRL: readonly (readonly [number, number])[] = [[13.5, 0.0015], [14, 0.002], [16, 0.0035], [18, 0.006], [21.5, 0.01], [22, 0.012], [32.5, 0.025], [40, 0.05], [50, 0.085], [60, 0.125], [80, 0.21], [100, 0.26], [114, 0.28]];
export function largoReal(dia: number): number {
  return dia < CRL[0]![0] ? 0 : tramos(dia, CRL);
}
/** The same as a share of the newborn's (0 before it has a body … 1). */
export const largoFeto = (dia: number): number => largoReal(dia) / RECIEN_NACIDO_REAL;

/** What is seen: the cells, the blastocyst, the thread, the early embryo (before it looks like a pig), the fetus, the piglet. */
export type Fase = "celulas" | "blastocisto" | "hilo" | "embrion" | "feto" | "lechon";
/** The early embryo (cerdo-concepto.ts `embrionForma`) gives way to the pig-shaped fetus on this day. */
export const DIA_FETO = 22;
export function faseDe(dia: number, kk = dia / GESTACION_DIAS): Fase {
  if (kk >= 1) return "lechon";
  return dia < 5 ? "celulas" : dia < ALARGA.desde ? "blastocisto" : dia < 13.5 ? "hilo" : dia < DIA_FETO ? "embrion" : "feto";
}

/** The amniotic sac (m): long and wide enough for the piglet curled at birth (ours: 1,5 × 1 of the newborn). */
export const SACO = { largo: 1.5 * RECIEN_NACIDO_M, ancho: 1.0 * RECIEN_NACIDO_M } as const;

/** What to draw at a moment. */
export interface CerdoLook {
  readonly stage: CerdoStage;
  /** Its day of gestation (114 from birth on). */
  readonly dia: number;
  readonly fase: Fase;
  /** Its length as a share of the newborn's (0 before it has a body). */
  readonly largo: number;
  /** The conceptus (real sizes, m): its cells, the blastocyst, the thread; `visible` 0 once it has gone. */
  readonly concepto: Concepto;
  /** How pale it is (1 translucent embryo … 0 its pink skin). */
  readonly palido: number;
  /** Curled in the sac (1) … stretched standing (0). */
  readonly curl: number;
  /** The sac: 1 whole … 0 gone. */
  readonly saco: number;
  /** Out of the globe: 0 in the sac's place … 1 at the sea's surface under the nozzle, swimming. */
  readonly sale: number;
}

export function stageAt(kk: number): CerdoStage {
  return stageIn(STAGES, kk);
}

/** The look at `k` (0 conceived … 1 born … LIFE.gone out of the nest). Every value changes continuously. */
export function cerdoAt(kIn: number): CerdoLook {
  const kk = Math.max(0, Math.min(LIFE.gone, kIn));
  const dia = Math.min(GESTACION_DIAS, kk * GESTACION_DIAS);
  return {
    stage: stageAt(kk),
    dia,
    fase: faseDe(dia, kk),
    largo: largoFeto(dia),
    concepto: conceptoAt(dia),
    palido: ramp(kk, k(35), k(80), 1, 0),
    curl: 1 - ramp(kk, 1, LIFE.out, 0, 1),
    saco: 1 - ramp(kk, 1, 1.02, 0, 1),
    sale: ramp(kk, LIFE.out, LIFE.gone, 0, 1),
  };
}

/** The sac is a solid one bumps into only while it is whole. */
export const sacoSolid = (kk: number): boolean => kk < 1;

/** The clock: by real seconds (the setting's minutes to birth), then out and an hour empty, then a new sac. */
export function advance(kk: number, dtSeconds: number, minutes: number): number {
  return advanceCycle(kk, dtSeconds, minutes, lifeShare(minutes));
}

/** Seconds until the next sac, while the nest is empty (undefined otherwise). */
export function nextIn(kk: number, minutes: number): number | undefined {
  return kk >= LIFE.gone ? Math.max(0, (1 + lifeShare(minutes) - kk) * minutes * 60) : undefined;
}

/**
 * D145 (T111): its womb, for the rule of the wombs (fauna/domain/vientre.ts): the water globe holds it only while it is
 * prenatal (k < 1); at birth the sac breaks and the piglet swims out by the globe's nozzle at its newborn size (it grows
 * in the sea, as a member: cerdo-miembro.ts); then the globe is empty.
 */
export const VIENTRE_CERDO: VientreEmblema = {
  santuario: 1,
  emblema: "el cerdo",
  vientre: "la esfera de agua",
  nacer: "el parto (día 114 de gestación): se rompe la bolsa y el lechón baja nadando de la esfera al mar",
  fin: LIFE.gone + 0.05,
  en: (kk) => (kk < 1 ? { prenatal: true, lugar: "vientre", largo: largoReal(kk * GESTACION_DIAS) * ESCALA } : kk < LIFE.gone ? { prenatal: false, lugar: "saliendo", largo: RECIEN_NACIDO_M } : { prenatal: false, lugar: "ninguno", largo: 0 }),
};
