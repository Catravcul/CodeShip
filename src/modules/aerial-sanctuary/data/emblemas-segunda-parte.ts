import { fact } from "./sources";
import { LLEGADA } from "./reino-nubes";
import type { FichaBuilder } from "./dragon";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import type { FaseRango, LugarVientre, TramoReloj, VientreEmblema } from "@modules/fauna/domain/vientre";
import type { Reality } from "@core/reality";
import { PALOMA_BRAVIA, PEZ_BORRON } from "@modules/fauna/data/morfologia/guardianes";

/**
 * B1 y B3 (D163; Berón 2026-12-14 21:44: «cada sanctuary tendrá 2 partes… un emblema y un guardián en cada parte»): LOS
 * EMBLEMAS DE LA SEGUNDA PARTE. A la escala de los emblemas (×776, `ESCALA_EMBLEMA`) y con su vientre (D145: dentro solo
 * lo prenatal; al nacer sale y crece fuera), pura y probada en `fauna/domain/vientres.test.ts`.
 * - La isla del 3: la paloma bravía (Columba livia), la primera ave domesticada. El adulto, posado en la isla.
 * - El fondo de la fosa del 2: el pez borrón (Psychrolutes marcidus). El adulto, sobre el sedimento de la cuenca.
 * T128: sus vientres, dibujados (nuestro): el nido de una cornisa de la isla (la paloma anida en repisas y cuevas de los
 * acantilados) y el nido del fondo (como los de su pariente Psychrolutes phrictus), con sus fases (`FASES_*`), el reloj
 * con que se ven en la escena (`RELOJ_*`) y dónde está la cría que sale (`pichonPaloma`, `larvasBorron`).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;

/** The rock dove's life (real, days and m). */
export const PALOMA_REAL = {
  largoM: fact(PALOMA_BRAVIA.largo.valor, "real", `${W("Rock_dove")}: 29–37 cm`),
  huevoM: fact(0.039, "real", `${W("Rock_dove")}: dos huevos blancos de ~39 × 29 mm`),
  incubacionD: fact(18, "real", `${W("Rock_dove")}: 17–19 días, los dos padres`),
  pichonM: fact(0.06, "real", `${W("Columbidae")}: el pichón nace ciego y casi desnudo (altricial), de unos 6 cm`, "nuestro: 6 cm"),
  vuelaD: fact(30, "real", `${W("Rock_dove")}: deja el nido a los 25–32 días, ya con la talla de adulto`),
  domesticada: fact(5000, "real", `${W("Domestic_pigeon")}: domesticada hace al menos ~5 000 años (Mesopotamia, Egipto)`),
} as const;

/** The blobfish's life (real where known, days and m). */
export const BORRON_REAL = {
  largoM: fact(PEZ_BORRON.largo.valor, "real", `${W("Psychrolutes_marcidus")}: hasta ~30 cm`),
  honduraM: fact(1200, "real", `${W("Psychrolutes_marcidus")}: 600–1 200 m frente a Australia y Nueva Zelanda`),
  fosaM: fact(7434, "licencia", "la fosa del 2 (data/fondo-marino.ts): seis veces más honda que su agua"),
  huevoM: fact(0.004, "real", "Drazen, Goffredi, Schlining y Stakes 2003, «Aggregations of egg-brooding deep-sea fish and cephalopods on the Gorda Escarpment», Biol. Bull. 205: 1–7 (nidos de Psychrolutes phrictus con miles de huevos rosados, guardados por un adulto)", "nuestro: ~4 mm"),
  eclosionD: fact(30, "ficcion", "no se sabe cuánto tardan: nuestro, 30 días"),
  larvaM: fact(0.01, "ficcion", "nuestro: ~1 cm, una larva libre que nada en el agua"),
  adultoD: fact(400, "ficcion", "no se sabe a qué edad es adulto: nuestro, ~un año"),
} as const;

const lineal = (a: number, b: number, u: number): number => a + (b - a) * Math.max(0, Math.min(1, u));
/** How long it takes to leave its womb (days): a moment (nuestro). */
const SALIR_D = 0.5;

/** B1: the dove's womb (D145): the egg inside, the squab born at hatching leaves it and grows outside to fledging. */
export const VIENTRE_PALOMA: VientreEmblema = {
  santuario: 3,
  emblema: "la paloma bravía",
  vientre: "el nido de una cornisa de la isla (nuestro; T128, src/s3-nido-paloma.ts)",
  nacer: "la eclosión: el pichón rompe el huevo a los 17–19 días; es altricial (ciego, lo alimentan sus padres con leche de buche) pero ya está fuera del huevo, y deja el nido a los 25–32 días con la talla de adulto (Wikipedia, Rock dove)",
  fin: PALOMA_REAL.incubacionD.value + PALOMA_REAL.vuelaD.value + 10,
  en: (k) => {
    const P = PALOMA_REAL;
    const E = ESCALA_EMBLEMA;
    if (k < P.incubacionD.value) return { prenatal: true, lugar: "vientre", largo: P.huevoM.value * E };
    if (k < P.incubacionD.value + SALIR_D) return { prenatal: false, lugar: "saliendo", largo: P.pichonM.value * E };
    return { prenatal: false, lugar: "fuera", largo: lineal(P.pichonM.value, P.largoM.value, (k - P.incubacionD.value - SALIR_D) / P.vuelaD.value) * E };
  },
};

/** B3: the blobfish's womb (D145): the egg inside; the free larva born at hatching leaves it and grows outside. */
export const VIENTRE_BORRON: VientreEmblema = {
  santuario: 2,
  emblema: "el pez borrón",
  vientre: "el nido del fondo de la fosa (nuestro; T128, src/s2-nido-borron.ts)",
  nacer: "la eclosión: la larva sale del huevo y nada libre en el agua (como las de los demás psicrolútidos); el huevo, en un nido del fondo guardado por un adulto (Drazen et al. 2003, Psychrolutes phrictus)",
  fin: BORRON_REAL.eclosionD.value + BORRON_REAL.adultoD.value,
  en: (k) => {
    const B = BORRON_REAL;
    const E = ESCALA_EMBLEMA;
    if (k < B.eclosionD.value) return { prenatal: true, lugar: "vientre", largo: B.huevoM.value * E };
    if (k < B.eclosionD.value + SALIR_D) return { prenatal: false, lugar: "saliendo", largo: B.larvaM.value * E };
    return { prenatal: false, lugar: "fuera", largo: lineal(B.larvaM.value, B.largoM.value, (k - B.eclosionD.value - SALIR_D) / (B.adultoD.value - SALIR_D)) * E };
  },
};

/** The adult dove's place on the island (nuestro): down the slope east of the island's start, on the shore, standing on its floor. */
export const PALOMA_ISLA = { punto: LLEGADA.isla, dx: 600, dz: 0 } as const;
export const PALOMA_AREA = "isla:paloma";

/** The adult blobfish's place on the trench floor (nuestro: on the sediment, east of the hatch, clear of the vents). */
export const BORRON_FONDO = { x: 300, z: -40, r: Math.round(0.5 * PEZ_BORRON.largo.valor * ESCALA_EMBLEMA) } as const;

const n0 = (v: number): string => Math.round(v).toLocaleString("es-ES");

/** B1: its card in the Map, «La paloma bravía (emblema de la isla)», with its «Ir» to the island's start. */
export function fichaPaloma(b: FichaBuilder): void {
  const p = b.points.find((q) => q.id === PALOMA_ISLA.punto);
  if (!p) return;
  const P = PALOMA_REAL;
  b.area({
    id: PALOMA_AREA,
    island: "entrenamiento",
    label: "La paloma bravía (emblema de la isla)",
    desc:
      `El emblema de la isla del 3 (D163: cada santuario, dos partes, cada una con su emblema y su guardián; el reino tiene a la abeja). La paloma bravía (Columba livia): la primera ave domesticada (hace al menos ~${n0(P.domesticada.value)} años), mensajera, comida y, asilvestrada en las ciudades, plaga a la vez. ` +
      `A la escala de los emblemas (×${n0(ESCALA_EMBLEMA)}): ${n0(P.largoM.value * ESCALA_EMBLEMA)} m de largo; su huevo, ${n0(P.huevoM.value * ESCALA_EMBLEMA)} m, se incuba ${P.incubacionD.value} días y el pichón deja el nido a los ~${P.vuelaD.value}. ` +
      `Vuela con su guardián, el Quetzalcoatlus, a su lado, junto a su cabeza, jugando (O1, O2, O16): «Ir» lleva junto a ella, donde vaya. Su vientre, en un risco de basalto ladera abajo de la llegada de la isla: una esfera translúcida en la cornisa, con su huevo dentro; el pichón nace, sale a la repisa y vuela hacia su guardián (T128, O3). El animal, real; su talla, ficción`,
    reality: "ficcion",
    centre: { x: p.x, y: p.y + 4, z: p.z },
    half: { x: 40, y: 4, z: 40 },
    point: p.id,
    floorY: p.y,
  });
}

// ── T128 (B1, B3): the two nests, drawn ─────────────────────────────────────────────────────────────────────────

/** A phase of a nest the scene shows: where the young is (its womb's `lugar`), what is seen and its source. */
export interface FaseNido extends FaseRango {
  readonly nombre: string;
  readonly lugar: LugarVientre;
  readonly que: string;
  readonly fuente: { readonly reality: Reality; readonly source: string };
}
const fase = (id: string, desde: number, hasta: number, lugar: LugarVientre, nombre: string, que: string, reality: Reality, source: string): FaseNido => ({ id, desde, hasta, lugar, nombre, que, fuente: { reality, source } });

const INC = PALOMA_REAL.incubacionD.value;
const VUELA = INC + SALIR_D + PALOMA_REAL.vuelaD.value;
/** How long the dove takes to fly off its ledge, days (nuestro). */
const VUELO_D = 3;
/** B1: the dove's phases, at ×776 (its egg ~30 m, the squab ~47 m, grown 256 m). */
export const FASES_PALOMA: readonly FaseNido[] = [
  fase("huevo", 0, INC - 1, "vientre", "En su esfera", `O3 (Berón 2026-12-16: «todos los emblemas deben nacer de esferas, donde se desarrollan»): en el hueco de la cornisa flota una esfera translúcida y dentro se desarrolla el emblema, de huevo (~${Math.round(PALOMA_REAL.huevoM.value * ESCALA_EMBLEMA)} m, 39 mm reales) a pichón, 17–19 días`, "ficcion", `O3, Berón 2026-12-16 (de verdad, dos huevos blancos en un nido, incubados por los dos padres: ${W("Rock_dove")})`),
  fase("picado", INC - 1, INC, "vientre", "Pica el cascarón", "El último día, dentro de su esfera, el pichón rompe el cascarón con el diente de huevo de la punta del pico: se ve la grieta", "real", W("Egg_tooth")),
  fase("nace", INC, INC + SALIR_D, "saliendo", "Nace y sale de su esfera", `La esfera se abre y el pichón (~${Math.round(PALOMA_REAL.pichonM.value * ESCALA_EMBLEMA)} m), con un plumón ralo, sale a la repisa de la cornisa: el Quetzalcoatlus, que viene a recibirlo, es lo primero que ve (D145: al nacer sale; K2)`, "ficcion", `D145 (Berón 2026-12-14); de verdad sigue en el nido hasta volar (${W("Rock_dove")})`),
  fase("pichon", INC + SALIR_D, VUELA, "fuera", "Crece con su guardián", `En la estela del Quetzalcoatlus, jugando a su alrededor (vuela ya, por su magia de emblema), en ~${PALOMA_REAL.vuelaD.value} días llega a la talla de adulto (${Math.round(PALOMA_REAL.largoM.value * ESCALA_EMBLEMA)} m)`, "ficcion", `${W("Crop_milk")}; ${W("Rock_dove")} (25–32 días)`),
  fase("vuela", VUELA, VIENTRE_PALOMA.fin, "fuera", "Adulta", "Ya crecida sigue con su guardián; en la cornisa se forma la esfera siguiente", "ficcion", `${W("Rock_dove")} (deja el nido a los 25–32 días)`),
];
/** B1: the pace of the dove's clock in the scene (the egg briskly, the hatching slowly; ~70 s a cycle). */
export const RELOJ_PALOMA: readonly TramoReloj[] = [
  { hasta: INC - 1, diasPorS: 1 },
  { hasta: INC, diasPorS: 0.125 },
  { hasta: INC + SALIR_D, diasPorS: 0.05 },
  { hasta: VUELA, diasPorS: 1 },
  { hasta: VIENTRE_PALOMA.fin, diasPorS: 1.9 },
];
/**
 * B1: the dove's nest on its cornice (nuestro, at ×776): a basalt crag on the island's shore, by the adult, with a
 * hollow (the womb) at the height of its ledge; the nest of twigs in the hollow, the ledge in front of it.
 */
export const NIDO_PALOMA = {
  punto: LLEGADA.isla,
  /** From the island's start (m): beside the adult dove (PALOMA_ISLA), on the shore. */
  dx: PALOMA_ISLA.dx + 120,
  dz: 520,
  /** The crag (m). */
  roca: { ancho: 600, fondo: 420, alto: 360 },
  /** The ledge: its height over the foot of the crag, how far it sticks out in front and its width (m). */
  repisa: { alto: 120, fondo: 170, ancho: 460 },
  /** The hollow over the ledge, the womb (m). */
  nicho: { ancho: 300, alto: 160, fondo: 210 },
  /** The nest of twigs (m: ~20 cm across ×776, nuestro). */
  nidoR: 78,
} as const;

/** Where the dove's squab is: hidden in its egg, leaving the nest (`camino` 0 nest → 1 ledge), outside, flying off. */
export function pichonPaloma(k: number): { readonly visible: boolean; readonly camino: number; readonly largo: number; readonly vuelo: number } {
  const m = VIENTRE_PALOMA.en(k);
  if (m.lugar === "vientre") return { visible: false, camino: 0, largo: 0, vuelo: 0 };
  const u = m.lugar === "saliendo" ? (k - INC) / SALIR_D : 1;
  const camino = u * u * (3 - 2 * u);
  const vuelo = Math.max(0, Math.min(1, (k - VUELA) / VUELO_D));
  return { visible: vuelo < 1, camino, largo: m.largo, vuelo };
}

/** O3: the radius of the blobfish's womb sphere (m, nuestro: big enough to be seen and to hold its larva many times over). */
export const NIDO_ESFERA_R = 40;
const ECL = BORRON_REAL.eclosionD.value;
/** B3: the blobfish's phases, at ×776 (its egg ~3 m, the larva ~8 m, grown 233 m). */
export const FASES_BORRON: readonly FaseNido[] = [
  fase("huevos", 0, ECL - 0.5, "vientre", "En su esfera", `O3 (Berón 2026-12-16: «todos los emblemas deben nacer de esferas, donde se desarrollan»): una esfera translúcida de ~${2 * NIDO_ESFERA_R} m flota sobre el sedimento y dentro se desarrolla el emblema, de huevo (~${Math.round(BORRON_REAL.huevoM.value * ESCALA_EMBLEMA)} m, ~4 mm reales) a larva`, "ficcion", "O3, Berón 2026-12-16 (de verdad, miles de huevos en un nido sobre el fondo: Drazen et al. 2003)"),
  fase("eclosion", ECL - 0.5, ECL, "vientre", "Eclosiona", "Dentro de la esfera la larva se mueve; la esfera se adelgaza", "ficcion", BORRON_REAL.eclosionD.source),
  fase("sale", ECL, ECL + SALIR_D, "saliendo", "Sale de su esfera", `La esfera se abre y la larva (~${Math.round(BORRON_REAL.larvaM.value * ESCALA_EMBLEMA)} m) sale nadando: el Ichthyotitan, que viene a recibirla, es lo primero que ve`, "ficcion", "nuestro: una larva libre, como la de otros peces de fondo (D145: al nacer sale; K2: su guardián la recibe)"),
  fase("crece", ECL + SALIR_D, VIENTRE_BORRON.fin, "fuera", "Crece con su guardián", `En la estela del Ichthyotitan, jugando a su alrededor, crece hasta los ${Math.round(BORRON_REAL.largoM.value * ESCALA_EMBLEMA)} m del adulto`, "ficcion", BORRON_REAL.adultoD.source),
];
/** B3: the pace of the blobfish's clock in the scene (~75 s a cycle). */
export const RELOJ_BORRON: readonly TramoReloj[] = [
  { hasta: ECL - 0.5, diasPorS: 1.5 },
  { hasta: ECL, diasPorS: 0.08 },
  { hasta: ECL + SALIR_D, diasPorS: 0.05 },
  { hasta: VIENTRE_BORRON.fin, diasPorS: 10 },
];
/** B3: the blobfish's nest on the trench floor (nuestro); O3: now its womb sphere floats over this spot (m). */
export const NIDO_BORRON = {
  x: BORRON_FONDO.x + 20,
  z: BORRON_FONDO.z + 105,
  /** The mound's radius (nuestro: ~15 cm across ×776). */
  r: 58,
  /** How many eggs are drawn (real: thousands, Drazen et al. 2003). */
  huevos: 1800,
  huevoM: BORRON_REAL.huevoM.value * ESCALA_EMBLEMA,
} as const;

/** The blobfish's larvae: how far they have risen and spread (`sube` 0–1), and the emblem's own one, its length. */
export function larvasBorron(k: number): { readonly sube: number; readonly hermanas: number; readonly largo: number } {
  if (k < ECL) return { sube: 0, hermanas: 0, largo: 0 };
  const sube = Math.min(1, (k - ECL) / 1);
  return { sube, hermanas: Math.max(0, 1 - Math.max(0, k - ECL - 1) / 2), largo: VIENTRE_BORRON.en(k).largo };
}
