import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import type { VientreEmblema } from "@modules/fauna/domain/vientre";

/**
 * THE EMBLEM OF SANCTUARY 2: THE HORSESHOE CRAB (D130, T101; Berón 2026-12-12: «la idea del emblema es que sea un animal
 * sobre el que se deba concientizar o que sea muy sorprendente»; docs/design/emblemas-y-protectores.md). The Atlantic
 * horseshoe crab, *Limulus polyphemus*: its blood is blue (hemocyanin, a copper protein) and from it comes the LAL
 * test that every vaccine and injectable drug is checked with; for it ~500 000–700 000 are caught a year on the US
 * Atlantic coast, bled of up to a third of their blood and let go, and 10–30 % of them die (ASMFC; Wikipedia, «Horseshoe
 * crab»; National Geographic 2023: ~700 000 caught in 2020 and more than 100 000 dead, by ASMFC's estimate).
 *
 * It is conceived in the 2's black hole, its womb (D145, T111; fauna/domain/vientre.ts), seen through its veil
 * (data/agujero-negro.ts NACIMIENTO_EMBLEMA_S2), and goes through its real prenatal stages there at the emblems' common
 * scale (fauna/domain/emblema.ts, D128): the green egg, its cleavage, the germ disc and band, the first embryonic molt
 * when the chorion splits, the clear capsule that swells, the embryo about to hatch. When the trilobite larva HATCHES it
 * is born and leaves the black hole at once: it swims to its nursery on the ship's lower wall (data/emblema-s2.ts
 * `criaderoLimulo`) and grows there molt by molt, each ~33 % bigger, while it fits; then it leaves for the deep, by the
 * top hatch, to the trench's floor (src/fondo-hadal.ts draws the adult). `CRIANZA_LIMULO` chooses nursery or trench.
 * Inside the ship it lives in its human form (data/maestros.ts EMBLEMA_S2). Pure.
 */
export const FUENTES_LIMULO = {
  wiki: "Wikipedia, Atlantic horseshoe crab, https://en.wikipedia.org/wiki/Atlantic_horseshoe_crab",
  wikiHsc: "Wikipedia, Horseshoe crab, https://en.wikipedia.org/wiki/Horseshoe_crab",
  fws: "U.S. Fish and Wildlife Service, Atlantic horseshoe crab, https://www.fws.gov/species/atlantic-horseshoe-crab-limulus-polyphemus",
  ifas: "UF/IFAS FA254, Culture of the horseshoe crab, https://ask.ifas.ufl.edu/publication/FA254",
  natgeo: "National Geographic 2023, «Horseshoe crab blood saves lives. Can we protect these animals from ourselves?» (cifras de la ASMFC)",
  asmfc: "ASMFC, Horseshoe Crab Biomedical Best Management Practices 2023, https://asmfc.org/wp-content/uploads/2025/02/HSC_Biomedical_BMPs_2023.pdf",
} as const;

/** What it is and why it is the emblem (real; the numbers, with their source). */
export const LIMULO = {
  latin: "Limulus polyphemus",
  /** The grown female, with the telson, m (real: FWS; Wikipedia). */
  adulta: 0.6,
  /** Molts from the larva to the adult, and the age it is grown (real: «about 17 times», ~9 years: Wikipedia; IFAS). */
  mudas: 17,
  madura: 9,
  /** Bigger at each molt (real: «about 33 % larger», Wikipedia, Horseshoe crab). */
  crecePorMuda: 0.33,
  /** Caught and bled a year for the LAL (real: ~500 000, Wikipedia; ~600 000, IFAS; ~700 000 in 2020, ASMFC via NatGeo). */
  sangradosAlAno: 600_000,
  /** Share of the bled that die (real: 10–30 %, Wikipedia; ASMFC counts 15 % besides the seen deaths). */
  muerenMin: 0.1,
  muerenMax: 0.3,
  /** Its blood (real): hemocyanin, with copper, ~50 g per litre; blue with oxygen (Wikipedia; FWS). */
  sangre: "azul por la hemocianina, una proteína con cobre (~50 g por litro); de sus amebocitos se hace el LAL, la prueba de las endotoxinas de las bacterias en vacunas y medicinas",
  /** The synthetic alternative (real): recombinant factor C, on sale since 2003 (Wikipedia, Horseshoe crab). */
  alternativa: "el factor C recombinante (rFC), sintético, a la venta desde 2003, hace la misma prueba sin sangrar a ninguno",
  source: `${FUENTES_LIMULO.wiki}; ${FUENTES_LIMULO.wikiHsc}; ${FUENTES_LIMULO.fws}; ${FUENTES_LIMULO.ifas}; ${FUENTES_LIMULO.natgeo}; ${FUENTES_LIMULO.asmfc}`,
} as const;

export type FaseLimulo = "huevo" | "embrion" | "larva" | "juvenil";
/** How a prenatal stage is drawn (src/s2-emblema.ts). */
export type DibujoLimulo = "huevo" | "segmentacion" | "disco" | "banda" | "corion" | "capsula" | "eclosion";
export interface EtapaLimulo {
  readonly id: string;
  readonly fase: FaseLimulo;
  /** Before it hatches (D145: only these live in the black hole, its womb). */
  readonly prenatal: boolean;
  /** Its embryonic stages (Sekiguchi's 21, reviewed by Penn y Brockmann 1994), for the prenatal ones. */
  readonly estadios?: string;
  readonly dibujo?: DibujoLimulo;
  /** Its muda (juveniles: 1…), from the larva. */
  readonly muda: number;
  /** Its real length (the egg and the capsule: across), m. */
  readonly real: number;
  readonly label: string;
  readonly fuente: string;
  /** real: from the sources; supuesto: ours, between sources (said in `fuente`). */
  readonly reality: "real" | "supuesto";
}

/** Its embryology's sources (T111). */
export const FUENTES_EMBRION = {
  estadios: "Sekiguchi, K., Yamamichi, Y. y Costlow, J. D. 1982, «Horseshoe crab developmental studies I. Normal embryonic development of Limulus polyphemus», en Physiology and Biology of Horseshoe Crabs, A. R. Liss: 53–73 (21 estadios, 4 mudas embrionarias; Penn y Brockmann 1994 lo resumen, citado en la tesis del FIT, https://repository.fit.edu/cgi/viewcontent.cgi?article=2169&context=etd)",
  hinchado: "Vasquez, M. C. y otros 2015, J. Exp. Biol. 218: 2355 (el diámetro del huevo, casi igual del estadio 1 al 18; del 19 al 20 se hincha deprisa; la hemocianina, desde el 18), https://journals.biologists.com/jeb/article/218/15/2355/14233",
  mudas: "Frontiers in Zoology 9: 4 (2012), https://link.springer.com/article/10.1186/1742-9994-9-4 (estadio 18 tras la 1.ª muda embrionaria: quelíceros y pedipalpos; 19: patas segmentadas; 20: opérculo y branquias; 21: se mueve dentro, las branquias laten 1–2 por segundo; el corion se rompe y la membrana de dentro se hincha; nace a los 13–33 días)",
  ifas: "UF/IFAS FA254 (los huevos, verdes; salen a las 2–4 semanas)",
} as const;

/** The egg across, m (supuesto: ~2 mm, in the 1,5–3 mm the sources and Berón give; D130). */
export const HUEVO_M = 0.002;
/** The larva's size, m (supuesto: ~3,5 mm, in the 3–4 mm of the trilobite larva; it fits the ~3,6 mm capsule it hatches from). */
export const LARVA_M = 0.0035;
/** Each molt multiplies its length by this: from the larva to the adult in `LIMULO.mudas` molts (~1,35, the real ~33 %). */
export const FACTOR_MUDA = (LIMULO.adulta / LARVA_M) ** (1 / LIMULO.mudas);

const prenatal = (id: string, estadios: string, dibujo: DibujoLimulo, fase: FaseLimulo, real: number, label: string, fuente: string): EtapaLimulo => ({ id, fase, prenatal: true, estadios, dibujo, muda: 0, real, label, fuente, reality: "supuesto" });
const F = FUENTES_EMBRION;

/**
 * Its stages up to the adult (T111, D145): its seven prenatal stages in the egg (the black hole is their womb), the
 * trilobite larva that hatches (born: it leaves the black hole at once) and its 17 juvenile molts, grown outside.
 */
export const ETAPAS_LIMULO: readonly EtapaLimulo[] = [
  prenatal("huevo", "1", "huevo", "huevo", HUEVO_M, "Huevo recién puesto (estadio 1): una bola verde de ~2 mm, opaca de vitelo, bajo su cáscara (el corion); la hembra los pone a miles en la arena", `${F.ifas}; ${FUENTES_LIMULO.fws}; el tamaño, supuesto (1,5–3 mm)`),
  prenatal("segmentacion", "2–6", "segmentacion", "huevo", HUEVO_M, "Segmentación (estadios 2–6): el huevo no cambia de tamaño; su superficie se divide en células", `${F.estadios}; ${F.hinchado}`),
  prenatal("disco", "7–9", "disco", "embrion", HUEVO_M, "Blastodermo y disco germinal (estadios 7–9): una mancha clara en un lado del huevo, donde se formará el cuerpo", `${F.estadios}; ${F.hinchado}`),
  prenatal("banda", "10–16", "banda", "embrion", HUEVO_M, "Banda germinal (estadios 10–16): el embrión se tiende sobre el vitelo con sus segmentos y las yemas de las patas", `${F.estadios}; ${F.hinchado}`),
  prenatal("corion", "17–18", "corion", "embrion", 0.0024, "Primera muda embrionaria (estadios 17–18): el corion verde se raja y cae; queda la membrana transparente de dentro, y se ven los quelíceros y los pedipalpos", `${F.mudas}; ${F.hinchado}; ~2,4 mm, supuesto`),
  prenatal("capsula", "19–20", "capsula", "embrion", 0.0033, "Cápsula hinchada (estadios 19–20): la membrana crece deprisa hasta ~3,3 mm; dentro, el embrión con forma de trilobites, sus patas y sus branquias", `${F.hinchado}; ${F.mudas}; ${FUENTES_LIMULO.wiki} («a transparent spherical capsule»); ~3,3 mm, supuesto`),
  prenatal("eclosion", "21", "eclosion", "embrion", 0.0036, "A punto de nacer (estadio 21): ~3,6 mm; se mueve y gira dentro de su cápsula, las branquias laten una o dos veces por segundo", `${F.mudas}; ~3,6 mm, supuesto`),
  {
    id: "larva",
    fase: "larva",
    prenatal: false,
    muda: 0,
    real: LARVA_M,
    label: "Nace la larva «trilobites» (rompe la cápsula a las 2–4 semanas), sin la cola larga: sale del agujero negro nadando boca arriba; nada unos días y a los ~20 días muda por primera vez",
    fuente: `${FUENTES_LIMULO.fws} (salen a las 2–4 semanas); ${FUENTES_LIMULO.wiki} (nadan 5–7 días; la primera muda, a los ~20 días); ~3,5 mm: supuesto (3–4 mm)`,
    reality: "supuesto",
  },
  ...Array.from({ length: LIMULO.mudas }, (_, i): EtapaLimulo => {
    const muda = i + 1;
    const real = LARVA_M * FACTOR_MUDA ** muda;
    return {
      id: `juvenil-${muda}`,
      fase: "juvenil",
      prenatal: false,
      muda,
      real,
      label: muda === LIMULO.mudas ? `Adulto: tras ${LIMULO.mudas} mudas, a los ~${LIMULO.madura} años, ${Math.round(real * 100)} cm con el telson` : `Juvenil, muda ${muda} de ${LIMULO.mudas}: ~${real < 0.1 ? `${Math.round(real * 1000)} mm` : `${Math.round(real * 100)} cm`} (cada muda, ~33 % más grande)`,
      fuente: `${FUENTES_LIMULO.wikiHsc} (cada muda, ~33 % más grande; ~4 cm de caparazón el primer año); ${FUENTES_LIMULO.wiki} (unas 17 mudas, maduro a los ~9 años); la talla de cada muda, del factor (nuestro)`,
      reality: "real",
    };
  }),
];

/** The prenatal stages (its womb's) and the born ones (outside). */
export const PRENATALES_LIMULO = ETAPAS_LIMULO.filter((e) => e.prenatal);
export const NACIDAS_LIMULO = ETAPAS_LIMULO.filter((e) => !e.prenatal);

/** What fits a place: its length at the common scale, within this share of the place's diameter (ours). */
export const CABE_CUNA = 0.9;
/** The stages it lives in the black hole: only the prenatal ones (D145), which must fit its clean ball of radius `radio`. */
export const etapasEnCuna = (radio: number, escala: number = ESCALA_EMBLEMA): readonly EtapaLimulo[] => PRENATALES_LIMULO.filter((e) => e.real * escala <= CABE_CUNA * 2 * radio);
/** The born stages that fit its nursery in the ship (a free ball of radius `radio`): from the larva up. */
export const etapasEnCriadero = (radio: number, escala: number = ESCALA_EMBLEMA): readonly EtapaLimulo[] => NACIDAS_LIMULO.filter((e) => e.real * escala <= CABE_CUNA * 2 * radio);

/**
 * WHERE IT GROWS ONCE BORN (T111, D145; nuestro, a parameter): `nave`, in its nursery in the ship (a free place on the
 * lower wall, data/emblema-s2.ts `criaderoLimulo`; Berón: «quizás con ese tamaño nuevo incluso el cangrejo herradura se
 * puede quedar dentro»), as the real young stay 2–3 years on the shallow flats by the beach they hatched on, and leaves
 * for the deep (the top hatch, the trench's floor) when grown or when the next molt would not fit, as the real adults
 * move offshore; `fondo`, the larva swims at once to the top hatch and grows on the trench's floor.
 */
export type CrianzaLimulo = "nave" | "fondo";
export const CRIANZA_LIMULO: { readonly donde: CrianzaLimulo; readonly source: string } = { donde: "nave", source: `nuestro (T111): los jóvenes, 2–3 años en aguas someras junto a su playa y después mar adentro (${FUENTES_LIMULO.wiki})` };

/**
 * ITS CLOCK (ours, T111): 0 the egg is laid; its prenatal stages to `nace`; it hatches and swims out of the black hole
 * (to its nursery, or to the top hatch) until `cria`; in the nursery its molts, at equal shares, until `queda`; grown,
 * it rests there until `seVa`, and then goes to the deep; at 1 another egg of the same clutch (real: thousands).
 */
export const CICLO_LIMULO = { nace: 0.3, cria: 0.36, queda: 0.9, seVa: 0.97, minutos: 40, source: "nuestro (T111): un ciclo de 40 minutos de juego; las fases, a partes iguales de su tramo" } as const;
export const FIN_LIMULO = 1;

/** Where it is: in the black hole (its womb), swimming out of it, in its nursery, leaving for the deep, or none. */
export type LugarLimulo = "vientre" | "nace" | "criadero" | "se-va" | "ninguno";

export interface LimuloAhora {
  readonly etapa?: EtapaLimulo;
  readonly lugar: LugarLimulo;
  /** Its index in its place's stages. */
  readonly i: number;
  /** Its length in the scene (m) and the real one. */
  readonly largo: number;
  readonly real: number;
  /** Along its way (out of the black hole, or leaving for the deep): 0 … 1. */
  readonly sale?: number;
  readonly vacia: boolean;
  /** Within its stage, 0 … 1. */
  readonly u: number;
  readonly label: string;
}

/**
 * Where it is in its life at clock `k`: its womb of radius `radio` (the black hole's clean ball), its nursery of free
 * radius `criadero` (0: none, it grows on the trench's floor), at the scale `escala`.
 */
export function limuloEn(k: number, radio: number, criadero: number = 0, escala: number = ESCALA_EMBLEMA, donde: CrianzaLimulo = CRIANZA_LIMULO.donde): LimuloAhora {
  const C = CICLO_LIMULO;
  const kk = Math.max(0, Math.min(FIN_LIMULO - 1e-9, k));
  const at = (e: EtapaLimulo, i: number, lugar: LugarLimulo, u: number, label = e.label, sale?: number): LimuloAhora => ({ etapa: e, lugar, i, largo: e.real * escala, real: e.real, vacia: false, u, label, ...(sale !== undefined ? { sale } : {}) });
  if (kk < C.nace) {
    const E = etapasEnCuna(radio, escala);
    const x = (kk / C.nace) * E.length;
    const i = Math.min(E.length - 1, Math.floor(x));
    return at(E[i]!, i, "vientre", x - i);
  }
  const larva = NACIDAS_LIMULO[0]!;
  const crece = donde === "nave" ? etapasEnCriadero(criadero, escala) : [];
  if (kk < C.cria) {
    const s = (kk - C.nace) / (C.cria - C.nace);
    const a = crece.length ? "a su criadero, en el fondo de la nave, donde crecerá muda a muda" : "a la compuerta de arriba y al fondo de la fosa, donde crecerá";
    return at(larva, 0, "nace", s, `${larva.label}. Va ${a}`, s);
  }
  if (!crece.length) return { lugar: "ninguno", i: -1, largo: 0, real: 0, vacia: true, u: 0, label: "El agujero negro, vacío: pronto empieza otro huevo de la misma puesta" };
  if (kk < C.queda) {
    const x = ((kk - C.cria) / (C.queda - C.cria)) * crece.length;
    const i = Math.min(crece.length - 1, Math.floor(x));
    return at(crece[i]!, i, "criadero", x - i);
  }
  const ultima = crece[crece.length - 1]!;
  const adulto = ultima.muda === LIMULO.mudas;
  if (kk < C.seVa) return at(ultima, crece.length - 1, "criadero", 1, adulto ? `${ultima.label}: crecido en su criadero de la nave` : `${ultima.label}: la muda siguiente ya no cabe en su criadero`);
  const s = (kk - C.seVa) / (FIN_LIMULO - C.seVa);
  return at(ultima, crece.length - 1, "se-va", 1, `Se va a lo hondo, como los de verdad dejan sus aguas de cría: por la compuerta de arriba al fondo de la fosa${adulto ? "" : `, donde llegará a adulto (${Math.round(LIMULO.adulta * 100)} cm, ${Math.round(LIMULO.adulta * escala)} m)`}`, s);
}

/** The clock after `dt` s, a cycle every `minutos` (it comes back to 0: another egg). */
export const avanzaLimulo = (k: number, dt: number, minutos: number = CICLO_LIMULO.minutos): number => {
  const v = k + (dt / (60 * Math.max(1e-6, minutos))) * FIN_LIMULO;
  return v >= FIN_LIMULO ? v - FIN_LIMULO : v;
};

/** The review of its prenatal stages in its birth's cinematic (as the pig's, D104): seconds per stage. */
export const REPASO_LIMULO_S = 2.5;
/** In the review, the stage at `t` s from its start (and whether the review is over). */
export function repasoLimulo(t: number, radio: number, escala: number = ESCALA_EMBLEMA): { readonly etapa: EtapaLimulo; readonly i: number; readonly fin: boolean } {
  const E = etapasEnCuna(radio, escala);
  const i = Math.max(0, Math.min(E.length - 1, Math.floor(t / REPASO_LIMULO_S)));
  return { etapa: E[i]!, i, fin: t >= E.length * REPASO_LIMULO_S };
}

/** The adult at the common scale (m). */
export const adultoLimulo = (escala: number = ESCALA_EMBLEMA): number => LIMULO.adulta * escala;

/** D145: its womb, for the rule of the wombs (fauna/domain/vientre.ts), with its nursery of free radius `criadero`. */
export const vientreLimulo = (radio: number, criadero: number): VientreEmblema => ({
  santuario: 2,
  emblema: "el cangrejo herradura",
  vientre: "el agujero negro",
  nacer: "la eclosión de la larva «trilobites» (estadio 21 → 1.er estadio libre): en la naturaleza rompe la cápsula y sale nadando de la arena; desde ahí crece fuera, muda a muda",
  fin: FIN_LIMULO,
  en: (k) => {
    const a = limuloEn(k, radio, criadero);
    return { prenatal: !!a.etapa?.prenatal, lugar: a.lugar === "vientre" ? "vientre" : a.lugar === "nace" ? "saliendo" : a.lugar === "ninguno" ? "ninguno" : "fuera", largo: a.largo };
  },
});
