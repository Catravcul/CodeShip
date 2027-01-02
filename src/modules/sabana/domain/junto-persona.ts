import { INTERIORES, enPlano } from "@modules/lengai/domain/interior-edificio";
import { dentroDeSala } from "@modules/lengai/domain/salas-interiores";
import { EDIFICIOS_JORNADA, enSalaDe } from "./pisos-edificios";

/**
 * JUNTO A UN HUMANO (Berón 2026-12-27: «no consigo teletransportarme donde otros humanos»): dónde aparece ella al ir a
 * alguien desde el Mapa. En su mismo piso, a unos pasos, sin pared ni mueble entre los dos, y nunca dentro de uno. Vale
 * para el piso de un edificio y para una de sus salas aparte: quien llama dice qué suelo hay en cada punto. Puro.
 */
export interface JuntoA {
  /** Where they are (on their bed or chair, if they have one). */
  readonly x: number;
  readonly z: number;
  /** The floor's height by them (under their bed, not on it). */
  readonly y: number;
  /** What they look at: she appears on that side of them, if there is room. */
  readonly mira: { readonly x: number; readonly z: number };
  /** Where they walk to and from: free floor for sure (beside their bed or chair). */
  readonly acceso: { readonly x: number; readonly z: number };
}

/** How far from them, m, the best first. */
const DISTANCIAS = [2.6, 3.5, 1.8, 1.3] as const;
const GIROS = 16;
/** A floor this much higher or lower is another one (or a piece of furniture), m. */
const MISMO_PISO = 0.5;
/** Nothing in the way is asked from this near them on: their own bed or chair is there, m. */
const SU_SITIO = 1.1;
/** The room she needs about her, m. */
const HOLGURA = 0.35;

/** The spot, by them. `suelo`: the floor's height at a point near the height `y`; undefined, a wall, furniture or a gap. */
export function sitioJunto(p: JuntoA, suelo: (x: number, z: number) => number | undefined): { readonly x: number; readonly z: number } {
  const pisa = (x: number, z: number): boolean => {
    const h = suelo(x, z);
    return h !== undefined && Math.abs(h - p.y) < MISMO_PISO;
  };
  const cabe = (x: number, z: number): boolean => pisa(x, z) && pisa(x + HOLGURA, z) && pisa(x - HOLGURA, z) && pisa(x, z + HOLGURA) && pisa(x, z - HOLGURA);
  const frente = Math.hypot(p.mira.x - p.x, p.mira.z - p.z) > 0.1 ? Math.atan2(p.mira.x - p.x, p.mira.z - p.z) : 0;
  for (const d of DISTANCIAS)
    for (let i = 0; i < GIROS; i++) {
      // Before them first, then to each side in turn.
      const a = frente + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * ((2 * Math.PI) / GIROS);
      const [sx, sz] = [Math.sin(a), Math.cos(a)];
      if (!cabe(p.x + sx * d, p.z + sz * d)) continue;
      let libre = true;
      for (let k = d - 0.2; libre && k > SU_SITIO; k -= 0.2) libre = pisa(p.x + sx * k, p.z + sz * k);
      if (libre) return { x: p.x + sx * d, z: p.z + sz * d };
    }
  return { x: p.acceso.x, z: p.acceso.z };
}

/** By someone in a room whose inside is a scene apart: the room, and her spot and theirs in that scene (x, y up, z). */
export interface JuntoEnSala {
  readonly sala: string;
  readonly en: { readonly x: number; readonly y: number; readonly z: number };
  readonly el: { readonly x: number; readonly z: number };
}

/** That, or undefined if they are not in one of the building's rooms apart, or there is no floor by them in it. `p.y`: over the building's clearing. */
export function juntoEnInterior(edificio: string, p: JuntoA): JuntoEnSala | undefined {
  const interior = INTERIORES[edificio];
  const plano = Object.values(EDIFICIOS_JORNADA).find((e) => e.id === edificio)?.plano;
  if (!interior || !plano) return undefined;
  // Where one room is over another both hold them (a room's top reaches past the next one's floor): the upper one.
  const suya = interior.salas
    .flatMap((s) => {
      const q = enSalaDe(s.sala, plano, p.x, p.y, p.z);
      return q && dentroDeSala(s.sala, q) ? [{ s, q }] : [];
    })
    .sort((a, b) => Math.abs(a.q.y) - Math.abs(b.q.y))[0];
  if (!suya) return undefined;
  const { s, q } = suya;
  const ahi = (o: { readonly x: number; readonly z: number }): { x: number; z: number } => {
    const l = enSalaDe(s.sala, plano, o.x, p.y, o.z)!;
    const v = enPlano(s, { x: l.x, y: -l.z });
    return { x: v.x, z: -v.y };
  };
  const el = ahi(p);
  // (A corridor's floor is no spot beside them: only their room's.)
  const suelo = (x: number, z: number) => (interior.en(x, -z) === s ? interior.suelo(x, -z, q.y) : undefined);
  const en = sitioJunto({ ...el, y: q.y, mira: ahi(p.mira), acceso: ahi(p.acceso) }, suelo);
  // On a stair or a ramp that crosses the room there is nowhere to stand by them in it: by them on the building's own.
  const y = suelo(en.x, en.z);
  if (y === undefined || Math.abs(y - q.y) >= MISMO_PISO) return undefined;
  return { sala: s.sala.id, en: { x: en.x, y: q.y, z: en.z }, el };
}
