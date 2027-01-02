/**
 * A microcosm as data (Berón 2026-11-29: «un nuevo tipo de microcosmos con su mundo que siga las reglas de microcosmos»):
 * everything the scene (src/microcosmos-academia.ts) and the walk world (application/mundo.ts) need, so the Academy and
 * the Republic are drawn, walked and lived by the same code. One microcosm is open at a time.
 */
import type { Procedure } from "@modules/sanctuary-one/data/retos";
import type { MotionId } from "@modules/sanctuary-one/data/animaciones";
import type { PasoHistoria } from "../domain/historia";
import type { Papel, Tramo } from "../domain/vida";
import type { Arbol, Cosa, Edificio, Fuente, Lugar, Muro, Persona, Sala } from "./academia";

export interface MicroDatos {
  readonly id: string;
  /** Its name for the HUD's open ground («La Academia»). */
  readonly nombre: string;
  readonly FECHA: { readonly label: string; readonly year: number; readonly startHour: number };
  /** The district's half side (real metres). */
  readonly HALF: number;
  readonly EDIFICIOS: readonly Edificio[];
  /** The walls round the district (or the city's), drawn on the plan. */
  readonly PERIBOLO: { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number };
  readonly PERIBOLO_MUROS: readonly Muro[];
  readonly LUGARES_ABIERTOS: readonly (Sala & { readonly ground: number; readonly fuente: Fuente })[];
  readonly ALTARES: readonly (Cosa & { readonly fuente: Fuente; readonly fire?: boolean })[];
  readonly AGUAS: readonly (Sala & { readonly depth: number; readonly fuente: Fuente; readonly basin?: boolean })[];
  readonly PUENTES: readonly Sala[];
  readonly COSAS_FUERA: readonly Cosa[];
  readonly trees: () => readonly { readonly kind: Arbol; readonly x: number; readonly z: number; readonly s: number }[];
  readonly FONDO: readonly { readonly id: string; readonly label: string; readonly kind: string; readonly x: number; readonly z: number; readonly r: number; readonly h: number }[];
  /** The road that goes on out of the district (drawn, not walked). */
  readonly CAMINO?: { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number; readonly ground: number };
  readonly PORTAL: { readonly x: number; readonly z: number; readonly r: number };
  readonly CARRO: { readonly id: string; readonly label: string; readonly from: { readonly x: number; readonly z: number }; readonly to: { readonly x: number; readonly z: number }; readonly speed: number; readonly fuente: Fuente };
  readonly LUGARES: readonly Lugar[];
  readonly HUBS: Readonly<Record<string, readonly [number, number]>>;
  readonly ENTRE: Readonly<Record<string, readonly (readonly [number, number])[]>>;
  /** The hub every region reaches the others through. */
  readonly CENTRO: string;
  readonly PERSONAS: readonly Persona[];
  readonly FAMILIAS: readonly { readonly family: string; readonly age: number; readonly robe: number; readonly adulto?: Papel; readonly feminine?: boolean }[];
  readonly HISTORIA: readonly PasoHistoria[];
  readonly RETOS: Readonly<Record<string, Procedure>>;
  /** Each challenge's motions per step: «her» is the one who leads it (Plato, when `lead` is his), «partner» the other. */
  readonly PASOS: Readonly<Record<string, { readonly her: readonly MotionId[]; readonly partner: readonly MotionId[]; readonly lead?: "partner" }>>;
  readonly DIALOGOS: Readonly<Record<string, Procedure>>;
  /** What Doménica asks before each step of a challenge her companion leads (his answer is the step). */
  readonly PREGUNTAS?: Readonly<Record<string, readonly string[]>>;
  /** The microcosm that opens when the story ends (Plato's mind: the Republic). */
  readonly SIGUIENTE?: { readonly id: string; readonly label: string };
  readonly JORNADA: Readonly<Partial<Record<Papel, readonly Tramo[]>>>;
  /** Who goes everywhere with her (Plato, Berón 2026-11-29: «que Platón acompañe al jugador en cada reto»). */
  readonly COMPANERO?: string;
  /** The ground's colours: the plain round the district and the district. */
  readonly SUELO: { readonly llanura: number; readonly distrito: number; readonly patio: number };
  readonly CIELO: number;
  /** What she reads when she arrives. */
  readonly LLEGADA: string;
  readonly FIN: string;
}
