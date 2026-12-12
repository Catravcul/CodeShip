import { trainerFor } from "../domain/roster";
import { CATEGORIA_ENCARGADO, ENCARGADOS, type Encargado } from "../data/encargados";
import { encargadosDelDia } from "./rotacion";

/**
 * LOS ENCARGADOS EN EL JUEGO (T21, data/encargados.ts; docs/design/santuario3-puestos.md «Encargados»): quién lleva cada
 * puesto a cada hora, cómo se dice su turno y su papel en las listas de miembros, y superarlos: a cada uno se le reta al
 * duelo amistoso en su puesto mientras está de turno (data/duelos-insectos.ts, duelo-amistoso/domain/duelo.ts), cuando
 * ella ya ha superado el entrenamiento de ese puesto (el vínculo que lo desbloquea), y con los 17 superados se abre el
 * santuario 4. Desde D1 los turnos rotan cada día (application/rotacion.ts): `dia` es el día del reloj
 * (`diaDelReloj`); el día 0, el reparto de T21. Puro: la escena, las pruebas y los recorridos lo comparten.
 */

/** El insecto encargado del puesto `post` a la hora `h` del día `dia` (el de turno), si lo hay. */
export const encargadoDe = (post: number, h: number, dia = 0): Encargado | undefined => {
  const hoy = encargadosDelDia(dia);
  const id = trainerFor(hoy, post, h);
  return id ? hoy.find((e) => e.id === id) : undefined;
};

const MANANA = "de 9 a 11 y de 15 a 16";
const MEDIODIA = "de 12 a 14";
/** Cuándo está en `post` (los bloques de la jornada de los miembros, domain/roster.ts). */
export function horasEn(e: Encargado, post: number): string {
  const m = e.shift.manana === post;
  const d = e.shift.mediodia === post;
  return m && d ? "de 9 a 11, de 12 a 14 y de 15 a 16" : m ? MANANA : d ? MEDIODIA : "";
}

/** «puesto 5 de 9 a 11 y de 15 a 16»; con dos puestos, los dos. */
export function turnoTexto(e: Encargado): string {
  const posts = [...new Set([e.shift.manana, e.shift.mediodia].filter((x): x is number => x !== undefined))];
  return posts.map((p) => `puesto ${p} ${horasEn(e, p)}`).join("; ");
}

/** Su papel para las listas de miembros (el Mapa, «Personajes»). */
export function papelDe(e: Encargado): string {
  const C = CATEGORIA_ENCARGADO;
  return `${C.especie} (${C.categorias.join(", ")}): encargado del santuario 3 bajo ${C.porEncima}; hoy, ${turnoTexto(e)} (los puestos rotan cada día); se le reta al duelo en el puesto ${e.duelo}; hechizo «${e.hechizo.nombre}»`;
}

/** Qué pasa si ella reta al duelo al encargado del puesto `post` a la hora `h`. */
export type Duelo =
  | { readonly kind: "sin-turno" }
  | { readonly kind: "en-otro"; readonly e: Encargado; readonly post: number }
  | { readonly kind: "entrena-antes"; readonly e: Encargado }
  | { readonly kind: "superado"; readonly e: Encargado }
  | { readonly kind: "listo"; readonly e: Encargado };

/** El duelo con el encargado de turno en `post` el día `dia`: `passed`, los puestos entrenados; `superados`, los insectos superados. */
export function dueloEn(post: number, h: number, passed: ReadonlySet<number>, superados: ReadonlySet<string>, dia = 0): Duelo {
  const e = encargadoDe(post, h, dia);
  if (!e) return { kind: "sin-turno" };
  if (e.duelo !== post) return { kind: "en-otro", e, post: e.duelo };
  if (superados.has(e.id)) return { kind: "superado", e };
  if (!passed.has(post)) return { kind: "entrena-antes", e };
  return { kind: "listo", e };
}

/** «Insectos superados n/17», y si ya se abre el santuario 4 (solo cuentan los 17: no el pulpo ni la abeja colosales). */
export function progresoInsectos(superados: ReadonlySet<string>): { n: number; de: number; texto: string; abierto: boolean } {
  const n = ENCARGADOS.filter((e) => superados.has(e.id)).length;
  const de = ENCARGADOS.length;
  return { n, de, texto: `Insectos superados ${n}/${de}`, abierto: n >= de };
}

/** Los que faltan por superar, con el puesto donde se les reta el día `dia` y cuándo están allí. */
export function pendientes(superados: ReadonlySet<string>, dia = 0): { e: Encargado; post: number; cuando: string }[] {
  return encargadosDelDia(dia).filter((e) => !superados.has(e.id)).map((e) => ({ e, post: e.duelo, cuando: horasEn(e, e.duelo) }));
}
