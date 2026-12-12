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
import { ESCALA_EMBLEMA } from "./emblema";
import { advanceCycle, ramp, smooth, stageIn, type EmbryoStage } from "@modules/fauna/domain/globe-embryo";
import { CERDO_L } from "@modules/fauna/data/morfologia/cerdo";

export interface CerdoStage extends EmbryoStage {
  /** The day of gestation it starts. */
  readonly dia: number;
}

/** Days of gestation (Wikipedia, Domestic pig: ~114 days, «three months, three weeks and three days»). */
export const GESTACION_DIAS = 114;
const k = (dia: number): number => dia / GESTACION_DIAS;

/**
 * Its real stages (pig embryology: Geisert et al. 1982, Biol. Reprod. 27: 925 —the conceptus stretches into a thread
 * of up to a metre on days 11–12—; Evans y Sack 1973, Anat. Histol. Embryol. 2: 11 —the prenatal calendar of domestic
 * mammals—; Wikipedia, Domestic pig).
 */
export const STAGES: readonly CerdoStage[] = [
  { at: 0, dia: 0, label: "Cigoto y mórula: las primeras divisiones" },
  { at: k(6), dia: 6, label: "Blastocisto: sale de su envoltura (zona pelúcida)" },
  { at: k(11), dia: 11, label: "Se estira en un hilo de hasta un metro (días 11–12)" },
  { at: k(14), dia: 14, label: "Se fija: empieza la placenta (epiteliocorial)" },
  { at: k(18), dia: 18, label: "Organogénesis: somitas, el corazón late, esbozos de las patas" },
  { at: k(35), dia: 35, label: "Feto: ya tiene la forma de un cerdo; los huesos empiezan a osificarse" },
  { at: k(50), dia: 50, label: "Pezuñas, orejas y el disco del hocico; se mueve" },
  { at: k(75), dia: 75, label: "Las cerdas y la piel; crece deprisa (gana dos tercios de su peso en el último mes)" },
  { at: k(110), dia: 110, label: "A punto de nacer" },
  { at: 1, dia: 114, label: "Parto: se rompe la bolsa en el agua del globo y nace el lechón" },
  { at: 1.03, dia: 114, label: "El lechón baja nadando por la boquilla del globo al mar y nada por el mar" },
  { at: 1.1, dia: 114, label: "El globo, sin bolsa: la siguiente, dentro de una hora" },
];

/** After birth: out of the sac (k 1 → OUT), swimming down the globe's nozzle into the sea (→ GONE). */
export const LIFE = { out: 1.02, gone: 1.1 } as const;
/** Real minutes the nest stays empty before the next one. */
export const NEXT_MINUTES = 60;
export const lifeShare = (minutes: number): number => LIFE.gone - 1 + NEXT_MINUTES / Math.max(1e-6, minutes);

/**
 * Its size (ficción, D67: the giant pig; D85: at the anaconda's scale, `ESCALA_EMBLEMA`): `ESCALA` times a real pig. The real one: ~1,6 m head and body grown up (the
 * library's `CERDO_L`); a newborn piglet ~1,1–1,5 kg and ~28 cm (`RECIEN_NACIDO_REAL`, Wikipedia, Domestic pig). So
 * here ~217 m at birth and ~1,2 km grown up; its sac, 326 m, in the globe (560 m).
 */
export const ESCALA = ESCALA_EMBLEMA;
export const RECIEN_NACIDO_REAL = 0.28;
export const RECIEN_NACIDO_M = RECIEN_NACIDO_REAL * ESCALA;
export const ADULTO_M = CERDO_L * ESCALA;

/**
 * Its length as a share of the newborn's at a day of gestation (supuesto, from the curves of Evans y Sack 1973: ~1 cm at
 * day 21, ~2,5 cm at 35, ~8 cm at 50, ~15 cm at 70, ~22 cm at 90, ~28 cm at birth). Before day 18 there is no body.
 */
const CRL: readonly (readonly [number, number])[] = [[18, 0.02], [21, 0.036], [35, 0.09], [50, 0.29], [70, 0.54], [90, 0.79], [114, 1]];
export function largoFeto(dia: number): number {
  if (dia < CRL[0]![0]) return 0;
  for (let i = 1; i < CRL.length; i++) {
    const [d0, a] = CRL[i - 1]!;
    const [d1, b] = CRL[i]!;
    if (dia <= d1) return a + ((b - a) * (dia - d0)) / (d1 - d0);
  }
  return 1;
}

/** The amniotic sac (m): long and wide enough for the piglet curled at birth (ours: 1,5 × 1 of the newborn). */
export const SACO = { largo: 1.5 * RECIEN_NACIDO_M, ancho: 1.0 * RECIEN_NACIDO_M } as const;

/** What to draw at a moment. */
export interface CerdoLook {
  readonly stage: CerdoStage;
  /** Its day of gestation (114 from birth on). */
  readonly dia: number;
  /** Its length as a share of the newborn's (0 before it has a body). */
  readonly largo: number;
  /** The early conceptus (before the body): its size as a share of the sac (0 none), and how stretched (1 a ball … long). */
  readonly blasto: number;
  readonly hilo: number;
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
    largo: largoFeto(dia),
    blasto: kk < k(18) ? ramp(kk, 0, k(6), 0.04, 0.08) : ramp(kk, k(18), k(22), 0.08, 0),
    hilo: ramp(kk, k(9), k(12), 1, 6) * (1 - smooth((kk - k(14)) / k(4))) + smooth((kk - k(14)) / k(4)),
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
