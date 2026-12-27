import type { UniformeId } from "@modules/sanctuary-one/domain/ropa";
import { ALTURA, BARBAS, BASES, CEJAS, COLORES_OJOS, COLORES_PELO, CUERPOS, LABIOS, PELOS, PELO_NATURAL, RASGOS, ROPAS, SIN_BARBA, SIN_PELO, TONOS, type BaseCuerpo, type Cuerpo, type Rasgo } from "../data/piezas";

/**
 * A PERSON AS A RECIPE (docs/design/creador-personajes.md): which pieces, how much each feature and which colours. It is
 * all that is kept of the one the player makes, and what chance deals for the troops. Pure: adapters/three/personaje.ts
 * builds it.
 */
export interface Receta {
  readonly base: BaseCuerpo;
  readonly alturaM: number;
  readonly cuerpo: Cuerpo;
  readonly tono: string;
  /** Each feature, −1 … 1; missing: 0. */
  readonly rasgos: Readonly<Partial<Record<Rasgo, number>>>;
  readonly ojos: string;
  readonly cejas: string;
  readonly labios: string;
  readonly pelo: string;
  readonly colorPelo: string;
  readonly barba: string;
  readonly ropa: UniformeId;
}
export interface Personaje {
  readonly id: string;
  readonly nombre: string;
  readonly receta: Receta;
}
export const NOMBRE_MAX = 20;

const es = <T extends string>(lista: readonly { readonly id: T }[], v: unknown, si_no: T): T => lista.find((x) => x.id === v)?.id ?? si_no;
const entre = (v: unknown, a: number, b: number, si_no: number): number => (typeof v === "number" && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : si_no);

/** Whatever comes (an old save, another base's hair), as a recipe that can be built: what is not known goes back to the plain one. */
export function normaliza(x: unknown): Receta {
  const r = (typeof x === "object" && x ? x : {}) as Partial<Record<keyof Receta, unknown>>;
  const base = es(BASES, r.base, "mujer");
  const rasgos: Partial<Record<Rasgo, number>> = {};
  const suyos = (typeof r.rasgos === "object" && r.rasgos ? r.rasgos : {}) as Record<string, unknown>;
  for (const k of RASGOS) {
    const v = entre(suyos[k], -1, 1, 0);
    if (v) rasgos[k] = v;
  }
  return {
    base,
    alturaM: entre(r.alturaM, ALTURA.min, ALTURA.max, base === "mujer" ? 1.66 : 1.77),
    cuerpo: es(CUERPOS, r.cuerpo, "medio"),
    tono: es(TONOS, r.tono, "t3"),
    rasgos,
    ojos: es(COLORES_OJOS, r.ojos, "marron"),
    cejas: es(CEJAS, r.cejas, "medias"),
    labios: es(LABIOS, r.labios, "natural"),
    pelo: r.pelo === SIN_PELO ? SIN_PELO : es(PELOS[base], r.pelo, PELOS[base][0]!.id),
    colorPelo: es(COLORES_PELO, r.colorPelo, "castano-oscuro"),
    barba: base === "hombre" ? es(BARBAS, r.barba, SIN_BARBA) : SIN_BARBA,
    ropa: es(ROPAS, r.ropa, "entrenamiento"),
  };
}

/** Chance that can be dealt again (mulberry32): the same seed, the same people. */
export function azar(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Anyone, by chance. `fijo` stays as given. */
export function alAzar(r: () => number, fijo: Partial<Receta> = {}): Receta {
  const una = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
  const base = fijo.base ?? una(BASES).id;
  // Two throws make the middle likelier than the ends.
  const campana = () => r() + r() - 1;
  const rasgos = Object.fromEntries(RASGOS.map((k) => [k, Math.round(campana() * 90) / 100])) as Record<Rasgo, number>;
  let n = r() * PELO_NATURAL.reduce((s, [, p]) => s + p, 0);
  const colorPelo = PELO_NATURAL.find(([, p]) => (n -= p) < 0)?.[0] ?? "negro";
  return normaliza({
    base,
    alturaM: Math.round((base === "mujer" ? 1.65 : 1.76) * 100 + campana() * 14) / 100,
    cuerpo: una(CUERPOS).id,
    tono: una(TONOS).id,
    rasgos,
    ojos: r() < 0.65 ? "marron" : una(COLORES_OJOS).id,
    cejas: una(CEJAS).id,
    labios: "natural",
    pelo: una(PELOS[base]).id,
    colorPelo,
    barba: r() < 0.45 ? SIN_BARBA : una(BARBAS).id,
    ropa: "entrenamiento",
    ...fijo,
  });
}

/** How many different faces a sanctuary's troop has (docs, «Cuánto pesa»). */
export const CARAS_TROPA = 6;

/** The faces of a sanctuary's people, always the same for it: as many women as men, no hairstyle twice and every tone of skin far from its neighbour's. */
export function carasDe(santuario: string, n = CARAS_TROPA): readonly Receta[] {
  let semilla = 7;
  for (const c of santuario) semilla = Math.imul(semilla ^ c.charCodeAt(0), 16777619);
  const r = azar(semilla);
  const salto = Math.floor(r() * TONOS.length);
  const pelos = { hombre: Math.floor(r() * PELOS.hombre.length), mujer: Math.floor(r() * PELOS.mujer.length) };
  return Array.from({ length: n }, (_, i) => {
    const base: BaseCuerpo = i % 2 ? "hombre" : "mujer";
    return alAzar(r, { base, cuerpo: "medio", tono: TONOS[(salto + i * 3) % TONOS.length]!.id, pelo: PELOS[base][(pelos[base] + (i >> 1)) % PELOS[base].length]!.id });
  });
}
