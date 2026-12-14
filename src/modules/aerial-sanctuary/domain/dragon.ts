/**
 * THE DRAGON, PROTECTOR OF SANCTUARY 3 (D134, D135, T104; Berón 2026-12-14: «primero crear un dragón realista y su
 * migración a drones se vuelve fase 2»; docs/design/dragon.md). Pure: its biomechanics (wing loading, the slowest speed
 * it can fly, its wingbeat), the rule that grows it to the protectors' size and keeps it moving as a giant would (Froude),
 * its round clear of everything in the kingdom and what it is doing at each moment (round, flap-gliding, rest).
 */

export interface P3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** Standard gravity and the sea-level air of the ISA (m/s², kg/m³). */
export const G = 9.80665;
export const RHO_MAR = 1.225;

/** A wing's area (m²) from its span `b` (m) and its aspect ratio (span² / area). */
export const areaAlar = (b: number, aspecto: number): number => (b * b) / aspecto;
/** Wing loading (N/m²): its weight over its wing area. */
export const cargaAlar = (masaKg: number, area: number, g = G): number => (masaKg * g) / area;
/** The slowest it can fly level (m/s): lift at its highest coefficient equals its weight. */
export const velocidadMinima = (carga: number, rho = RHO_MAR, clMax = 1.6): number => Math.sqrt((2 * carga) / (rho * clMax));

/**
 * Its wingbeat frequency in cruising flight (Hz), by Pennycuick's allometry for flying vertebrates (Pennycuick 1996,
 * J. Exp. Biol. 199: 1613–1618; 2008, «Modelling the Flying Bird»): f = m^(3/8) g^(1/2) b^(−23/24) S^(−1/3) ρ^(−3/8).
 */
export const aleteoPennycuick = (masaKg: number, b: number, area: number, rho = RHO_MAR, g = G): number =>
  masaKg ** (3 / 8) * Math.sqrt(g) * b ** (-23 / 24) * area ** (-1 / 3) * rho ** (-3 / 8);

/**
 * Dynamic similarity (Froude): a body `k` times bigger that moves «as a giant would» keeps v²/(g·L), so its speeds go
 * as √k and its frequencies (wingbeats) as 1/√k. That is how a 3,6 km dragon is drawn moving from the real one's numbers.
 */
export const froude = (k: number): { readonly velocidad: number; readonly frecuencia: number } => ({ velocidad: Math.sqrt(k), frecuencia: 1 / Math.sqrt(k) });

/** Something in the kingdom it must not touch, as a vertical cylinder on the plan (its columns go down to the dark). */
export interface Obstaculo {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly r: number;
}

/** How far from the middle `c` the farthest thing of the kingdom reaches (m, on the plan). */
export function radioOcupado(c: { readonly x: number; readonly z: number }, obs: readonly Obstaculo[]): { readonly r: number; readonly id: string } {
  let best = { r: 0, id: "" };
  for (const o of obs) {
    const r = Math.hypot(o.x - c.x, o.z - c.z) + o.r;
    if (r > best.r) best = { r, id: o.id };
  }
  return best;
}

/** Its round: what it flies and how, in the scene's metres and seconds. */
export interface RondaDragon {
  readonly centro: { readonly x: number; readonly z: number };
  /** The circle its body flies (m from the middle), clear of everything by its half span and the margin. */
  readonly radio: number;
  /** What it keeps clear: the farthest thing's reach and which one it is. */
  readonly ocupado: { readonly r: number; readonly id: string };
  readonly margen: number;
  /** Its body's height on the round and resting, m of the scene. */
  readonly altura: number;
  readonly alturaDescanso: number;
  /** Its size in the scene: head to tail, wingtip to wingtip, the body's width (m). */
  readonly largo: number;
  readonly envergadura: number;
  readonly ancho: number;
  /** Where its round starts (rad, on the plan from +x towards +z). */
  readonly azInicio: number;
  /** Its speeds (m/s) and wingbeat (Hz), already at its scale (Froude). */
  readonly velocidad: number;
  readonly velocidadDescanso: number;
  readonly aleteoHz: number;
  /** The beat's half amplitude and the gliding dihedral (rad). */
  readonly aleteoAmp: number;
  readonly diedro: number;
  /** Flap-gliding: so many beats, then a glide of `planeoS` s. */
  readonly aletazos: number;
  readonly planeoS: number;
  /** Its day: the round, then the rest (s), and how long it takes to climb or come down between them. */
  readonly rondaS: number;
  readonly descansoS: number;
  readonly transicionS: number;
  /** The most it banks in its turn (rad). */
  readonly alabeoMax: number;
  /** What it goes round, as its label says it («del reino»; D143, on the island: «de las columnas de los molinos»). */
  readonly donde: string;
  /** What its label says resting (B2, B4: the dragon and the pterosaur glide asleep like the frigatebird; a swimmer cruises slowly). */
  readonly descansa: string;
  /** What it does beating and coasting (default: «batiendo las alas», «planeando»; a swimmer, its own). */
  readonly verbos: { readonly bate: string; readonly planea: string };
}

export const DESCANSA_VOLANDO = "descansa: planea dormido en lo alto, como la fragata";

export interface PlanRonda {
  readonly centro: { readonly x: number; readonly z: number };
  readonly obstaculos: readonly Obstaculo[];
  /** The highest thing of the kingdom (m of the scene): it flies this much over it. */
  readonly techo: number;
  readonly sobreTecho: number;
  readonly subeDescanso: number;
  readonly margen: number;
  readonly largo: number;
  readonly envergadura: number;
  readonly ancho: number;
  readonly azInicio: number;
  readonly velocidad: number;
  readonly velocidadDescanso: number;
  readonly aleteoHz: number;
  readonly aleteoAmp: number;
  readonly diedro: number;
  readonly aletazos: number;
  readonly planeoS: number;
  readonly rondaS: number;
  readonly descansoS: number;
  readonly transicionS: number;
  readonly alabeoMax: number;
  /** What it goes round (default «del reino»). */
  readonly donde?: string;
  /** What its label says resting (default: it glides asleep, like the frigatebird). */
  readonly descansa?: string;
  readonly verbos?: { readonly bate: string; readonly planea: string };
}

/**
 * Its round from what is in the kingdom (computed, never by hand: if a building grows or moves, the round opens): the
 * circle is the farthest thing's reach plus half its span (the inner wing, level, is the closest part), half its body
 * and the margin.
 */
export function planRonda(p: PlanRonda): RondaDragon {
  const ocupado = radioOcupado(p.centro, p.obstaculos);
  const radio = ocupado.r + p.envergadura / 2 + p.ancho / 2 + p.margen;
  const altura = p.techo + p.sobreTecho;
  const { obstaculos: _o, techo: _t, sobreTecho: _s, subeDescanso, ...resto } = p;
  return { ...resto, donde: p.donde ?? "del reino", descansa: p.descansa ?? DESCANSA_VOLANDO, verbos: p.verbos ?? { bate: "batiendo las alas", planea: "planeando" }, radio, ocupado, altura, alturaDescanso: altura + subeDescanso };
}

export type FaseDragon = "ronda" | "descanso";

export interface EstadoDragon {
  readonly fase: FaseDragon;
  /** Flapping now (false: gliding). */
  readonly aleteando: boolean;
  /** Its body's middle (the wings' roots), m of the scene. */
  readonly en: P3;
  /** Where it goes (unit, on the plan) and the outward side (its right: it turns round the middle anticlockwise). */
  readonly rumbo: { readonly x: number; readonly z: number };
  readonly fuera: { readonly x: number; readonly z: number };
  /** Its bank (rad, the inner wing down) and its wings' elevation over the body (rad, + up). */
  readonly alabeo: number;
  readonly alas: number;
  /** The angle on its circle (rad). */
  readonly az: number;
  /** Seconds left of this phase. */
  readonly quedaS: number;
  readonly label: string;
}

const suave = (k: number): number => {
  const q = Math.max(0, Math.min(1, k));
  return q * q * (3 - 2 * q);
};

/** Distance flown along its circle by time `t` (s): the round at its speed, the rest at the slower one. */
function recorrido(r: RondaDragon, t: number): number {
  const dia = r.rondaS + r.descansoS;
  const n = Math.floor(t / dia);
  const u = t - n * dia;
  const porDia = r.velocidad * r.rondaS + r.velocidadDescanso * r.descansoS;
  return n * porDia + (u < r.rondaS ? r.velocidad * u : r.velocidad * r.rondaS + r.velocidadDescanso * (u - r.rondaS));
}

/** What it does at time `t` (s of the scene's clock): where it is, how it holds its wings and what the label says. */
export function estadoDragon(r: RondaDragon, t: number): EstadoDragon {
  const dia = r.rondaS + r.descansoS;
  const u = ((t % dia) + dia) % dia;
  const fase: FaseDragon = u < r.rondaS ? "ronda" : "descanso";
  const az = r.azInicio + recorrido(r, Math.max(0, t)) / r.radio;
  const c = Math.cos(az);
  const s = Math.sin(az);
  // Up to the rest's height and back down, smoothly, inside the rest's first and last moments.
  const d = u - r.rondaS;
  const sube = fase === "descanso" ? Math.min(suave(d / r.transicionS), suave((r.descansoS - d) / r.transicionS)) : 0;
  // Flap-gliding on the round: so many beats (each from level to level), then the glide; resting, it only glides.
  const batida = r.aletazos / r.aleteoHz;
  const ciclo = batida + r.planeoS;
  const k = u % ciclo;
  const aleteando = fase === "ronda" && k < batida;
  const alas = r.diedro + (aleteando ? r.aleteoAmp * Math.sin(2 * Math.PI * r.aleteoHz * k) : 0);
  // A gentle rise while it beats and sink while it glides (nuestro), a few tens of metres.
  const ola = fase === "ronda" ? 0.02 * r.ancho * Math.sin((2 * Math.PI * u) / ciclo) : 0;
  const v = fase === "ronda" ? r.velocidad : r.velocidadDescanso;
  const alabeo = Math.min(r.alabeoMax, Math.atan((v * v) / (G * r.radio)));
  const quedaS = fase === "ronda" ? r.rondaS - u : dia - u;
  const label =
    fase === "descanso"
      ? r.descansa
      : aleteando
        ? `de ronda alrededor ${r.donde}, ${r.verbos.bate}`
        : `de ronda alrededor ${r.donde}, ${r.verbos.planea}`;
  return {
    fase,
    aleteando,
    en: { x: r.centro.x + r.radio * c, y: r.altura + (r.alturaDescanso - r.altura) * sube + ola, z: r.centro.z + r.radio * s },
    rumbo: { x: -s, z: c },
    fuera: { x: c, z: s },
    alabeo,
    alas,
    az,
    quedaS,
    label,
  };
}

/**
 * Points of its body at state `e` (the tests check every one is clear): along its axis from the snout to the tail's tip
 * (`delante` of it ahead of the wings' roots, the rest behind) and both wingtips, with the bank and the beat. The outer
 * wing rises with the bank; the inner one comes down and in, at most half the span.
 */
export function puntosDragon(r: RondaDragon, e: EstadoDragon, delante = 0.35): P3[] {
  const out: P3[] = [];
  for (let i = 0; i <= 12; i++) {
    const a = r.largo * (delante - i / 12);
    out.push({ x: e.en.x + e.rumbo.x * a, y: e.en.y, z: e.en.z + e.rumbo.z * a });
  }
  const B = r.envergadura / 2;
  for (const [lado, ang] of [[1, e.alas + e.alabeo], [-1, e.alas - e.alabeo]] as const) {
    const h = B * Math.cos(ang);
    out.push({ x: e.en.x + lado * e.fuera.x * h, y: e.en.y + B * Math.sin(ang), z: e.en.z + lado * e.fuera.z * h });
  }
  return out;
}
