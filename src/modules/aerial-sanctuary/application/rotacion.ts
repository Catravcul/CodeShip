import { START_HOUR, type Shift } from "../domain/roster";
import { ENCARGADOS, type Encargado } from "../data/encargados";
import { TRAINERS, type Trainer } from "../data/trainers";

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
