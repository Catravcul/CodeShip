import { START_HOUR, type Shift } from "../domain/roster";
import { ENCARGADOS, type Encargado } from "../data/encargados";
import { TRAINERS, type Trainer } from "../data/trainers";
import { EMBLEMA_S2, MAESTROS, MAESTROS_S2 } from "../data/maestros";
import { AREAS_ROTACION, type AreaRotacion } from "../data/areas-nave";

/**
 * LOS PUESTOS ROTAN (D1, Berón 2026-12-08: «todos los integrantes saben hacer todo… Los puestos rotan en la jornada
 * normal; las entrenadoras humanas no son ayudantes, son iguales»; docs/design/santuario3-puestos.md «Rotación»).
 * El reparto de T21 (data/encargados.ts, data/trainers.ts) es el del día 0; cada día cada integrante toma el turno
 * que el día antes tenía el siguiente de su grupo. Los insectos rotan entre los 17 (vuelan a cualquier puesto, también
 * al glaciar); las entrenadoras, entre las de su base (la isla o el campamento del glaciar), porque viven allí y van
 * andando. Así cada día cada puesto sigue teniendo a la vez un insecto y una persona de turno, y en 17 días (11 en la
 * isla, 5 en el glaciar) cada quien ha llevado cada turno. Qué rota y cada cuánto es nuestro (licencia). Puro.
 */

/** El día del reloj del santuario (cambia a medianoche: una partida empieza a las 9:00 del día 0). */
export const diaDelReloj = (boardDays: number): number => Math.floor(boardDays + START_HOUR / 24 + 1e-9);

/**
 * La gente del día `dia`: cada uno toma lo de quien va `dia` puestos detrás en su grupo (`toma`: por defecto, su turno).
 * El orden de la lista no cambia.
 */
export function rotar<T extends { readonly shift: Shift }>(gente: readonly T[], dia: number, grupo: (p: T) => string = () => "", toma: (p: T, de: T) => T = (p, de) => ({ ...p, shift: de.shift })): T[] {
  const grupos = new Map<string, number[]>();
  gente.forEach((p, i) => {
    const g = grupo(p);
    (grupos.get(g) ?? grupos.set(g, []).get(g)!).push(i);
  });
  const out = [...gente];
  for (const idx of grupos.values()) {
    const n = idx.length;
    const k = ((Math.floor(dia) % n) + n) % n;
    if (!k) continue;
    idx.forEach((i, j) => {
      out[i] = toma(gente[i]!, gente[idx[(j + k) % n]!]!);
    });
  }
  return out;
}

const memo = <T>(f: (d: number) => T) => {
  const m = new Map<number, T>();
  return (d: number): T => {
    const k = Math.floor(d);
    let v = m.get(k);
    if (v === undefined) {
      if (m.size > 64) m.clear();
      v = f(k);
      m.set(k, v);
    }
    return v;
  };
};

/** Los 17 insectos encargados el día `dia`: con el turno de otro, y el duelo de ese turno (se les reta donde están). */
export const encargadosDelDia: (dia: number) => readonly Encargado[] = memo((d) => rotar(ENCARGADOS, d, () => "insectos", (p, de) => ({ ...p, shift: de.shift, duelo: de.duelo })));

/** Las entrenadoras el día `dia`, cada una con el turno de otra de su base. */
export const entrenadorasDelDia: (dia: number) => readonly Trainer[] = memo((d) => rotar(TRAINERS, d, (t) => t.base));

/** Un insecto encargado el día `dia`. */
export const encargadoDelDia = (id: string, dia: number): Encargado | undefined => encargadosDelDia(dia).find((e) => e.id === id);
/** Una entrenadora el día `dia`. */
export const entrenadoraDelDia = (id: string, dia: number): Trainer | undefined => entrenadorasDelDia(dia).find((t) => t.id === id);

/**
 * LA ROTACIÓN DE LAS ÁREAS (D45, Berón 2026-12-10: «le falta la rotación de las demás áreas; lo mismo se puede hacer con
 * el gym y yoga: en lugar de ser horas estáticas para todo el mundo se pueden juntar a la rotación de tareas, de modo que
 * nunca se llenarían»). Los integrantes de la nave (los 17 maestros, las entrenadoras de la isla y hasta 4 abejas
 * hechiceras: D1, todos iguales) van en 4 grupos mezclados; en cada hora cada grupo está en un área distinta (la sala de
 * yoga, el gimnasio, la calistenia o el aula: data/areas-nave.ts), y cambia cada hora y cada día. Así a cada área va a la
 * vez un grupo como mucho (8), por debajo de su aforo. Quién va a un área a esa hora lo dice su jornada (el
 * entrenamiento de las entrenadoras, 8–9 y 14–15; las horas de yoga, entreno y clase de los maestros y quien no tiene
 * turno; la clase de la abeja). Los grupos y el orden son nuestros (licencia). La gente del glaciar entrena en su
 * campamento.
 */
export const ABEJAS_EN_ROTACION = 4;
/** El id de la abeja `n` en la rotación (el mismo que su sitio del aula). */
export const idAbeja = (n: number): string => `abeja-colosal:${n}`;

/** Los integrantes de la nave en la rotación, mezclados: un maestro, una persona y una abeja, por turnos. */
export const INTEGRANTES_NAVE: readonly string[] = (() => {
  const listas = [MAESTROS.map((m) => m.id), TRAINERS.filter((t) => t.base === "entrenamiento").map((t) => t.id), Array.from({ length: ABEJAS_EN_ROTACION }, (_, i) => idAbeja(i + 1))];
  const out: string[] = [];
  for (let i = 0; out.length < listas.reduce((a, l) => a + l.length, 0); i++) for (const l of listas) if (i < l.length) out.push(l[i]!);
  return out;
})();
const N_GRUPOS = AREAS_ROTACION.length;
/**
 * T64: el maestro k del santuario 2 (data/maestros.ts MAESTROS_S2) toma en la rotación y en el comedor el sitio del
 * maestro k del 3: nunca están a la vez (cada uno vive en su santuario), y así ni las áreas ni el comedor pasan de su aforo.
 */
// T101 (D130): y el emblema del 2 en su forma humana, detrás de ellos (el 15.º del 2 toma el sitio del 15.º del 3).
const PLAN_S2: readonly string[] = [...MAESTROS_S2.map((m) => m.id), EMBLEMA_S2.id];
const enLugarDe = (id: string): string => {
  const k = PLAN_S2.indexOf(id);
  return k >= 0 ? MAESTROS[k]!.id : id;
};
const IDX = new Map(INTEGRANTES_NAVE.map((id, i) => [id, i]));

/** Su grupo (0–3), si está en la rotación. */
export const grupoDe = (id: string): number | undefined => {
  const i = IDX.get(enLugarDe(id));
  return i === undefined ? undefined : i % N_GRUPOS;
};
/** Su sitio dentro de su grupo (0–7): el que ocupa en el área que le toque (application/sitio-aula.ts `huecosEnArea`). */
export const huecoDe = (id: string): number | undefined => {
  const i = IDX.get(enLugarDe(id));
  return i === undefined ? undefined : Math.floor(i / N_GRUPOS);
};

/** El área que le toca a la hora `hour` del día `dia` (undefined si no está en la rotación). */
export function areaDe(id: string, hour: number, dia: number): AreaRotacion | undefined {
  const g = grupoDe(id);
  if (g === undefined) return undefined;
  const k = g + Math.floor(((hour % 24) + 24) % 24) + Math.floor(dia);
  return AREAS_ROTACION[((k % N_GRUPOS) + N_GRUPOS) % N_GRUPOS];
}

/** Quienes comen en el comedor de la nave a la vez (los maestros y las entrenadoras de la isla; la abeja come en su tronco). */
export const COMENSALES: readonly string[] = [...MAESTROS.map((m) => m.id), ...TRAINERS.filter((t) => t.base === "entrenamiento").map((t) => t.id)];
/** Su sitio en el comedor (su orden entre los comensales). */
export const asientoDe = (id: string): number | undefined => {
  const i = COMENSALES.indexOf(enLugarDe(id));
  return i < 0 ? undefined : i;
};
