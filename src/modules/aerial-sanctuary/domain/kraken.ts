/**
 * THE PROTECTOR OF SANCTUARY 2: THE KRAKEN (D129, D130, T101; Berón 2026-12-12: «el protector puede también ser una
 * criatura ficticia»; docs/design/emblemas-y-protectores.md). Ficción: the sea monster of the Norse sagas; its body is
 * the real colossal squid's, *Mesonychoteuthis hamiltoni*, of the Southern Ocean (the ship lies under the South Sandwich
 * trench, D65): the heaviest invertebrate known (495 kg, the 2007 specimen: mantle 2,5 m, ~4,2 m in all), the largest
 * eyes of any animal (27–30 cm, up to 40), and hooks on its arms and tentacles, swivelling or three-pointed, the only
 * squid of its family with them; a slow ambush hunter that may need only ~30 g of prey a day (Wikipedia, Colossal
 * squid; Rosa y Seibel 2010). Hunted by sperm whales and sleeper sharks.
 *
 * Its role, as the anaconda's in the 1 (sanctuary-one/domain/anaconda.ts): the guardian of the emblem's cradle, at the
 * scale of that cradle (`escalaKraken`: the crown of its arms as wide as the black hole's shadow, as the anaconda's head
 * is as wide as the octopus'); never inside it (the rule of the 1: one tenant at a time). While a horseshoe crab grows
 * in the black hole it circles it; with the black hole empty it patrols the ship's water by day and lies in ambush by
 * night, still, against the lower wall. Pure.
 */
export const FUENTES_KRAKEN = {
  wiki: "Wikipedia, Colossal squid, https://en.wikipedia.org/wiki/Colossal_squid",
  kraken: "Wikipedia, Kraken, https://en.wikipedia.org/wiki/Kraken",
  rosa: "Rosa y Seibel 2010, Journal of the Marine Biological Association of the UK 90: 1375–1378 (su metabolismo lento: ~30 g de presa al día)",
} as const;

/** Its body (real, the colossal squid's: Wikipedia, Colossal squid). */
export const KRAKEN_REAL = {
  latin: "Mesonychoteuthis hamiltoni",
  /** Mantle and total length of the 2007 specimen, m; the estimates with the tentacles stretched, up to ~10 m. */
  manto: 2.5,
  total: 4.2,
  totalEstimado: 10,
  /** Its eye, m (27–30 cm; the largest collected, 40 cm): the largest of any documented animal. */
  ojo: 0.27,
  ojoMax: 0.4,
  /** The heaviest invertebrate known, kg (the 2007 specimen; estimates from beaks, 600–700). */
  masa: 495,
  ganchos: "ganchos en los brazos y los tentáculos, giratorios o de tres puntas: el único de su familia (Cranchiidae) con ellos",
  hondo: "los adultos, sobre todo entre 200 y 4 000 m; los jóvenes, cerca de la superficie (0–500 m)",
  caza: "un cazador lento que espera al acecho; su metabolismo es tan lento que un adulto de 500 kg necesitaría solo ~30 g de presa al día",
  enemigos: "el cachalote y el tiburón dormilón del sur",
  source: `${FUENTES_KRAKEN.wiki}; ${FUENTES_KRAKEN.rosa}`,
} as const;

/**
 * Its crown of arms across, real m (supuesto, ours: the eight arms ~1 m each from the head, from the photos of the 2007
 * specimen; the two tentacles, longer, apart).
 */
export const CORONA_REAL = 2;
/** Its scale (ficción, as the anaconda's): its crown of arms as wide as the black hole's shadow (`sombra`, its radius). */
export const escalaKraken = (sombra: number): number => (2 * sombra) / CORONA_REAL;

export type TareaKraken = "guarda" | "ronda" | "acecha";
export interface TramoKraken {
  readonly que: TareaKraken;
  readonly label: string;
}
/** Its hours (ours): by day it patrols, by night it waits in ambush (the real one: a slow ambush hunter, in the dark). */
export const NOCHE_KRAKEN = { desde: 20, hasta: 6 } as const;

/** What it does at `hour`, with or without a horseshoe crab growing in the black hole (`cuna`). */
export function tramoKraken(hour: number, cuna: boolean): TramoKraken {
  if (cuna) return { que: "guarda", label: "Guarda la cuna del emblema: ronda despacio el agujero negro, sin entrar, mientras dentro crece un cangrejo herradura" };
  const h = ((hour % 24) + 24) % 24;
  if (h >= NOCHE_KRAKEN.desde || h < NOCHE_KRAKEN.hasta) return { que: "acecha", label: "De noche, al acecho: quieto contra la pared de abajo, con los ojos abiertos y los brazos recogidos (caza esperando, como el calamar colosal)" };
  return { que: "ronda", label: "Ronda el agua de la nave, despacio, alrededor de los pisos" };
}

export interface Ronda {
  readonly c: { readonly x: number; readonly y: number; readonly z: number };
  readonly r: number;
}
/** Swimming speed, m/s in the scene (ours: slow, as a body length every ~40 s). */
export const VEL_KRAKEN = 8;

/** On a ring at `t` s (one way round, from `a0`): where its middle is and where it heads (yaw, from +z towards +x). */
export function enRonda(R: Ronda, t: number, a0 = 0, vel = VEL_KRAKEN): { x: number; y: number; z: number; yaw: number } {
  const a = a0 + (vel * t) / R.r;
  // Going round anticlockwise seen from above: its heading, the ring's tangent.
  return { x: R.c.x + Math.cos(a) * R.r, y: R.c.y, z: R.c.z + Math.sin(a) * R.r, yaw: Math.atan2(-Math.sin(a), Math.cos(a)) };
}
