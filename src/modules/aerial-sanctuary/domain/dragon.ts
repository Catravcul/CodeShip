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
  /** O2 (Berón 2026-12-16 17:37): its guard as a dance (`BaileRonda`); without it, the plain circle. */
  readonly baile?: BaileRonda;
}

/**
 * O2 (Berón 2026-12-16 17:37: «los guardianes son las criaturas hechiceras de más alto nivel… muy amigables y juguetonas…
 * sus guardias deberían ser como bailes, donde se mueven por el área… llenas de vivacidad»): ITS GUARD AS A DANCE
 * (nuestro). On its round it climbs and dives in waves (`alto` m, `ondas` a lap), sweeps outward and back (`fuera` m,
 * never inward: inside its circle stands what it guards) and now and then rolls right round (`giros` barrel rolls every
 * `giroS` s), fading in and out at its round's ends. Resting it only glides.
 */
export interface BaileRonda {
  readonly alto: number;
  readonly fuera: number;
  readonly ondas: number;
  readonly giros: number;
  readonly giroS: number;
  /**
   * O10 (Berón 2026-12-16 19:18: «el baile es mientras se mueven por el mapa rodeando al santuario, no es un baile
   * estático»): its pace changes as it goes, bursts and lulls (± `trote` of its speed, one each `troteS` s; under 1, so it
   * never stops nor turns back). Nuestro; 0 or none, an even pace.
   */
  readonly trote?: number;
  readonly troteS?: number;
  /**
   * O10: its waves only up from its round's height, or only down (the Ichthyotitan over its basin's walls, the
   * Quetzalcoatlus under the clouds): so they can be as high as there is room on that side. None, both ways.
   */
  readonly olaSolo?: "arriba" | "abajo";
  /**
   * O14 (Berón 2026-12-16 21:07: «no he visto que guardián baile, no parecía divertirse»; el perro que da vueltas y hace
   * la reverencia de juego): at play on its waves' crests (only with `olaSolo: "arriba"`, where there is room under it).
   * On every other crest a whole roll round its axis with its flippers tucked to its sides (`giro`); on the others, just
   * past the crest, a bow: its head down and its tail up by `reverencia` rad, then on. Nuestro.
   */
  readonly crestas?: { readonly giro: boolean; readonly reverencia: number };
}

/**
 * A dance in proportion to a guardian of `largo` m (nuestro): waves of 8 % of its length, sweeps out of 15 %, a roll a
 * minute and (O10) its pace ± 35 % every 20 s; or as `mas` says where its place is tighter.
 */
export const baileDe = (largo: number, mas: Partial<BaileRonda> = {}): BaileRonda => ({ alto: 0.08 * largo, fuera: 0.15 * largo, ondas: 3, giros: 1, giroS: 60, trote: 0.35, troteS: 20, ...mas });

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
  readonly baile?: BaileRonda;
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
  /** O14: its pitch (rad, + nose up; its play bow) and how far its wings or flippers are tucked to its sides (0–1, rolling). */
  readonly cabeceo: number;
  readonly pliegue: number;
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
  // O2/O10: its dance (`BaileRonda`), only on its round and fading in and out at its ends.
  const B = r.baile;
  const w = B && fase === "ronda" ? Math.min(suave(u / r.transicionS), suave((r.rondaS - u) / r.transicionS)) : 0;
  // O10: its bursts and lulls (`trote`): ahead of and behind its even pace, so much a while.
  const TS = B?.troteS ?? 20;
  const adelanta = B?.trote ? (w * B.trote * r.velocidad * TS * Math.sin((2 * Math.PI * u) / TS)) / (2 * Math.PI) : 0;
  // (Before its clock's start too: it was already on its round, so its line can be followed back from any time.)
  const az = r.azInicio + (recorrido(r, t) + adelanta) / r.radio;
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
  const n2 = (B?.ondas ?? 0) + 1;
  const dr = B ? (w * B.fuera * (1 - Math.cos(n2 * az))) / 2 : 0;
  const ddr = B ? (w * B.fuera * n2 * Math.sin(n2 * az)) / 2 : 0;
  const R = r.radio + dr;
  const tx = ddr * c - R * s;
  const tz = ddr * s + R * c;
  const th = Math.hypot(tx, tz) || 1;
  const rumbo = { x: tx / th, z: tz / th };
  const dy = !B ? 0 : B.olaSolo ? (B.olaSolo === "arriba" ? 1 : -1) * w * B.alto * (1 - Math.cos(B.ondas * az)) / 2 : w * B.alto * Math.sin(B.ondas * az);
  const kg = B ? ((u % B.giroS) + B.giroS) % B.giroS : 0;
  const rueda = B ? w * 2 * Math.PI * B.giros * suave(kg / (0.15 * B.giroS)) : 0;
  // O14: at play on its crests: a roll with its flippers tucked, or a bow (`BaileRonda.crestas`).
  let cabeceo = 0;
  let pliegue = 0;
  let rodar = 0;
  const J = B?.crestas;
  if (B && J && B.olaSolo === "arriba" && w > 0) {
    const fase = B.ondas * az;
    const k = Math.floor(fase / (2 * Math.PI));
    const phi = fase - k * 2 * Math.PI;
    if ((((k % 2) + 2) % 2) === 0) {
      const win = (phi - Math.PI / 2) / Math.PI;
      if (J.giro && win > 0 && win < 1) {
        pliegue = Math.min(1, 3 * Math.sin(Math.PI * win));
        // (Whole, never part of one: half a roll left over would hang a flipper down. Its flippers tucked, it fits even
        // at its round's height, so it may roll while its waves fade in and out.)
        rodar = 2 * Math.PI * suave(win);
      }
    } else {
      const win = (phi - Math.PI) / Math.PI;
      if (win > 0 && win < 1) cabeceo = -w * J.reverencia * Math.sin(Math.PI * win) ** 2;
    }
  }
  const alabeo = Math.min(r.alabeoMax, Math.atan((v * v) / (G * r.radio))) + rueda + rodar;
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
    en: { x: r.centro.x + R * c, y: r.altura + (r.alturaDescanso - r.altura) * sube + ola + dy, z: r.centro.z + R * s },
    rumbo,
    fuera: { x: rumbo.z, z: -rumbo.x },
    alabeo,
    cabeceo,
    pliegue,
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
  const cp = Math.cos(e.cabeceo);
  const sp = Math.sin(e.cabeceo);
  for (let i = 0; i <= 12; i++) {
    const a = r.largo * (delante - i / 12);
    out.push({ x: e.en.x + e.rumbo.x * a * cp, y: e.en.y + a * sp, z: e.en.z + e.rumbo.z * a * cp });
  }
  // (Tucked to its sides, a flipper reaches a fifth of its span: O14.)
  const B = (r.envergadura / 2) * (1 - 0.8 * e.pliegue);
  for (const [lado, ang] of [[1, e.alas + e.alabeo], [-1, e.alas - e.alabeo]] as const) {
    const h = B * Math.cos(ang);
    out.push({ x: e.en.x + lado * e.fuera.x * h, y: e.en.y + B * Math.sin(ang), z: e.en.z + lado * e.fuera.z * h });
  }
  return out;
}

/**
 * Berón 2026-12-18 (the ice dragon, «idéntico a la foto»): A PERCH for its rest instead of gliding asleep. How far it
 * has come down to it at time `t` (0: on its round, 1: sitting): it glides down over `bajaS` s from the rest's start
 * and goes back up over the last `bajaS` s, eased, so its round goes on from where it left it.
 */
export function pesoPosado(r: RondaDragon, t: number, bajaS: number): number {
  const dia = r.rondaS + r.descansoS;
  const u = ((t % dia) + dia) % dia;
  if (u < r.rondaS) return 0;
  const d = u - r.rondaS;
  const b = Math.min(bajaS, r.descansoS / 2);
  return Math.min(suave(d / b), suave((r.descansoS - d) / b));
}

/** From the angle `a` to `b` (rad) by the short way, `w` of it (0–1). */
export const mezclaAngulo = (a: number, b: number, w: number): number => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * w;

/**
 * DOWN TO ITS PERCH AND BACK, ALONG ITS CIRCLE (2026-12-26: straight there, it crossed what it goes round: the
 * ventisca and the tree-buildings under it). Where it is at time `t` on its way to `posada` (its wings' roots, sitting)
 * and which way it heads (yaw, rad): always forwards, on to the perch coming down and on from it going up; `w`, `pesoPosado`.
 */
export function haciaPosadero(r: RondaDragon, t: number, posada: P3 & { readonly mira: number }, bajaS: number): { readonly w: number; readonly en: P3; readonly mira: number } {
  const e = estadoDragon(r, t);
  const w = pesoPosado(r, t, bajaS);
  const az = (q: number) => r.azInicio + recorrido(r, q) / r.radio;
  if (w <= 0) return { w: 0, en: e.en, mira: Math.atan2(e.rumbo.x, e.rumbo.z) };
  const dia = r.rondaS + r.descansoS;
  const b = Math.min(bajaS, r.descansoS / 2);
  const d0 = Math.floor(t / dia) * dia;
  const baja = t - d0 < r.rondaS + r.descansoS / 2;
  const medio = az(d0 + (baja ? r.rondaS + b / 2 : dia - b / 2));
  const suyo = Math.atan2(posada.z - r.centro.z, posada.x - r.centro.x);
  const vueltas = (medio - suyo) / (2 * Math.PI);
  const llega = suyo + 2 * Math.PI * (baja ? Math.ceil(vueltas) : Math.floor(vueltas));
  const a = az(t) + (llega - az(t)) * w;
  const R0 = Math.hypot(e.en.x - r.centro.x, e.en.z - r.centro.z);
  const R = R0 + (Math.hypot(posada.x - r.centro.x, posada.z - r.centro.z) - R0) * w;
  const en = { x: r.centro.x + R * Math.cos(a), y: e.en.y + (posada.y - e.en.y) * w, z: r.centro.z + R * Math.sin(a) };
  return { w, en, mira: mezclaAngulo(Math.atan2(-Math.sin(a), Math.cos(a)), posada.mira, w) };
}
