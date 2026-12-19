import { fact } from "./sources";
import { FOSA, GUARDIAN_HADAL, sitiosFondo } from "./fondo-hadal";
import { escalaProtector } from "@modules/fauna/domain/protector";
import { ICHTHYOTITAN, LARGO_ICHTHYOTITAN_L } from "@modules/fauna/data/morfologia/guardianes";
import { baileDe, estadoDragon, froude, planRonda, puntosDragon, type Obstaculo, type RondaDragon } from "../domain/dragon";

/**
 * B4 (D163; Berón 2026-12-14 21:44: «cada sanctuary tendrá 2 partes… un emblema y un guardián en cada parte»): EL
 * GUARDIÁN DEL FONDO DE LA FOSA DEL 2, Ichthyotitan severnensis, el mayor reptil marino conocido (~25 m, Lomax et al.
 * 2024), a la talla de los protectores (D134). Ronda la cuenca del fondo (src/fondo-hadal.ts) muy por encima de sus
 * paredes, alrededor de todo lo que hay en ella (el emblema adulto, el volcán, las chimeneas, la compuerta): lo que
 * guarda. Nada con la cola (aletazos y deslizamientos) y descansa derivando más arriba. Que un ictiosaurio (respiraba
 * aire) viva a 7 434 m, licencia; su talla y que guarde, ficción. Docs: docs/design/emblemas-y-protectores.md.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const LOMAX = "Lomax et al. 2024, «A giant Late Triassic ichthyosaur from the UK and a reinterpretation of the Aust Cliff ‘dinosaurian’ bones», PLOS ONE 19(4): e0300289";

export const ICHTHYOTITAN_REAL = {
  largoM: fact(ICHTHYOTITAN.largo.valor * LARGO_ICHTHYOTITAN_L, "real", `${W("Ichthyotitan")}: 22–26 m; ${LOMAX}`, "nuestro: 25 m"),
  megalodonM: fact(18, "real", `${W("Otodus_megalodon")}: ~15–20 m (Shimada et al. 2021, Cooper et al. 2022)`),
  /** Cruise (m/s) of a big tail swimmer: the large whales cruise at ~1,5–2 m/s. */
  cruceroMs: fact(1.5, "real", "las ballenas grandes de crucero, ~1,5–2 m/s (Sato et al. 2007, «Stroke frequency, but not swimming speed, is related to body size in free-ranging seabirds, pinnipeds and cetaceans», Proc. R. Soc. B 274: 471–477)", "nuestro: 1,5 m/s para Ichthyotitan"),
  /** Strouhal St = f·A/U of tail swimmers: 0,2–0,4. */
  strouhal: fact(0.3, "real", "Taylor, Nudds y Thomas 2003, «Flying and swimming animals cruise at a Strouhal number tuned for high power efficiency», Nature 425: 707–711"),
  /** The tail's sweep (m, peak to peak): ~0,2 of its length, as in whales and dolphins. */
  batidaL: fact(0.2, "real", "Fish 1998, «Comparative kinematics and hydrodynamics of odontocete cetaceans», J. Exp. Biol. 201: 2867–2877 (la cola barre ~0,2 L)"),
  aguaFondo: fact("respiraba aire, como los cetáceos: no podría vivir a 7 434 m", "licencia", W("Ichthyosauria")),
} as const;

/** Its tail beat at its real size (Hz): f = St·U / A. */
export const COLETAZO_HZ = (ICHTHYOTITAN_REAL.strouhal.value * ICHTHYOTITAN_REAL.cruceroMs.value) / (ICHTHYOTITAN_REAL.batidaL.value * ICHTHYOTITAN_REAL.largoM.value);

export const ESCALA_ICHTHYOTITAN = escalaProtector(ICHTHYOTITAN_REAL.largoM.value);
const Lm = ICHTHYOTITAN.largo.valor * ESCALA_ICHTHYOTITAN;
export const TALLA_ICHTHYOTITAN = {
  largo: ICHTHYOTITAN_REAL.largoM.value * ESCALA_ICHTHYOTITAN,
  /** From flipper tip to flipper tip (its morphology: the chest and both front flippers). */
  envergadura: (0.13 + 2 * 0.17) * Lm,
  /** Its chest's width and depth (0,13 L and 0,15 L). */
  ancho: 0.13 * Lm,
  alto: 0.15 * Lm,
} as const;

/** Its round and its day (nuestro, B4). */
export const RONDA_ICHTHYOTITAN = {
  /** Its belly this far over the basin's walls (m of the scene). */
  sobreParedes: 150,
  subeDescanso: 150,
  margen: 200,
  azInicioDeg: 120,
  /** Burst-and-glide: so many beats, then a glide (Weihs 1974, «Energetic advantages of burst swimming of fish», J. Theor. Biol. 48: 215–229). */
  aletazos: 4,
  deslizaS: 25,
  rondaS: 600,
  descansoS: 240,
  transicionS: 60,
  descanso: 0.5,
  source: "nuestro (D163, B4): la ronda sobre la cuenca, su altura y su jornada; nadar a aletazos y deslizamientos, real (Weihs 1974)",
} as const;

/** What it rounds: every place of the basin (the blobfish, the volcano, the vents, the hatch…) and the basin's flat floor. */
export function obstaculosFondo(): Obstaculo[] {
  const out: Obstaculo[] = sitiosFondo()
    .filter((s) => s.id !== "guardian")
    .map((s) => ({ id: s.id, x: s.x, z: s.z, r: s.r }));
  out.push({ id: "cuenca", x: 0, z: 0, r: Math.hypot(FOSA.fondoHalfX, FOSA.fondoHalfZ) });
  return out;
}

/** Its round over the trench floor (B4), from what is there: if a place is added or moves, the round opens. */
export function rondaIchthyotitan(): RondaDragon {
  const R = RONDA_ICHTHYOTITAN;
  const F = froude(ESCALA_ICHTHYOTITAN);
  const v = ICHTHYOTITAN_REAL.cruceroMs.value * F.velocidad;
  return planRonda({
    centro: { x: 0, z: 0 },
    obstaculos: obstaculosFondo(),
    techo: FOSA.paredAlto + TALLA_ICHTHYOTITAN.alto / 2,
    sobreTecho: R.sobreParedes,
    subeDescanso: R.subeDescanso,
    margen: R.margen,
    largo: TALLA_ICHTHYOTITAN.largo,
    envergadura: TALLA_ICHTHYOTITAN.envergadura,
    ancho: TALLA_ICHTHYOTITAN.ancho,
    azInicio: (R.azInicioDeg * Math.PI) / 180,
    velocidad: v,
    velocidadDescanso: v * R.descanso,
    aleteoHz: COLETAZO_HZ * F.frecuencia,
    aleteoAmp: 0,
    diedro: 0,
    aletazos: R.aletazos,
    planeoS: R.deslizaS,
    rondaS: R.rondaS,
    descansoS: R.descansoS,
    transicionS: R.transicionS,
    alabeoMax: 0.1,
    // O2/O10: its guard, a dance (domain/dragon.ts BaileRonda): its waves only up (under it, the walls), 12 % of its
    // length, and its pace in bursts; no sweeps (round its small basin its young, in its wake, would fall too far behind).
    // O14 (Berón 21:07: «no parecía divertirse»): on its crests, a roll with its flippers tucked and, on the next, a bow.
    baile: baileDe(TALLA_ICHTHYOTITAN.largo, { alto: 0.12 * TALLA_ICHTHYOTITAN.largo, olaSolo: "arriba", fuera: 0, ondas: 8, giros: 0, crestas: { giro: true, reverencia: 0.12 } }),
    donde: "de la cuenca del fondo",
    descansa: "descansa: deriva despacio, más arriba, sin coletazos",
    verbos: { bate: "a coletazos", planea: "deslizándose" },
  });
}

/** Where one looks at it from (its place in the Mapa: fondo-hadal:guardian). */
export const ICHTHYOTITAN_SITIO = GUARDIAN_HADAL;

/** Lo que deja bajo su vientre el punto al que lleva el Mapa (m): cerca para tocarlo, sin meterse en él (nuestro). */
export const BAJO_VIENTRE_M = 12;

/**
 * Berón 2026-12-16 13:31 («no me puedo acercar a tocarlo»): el punto bajo su vientre, en el centro de su cuerpo, en el
 * segundo `t` de su ronda: a donde lleva el Mapa («El guardián») y desde donde se le toca.
 */
export function bajoElVientre(t: number, R: RondaDragon = rondaIchthyotitan()): { x: number; y: number; z: number } {
  const e = estadoDragon(R, t);
  return { x: e.en.x, y: e.en.y - TALLA_ICHTHYOTITAN.alto / 2 - BAJO_VIENTRE_M, z: e.en.z };
}

/** Lo que hay de (x, y, z) a su piel en el segundo `t` (m; ≤ 0 tocándolo): su tronco (del pecho a las caderas) como una fila de esferas. */
export function distanciaAlGuardian(t: number, p: { x: number; y: number; z: number }, R: RondaDragon = rondaIchthyotitan()): number {
  const e = estadoDragon(R, t);
  const r = TALLA_ICHTHYOTITAN.alto / 2;
  let d = Infinity;
  puntosDragon(R, e).forEach((q, i) => {
    if (i >= 2 && i <= 6) d = Math.min(d, Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) - r);
  });
  return d;
}
