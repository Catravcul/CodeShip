import type { Fact } from "@modules/aerial-sanctuary/data/sources";
import { baileDe, estadoDragon, froude, planRonda, type EstadoDragon, type Obstaculo, type RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { escalaProtector } from "@modules/fauna/domain/protector";
import type { Bola, CosaGuardada, Guardia } from "@modules/fauna/domain/guardia";
import type { FaseRango, LugarVientre, TramoReloj, VientreEmblema } from "@modules/fauna/domain/vientre";
import type { Caza } from "@modules/fauna/domain/caza";
import type { TratoHumano } from "@modules/fauna/domain/ataque-humano";
import type { Reality } from "@core/reality";
import { SABANA_SERENGETI } from "./sabana-serengeti";

/**
 * LA SEGUNDA ÁREA DEL 1 COMO DATOS (D163; K5 la hizo tundra de Wrangel; K7, Berón 2026-12-15 22:47: «un área más
 * representativa de la tierra, quizás la sabana africana? O la selva amazónica? O la India?»). Todo lo que la escena
 * aparte (`src/s1-segunda-area.ts`), el Mapa del 1, «Personajes», las guardas y los catálogos saben de ella sale de un
 * `BiomaS1`: su terreno, sus aguas, sus rocas y sus árboles, sus sitios, su fauna (y su migración, si la tiene), los
 * tratos de sus animales con ella, su protector (un gigante de cuatro patas que ronda alrededor de todo lo que hay) y su
 * emblema (su vientre, sus fases). **Cambiar de bioma** (la selva amazónica, la India) es escribir otro archivo de datos
 * como `sabana-serengeti.ts` y cambiar `AREA2_S1` aquí: la escena y las guardas leen lo que haya.
 */

export interface P2 {
  readonly x: number;
  readonly z: number;
}

export interface SitioArea {
  readonly id: string;
  readonly nombre: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  /** Its radius on the plan (m): what the protector rounds, if it is inside its round. */
  readonly r: number;
  /** Inside the protector's round (it guards it) or outside it. */
  readonly guardado: boolean;
  /** Moves: «migracion» (the herd) or the protector (any other id); the Mapa follows it; never an obstacle. */
  readonly movil?: boolean;
  readonly reality: Reality;
  readonly source: string;
}

/** A species of the area's base fauna (its id in the morphology library), drawn at `BiomaS1.fuera` its real size. */
export interface FaunaArea {
  readonly id: string;
  /** Where it lives (a site's id); `migracion` follows the migration's way instead. */
  readonly sitio: string;
  readonly n: number;
  /** Its real length (m: its morphology's). */
  readonly realM: number;
  /** In the water (it keeps to the river or the pool) or on land. */
  readonly agua?: boolean;
  /** It goes with the migration. */
  readonly migra?: boolean;
  readonly source: string;
}

/** Water: a river (a polyline and its breadth) or a pool (a circle). */
export type AguaArea =
  | { readonly tipo: "rio"; readonly id: string; readonly nombre: string; readonly puntos: readonly P2[]; readonly ancho: number; readonly reality: Reality; readonly source: string }
  | { readonly tipo: "charca"; readonly id: string; readonly nombre: string; readonly x: number; readonly z: number; readonly r: number; readonly reality: Reality; readonly source: string };

/** A rock outcrop (a kopje): a heap of rounded boulders. */
export interface RocaArea {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly r: number;
  readonly alto: number;
  readonly color: number;
}

/** A tree (drawn at `BiomaS1.fuera` its size): its trunk and its crown (flat, an umbrella, or round). */
export interface ArbolArea {
  readonly x: number;
  readonly z: number;
  /** Real height and crown radius (m). */
  readonly alto: number;
  readonly copa: number;
  readonly forma: "parasol" | "redonda";
  readonly color: number;
}

/** The migration: herds going round a closed way, a year in `vueltaS` (its seasons, by the way's points). */
export interface Migracion {
  readonly camino: readonly (P2 & { readonly mes: string })[];
  readonly vueltaS: number;
  /** How wide the herd spreads (m) and how much of the way it fills (0–1). */
  readonly ancho: number;
  readonly largo: number;
  readonly reality: Reality;
  readonly source: string;
}

/** The real measures of the protector (a giant on four legs). */
export interface GiganteReal {
  readonly largoM: Fact;
  readonly alzadaM: Fact;
  /** Its body's breadth (share of its length). */
  readonly anchoL: Fact;
  readonly pasoMs: Fact;
  readonly paceMs: Fact;
  readonly zancadaM: Fact;
  /**
   * Its walk's clock, sped up (licencia; B8, Berón 2026-12-16: «no lo he visto moverse»): at the giants' size, time
   * scaled by Froude a stride takes ~35 s; this many times faster it is seen walking.
   */
  readonly tiempoX?: Fact;
}

export interface Personaje2 {
  readonly id: string;
  readonly nombre: string;
  /** Its figure in the morphology library (fauna/data/morfologia: figuraDeEspecie). */
  readonly especie: string;
}

/** A phase of the emblem the scene shows. */
export interface FaseEmblema2 extends FaseRango {
  readonly nombre: string;
  readonly lugar: LugarVientre;
  readonly que: string;
  readonly reality: Reality;
  readonly source: string;
}

export interface BiomaS1 {
  /** Its id (the loading cover's area, the catalogue's `s1-<id>`, the scene's names). */
  readonly id: string;
  readonly nombre: string;
  /** The Mapa's chip and «en la …» for the lines. */
  readonly chip: string;
  readonly en: string;
  readonly half: number;
  readonly aguaY: number;
  readonly altura: (x: number, z: number) => number;
  /** The ground's colour at a point (0–1 rgb). */
  readonly color: (x: number, z: number, y: number) => readonly [number, number, number];
  readonly cielo: { readonly fondo: number; readonly niebla: number; readonly nieblaDe: number; readonly nieblaA: number; readonly cielo: number; readonly suelo: number; readonly sol: number };
  readonly aguaColor: number;
  readonly aguas: readonly AguaArea[];
  readonly rocas: readonly RocaArea[];
  readonly arboles: () => readonly ArbolArea[];
  readonly sitios: () => SitioArea[];
  /** Where she arrives (a site's id). */
  readonly llegada: string;
  readonly fauna: readonly FaunaArea[];
  /** The base fauna and flora's draw scale (reglas.md §6.3: at least ×2). */
  readonly fuera: number;
  readonly migracion?: Migracion;
  readonly tratos: Readonly<Record<string, TratoHumano>>;
  /** 2026-12-16: how its predators hunt the other animals (fauna/domain/caza.ts), by species. */
  readonly caza?: Readonly<Record<string, Caza>>;
  /** «un león»: for the warnings. */
  readonly nombres: Readonly<Record<string, string>>;
  readonly protector: {
    readonly personaje: Personaje2;
    readonly real: GiganteReal;
    readonly ronda: { readonly margen: number; readonly azInicioDeg: number; readonly rondaS: number; readonly descansoS: number; readonly transicionS: number; readonly source: string };
    /** Its guard, in words, and its rest. */
    readonly guarda: string;
    readonly descansa: string;
  };
  readonly emblema: {
    readonly personaje: Personaje2;
    readonly largoM: Fact;
    readonly criaM: Fact;
    readonly vientre: VientreEmblema;
    readonly fases: readonly FaseEmblema2[];
    readonly reloj: readonly TramoReloj[];
    /** The clock's k at birth: the scene holds it there until the protector is by the womb (K2). */
    readonly naceK: number;
    /** Its womb in the scene (a burrow, a nest): a mound with its mouth turned to `bocaRad` (on the plan, from +z towards +x). */
    readonly nido: { readonly x: number; readonly z: number; readonly r: number; readonly alto: number; readonly bocaRad: number; readonly color: number; readonly source: string };
  };
  /** What the corner says on arriving. */
  readonly bienvenida: string;
  /** Every fact of the area (the common test checks each has its source and label). */
  readonly datos: Readonly<Record<string, Fact<unknown>>>;
}

/** THE 1'S SECOND AREA NOW (K7: the Serengeti, ours, proposed to Berón). */
export const AREA2_S1: BiomaS1 = SABANA_SERENGETI;

// ── El protector: un gigante de cuatro patas que ronda alrededor de todo (as K5's mammoth) ─────────────────────────────

export const escalaGigante = (B: BiomaS1): number => escalaProtector(B.protector.real.largoM.value);

/** Its size in the scene (m): head to rump, breadth, its height at the withers and its trunk's middle over the ground. */
export function tallaGigante(B: BiomaS1) {
  const E = escalaGigante(B);
  const R = B.protector.real;
  const L = R.largoM.value * E;
  const alzada = R.alzadaM.value * E;
  return {
    largo: L,
    ancho: R.anchoL.value * L,
    alzada,
    centroY: 0.7 * alzada,
    /** The feet: ahead and behind its middle, and out to each side (L; ours, from its morphology). */
    pies: { delante: 0.22, detras: 0.18, lado: 0.12, r: 0.045 },
    /** Its head's front (the trunk's tip, the tusks): ahead of its middle and over the ground (L). */
    trompa: { delante: 0.55, alto: 0.05 },
  } as const;
}

const fijos = (B: BiomaS1, guardado: boolean): SitioArea[] => B.sitios().filter((s) => s.guardado === guardado && !s.movil);
/** What it rounds: the places inside its round (the womb the farthest). */
export const obstaculosArea = (B: BiomaS1): Obstaculo[] => fijos(B, true).map((s) => ({ id: s.id, x: s.x, z: s.z, r: s.r }));

/** Its round (a circle round everything inside, at ground level): if a place is added or moves, the round opens. */
export function rondaGigante(B: BiomaS1): RondaDragon {
  const R = B.protector.ronda;
  const T = tallaGigante(B);
  const G = B.protector.real;
  const F = froude(escalaGigante(B));
  const X = G.tiempoX?.value ?? 1;
  return planRonda({
    centro: { x: 0, z: 0 },
    obstaculos: obstaculosArea(B),
    techo: T.centroY,
    sobreTecho: 0,
    subeDescanso: 0,
    margen: R.margen,
    largo: T.largo,
    envergadura: T.ancho,
    ancho: T.ancho,
    azInicio: (R.azInicioDeg * Math.PI) / 180,
    velocidad: G.pasoMs.value * F.velocidad * X,
    velocidadDescanso: G.paceMs.value * F.velocidad * X,
    aleteoHz: (G.pasoMs.value / G.zancadaM.value) * F.frecuencia * X,
    aleteoAmp: 0,
    diedro: 0,
    aletazos: 1,
    planeoS: 0,
    rondaS: R.rondaS,
    descansoS: R.descansoS,
    transicionS: R.transicionS,
    alabeoMax: 0,
    donde: B.en,
    descansa: B.protector.descansa,
    verbos: { bate: "andando", planea: "andando" },
    // O10 (Berón 2026-12-16 19:18: «el baile es mientras se mueven por el mapa rodeando al santuario»; nuestro): on foot,
    // its dance is a playful walk: it wanders out and back (a fifth of its length, four times a lap; never in, where
    // what it guards is), trots and slows (± 40 % every 16 s) and now and then raises its trunk (`trompaAlzada`).
    baile: baileDe(T.largo, { alto: 0, fuera: 0.2 * T.largo, ondas: 4, giros: 0, trote: 0.4, troteS: 16 }),
  });
}

/** O10: its trunk raised as it dances (nuestro): up for `dura` s every `cadaS` s of its round, rising and coming down smoothly. */
export const TROMPA_BAILE = { cadaS: 45, dura: 9 } as const;
/** How far its trunk is raised (0–1) in its state `e` (only on its round: so many seconds into it). */
export function trompaAlzada(R: RondaDragon, e: EstadoDragon): number {
  if (e.fase !== "ronda" || !R.baile) return 0;
  const k = ((R.rondaS - e.quedaS) % TROMPA_BAILE.cadaS) / TROMPA_BAILE.dura;
  return k >= 1 ? 0 : Math.min(1, 1.5 * Math.sin(Math.PI * k) ** 2);
}

/** A cycle of its guard (s): a lap at its slowest and its whole day. */
export const cicloGigante = (R: RondaDragon): number => (2 * Math.PI * R.radio) / R.velocidadDescanso + R.rondaS + R.descansoS;

/**
 * Its body at state `e` (balls): along its trunk at its middle's height (head ahead), its four feet on the ground
 * stepping (the lateral walk of the proboscideans: hind and fore of one side, then the other) and its head's front.
 */
export function cuerpoGigante(B: BiomaS1, R: RondaDragon, e: EstadoDragon, t: number): Bola[] {
  const T = tallaGigante(B);
  const L = T.largo;
  const out: Bola[] = [];
  const r = T.ancho / 2;
  const at = (a: number, lado: number, y: number, rr: number): Bola => ({ x: e.en.x + e.rumbo.x * a + e.fuera.x * lado, y, z: e.en.z + e.rumbo.z * a + e.fuera.z * lado, r: rr });
  for (let i = 0; i <= 6; i++) out.push(at(L * (0.4 - (0.8 * i) / 6), 0, e.en.y, r));
  const paso = (B.protector.real.zancadaM.value * escalaGigante(B)) / 4;
  const fase = 2 * Math.PI * R.aleteoHz * t;
  const amplitud = e.fase === "ronda" ? 1 : 0.3;
  for (const [a, lado, k] of [[T.pies.delante, 1, 0], [-T.pies.detras, 1, 0.25], [T.pies.delante, -1, 0.5], [-T.pies.detras, -1, 0.75]] as const)
    out.push(at(a * L + paso * Math.sin(fase + 2 * Math.PI * k) * amplitud, lado * T.pies.lado * L, T.pies.r * L, T.pies.r * L));
  // O10: its trunk's tip, raised as it dances (up and back towards its brow).
  const alza = trompaAlzada(R, e);
  out.push(at((T.trompa.delante - 0.1 * alza) * L, 0, (T.trompa.alto + 0.3 * alza) * L, T.pies.r * L * 0.6));
  return out;
}

/** THE PROTECTOR'S GUARD (fauna/application/guardias.ts registers it): round everything of the area, at ground level. */
export function guardiaGigante(B: BiomaS1, protector: string): Guardia {
  const R = rondaGigante(B);
  const cicloS = cicloGigante(R);
  const obs = obstaculosArea(B);
  const fuera: Obstaculo[] = fijos(B, false).map((s) => ({ id: s.id, x: s.x, z: s.z, r: s.r }));
  return {
    protector,
    donde: B.protector.guarda,
    cicloS,
    cuerpo: (t) => cuerpoGigante(B, R, estadoDragon(R, t + cicloS), t),
    guarda: obs.map((o): CosaGuardada => ({ id: o.id, c: { x: o.x, y: B.altura(o.x, o.z), z: o.z }, r: o.r })),
    cerca: tallaGigante(B).largo,
    choca: (b) => [...obs, ...fuera].find((o) => Math.hypot(b.x - o.x, b.z - o.z) < o.r + b.r)?.id,
    // Its line on the ground (its young walks there, under its belly, between its legs).
    linea: (t) => {
      const p = estadoDragon(R, t + cicloS).en;
      return { x: p.x, y: 0, z: p.z };
    },
  };
}

/** The emblem's womb's way out, in the scene (m). */
export const vientreArea = (B: BiomaS1): { x: number; y: number; z: number } => {
  const N = B.emblema.nido;
  return { x: N.x, y: B.altura(N.x, N.z), z: N.z };
};

// ── La migración (pure) ──────────────────────────────────────────────────────────────────────────────────────────────

/** Its way's length (m) and where along it (0–1 of a lap) a point is: position, heading and the season there. */
export function enCamino(M: Migracion, u: number): { readonly p: P2; readonly rumbo: P2; readonly mes: string } {
  const c = M.camino;
  const tramos = c.map((a, i) => {
    const b = c[(i + 1) % c.length]!;
    return { a, b, l: Math.hypot(b.x - a.x, b.z - a.z) };
  });
  const total = tramos.reduce((s, t) => s + t.l, 0);
  let d = (((u % 1) + 1) % 1) * total;
  for (const t of tramos) {
    if (d <= t.l) {
      const k = d / t.l;
      return { p: { x: t.a.x + (t.b.x - t.a.x) * k, z: t.a.z + (t.b.z - t.a.z) * k }, rumbo: { x: (t.b.x - t.a.x) / t.l, z: (t.b.z - t.a.z) / t.l }, mes: t.a.mes };
    }
    d -= t.l;
  }
  const t = tramos[tramos.length - 1]!;
  return { p: t.b, rumbo: { x: (t.b.x - t.a.x) / t.l, z: (t.b.z - t.a.z) / t.l }, mes: t.a.mes };
}

export const largoCamino = (M: Migracion): number => M.camino.reduce((s, a, i) => s + Math.hypot(M.camino[(i + 1) % M.camino.length]!.x - a.x, M.camino[(i + 1) % M.camino.length]!.z - a.z), 0);

export { aLinea } from "./linea";

/** In the water: in a river's bed or a pool. */
export const enAgua = (B: BiomaS1, x: number, z: number): boolean => B.altura(x, z) < B.aguaY;

/**
 * N2 (Berón 2026-12-16: «la revisión de cada animal y packs/rebaños»): how far from its group's middle each animal of a
 * species lives, m: a herd, a pride, a family keeps together, a few body lengths apart (ours: 4 drawn lengths × √n, at
 * most half its place); before, each one anywhere in its place (a gazelle «herd» over 600 m). In the water, the pool.
 */
export function radioGrupoArea(B: BiomaS1, f: FaunaArea, sitio: SitioArea): number {
  if (f.agua) return 35;
  return Math.min(sitio.r * 0.5, 4 * f.realM * B.fuera * Math.sqrt(f.n));
}

/** O16: the Mapa's place «the emblem's young, where it is now» (sanctuary-one.ts goToPerson → s1-segunda-area.ts ir). */
export const SITIO_CRIA = "emblema:cria";
