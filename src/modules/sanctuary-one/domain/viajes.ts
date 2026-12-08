import { hash01 } from "@modules/fauna/domain/roam";

/**
 * THE ANIMALS' JOURNEYS IN SANCTUARY 1 (T28, Berón 2026-12-08, D6: «los animales marinos salen del globo… nadan muchos
 * km… recorren el círculo imaginario que rodea la isla y los casquetes de vez en cuando; salen a respirar y saltan. Los
 * de los casquetes y la isla se mueven entre casquetes e isla… ahora se pasean por los casquetes, isla y suben por los
 * edificios-árbol hasta la cima donde se les deja comida especial que es su favorita y les mantiene muy saludables»).
 *
 * Pure functions of time, like the roaming (fauna/domain/roam.ts): the same moment always looks the same and nothing
 * needs saving. A journey is a way of points, each reached walking, swimming, climbing up a trunk or flying at the
 * species' own speed; a timetable says how often a family sets off, how long it stays at the far end (eating at the
 * tree's top) and whether it comes back the same way (a sea loop does not: it ends where it began). Under way the
 * marine ones dive and come up to breathe as their species does, and now and then they jump (`respirar`).
 */
export type ModoTramo = "andar" | "nadar" | "subir" | "volar";

export interface PuntoViaje {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** How it gets TO this point (the first point's is ignored). */
  readonly modo?: ModoTramo;
}

/** m/s for each way of going. */
export type Velocidades = Readonly<Record<ModoTramo, number>>;

export interface Viaje {
  readonly puntos: readonly PuntoViaje[];
  /** Seconds from the start to each point. */
  readonly t: readonly number[];
  /** Seconds the way takes, one way. */
  readonly duracion: number;
  /** Its length, m. */
  readonly largo: number;
}

/** A way and its times, each stretch at the speed of how it is gone. */
export function viaje(puntos: readonly PuntoViaje[], v: Velocidades): Viaje {
  const t = [0];
  let largo = 0;
  for (let i = 1; i < puntos.length; i++) {
    const a = puntos[i - 1]!;
    const b = puntos[i]!;
    const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    largo += d;
    t.push(t[i - 1]! + d / Math.max(0.05, v[b.modo ?? "andar"]));
  }
  return { puntos, t, duracion: t[t.length - 1] ?? 0, largo };
}

/** Where on the way it is `s` seconds after setting off (clamped to the ends), its heading and how it goes. */
export function enCamino(v: Viaje, s: number): { x: number; y: number; z: number; yaw: number; modo: ModoTramo } {
  const p = v.puntos;
  const last = p[p.length - 1]!;
  if (p.length < 2) return { x: last.x, y: last.y, z: last.z, yaw: 0, modo: "andar" };
  const k = Math.min(v.duracion, Math.max(0, s));
  let i = 1;
  while (i < p.length - 1 && v.t[i]! < k) i++;
  const a = p[i - 1]!;
  const b = p[i]!;
  const seg = v.t[i]! - v.t[i - 1]!;
  const f = seg > 0 ? (k - v.t[i - 1]!) / seg : 1;
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, yaw: rumbo(p, i), modo: b.modo ?? "andar" };
}

/** The heading of stretch i on the plan, or of the nearest flat one before it (a trunk is gone straight up). */
function rumbo(p: readonly PuntoViaje[], i: number): number {
  for (let j = i; j >= 1; j--) {
    const a = p[j - 1]!;
    const b = p[j]!;
    if (Math.hypot(b.x - a.x, b.z - a.z) > 0.05) return Math.atan2(b.x - a.x, b.z - a.z);
  }
  for (let j = i + 1; j < p.length; j++) {
    const a = p[j - 1]!;
    const b = p[j]!;
    if (Math.hypot(b.x - a.x, b.z - a.z) > 0.05) return Math.atan2(b.x - a.x, b.z - a.z);
  }
  return 0;
}

/** How often a family sets off and what it does at the far end. */
export interface Horario {
  /** A journey starts every this many seconds. */
  readonly cadaS: number;
  /** Seconds at the far end (eating its favourite food at the tree's top). */
  readonly estanciaS: number;
  /** Comes back the same way (a sea loop ends where it began: no way back). */
  readonly vuelve: boolean;
  /** Seconds after 0 that its first journey starts (each family its own). */
  readonly desfaseS: number;
}

export type FaseViaje = "ida" | "estancia" | "vuelta";

export interface EnViaje {
  readonly fase: FaseViaje;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly modo: ModoTramo;
  readonly moving: boolean;
  /** Seconds into this phase. */
  readonly en: number;
}

/** Seconds a whole journey takes (out, the stay, back), and the period it really repeats with (at least that, plus a minute at home). */
export function duracionViaje(v: Viaje, h: Horario): { total: number; cada: number } {
  const total = v.duracion * (h.vuelve ? 2 : 1) + (h.vuelve ? h.estanciaS : 0);
  return { total, cada: Math.max(h.cadaS, total + 60) };
}

/**
 * Where the one `retraso` seconds behind the family's leader is at time `t` (s) on its journeys, or undefined while it
 * is at home (its territory: the ecosystem moves it). The followers keep their order: they set off later and arrive
 * later, and on the way back the leader comes first again.
 */
export function enViaje(v: Viaje, h: Horario, t: number, retraso = 0): EnViaje | undefined {
  const { total, cada } = duracionViaje(v, h);
  const k = (((t - h.desfaseS - retraso) % cada) + cada) % cada;
  if (k >= total || v.puntos.length < 2) return undefined;
  if (k < v.duracion) return { fase: "ida", ...enCamino(v, k), moving: true, en: k };
  if (!h.vuelve) return undefined;
  const stay = k - v.duracion;
  // Each stays as long, so the one behind leaves later: the leader leads on the way back too.
  const quedan = h.estanciaS;
  if (stay < quedan) {
    const p = enCamino(v, v.duracion);
    return { fase: "estancia", ...p, moving: false, en: stay };
  }
  const back = stay - quedan;
  if (back >= v.duracion) return undefined;
  const p = enCamino(v, v.duracion - back);
  return { fase: "vuelta", ...p, yaw: p.yaw + Math.PI, moving: true, en: back };
}

// ——— Breathing and jumping ———

/**
 * How a marine species dives and breathes: under for `buceoS`, at the surface `superficieS` (its breaths), and on one
 * surfacing in `saltaCada` it jumps out of the water (0: never) for `saltoS`.
 */
export interface Respiracion {
  readonly buceoS: number;
  readonly superficieS: number;
  readonly saltaCada: number;
  readonly saltoS: number;
}

export type FaseRespira = "buceo" | "respira" | "salta";

export interface Respira {
  readonly fase: FaseRespira;
  /** 0 at the surface … 1 at its cruising depth. */
  readonly hondo: number;
  /** In a jump: 0 … 1 … 0 over it (the height's share). */
  readonly salto: number;
  /** Seconds into this phase. */
  readonly en: number;
}

/** The share of a dive spent going down (and the same coming up), at most this many seconds. */
const BAJADA = { parte: 0.2, maxS: 10 } as const;

/** Where in its breathing it is at `t` (s); each animal its own `seed`, so they do not all come up together. */
export function respirar(r: Respiracion, t: number, seed: number): Respira {
  const cycle = r.buceoS + r.superficieS + r.saltoS;
  const off = hash01(seed, 7) * cycle;
  const tt = t + off;
  const i = Math.floor(tt / cycle);
  const k = tt - i * cycle;
  if (k < r.buceoS) {
    const baja = Math.min(BAJADA.maxS, r.buceoS * BAJADA.parte);
    const h = k < baja ? k / baja : k > r.buceoS - baja ? (r.buceoS - k) / baja : 1;
    return { fase: "buceo", hondo: 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, h))), salto: 0, en: k };
  }
  const salta = r.saltaCada > 0 && hash01(seed, i) < 1 / r.saltaCada;
  const sup = k - r.buceoS;
  // Its breaths first; on a jumping bout the jump is the bout's end (a breach from just under the surface).
  if (!salta || sup < r.superficieS) return { fase: "respira", hondo: 0, salto: 0, en: sup };
  const j = (sup - r.superficieS) / r.saltoS;
  return { fase: "salta", hondo: 0, salto: 4 * j * (1 - j), en: sup - r.superficieS };
}
