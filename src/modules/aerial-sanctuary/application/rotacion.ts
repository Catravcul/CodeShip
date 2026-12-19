import { START_HOUR, taskBlock, type Shift } from "../domain/roster";
import { azar, conDesalojo, jornadaDelDia, plazaDe, type MiembroJornada, type ModeloJornada } from "@modules/jornada/domain/reparto";
import { PERSONAL_PN } from "../data/planta-nuclear";
import { ENCARGADOS, type Encargado } from "../data/encargados";
import { TRAINERS, type Trainer } from "../data/trainers";
import { EMBLEMA_S2, MAESTROS, MAESTROS_S2 } from "../data/maestros";
import { AREAS_NAVE, AREAS_ROTACION, type AreaRotacion } from "../data/areas-nave";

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
/**
 * T64: el maestro k del santuario 2 (data/maestros.ts MAESTROS_S2) toma en el comedor el sitio del maestro k del 3: nunca
 * están a la vez (cada uno vive en su santuario), y así el comedor no pasa de su aforo.
 */
// T101 (D130): y el emblema del 2 en su forma humana, detrás de ellos (el 15.º del 2 toma el sitio del 15.º del 3).
export const PLAN_S2: readonly string[] = [...MAESTROS_S2.map((m) => m.id), EMBLEMA_S2.id];
const enLugarDe = (id: string): string => {
  const k = PLAN_S2.indexOf(id);
  return k >= 0 ? MAESTROS[k]!.id : id;
};

/**
 * LA JORNADA DIARIA ALEATORIA DEL 2 Y DEL 3 (D148, T112; Berón 2026-12-14: «me ha dado la impresión de que los maestros de
 * sanctuary2 van todos juntos de un lado a otro?»). Antes (D45) iban en 4 grupos fijos que rotaban por las áreas: en el 2,
 * con el sitio del maestro k del 3, casi todos caían en dos grupos y siempre con los mismos. Ahora cada santuario tiene su
 * modelo del reparto compartido (modules/jornada/domain/reparto.ts, el mismo del 1): cada hora de cada día cada miembro
 * va al área (la sala de yoga, el gimnasio, la calistenia o el aula) que le toca al azar, determinista por día y miembro,
 * repartidos por su aforo y mezclados. Lo fijo no entra: en el 3, el puesto de su turno (D1: rotan) de los maestros y las
 * entrenadoras en sus bloques de tareas; en el 2, el turno de la planta de Irosene y Lizmibet (data/planta-nuclear.ts).
 */
/** Las horas que se reparten: las de la jornada fuera de las comidas (data/maestros.ts JORNADA_MAESTRO, 7–19). */
const HORAS: readonly number[] = [7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18];
const AREAS_MODELO = AREAS_ROTACION.map((a) => ({ id: a, aforo: AREAS_NAVE[a].aforo }));
const enTurno = (shift: (dia: number) => Shift | undefined) => (h: number, dia: number) => {
  const blk = taskBlock(h + 0.5);
  return blk && shift(dia)?.[blk] !== undefined ? "puesto" : undefined;
};
const miembrosS3 = (): MiembroJornada[] =>
  INTEGRANTES_NAVE.map((id) => {
    if (ENCARGADOS.some((e) => e.id === id)) return { id, fijo: enTurno((d) => encargadoDelDia(id, d)?.shift) };
    if (TRAINERS.some((t) => t.id === id)) return { id, fijo: enTurno((d) => entrenadoraDelDia(id, d)?.shift) };
    // D34: la abeja va a clase cada tarde: una de sus dos horas de clase (16 o 17, al azar del día), el aula.
    if (id.startsWith("abeja-colosal:")) return { id, fijo: (h, d) => (h === 16 + Math.floor(azar(`aula|${id}|${d}`) * 2) ? "aula" : undefined) };
    return { id };
  });
/** El modelo de la jornada del 3: los integrantes de la nave (los maestros, las entrenadoras de la isla y las abejas). */
export const JORNADA_S3: ModeloJornada = { semilla: "santuario-3", bloques: HORAS, areas: AREAS_MODELO, miembros: miembrosS3() };
/** El modelo de la jornada del 2: sus maestros, el emblema en su forma humana y el personal de la planta (fijo allí). */
export const JORNADA_S2: ModeloJornada = {
  semilla: "santuario-2",
  bloques: HORAS,
  areas: [...AREAS_MODELO, { id: "planta", aforo: PERSONAL_PN.quienes.length, soloFijo: true }],
  miembros: [...PLAN_S2.map((id) => ({ id })), ...PERSONAL_PN.quienes.map((id) => ({ id, fijo: () => "planta" }))],
};
/**
 * T121 (D158): EL DESALOJO DEL 3 al lanzar (el reto «Despegue» de la torre de la Starship: su regla de distancia vacía
 * el reino). Mientras dura, la jornada del 3 es la del desalojo (modules/jornada `conDesalojo`): quien iba a un área o a
 * un puesto dentro de la distancia va al refugio; al acabar, la de siempre. Lo pone y lo quita la escena.
 */
export const REFUGIO = "refugio";
let desalojoS3: { readonly modelo: ModeloJornada; readonly cierra: (area: string) => boolean } | undefined;
/** Empieza el desalojo del 3 (`cierra`: las áreas dentro de la distancia; «puesto» es el de su turno), o lo acaba (sin nada). */
export function desalojarS3(cierra?: (area: string) => boolean): void {
  desalojoS3 = cierra ? { modelo: conDesalojo(JORNADA_S3, { refugio: REFUGIO, cierra }), cierra } : undefined;
}
export const hayDesalojoS3 = (): boolean => !!desalojoS3;
const modeloDe = (id: string): ModeloJornada => (PLAN_S2.includes(id) ? JORNADA_S2 : (desalojoS3?.modelo ?? JORNADA_S3));
/**
 * En el desalojo, su sitio en el refugio (0…, distinto del de los demás), o undefined si no está desalojado. Las horas que
 * no reparte la jornada (comer, dormir, lo libre: en el reino, todo dentro de la distancia), también al refugio, por su
 * orden entre los integrantes.
 */
export function desalojadoDe(id: string, hour: number, dia: number): number | undefined {
  if (!desalojoS3 || PLAN_S2.includes(id)) return undefined;
  const p = plazaDe(desalojoS3.modelo, id, horaDe(hour), dia);
  if (p) return p.area === REFUGIO ? p.hueco : undefined;
  const i = INTEGRANTES_NAVE.indexOf(id);
  return i < 0 ? undefined : i;
}
const horaDe = (hour: number): number => Math.floor(((hour % 24) + 24) % 24);
const enRotacion = (a: string): a is AreaRotacion => (AREAS_ROTACION as readonly string[]).includes(a);

/** El área que le toca a la hora `hour` del día `dia` (undefined si no está en el reparto, o si lo fijo lo lleva a otro sitio). */
export function areaDe(id: string, hour: number, dia: number): AreaRotacion | undefined {
  const p = plazaDe(modeloDe(id), id, horaDe(hour), dia);
  return p && enRotacion(p.area) ? p.area : undefined;
}
/**
 * Su sitio dentro de su área a esa hora (0…aforo−1, distinto del de los demás de allí): el hueco que ocupa
 * (application/sitio-aula.ts `huecosEnArea`).
 */
export function huecoDe(id: string, hour: number, dia: number): number | undefined {
  const p = plazaDe(modeloDe(id), id, horaDe(hour), dia);
  return p && enRotacion(p.area) && p.hueco >= 0 ? p.hueco : undefined;
}
/** Con quién está en su área a esa hora (para los rótulos y las pruebas). */
export function companerosEnArea(id: string, hour: number, dia: number): string[] {
  const m = modeloDe(id);
  const r = jornadaDelDia(m, dia).get(horaDe(hour));
  const a = areaDe(id, hour, dia);
  return a && r ? [...r].filter(([q, p]) => q !== id && p.area === a).map(([q]) => q) : [];
}

/** Quienes comen en el comedor de la nave a la vez (los maestros y las entrenadoras de la isla; la abeja come en su tronco). */
export const COMENSALES: readonly string[] = [...MAESTROS.map((m) => m.id), ...TRAINERS.filter((t) => t.base === "entrenamiento").map((t) => t.id)];
/** Su sitio en el comedor (su orden entre los comensales). */
export const asientoDe = (id: string): number | undefined => {
  const i = COMENSALES.indexOf(enLugarDe(id));
  return i < 0 ? undefined : i;
};
