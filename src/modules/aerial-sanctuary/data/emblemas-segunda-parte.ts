import { fact } from "./sources";
import { LLEGADA } from "./reino-nubes";
import type { FichaBuilder } from "./dragon";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import type { VientreEmblema } from "@modules/fauna/domain/vientre";
import { PALOMA_BRAVIA, PEZ_BORRON } from "@modules/fauna/data/morfologia/guardianes";

/**
 * B1 y B3 (D163; Berón 2026-12-14 21:44: «cada sanctuary tendrá 2 partes… un emblema y un guardián en cada parte»): LOS
 * EMBLEMAS DE LA SEGUNDA PARTE. A la escala de los emblemas (×776, `ESCALA_EMBLEMA`) y con su vientre (D145: dentro solo
 * lo prenatal; al nacer sale y crece fuera), pura y probada en `fauna/domain/vientres.test.ts`.
 * - La isla del 3: la paloma bravía (Columba livia), la primera ave domesticada. El adulto, posado en la isla.
 * - El fondo de la fosa del 2: el pez borrón (Psychrolutes marcidus). El adulto, sobre el sedimento de la cuenca.
 * Los vientres de la segunda parte (dónde se ven sus fases en la escena) están por dibujar: nuestro, propuesto a Berón,
 * el nido de una cornisa de la isla y el nido del fondo (como los de su pariente Psychrolutes phrictus).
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
  vientre: "el nido de una cornisa de la isla (nuestro, por dibujar)",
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
  vientre: "el nido del fondo de la fosa (nuestro, por dibujar)",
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
      `Posada en la orilla, ladera abajo de la llegada de la isla. El animal, real; su talla, ficción`,
    reality: "ficcion",
    centre: { x: p.x, y: p.y + 4, z: p.z },
    half: { x: 40, y: 4, z: 40 },
    point: p.id,
    floorY: p.y,
  });
}
