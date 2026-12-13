import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";

/**
 * THE EMBLEM OF SANCTUARY 2: THE HORSESHOE CRAB (D130, T101; Berón 2026-12-12: «la idea del emblema es que sea un animal
 * sobre el que se deba concientizar o que sea muy sorprendente»; docs/design/emblemas-y-protectores.md). The Atlantic
 * horseshoe crab, *Limulus polyphemus*: its blood is blue (hemocyanin, a copper protein) and from it comes the LAL
 * test that every vaccine and injectable drug is checked with; for it ~500 000–700 000 are caught a year on the US
 * Atlantic coast, bled of up to a third of their blood and let go, and 10–30 % of them die (ASMFC; Wikipedia, «Horseshoe
 * crab»; National Geographic 2023: ~700 000 caught in 2020 and more than 100 000 dead, by ASMFC's estimate).
 *
 * It is born in the 2's black hole, seen through its veil (data/agujero-negro.ts NACIMIENTO_EMBLEMA_S2), and goes
 * through its real phases there at the emblems' common scale (fauna/domain/emblema.ts, D128: the pig's and the bee's):
 * the green egg, the embryo in its swollen clear capsule, the «trilobite» larva and the juvenile molts, each ~33 %
 * bigger, growing only when it molts. When the next molt would no longer fit its birthplace it swims out, up through
 * the ship to the top hatch, to the bottom of the trench (src/fondo-hadal.ts), where it grows to an adult of 60 cm real
 * (466 m). Inside the ship it lives in its human form (data/maestros.ts EMBLEMA_S2). Pure.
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
export interface EtapaLimulo {
  readonly id: string;
  readonly fase: FaseLimulo;
  /** Its muda (juveniles: 1…), from the larva. */
  readonly muda: number;
  /** Its real length (the egg and the capsule: across), m. */
  readonly real: number;
  readonly label: string;
  readonly fuente: string;
  /** real: from the sources; supuesto: ours, between sources (said in `fuente`). */
  readonly reality: "real" | "supuesto";
}

/** The larva's size, m (supuesto: ~4 mm, between the swollen capsule it hatches from and Wikipedia's «around 1 cm»). */
export const LARVA_M = 0.004;
/** Each molt multiplies its length by this: from the larva to the adult in `LIMULO.mudas` molts (~1,34, the real ~33 %). */
export const FACTOR_MUDA = (LIMULO.adulta / LARVA_M) ** (1 / LIMULO.mudas);

/** Its stages up to the adult (the egg, the embryo, the larva and its 17 molts). */
export const ETAPAS_LIMULO: readonly EtapaLimulo[] = [
  {
    id: "huevo",
    fase: "huevo",
    muda: 0,
    real: 0.002,
    label: "Huevo verde de ~2 mm: la hembra los pone a miles en la arena de la playa, con la marea alta de primavera",
    fuente: `${FUENTES_LIMULO.fws} («tiny green eggs», ~4 000 por puesta y 100 000 o más en una temporada); el tamaño, ~2 mm: supuesto (Berón, D130: «~2–3 mm»)`,
    reality: "supuesto",
  },
  {
    id: "embrion",
    fase: "embrion",
    muda: 0,
    real: 0.0033,
    label: "Embrión: la cáscara se raja y él segrega una cápsula transparente que se hincha; dentro se forma y muda",
    fuente: `${FUENTES_LIMULO.wiki} («the first egg cover splits and new membrane, secreted by the embryo, forms a transparent spherical capsule»); la cápsula, ~3,3 mm: supuesto`,
    reality: "supuesto",
  },
  {
    id: "larva",
    fase: "larva",
    muda: 0,
    real: LARVA_M,
    label: "Larva «trilobites»: sale a las 2–4 semanas, sin la cola larga; nada unos días y a los ~20 días muda por primera vez",
    fuente: `${FUENTES_LIMULO.fws} (salen a las 2–4 semanas); ${FUENTES_LIMULO.wiki} (nadan 5–7 días; la primera muda, a los ~20 días); ~4 mm: supuesto (${FUENTES_LIMULO.wikiHsc}: «around 1 cm»)`,
    reality: "supuesto",
  },
  ...Array.from({ length: LIMULO.mudas }, (_, i): EtapaLimulo => {
    const muda = i + 1;
    const real = LARVA_M * FACTOR_MUDA ** muda;
    return {
      id: `juvenil-${muda}`,
      fase: "juvenil",
      muda,
      real,
      label: muda === LIMULO.mudas ? `Adulto: tras ${LIMULO.mudas} mudas, a los ~${LIMULO.madura} años, ${Math.round(real * 100)} cm con el telson` : `Juvenil, muda ${muda} de ${LIMULO.mudas}: ~${real < 0.1 ? `${Math.round(real * 1000)} mm` : `${Math.round(real * 100)} cm`} (cada muda, ~33 % más grande)`,
      fuente: `${FUENTES_LIMULO.wikiHsc} (cada muda, ~33 % más grande; ~4 cm de caparazón el primer año); ${FUENTES_LIMULO.wiki} (unas 17 mudas, maduro a los ~9 años); la talla de cada muda, del factor (nuestro)`,
      reality: "real",
    };
  }),
];

/** What fits its birthplace: its length at the common scale, within this share of the place's diameter (ours). */
export const CABE_CUNA = 0.9;
/** The stages it lives in the black hole (all those that fit its birthplace of radius `radio`, at the scale `escala`). */
export const etapasEnCuna = (radio: number, escala: number = ESCALA_EMBLEMA): readonly EtapaLimulo[] => ETAPAS_LIMULO.filter((e) => e.real * escala <= CABE_CUNA * 2 * radio);

/**
 * ITS CLOCK (ours): 0 the egg is laid … 1 the last stage that fits is done; then it swims out (`SALE` of the clock) and
 * the place is empty (`VACIA`) until another egg of the same clutch begins (real: thousands from one female).
 */
export const CICLO_LIMULO = { sale: 0.12, vacia: 0.08, minutos: 40, source: "nuestro (T101): las fases, a partes iguales del ciclo; en el juego, 40 minutos por ciclo" } as const;
export const FIN_LIMULO = 1 + CICLO_LIMULO.sale + CICLO_LIMULO.vacia;

export interface LimuloAhora {
  /** In the black hole (its stage), swimming out (`sale` 0–1), or none (the place empty). */
  readonly etapa?: EtapaLimulo;
  readonly i: number;
  /** Its length in the scene (m) and the real one. */
  readonly largo: number;
  readonly real: number;
  /** Swimming out of the black hole to the top hatch: 0 … 1. */
  readonly sale?: number;
  readonly vacia: boolean;
  /** Within its stage, 0 … 1. */
  readonly u: number;
  readonly label: string;
}

/** Where it is in its life at clock `k`, in a birthplace of radius `radio`. */
export function limuloEn(k: number, radio: number, escala: number = ESCALA_EMBLEMA): LimuloAhora {
  const E = etapasEnCuna(radio, escala);
  const n = E.length;
  if (k < 1) {
    const x = Math.max(0, k) * n;
    const i = Math.min(n - 1, Math.floor(x));
    const e = E[i]!;
    return { etapa: e, i, largo: e.real * escala, real: e.real, vacia: false, u: x - i, label: e.label };
  }
  const ultima = E[n - 1]!;
  if (k < 1 + CICLO_LIMULO.sale) {
    const s = (k - 1) / CICLO_LIMULO.sale;
    return { etapa: ultima, i: n - 1, largo: ultima.real * escala, real: ultima.real, sale: s, vacia: false, u: 1, label: `Ya no cabe en el agujero negro: sale nadando hacia la compuerta de arriba, al fondo de la fosa, donde crecerá hasta adulto (${Math.round(LIMULO.adulta * 100)} cm, ${Math.round(LIMULO.adulta * escala)} m)` };
  }
  return { i: -1, largo: 0, real: 0, vacia: true, u: 0, label: "El agujero negro, vacío: pronto empieza otro huevo de la misma puesta" };
}

/** The clock after `dt` s, a cycle every `minutos` (it comes back to 0: another egg). */
export const avanzaLimulo = (k: number, dt: number, minutos: number = CICLO_LIMULO.minutos): number => {
  const v = k + (dt / (60 * Math.max(1e-6, minutos))) * FIN_LIMULO;
  return v >= FIN_LIMULO ? v - FIN_LIMULO : v;
};

/** The review of its phases in its birth's cinematic (as the pig's, D104): seconds per stage. */
export const REPASO_LIMULO_S = 2.5;
/** In the review, the stage at `t` s from its start (and whether the review is over). */
export function repasoLimulo(t: number, radio: number, escala: number = ESCALA_EMBLEMA): { readonly etapa: EtapaLimulo; readonly i: number; readonly fin: boolean } {
  const E = etapasEnCuna(radio, escala);
  const i = Math.max(0, Math.min(E.length - 1, Math.floor(t / REPASO_LIMULO_S)));
  return { etapa: E[i]!, i, fin: t >= E.length * REPASO_LIMULO_S };
}

/** The adult at the common scale (m): what lives on the trench's floor. */
export const adultoLimulo = (escala: number = ESCALA_EMBLEMA): number => LIMULO.adulta * escala;
