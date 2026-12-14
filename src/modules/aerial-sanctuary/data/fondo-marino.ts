import type { Reality } from "@core/reality";
import { PLANTAS, TRABAJO, type Procedure } from "@modules/sanctuary-one/data/retos";
import { failureMode } from "@modules/life-support/data/eclss-machines";
import type { RackKind } from "@modules/life-support/domain/eclss";
import { balanceS2, type TasasS2 } from "../domain/autosustento-s2";
import { INNER_HALF } from "./bioma-island";
import { PLANTA_EN_EL_SOL, type EsferaPisoDef } from "./pisos-esfera";
import { CRIANZA_LIMULO, NACIDAS_LIMULO, adultoLimulo } from "../domain/limulo";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";

/**
 * SANCTUARY 2 UNDER THE SEA FLOOR (D65, T65; Berón 2026-12-11: «la nave que ha pasado a sanctuary2 en teoría está bajo el
 * fondo marino, es una excavación sobre la superficie del fondo marino… una esfera bajo tierra que está llena de agua y
 * tiene burbujas gigantes para cada construcción, se deben implementar medidas como las estipuladas en coldsanctuary
 * para que sanctuary2 sea autosustentable»). Where the ship is, how one gets in, and the real systems that keep it
 * alive, each with its source and its label. docs/design/santuario2.md «Fondo marino y autosustento».
 *
 * Cold Sanctuary (CS) put its Santuario Marino under the sea: a sea 500 m deep (docs/areas/sitio-nuclear.md §9, §20:
 * `SeaRule.MarineDepth`, the Ross Sea's shelf), caverns with 60 m of rock over them (§4, like Forsmark's SFR), a
 * refuge for a month with air and water made from the sea (§12, §16) that grows into a base one can live in (§21 phase
 * 2, §26: dormitories, pantry, greenhouse of 276 m², workshop). Here that is the ship: a sphere dug out of the rock
 * under the sea floor, full of water, with a bubble of air for each building.
 */

const CS = "Cold Sanctuary";
export const FUENTES_S2 = {
  marCs: `${CS}, docs/areas/sitio-nuclear.md §9 y §20 (SeaRule.MarineDepth = 500 m: la plataforma del mar de Ross, de más de 500 m de media) y docs/sistemas/world-topology-and-planes.md §3.1 (el santuario marino, bajo el agua: burbuja, cúpula, moon pool)`,
  rossSea: "https://en.wikipedia.org/wiki/Ross_Sea (plataforma continental de unos 500 m de hondo)",
  /** D123 (T96): the trench the ship is under now. */
  factorian: "Five Deeps Expedition, nota de prensa del 4-02-2019 (https://fivedeeps.com/wp-content/uploads/2019/02/FDE-SST-Press-Release-Final.pdf: Vescovo baja a 7 433,6 m en el DSV Limiting Factor, la primera vez que alguien llega al fondo del océano Austral, «a subzero hadal zone»); Bongiovanni, Stewart y Jamieson 2021, Geoscience Data Journal 9: 108–123 (Factorian Deep, 7 434 ± 13 m, 60°28,46′S 25°32,32′W; Meteor Deep, 8 266 m, el más hondo de la fosa, queda al norte de 60°S, en el Atlántico); https://en.wikipedia.org/wiki/South_Sandwich_Trench",
  fondoFrio: "Guinness World Records, «Most cold-tolerant hadal fish» (peces caracol a −0,05 °C y 6 640 m en la fosa de las Sandwich del Sur, Five Deeps 2019; Jamieson et al. 2021, Deep-Sea Research II 194: 104987)",
  forsmark: `https://en.wikipedia.org/wiki/Forsmark_Nuclear_Power_Plant (SFR: almacén excavado a 60 m bajo el fondo del Báltico, en servicio desde 1988); ${CS}, sitio-nuclear.md §4`,
  halden: `https://en.wikipedia.org/wiki/Halden_Reactor (25 MW térmicos en una caverna con 100 m de roca encima, 1958–2018); ${CS}, sitio-nuclear.md §4 y §25`,
  gjovik: "https://en.wikipedia.org/wiki/Gj%C3%B8vik_Olympic_Cavern_Hall (la mayor caverna excavada para el público: 91 × 61 × 25 m)",
  aquarius: "https://en.wikipedia.org/wiki/Aquarius_Reef_Base (hábitat a 19 m con su moon pool: el agua no entra porque el aire de dentro está a la presión del mar)",
  triton: `https://en.wikipedia.org/wiki/Triton_Submarines (Triton 3300/3: tres plazas, hasta 1000 m); ${CS}, el submarino de obra (Submarine.cs)`,
  /** D123 (T96): the one that does go that deep. */
  limitingFactor: "https://en.wikipedia.org/wiki/DSV_Limiting_Factor (Triton 36000/2 de Triton Submarines: piloto y un observador en una esfera de titanio de 1,5 m por dentro y 90 mm de grosor; 4,6 × 1,9 × 3,7 m, 11,7 t; certificado a 11 000 m, probado a 1 400 bar; diez focos LED de 20 000 lm; 2–3 nudos de lado, 1–2 de subida; bajó a la Factorian Deep el 4-02-2019)",
  refugio: `${CS}, docs/areas/sitio-nuclear.md §12, §16 y §26 (refugio para 12 un mes: electrólisis, ósmosis, espirulina, hojas; fase 2: invernadero de 276 m², 23 m² por persona como Lunar Palace 1)`,
  electrolisis: `${CS}, sitio-nuclear.md §16 (electrólisis: 7,7 kWh por kg de O₂, lo que hacen los submarinos; sacar aire de las burbujas del agua costaría 20 veces más); https://en.wikipedia.org/wiki/ISS_ECLSS (OGA)`,
  osmosis: `${CS}, sitio-nuclear.md §16 (ósmosis inversa: ~3 kWh/m³); https://en.wikipedia.org/wiki/Reverse_osmosis_plant`,
  bvad: "Anderson et al. (2018), NASA BVAD: https://ntrs.nasa.gov/citations/20180001338 (0,816 kg de O₂ y 1,04 kg de CO₂ por persona y día)",
  agua98: "NASA (2023), el ECLSS de la ISS recupera el 98 % del agua: https://phys.org/news/2023-06-nasa-recovery-milestone-international-space.pdf",
  bpc: "NASA Biomass Production Chamber: https://ntrs.nasa.gov/citations/20040089951 (20 m² × 1200 días → 540 kg de O₂)",
  lunarPalace: "Lunar Palace 365: https://www.biorxiv.org/content/10.1101/2021.01.12.426282v1.full-text (bucle de residuos: degrada el 67 %, el 99,7 % del N vuelve)",
  melissa: "ESA MELiSSA: https://en.wikipedia.org/wiki/MELiSSA; planta piloto (Limnospira): https://frontiersin.org/articles/10.3389/fspas.2023.1178332/full",
  geotermia: "https://en.wikipedia.org/wiki/Geothermal_gradient (25–30 °C por km de roca); https://en.wikipedia.org/wiki/Chena_Hot_Springs_Resort (central de ciclo orgánico de Rankine con agua a 74 °C, 400 kW)",
  construccion: `${CS}, docs/areas/construccion-sostenible.md («el santuario es autosustentable: lo que se construye sale de plantas cultivadas aquí y, cuando es de animales, sin hacerles daño»)`,
} as const;

/**
 * WHAT MUST PASS THROUGH THE UPPER GATE (D146, T110; Berón 2026-12-14: «la compuerta es tan pequeña que no sé cómo iba a
 * salir al fondo marino»): Doménica swimming, the DSV Limiting Factor (4,6 × 1,9 × 3,7 m: Triton Submarines) and, if it
 * goes out (`cangrejoSale`: T111 decides whether the horseshoe crab, born, stays in the ship), the crab as it leaves the
 * black hole: its last phase that fits the cradle (domain/limulo.ts `etapasEnCuna`, ×776), head first up the shaft, so
 * its cross-section (its carapace's width and its height: `anchoParte`, `altoParte` of its length, supuesto from the
 * adult's 60 cm with the telson, ~27 cm across and ~9 cm high: FWS, Shuster 1982) and its whole length in the chamber.
 * `margen` m of water round it. The lock is then sized for the biggest (`pasoArriba`).
 */
export const PASO_ARRIBA = {
  cangrejoSale: true,
  submarino: { largo: 4.6, ancho: 1.9, alto: 3.7, source: "Triton Submarines, Triton 36000/2 (DSV Limiting Factor): 4,6 × 1,9 × 3,7 m" },
  persona: 1.8,
  anchoParte: 0.45,
  altoParte: 0.15,
  margen: 5,
  /** The least shaft radius (T80's, for the submarine upright with room), m. */
  radioMin: 9,
  source: "nuestro (D146, T110); el cangrejo: FWS (60 cm con el telson) y Shuster 1982 (proporciones del caparazón), supuesto",
  label: "ficcion",
} as const;

/** The biggest thing through the upper gate: its cross-section's diagonal and its length, m (D146). */
export function pasoArriba(cangrejoSale: boolean = PASO_ARRIBA.cangrejoSale): { readonly quien: string; readonly diagonal: number; readonly largo: number } {
  const P = PASO_ARRIBA;
  const sub = { quien: "el submarino Limiting Factor", diagonal: Math.hypot(P.submarino.ancho, P.submarino.alto), largo: P.submarino.largo };
  if (!cangrejoSale) return sub;
  // T111 (D145): it leaves the black hole as a larva; it goes out by this gate to the deep from its nursery in the ship
  // («nave»: grown, at most the adult) or straight after hatching («fondo»).
  const L = CRIANZA_LIMULO.donde === "nave" ? adultoLimulo() : NACIDAS_LIMULO[0]!.real * ESCALA_EMBLEMA;
  const crab = { quien: "el cangrejo herradura al irse a lo hondo", diagonal: Math.hypot(P.anchoParte * L, P.altoParte * L), largo: L };
  return crab.diagonal > sub.diagonal ? crab : sub;
}

/** The upper lock's chamber, between its two gates: what passes, whole, with its margin at each end (at least T80's 19 m), m. */
export const largoEsclusaArriba = (cangrejoSale: boolean = PASO_ARRIBA.cangrejoSale): number => Math.max(19, pasoArriba(cangrejoSale).largo + 2 * PASO_ARRIBA.margen);

/**
 * Where the ship is (D65; D123, T96): the sea over it, the rock between the sea floor and its top, m. D123 (Berón
 * 2026-12-12: «el fondo más profundo… que encaje en el territorio frío»): under the deepest floor of the Southern Ocean,
 * the FACTORIAN DEEP of the South Sandwich Trench (7 434 m), instead of Cold Sanctuary's 500 m of the Ross Sea. The plan
 * said 8 265 m: that is the Meteor Deep, the trench's deepest point, but it lies north of 60°S (the Atlantic); the
 * Southern Ocean's own deepest, where Vescovo went down in 2019, is the Factorian Deep (nuestro: el dato real manda).
 */
export const FONDO_MARINO = {
  /** The sea's depth over the ship: the Factorian Deep (D123), m. */
  marM: { value: 7434, reality: "real" as Reality, source: FUENTES_S2.factorian },
  /** Where the sea floor was before D123 (T65–T80): Cold Sanctuary's Santuario Marino, m. */
  marCsM: { value: 500, reality: "real" as Reality, source: `${FUENTES_S2.marCs}; ${FUENTES_S2.rossSea}` },
  /** Rock left over the sphere's top: like Forsmark's SFR under the Baltic and CS's caverns (§4), m. */
  // D146 (T110): more if the upper lock is longer (the crab's: 158 m; its chamber and 12 m of rock over its outer gate).
  rocaEncimaM: { value: Math.max(60, 5 + largoEsclusaArriba() + 12), reality: (largoEsclusaArriba() + 17 > 60 ? "ficcion" : "real") as Reality, source: `${FUENTES_S2.forsmark}; D146 (T110, nuestro): la roca crece con la esclusa de arriba cuando por ella sale el cangrejo herradura` },
  /** The trench's water at the floor: just under 0 °C, the only hadal zone under zero (D123; before, the Ross Sea's −1,8 °C). */
  aguaFondoC: -0.05,
  /**
   * The excavation: a sphere of rock of NAVE.r dug out from the sea floor down. FICCIÓN: the biggest cavern dug for
   * people is 61 m across (Gjøvik); this one is 6 km (D146: ×3).
   */
  excavacion: { reality: "ficcion" as Reality, source: `nuestro (D65); comparar: ${FUENTES_S2.gjovik}` },
  /**
   * The bubbles keep one atmosphere: FICCIÓN, CS's «membrana mágica» (world-topology §3.1). Without it each bubble's air
   * would be at its water's pressure (tens of bar), as in Aquarius' moon pool (19 m, 2,9 bar).
   */
  burbujas: { reality: "ficcion" as Reality, source: `${CS}, world-topology-and-planes.md §3.1 (burbuja de aire alimentada por un conducto de gas o membrana mágica); ${FUENTES_S2.aquarius}` },
} as const;

/** The ship's levels under the sea's surface (negative), m: the sea floor, the sphere's top, middle and bottom. */
export function cotasS2(): { readonly fondo: number; readonly cima: number; readonly centro: number; readonly base: number; readonly presionCimaBar: number } {
  const fondo = -FONDO_MARINO.marM.value;
  const cima = fondo - FONDO_MARINO.rocaEncimaM.value;
  const centro = cima - INNER_HALF;
  const base = centro - INNER_HALF;
  // Sea water: ~1 bar every 10 m, plus the air's.
  return { fondo, cima, centro, base, presionCimaBar: presionBar(-cima) };
}

/** The sea's pressure `m` metres down, bar: ~1 bar every 10 m of sea water plus the air's (D123: ~745 bar at the Factorian Deep). */
export function presionBar(m: number): number {
  return 1 + m / 10;
}

/**
 * HOW ONE GETS IN (D65): a lock-house on the sea floor with a MOON POOL (an open well in its floor, as in Aquarius) where
 * the submarine surfaces; from it, a shaft through the 60 m of rock (CS §4: «pozo… con una esclusa») to the sphere's top,
 * with a WATER LOCK at its foot (two gates: the sea's cold salt water is changed for the ship's clear water before the
 * inner gate, at the shaft's mouth, opens). The shaft comes into the sphere `polarDeg` from its upper pole (Sagittarius A*'s, painted there),
 * towards `azDeg` (the south, the old gates' side). Ours, from those precedents.
 */
/** The upper gate's shaft radius: what passes, with its margin all round, m. */
export const radioPozoArriba = (cangrejoSale: boolean = PASO_ARRIBA.cangrejoSale): number => Math.max(PASO_ARRIBA.radioMin, pasoArriba(cangrejoSale).diagonal / 2 + PASO_ARRIBA.margen);

export const ENTRADA_S2 = {
  /** D124 (T96): at the sphere's upper point, where Sagittarius A* was painted (T65–T80: 24° from it, to the south). */
  polarDeg: 0,
  azDeg: -90,
  /**
   * The shaft's radius (D146, T110: `radioPozoArriba`, for what must pass: the crab leaving, ~34 m; before, 9 m, the
   * submarine's) and its lining, m.
   */
  pozoR: radioPozoArriba(),
  revestimiento: 1.2,
  /** Bare rock round its mouth inside the sphere (the lining of the painted sky is cut there), m: 60 m past the shaft. */
  rocaR: Math.max(70, radioPozoArriba() + 60),
  /** Sanctuary 1's submarine model in the lock (drawn in the ship as the DSV Limiting Factor: adapters/three/limiting-factor.ts). */
  submarino: "sub-obra",
  /**
   * The lock's inner gate closes the shaft's mouth, flush with the rock (the sphere's wall: 4 m of the painting's lining
   * cut there); the submarine, out of the lock, waits moored in the water this far in from the wall, m.
   */
  submarinoDentro: 16,
  reality: "ficcion" as Reality,
  source: `nuestro (D65, D124), con ${FUENTES_S2.aquarius}; ${FUENTES_S2.forsmark}; ${FUENTES_S2.limitingFactor}`,
} as const;

/** The rates the balance uses, each from its source (domain/autosustento-s2.ts). */
export const TASAS_S2: TasasS2 = {
  o2PorPersona: 0.816,
  co2PorPersona: 1.04,
  aguaPorPersona: 3.8,
  recuperaAgua: 0.98,
  kwhPorKgO2: 7.7,
  // CS §16: ~10 g/m²·día de espirulina; 1,6 kg de O₂ por kg de biomasa (planta piloto MELiSSA: 0,37 kg de O₂ por 0,23 kg).
  o2EspirulinaM2: 0.016,
  // Four harps of 3 × 4 m (sanctuary 1's fotobio-modulo).
  areaEspirulina: 4 * 12,
  cultivoPorPersona: 23,
  // An LED rack: 4 tiers of 3 × 1,2 m (sanctuary 1's vf-rack).
  areaPorRack: 4 * 3 * 1.2,
  // BPC: 540 kg / (20 m² × 1200 días).
  o2CultivoM2: 540 / (20 * 1200),
  kwhPorM3Osmosis: 3,
};
/** Who lives there: CS's base habitable when finished (§26: 12 residentes fijos). */
export const RESIDENTES_S2 = { value: 12, reality: "ficcion" as Reality, source: FUENTES_S2.refugio };
/** The day's balance of the 12 (domain/autosustento-s2.ts). */
export const BALANCE_S2 = balanceS2(TASAS_S2, RESIDENTES_S2.value);

export type SistemaS2 = "aire" | "co2" | "agua" | "energia" | "comida" | "residuos" | "acceso";
/** Where it is: in the plant's bubble, in the rock round the sphere, or at the entrance. */
export type DondeS2 = "planta" | "roca" | "entrada";

export interface InstalacionS2 {
  readonly id: string;
  readonly sistema: SistemaS2;
  readonly nombre: string;
  /** What it does, in one line, with its numbers. */
  readonly que: string;
  readonly donde: DondeS2;
  readonly reality: Reality;
  readonly source: string;
  /** Its challenge (RETOS_S2), if it has a machine in the plant. */
  readonly reto?: string;
}

const B = BALANCE_S2;
const r1 = (v: number) => String(Math.round(v * 10) / 10).replace(".", ",");
const r0 = (v: number) => String(Math.round(v));

/** What keeps sanctuary 2 alive (D65), each with its source and label (reglas.md §1.1). */
export const AUTOSUSTENTO_S2: readonly InstalacionS2[] = [
  { id: "s2-oga", sistema: "aire", nombre: "Generador de oxígeno (OGA y Sabatier)", que: `Electrólisis del agua de la nave: ${r1(B.o2.electrolisis)} kg de O₂ al día (lo que no dan las plantas), ${r0(B.electrolisisKwh)} kWh y ${r1(B.electrolisisAgua)} kg de agua; el Sabatier recupera agua del CO₂ con su hidrógeno`, donde: "planta", reality: "real", source: FUENTES_S2.electrolisis, reto: "s2-oxigeno" },
  { id: "s2-cdra", sistema: "co2", nombre: "Bastidor de aire (CDRA y TCCS)", que: `Quita de las burbujas el CO₂ que las plantas no toman (${r1(B.co2.depurador)} de ${r1(B.co2.exhala)} kg al día) y los contaminantes traza`, donde: "planta", reality: "real", source: `${FUENTES_S2.bvad}; https://en.wikipedia.org/wiki/ISS_ECLSS`, reto: "s2-aire" },
  { id: "s2-wrs", sistema: "agua", nombre: "Recuperación de agua (UPA, WPA y BPA)", que: `Orina, condensado y agua de aseo vuelven a ser agua potable: el 98 % de los ${r0(RESIDENTES_S2.value * TASAS_S2.aguaPorPersona)} kg del día`, donde: "planta", reality: "real", source: FUENTES_S2.agua98, reto: "s2-agua" },
  { id: "s2-osmosis", sistema: "agua", nombre: "Ósmosis inversa del agua de mar", que: `En la esclusa: repone con agua de mar desalada lo que se pierde (${r1(B.aguaPerdida)} kg al día, ${r1(B.osmosisKwh)} kWh) y el agua de la nave que sale con cada paso de la esclusa; a ${FONDO_MARINO.marM.value.toLocaleString("es-ES")} m el mar empuja ~${r0(presionBar(FONDO_MARINO.marM.value))} bar, diez veces lo que aguanta una membrana (~70–80 bar): una válvula reductora baja la presión antes de ella y una turbina recupera esa energía`, donde: "entrada", reality: "real", source: `${FUENTES_S2.osmosis}; https://en.wikipedia.org/wiki/Reverse_osmosis (las membranas de agua de mar trabajan a 55–80 bar; la recuperación de energía con intercambiadores de presión)` },
  { id: "s2-itcs", sistema: "energia", nombre: "Control térmico (lazos de agua y termosifón)", que: "Lleva el calor de las máquinas y de los LED a un intercambiador en el fondo del mar: el agua caliente sube sola por el termosifón, sin bomba (CS §4)", donde: "planta", reality: "real", source: `${CS}, sitio-nuclear.md §4 (bucle de termosifón al intercambiador del lecho); https://en.wikipedia.org/wiki/ISS_ECLSS`, reto: "s2-termico" },
  { id: "s2-reactor", sistema: "energia", nombre: "Microrreactor en su caverna", que: "La corriente de todo: un microrreactor de ~5 MWe en una caverna con 60 m de roca, junto a la de sus residuos; en las cavernas no se anda (CS §4, §25)", donde: "roca", reality: "en-desarrollo", source: FUENTES_S2.halden },
  { id: "s2-geotermia", sistema: "energia", nombre: "Pozos geotérmicos desde el fondo de la esfera", que: `La roca se calienta ~30 °C por km: en la base de la esfera (${r0(-cotasS2().base)} m bajo el mar, ${r1((-cotasS2().base - FONDO_MARINO.marM.value) / 1000)} km bajo el fondo) está a ~${r0(geotermiaC(-cotasS2().base - FONDO_MARINO.marM.value))} °C; pozos 1,5 km más hondos llegan a ~${r0(geotermiaC(-cotasS2().base - FONDO_MARINO.marM.value + 1500))} °C, de sobra para un ciclo orgánico de Rankine como el de Chena (74 °C)`, donde: "roca", reality: "real", source: FUENTES_S2.geotermia },
  { id: "s2-huerto", sistema: "comida", nombre: "Huerto vertical con LED", que: `${B.racks} estantes de cuatro pisos: ${r0(B.areaCultivo)} m² de cultivo, 23 m² por persona (Lunar Palace 1, CS §16 y §26); dan ${r1(B.o2.cultivos)} kg de O₂ al día y toman su CO₂`, donde: "planta", reality: "real", source: `${FUENTES_S2.refugio}; ${FUENTES_S2.bpc}`, reto: "s2-huerto" },
  { id: "s2-fotobio", sistema: "comida", nombre: "Fotobiorreactores de espirulina", que: `Cuatro arpas de tubos de vidrio (48 m²): proteína de suplemento y ${r1(B.o2.espirulina)} kg de O₂ al día`, donde: "planta", reality: "real", source: FUENTES_S2.melissa, reto: "s2-fotobio" },
  { id: "s2-compost", sistema: "residuos", nombre: "Compostadores y bucle de residuos", que: "La paja, las raíces y los restos vuelven a CO₂ y abono para el huerto (el bucle de Lunar Palace degrada el 67 % y devuelve casi todo el nitrógeno)", donde: "planta", reality: "en-desarrollo", source: FUENTES_S2.lunarPalace },
  { id: "s2-esclusa", sistema: "acceso", nombre: "Moon pool, pozo y esclusa de agua", que: `La compuerta de arriba (D124), en la punta de la esfera: el submarino (el DSV Limiting Factor, Triton 36000/2, certificado a 11 000 m) entra en la esclusa, se cambia el agua de la nave por la del mar (${FONDO_MARINO.aguaFondoC.toLocaleString("es-ES")} °C, ~${r0(presionBar(FONDO_MARINO.marM.value))} bar) y la compuerta exterior se abre al fondo de la fosa de las Sandwich del Sur, a ${FONDO_MARINO.marM.value.toLocaleString("es-ES")} m, sin túnel (otra escena)`, donde: "entrada", reality: "ficcion", source: ENTRADA_S2.source, reto: "s2-inmersion" },
];

/** The rock's temperature `mBajoFondo` m under the sea floor (the trench's water, −0,05 °C, plus 30 °C a km). */
export function geotermiaC(mBajoFondo: number): number {
  return FONDO_MARINO.aguaFondoC + 0.03 * mBajoFondo;
}

/**
 * No fish farming (aquaponics with fish to eat) nor hens: CS builds «sin hacer daño» to animals and its refuge said no
 * to hens (§16: they eat five times what they give, and foul the closed air). The food is plants and spirulina.
 */
export const SIN_ANIMALES_DE_GRANJA = { reality: "real" as Reality, source: `${FUENTES_S2.construccion}; ${FUENTES_S2.refugio}` } as const;

/** A life-support failure of the ISS as a challenge here (the same procedure: data/eclss-machines.ts). */
function deAveria(id: string, failure: string, palabra: string, wrongFrom: string): Procedure {
  const f = failureMode(failure)!;
  const w = failureMode(wrongFrom)!;
  return { id, title: `${f.name}: ${f.spare.name.toLowerCase()}`, scenario: f.symptom, steps: f.steps, wrong: w.steps.slice(0, 2), kind: "trabajar", reward: "salud", reality: "real", source: f.source, palabra };
}

/**
 * The plant's challenges (D65): the ISS's own repairs for its racks (life-support/data/eclss-machines.ts) and sanctuary
 * 1's for its crops, spirulina and submarine (sanctuary-one/data/retos.ts), the same procedures.
 */
export const RETOS_S2: Readonly<Record<string, Procedure>> = {
  "s2-oxigeno": deAveria("s2-oxigeno", "oga-bomba", "Oxígeno", "cdra-lechos"),
  "s2-aire": deAveria("s2-aire", "cdra-lechos", "Aire", "wpa-lecho-mf"),
  "s2-agua": deAveria("s2-agua", "wpa-lecho-mf", "Agua", "oga-bomba"),
  "s2-termico": deAveria("s2-termico", "itcs-bomba", "Térmico", "upa-destilacion"),
  "s2-huerto": PLANTAS.vertical,
  "s2-fotobio": PLANTAS.fotobio,
  "s2-inmersion": TRABAJO.submarino,
};

/** The plant's bubble (D65): a floor of 40 × 40 m like every floor (reglas.md §2.9), between the east floors and the special one. */
export const PLANTA_S2 = {
  // D79 (T68): inside the Sun, on its terrace 1 behind Entrenamiento (before, its own bubble at 62°, 620 m, 140 m).
  def: PLANTA_EN_EL_SOL satisfies EsferaPisoDef,
  half: 20,
  label: "Planta de autosustento",
  reality: "ficcion" as Reality,
  source: "nuestro (D65): una burbuja más, como la de cada construcción; sus máquinas, reales",
} as const;

/**
 * The plant's console (D103, T80): an operator's desk with three screens (sanctuary 1's `guardia-consola`), between the
 * LED racks and the ISS racks; standing at it, its screens show the live balance (domain/autosustento-s2.ts
 * balanceEnHora). Never a modal at a door: on its console (Berón, D103).
 */
export const CONSOLA_PLANTA = { id: "s2-consola", nombre: "Consola de la planta: el balance en vivo", x: 0, z: 8.5 } as const;

/** A piece of the plant: sanctuary 1's model (`model`) or an ISS rack (`rack`), at (x, z) from the floor's middle, turned `rot`. */
export interface PiezaPlanta {
  readonly id: string;
  readonly model?: string;
  readonly rack?: RackKind;
  readonly x: number;
  readonly z: number;
  readonly rot: number;
  /** Its footprint (w along its x, d along its z before turning) and height, m: a solid one walks round. */
  readonly w: number;
  readonly d: number;
  readonly h: number;
  /** The machine it is (AUTOSUSTENTO_S2 id), for the first piece of each. */
  readonly maquina?: string;
}

/**
 * The plant's floor (ours): the ISS racks in a row along its north edge facing in, the spirulina's harps beside them,
 * the LED racks in four rows of five over the rest, the dosing unit and the compost bins at the ends. Each thing within
 * 6 m of the next (reglas.md §2.10) and 2 m apart where they are used (§2.5).
 */
export function piezasPlanta(): PiezaPlanta[] {
  const out: PiezaPlanta[] = [];
  const racks: [string, RackKind, number, number][] = [
    ["s2-oga", "ogs", -15, 1.05],
    ["s2-cdra", "ar", -11, 1.05],
    ["s2-wrs", "wrs", -6.5, 2.1],
    ["s2-itcs", "itcs", -2, 1.05],
  ];
  for (const [id, rack, x, w] of racks) out.push({ id, rack, x, z: 15, rot: Math.PI, w, d: 0.86, h: 2, maquina: id });
  [3, 7, 11, 15].forEach((x, i) => out.push({ id: `fotobio-${i + 1}`, model: "fotobio-modulo", x, z: 15.5, rot: Math.PI, w: 3.2, d: 0.9, h: 4.6, ...(i === 0 ? { maquina: "s2-fotobio" } : {}) }));
  out.push({ id: "fotobio-cuadro", model: "fotobio-cuadro", x: 18.6, z: 15.5, rot: Math.PI, w: 1.2, d: 0.5, h: 2.4 });
  let n = 0;
  for (const z of [-16, -10, -4, 2])
    for (const x of [-14, -7, 0, 7, 14]) {
      out.push({ id: `vf-rack-${++n}`, model: "vf-rack", x, z, rot: 0, w: 3.2, d: 1.4, h: 2, ...(n === 1 ? { maquina: "s2-huerto" } : {}) });
    }
  out.push({ id: "vf-dosificador", model: "vf-dosificador", x: -18, z: 8.5, rot: Math.PI / 2, w: 2.4, d: 1.2, h: 1.6 });
  out.push({ id: "compost-1", model: "vf-compostador", x: 18.4, z: 8.5, rot: -Math.PI / 2, w: 1.2, d: 1, h: 0.9, maquina: "s2-compost" });
  out.push({ id: "compost-2", model: "vf-compostador", x: 18.4, z: -7, rot: -Math.PI / 2, w: 1.2, d: 1, h: 0.9 });
  // D103 (T80): the plant's console, in the free aisle in front of the racks: its screens show the live balance.
  out.push({ id: CONSOLA_PLANTA.id, model: "guardia-consola", x: CONSOLA_PLANTA.x, z: CONSOLA_PLANTA.z, rot: 0, w: 1.8, d: 0.9, h: 1.3 });
  return out;
}
