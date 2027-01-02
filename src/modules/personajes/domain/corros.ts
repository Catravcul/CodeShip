import type { Hace } from "@modules/lengai/domain/jornada-sabana";
import { hash01, type Activity } from "@modules/sanctuary-one/domain/motion";

/**
 * WHERE EACH HUMAN IS IN AN OPEN-WORLD SANCTUARY with no workday of its own (reglas.md §6.6, Berón 2027-01-01: every human
 * we have is in every sanctuary, those there are and those to come). A scene gives its CORROS, the places where people
 * gather and what is done there in each part of the day, and where one can stand; `repartir` puts everybody in one, each
 * with room round them, another corro every day. Pure, and the same for the same day.
 */
export interface Corro {
  readonly id: string;
  /** With its article, for the Mapa: «la playa de la charapa». */
  readonly sitio: string;
  readonly x: number;
  readonly z: number;
  /** Its own height, where there is more than one floor at a point. */
  readonly y?: number;
  /** How far from its middle they may stand, m. */
  readonly r: number;
  /** What is done there in each part of the day; absent, nobody goes then. */
  readonly hace: Partial<Readonly<Record<Activity, Hace>>>;
}
export interface PuestoCorro {
  readonly corro: Corro;
  readonly hace: Hace;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
}

export const ACTIVIDADES: readonly Activity[] = ["dormir", "desayuno", "entrenamiento", "tareas", "comida", "libre"];
/** The room each has: lying down they need more, m. */
const SITIO_M = 2.6;
const ORO = Math.PI * (3 - Math.sqrt(5));

/** Where one can stand at a point (the height of the ground there), for a corro; undefined: not there. */
export type Pisa = (x: number, z: number, c: Corro) => number | undefined;
/** How far from a final boss people keep, m (freed, they are over six metres tall). */
export const LEJOS_DE_JEFE_M = 7;
/** The same ground, with room left round where she arrives: nobody stands on her, nor before her eyes. */
export const salvo = (pisa: Pisa, llega: { readonly x: number; readonly z: number }, m = 5): Pisa => (x, z, c) => (Math.hypot(x - llega.x, z - llega.z) < m ? undefined : pisa(x, z, c));

/** The places of a corro where one can stand, from its middle outwards (the height of the ground at each). */
export function sitiosCorro(c: Corro, pisa: Pisa): readonly { readonly x: number; readonly y: number; readonly z: number }[] {
  const out: { x: number; y: number; z: number }[] = [];
  // A sunflower's spiral, finer than the room each has: where part of it cannot be stood on, the rest still fills up.
  const paso = SITIO_M / 2.2;
  for (let k = 0; paso * Math.sqrt(k) <= c.r; k++) {
    const [d, a] = [paso * Math.sqrt(k), k * ORO];
    const [x, z] = [c.x + Math.cos(a) * d, c.z + Math.sin(a) * d];
    if (out.some((q) => Math.hypot(q.x - x, q.z - z) < SITIO_M)) continue;
    const y = pisa(x, z, c);
    if (y !== undefined) out.push({ x, y, z });
  }
  return out;
}

/** Everybody's place in each part of a day. Throws if they do not all fit: a scene must have room for every human. */
export function repartir(gente: readonly string[], corros: readonly Corro[], pisa: Pisa, dia: number): ReadonlyMap<string, Readonly<Record<Activity, PuestoCorro>>> {
  const sitios = new Map(corros.map((c) => [c.id, sitiosCorro(c, pisa)]));
  const out = new Map(gente.map((n) => [n, {} as Record<Activity, PuestoCorro>]));
  ACTIVIDADES.forEach((act, k) => {
    const van = corros.filter((c) => c.hace[act]);
    const libres = new Map(van.map((c) => [c.id, 0]));
    // Another order each day and part of it: not always the same ones together.
    const orden = gente.map((n, i) => ({ n, o: hash01(i + 1, dia * 7 + k + 1) })).sort((a, b) => a.o - b.o);
    orden.forEach(({ n }, i) => {
      for (let j = 0; j < van.length; j++) {
        const c = van[(i + j) % van.length]!;
        const s = sitios.get(c.id)![libres.get(c.id)!];
        if (!s) continue;
        libres.set(c.id, libres.get(c.id)! + 1);
        const hace = c.hace[act]!;
        // They look at the middle of their group; whoever is in the middle, and whoever sleeps, their own way.
        const yaw = Math.hypot(s.x - c.x, s.z - c.z) < 0.5 || hace === "dormir" ? hash01(i + 3, k + 5) * Math.PI * 2 : Math.atan2(c.x - s.x, c.z - s.z);
        out.get(n)![act] = { corro: c, hace, ...s, yaw };
        return;
      }
      throw new Error(`${act}: no cabe ${n} (${van.map((c) => `${c.id} ${sitios.get(c.id)!.length}`).join(", ")})`);
    });
  });
  return out;
}
