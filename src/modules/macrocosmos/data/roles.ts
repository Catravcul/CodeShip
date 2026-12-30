import { OFICIOS_DE_CAMPO, type Rol } from "./ejercito";

/**
 * LOS ROLES (Berón 2026-12-30 15:34; docs/design/macrocosmos.md §7.6): «en el mundo abierto todos saben hacer de todo y se
 * rotan trabajos por jornada, aquí igual todos los residentes pueden cubrir cualquier puesto, además del nivel general se
 * agregará el nivel de rol… el jugador decide si hacerles rotar o dejar a uno siempre de médico… todos tienen el rol».
 * The role is the trade one does now (`UnidadGuerra.profesion`) and may change at any time; what one has learnt of each
 * stays. The level of role makes what the role gives bigger, never one's energy: that is the general level's. The numbers
 * are ours.
 */
export const ROLES: readonly Rol[] = OFICIOS_DE_CAMPO.map((o) => o.id);

export const ROL = {
  /** The experience each level of a role asks for, from 1 to 8: seconds at work in it. */
  niveles: [0, 30, 75, 135, 210, 300, 405, 525],
  /** What a second gives: at work (striking, healing someone, helping someone, on the way), or only standing by. */
  trabajaS: 1,
  esperaS: 0.25,
  /** It is still at work this long after each thing it does (a blow comes every 1.2 s), and whoever it helped is still seen as helped (s). */
  sigueS: 1.5,
  /** With the role's own building up (`PROFESIONES`.edificio), it is learnt this many times faster. */
  escuela: 2,
  /** Masters come knowing every role up to this level. */
  maestro: 2,
  /** What each level adds to what a role gives its people, as a share of what it gives at the first. */
  porNivel: 0.15,
  /** Several of one role round the same person: the best whole, each of the others this part of the one before, up to `suma` times the first level's. */
  otro: 0.5,
  suma: 3,
  /** A working day: whoever rotates changes role after it (s of the match), once out of the fight. */
  jornadaS: 90,
  /** How many of each role a rotating people tends to have, one with another. */
  reparto: { guerrero: 4, adepto: 3, medico: 1, estratega: 1, explorador: 1, piloto: 1 } as Readonly<Record<Rol, number>>,
} as const;

/** How each role is shown: its mark, the same on the field (adapters/three/guerra-roles.ts). */
export const ICONO_ROL: Readonly<Record<Rol, string>> = { guerrero: "🛡️", adepto: "⭐", estratega: "🚩", medico: "➕", explorador: "🧭", piloto: "⏩" };
