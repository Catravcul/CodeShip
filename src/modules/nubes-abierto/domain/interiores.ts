import SALAS from "../../nubes-modelos/data/salas.json";

/**
 * LOS INTERIORES DE LOS DIEZ EDIFICIOS (docs/design/nubes-abierto.md «Los interiores»), puro: un atrio redondo con la entrada a
 * +z y una puerta a cada sala, en los metros de su isla. El plano sale de tools/blender/nubes_salas.py, que también hace los modelos.
 */
export interface SalaNubes {
  readonly id: string;
  readonly nombre: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  readonly r: number;
  /** How far its door is from its middle, towards the hall, m. */
  readonly frente: number;
}
export interface PuestoSala {
  readonly sala: string;
  readonly x: number;
  /** Over the rooms' floor. */
  readonly y: number;
  readonly z: number;
  /** Where they look, degrees. */
  readonly a: number;
  readonly hace: string;
}
export interface PozaSala {
  readonly x: number;
  readonly z: number;
  readonly y: number;
  readonly rx: number;
  readonly rz: number;
  readonly a: number;
}
export interface InteriorNubes {
  readonly atrioM: number;
  readonly radioM: number;
  readonly salas: readonly SalaNubes[];
  readonly puestos: readonly PuestoSala[];
  readonly pozas: readonly PozaSala[];
}
export const INTERIORES_NUBES = SALAS as Readonly<Record<string, InteriorNubes>>;

/** Where the way out is, before the hall's door, and where one comes in, looking at the hall. */
export const salidaDe = (i: InteriorNubes): { readonly x: number; readonly z: number } => ({ x: 0, z: i.atrioM - 1.3 });
export const ENTRA_M = 2.4;

/** Just inside the door of a room, and what one looks at from there. */
export function llegadaSala(s: SalaNubes): { readonly x: number; readonly z: number } {
  const d = Math.hypot(s.x, s.z);
  const k = (d - s.frente + 1.6) / d;
  return { x: s.x * k, z: s.z * k };
}
/** Over the door of a room, on the hall's side. */
export function rotuloSala(i: InteriorNubes, s: SalaNubes): { readonly x: number; readonly z: number } {
  const k = (i.atrioM - 1.3) / Math.hypot(s.x, s.z);
  return { x: s.x * k, z: s.z * k };
}
/** The room a point is in; none, the hall or the walks. */
export const salaEn = (i: InteriorNubes, x: number, z: number): SalaNubes | undefined => i.salas.find((s) => Math.hypot(x - s.x, z - s.z) < s.r && Math.hypot(x, z) > i.atrioM + 1);

/** The spots of each building, one in each room and round again, so that a few people are seen all over it; the hall's, the last. */
export const puestosDe = (interiores: Readonly<Record<string, InteriorNubes>>): Readonly<Record<string, readonly PuestoSala[]>> => Object.fromEntries(
  Object.entries(interiores).map(([id, i]) => {
    const de = i.salas.map((s) => i.puestos.filter((p) => p.sala === s.id));
    const n = Math.max(...de.map((ps) => ps.length));
    return [id, [...Array.from({ length: n }, (_, k) => de.flatMap((ps) => ps.slice(k, k + 1))).flat(), ...i.puestos.filter((p) => p.sala === "atrio")]];
  }),
);
export const PUESTOS_NUBES = puestosDe(INTERIORES_NUBES);

type Punto = { readonly x: number; readonly y: number; readonly z: number };
/** How far from the middle of the hall one goes round it, m, and outside it where one comes from. */
const [RUEDO_M, FUERA_M] = [6.2, 3];
/** From a spot to the ring of the hall, through its room's door; without a spot, from outside. */
function alRuedo(i: InteriorNubes, p: PuestoSala | undefined): readonly Punto[] {
  if (!p) return [{ x: 0, y: 0, z: i.atrioM + FUERA_M }, { x: 0, y: 0, z: RUEDO_M }];
  const s = i.salas.find((q) => q.id === p.sala);
  if (!s) return [p];
  const k = RUEDO_M / Math.hypot(s.x, s.z);
  return [p, { ...llegadaSala(s), y: 0 }, { x: s.x * k, y: 0, z: s.z * k }];
}
/** The way on foot between two spots of a building, or to and from outside (undefined): by the doors and round the hall. */
export function caminoSalas(i: InteriorNubes, de: PuestoSala | undefined, a: PuestoSala | undefined): readonly Punto[] {
  if (de && a && de.sala === a.sala) return [de, a];
  const [p, q] = [alRuedo(i, de), alRuedo(i, a)];
  const [u, v] = [p[p.length - 1]!, q[q.length - 1]!];
  const desde = Math.atan2(u.x, u.z);
  const gira = Math.atan2(Math.sin(Math.atan2(v.x, v.z) - desde), Math.cos(Math.atan2(v.x, v.z) - desde));
  const n = Math.ceil(Math.abs(gira) / 0.4);
  const ruedo = Array.from({ length: Math.max(0, n - 1) }, (_, k) => {
    const g = desde + (gira * (k + 1)) / n;
    return { x: Math.sin(g) * RUEDO_M, y: 0, z: Math.cos(g) * RUEDO_M };
  });
  return [...p, ...ruedo, ...[...q].reverse()];
}
