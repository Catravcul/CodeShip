import { HORARIO } from "../data/horario";

/** The rules of the hours (data/horario.ts). Pure: the match (partida.ts) says what each one is doing. All in hours. */
export interface Horas {
  /** Worked since the last rest (its studies too), and rested since it ended its day. */
  trabajo: number;
  libre: number;
  /** Since it last had a whole rest: of everyone, whoever has most goes first after an attack. */
  despierto: number;
}
/** What one is at. `alerta`: its side's buildings are under attack, and the hours wait. */
export type Turno = "trabajo" | "estudio" | "libre" | "alerta";
/** The rest after an attack: since when (s), and who rests the first day; the others, the second. */
export interface Descanso {
  readonly desde: number;
  readonly primero: ReadonlySet<number>;
}

const JORNADA = HORARIO.trabajoH + HORARIO.estudioH;
const DIA_S = HORARIO.diaH * HORARIO.horaS;

export const horasNuevas = (trabajo = 0, libre = 0): Horas => ({ trabajo, libre, despierto: libre ? 0 : trabajo });
/** Nobody starts at the same hour as the one before: 0–1, as far apart as they can be. */
export const reparte = (i: number): number => (i * 0.618034) % 1;

/** What one's own counts say. */
export const turnoDe = (h: Horas): Exclude<Turno, "alerta"> => (h.trabajo < HORARIO.trabajoH ? "trabajo" : h.trabajo < JORNADA ? "estudio" : "libre");

/** So many seconds more: of the day until the agreed hours are done; then of rest, if it does rest. Rested, both start again. */
export function pasaHoras(h: Horas, s: number, descansa: boolean): void {
  const mas = s / HORARIO.horaS;
  if (h.trabajo < JORNADA) h.trabajo = Math.min(JORNADA, h.trabajo + mas);
  else if (descansa) h.libre += mas;
  h.despierto += mas;
  if (h.libre >= HORARIO.libreH) Object.assign(h, horasNuevas());
}

/** Who rests first: in each group (the people of a building, the rest), the half that has gone longest without a rest. */
export function mitadCansada(us: readonly { readonly id: number; readonly grupo?: number; readonly horas: Horas }[]): Set<number> {
  const grupos = new Map<number | undefined, (typeof us)[number][]>();
  for (const u of us) grupos.set(u.grupo, [...(grupos.get(u.grupo) ?? []), u]);
  return new Set([...grupos.values()].flatMap((g) => g.sort((x, y) => y.horas.despierto - x.horas.despierto || x.id - y.id).slice(0, Math.ceil(g.length / 2)).map((u) => u.id)));
}

/** What that one is at in the rest after an attack. None: it is over, and the hours go on where they were. */
export function turnoTras(d: Descanso, id: number, tiempo: number): "trabajo" | "libre" | undefined {
  const dia = Math.floor((tiempo - d.desde) / DIA_S);
  return dia > 1 ? undefined : d.primero.has(id) === (dia === 0) ? "libre" : "trabajo";
}
/** How much of that rest one has had today (h of its free time). */
export const descansado = (d: Descanso, tiempo: number): number => (((tiempo - d.desde) % DIA_S) / DIA_S) * HORARIO.libreH;

/** The hours in words, for its frame. */
export function diceHoras(h: Horas, t: Turno, pausa: boolean): string {
  if (t === "alerta") return "En alerta";
  if (pausa) return t === "libre" ? "Día de descanso" : "De servicio";
  return t === "libre" ? `Libre ${Math.max(0, Math.floor(h.libre))} de ${HORARIO.libreH} h` : `Jornada ${Math.floor(h.trabajo)} de ${JORNADA} h`;
}
