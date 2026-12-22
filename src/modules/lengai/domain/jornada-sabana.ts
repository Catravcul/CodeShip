import { STAFF } from "@modules/sanctuary-one/data/site";
import { plazaDe, type AreaJornada, type MiembroJornada, type ModeloJornada } from "@modules/jornada/domain/reparto";
import type { Activity } from "@modules/sanctuary-one/domain/motion";
import { ASIENTOS_MATRIZ, CAMAS_MATRIZ } from "../data/matriz-plano";
import { CAMAS_POR_VIVIENDA, SILLAS_COMEDOR, type Puesto } from "./residencias";

/**
 * LA JORNADA DE LOS HUMANOS EN LA SABANA (Berón 2026-12-20: «agrega a los humanos a la nueva sabana, imagino que allí no
 * podrán realizar jornadas?»). Sí pueden: la sabana tiene sus dos edificios-árbol, el centro de entrenamiento y la escuela,
 * así que su día es el del santuario 1 (motion.ts WORKDAY: desayuno, entrenamiento, tareas, comida, libre, dormir) con la
 * jornada diaria aleatoria común (D148, modules/jornada): cada día a cada uno le toca otra sala, mezclado con otros.
 *
 * - **Entrenamiento**, en las salas del centro de entrenamiento (yoga, meditación, gimnasio, artes marciales y sus discos
 *   y terrazas de práctica).
 * - **Tareas**, en la escuela: sus laboratorios, el invernadero, la biblioteca, el aula, las terrazas y el observatorio.
 * - **Libre**, en los miradores y jardines de los dos edificios y en las salas de cristal de la Matriz (su salón, los
 *   talleres, salud, formación, el control de la energía y los invernaderos: sus láminas las dibujan con gente).
 * - **Desayuno, comida y dormir**, en casa (Berón 2026-12-21: «se pueden distribuir entre el maestro y el nuevo edificio
 *   de residencias»): 24 viven en las Residencias Comunitarias, cada uno en su vivienda (la familia de Ducristin, Gallarle y
 *   Neo, junta) y comen en su comedor comunitario; los otros 9, en la residencia de la Matriz Fundacional (la cápsula
 *   colgante del árbol este, sus nueve camas) y comen en su cocina (la cápsula colgante del árbol oeste). Cada uno tiene su cama y su silla. Quién va a cada
 *   edificio es nuestro.
 *
 * Los aforos (cuántos a la vez) son nuestros, de lo que cabe en cada sala con 1,2 m entre uno y otro (prueba). Lo fijo:
 * Sadhguru da yoga (como en el 1, data/jornada.ts ROLES) y en las tareas medita; la Magnate, la maestra del santuario,
 * enseña en la biblioteca; Neo, el niño, va al aula. Puro.
 */
export type EdificioSabana = "centro" | "escuela" | "residencias" | "matriz";
/** What one is seen doing there. */
export type Hace = "asana" | "meditar" | "fuerza" | "lucha" | "laboratorio" | "estudiar" | "mirar" | "comer" | "dormir";

export interface AreaSabana {
  readonly id: string;
  readonly edificio: EdificioSabana;
  /** The building's floor (its plan's `pisos`). */
  readonly piso: string;
  readonly aforo: number;
  readonly hace: Hace;
  readonly nombre: string;
}

const A = (id: string, edificio: EdificioSabana, piso: string, aforo: number, hace: Hace, nombre: string): AreaSabana => ({ id, edificio, piso, aforo, hace, nombre });

export const AREAS_ENTRENO_SABANA: readonly AreaSabana[] = [
  A("yoga", "centro", "yoga", 8, "asana", "la sala de yoga"),
  A("yogaAlto", "centro", "yogaAlto", 5, "asana", "la planta alta de yoga"),
  A("meditacion", "centro", "meditacion", 8, "meditar", "la sala de meditación"),
  A("gimnasio", "centro", "gimnasio", 8, "fuerza", "el gimnasio de fuerza"),
  A("discoGimnasio", "centro", "discoGimnasio", 8, "fuerza", "el disco de práctica del gimnasio"),
  A("marciales", "centro", "marciales", 6, "lucha", "la sala de artes marciales"),
  A("discoMarciales", "centro", "discoMarciales", 6, "lucha", "el disco de práctica de artes marciales"),
  A("tatami", "centro", "tatami", 4, "lucha", "el tatami al aire libre"),
];
export const AREAS_TAREAS_SABANA: readonly AreaSabana[] = [
  A("quimica", "escuela", "quimica", 6, "laboratorio", "el pabellón de química"),
  A("fisica", "escuela", "fisica", 6, "laboratorio", "el pabellón de física y mecánica"),
  A("biologia", "escuela", "biologia", 6, "laboratorio", "el invernadero de biología"),
  A("biblioteca", "escuela", "biblioteca", 8, "estudiar", "la biblioteca"),
  A("aula", "escuela", "aula", 4, "estudiar", "el aula al aire libre"),
  A("investigacion", "escuela", "investigacion", 4, "estudiar", "la terraza de investigación"),
  A("observatorio", "escuela", "observatorio", 5, "mirar", "el observatorio"),
];
export const AREAS_LIBRE_SABANA: readonly AreaSabana[] = [
  A("mirador", "centro", "mirador", 5, "mirar", "la torre de observación"),
  A("jardin", "centro", "jardin", 5, "mirar", "el jardín colgante"),
  A("este", "centro", "este", 4, "mirar", "las terrazas del este"),
  A("observacion", "centro", "observacion", 5, "mirar", "el pie de la torre de observación"),
  A("velas", "escuela", "velas", 4, "mirar", "la terraza de las velas"),
  A("lucernario", "escuela", "lucernario", 6, "mirar", "la terraza de la biblioteca"),
  A("estudio", "escuela", "estudio", 4, "estudiar", "la terraza de estudio"),
  // and the Matriz's glass rooms (Berón 2026-12-21: its rooms with people, as its sheets draw them)
  A("matriz-salon", "matriz", "A-n4", 6, "mirar", "el salón central de la Matriz"),
  A("matriz-talleres", "matriz", "A-oeste", 4, "laboratorio", "los talleres de la Matriz"),
  A("matriz-salud", "matriz", "A-este", 3, "laboratorio", "la sala de salud de la Matriz"),
  A("matriz-formacion", "matriz", "A-biblioteca", 4, "asana", "la sala de formación de la Matriz"),
  A("matriz-energia", "matriz", "A-control", 3, "mirar", "el control de la energía de la Matriz"),
  A("matriz-invernadero-oeste", "matriz", "B-n3", 3, "mirar", "el invernadero oeste de la Matriz"),
  A("matriz-invernadero-este", "matriz", "C-n3", 3, "mirar", "el invernadero este de la Matriz"),
];
export const AREAS_SABANA: readonly AreaSabana[] = [...AREAS_ENTRENO_SABANA, ...AREAS_TAREAS_SABANA, ...AREAS_LIBRE_SABANA];
export const areaSabana = (id: string): AreaSabana => AREAS_SABANA.find((a) => a.id === id)!;

/** Who lives in the Matriz (its residence pod holds nine beds) and who in the Residencias (the family together, in V02). */
export const VECINOS_MATRIZ = ["JefeConstruccion", "Nesvitor", "Julian", "Fausto", "David", "Adonis", "Yulo", "Lale", "Ivelyna"] as const;
const FAMILIA = { vivienda: "V02", miembros: ["Gallarle", "Ducristin", "Neo"] } as const;
export const VECINOS_RESIDENCIAS: readonly string[] = [
  ...FAMILIA.miembros,
  ...STAFF.filter((id) => !(VECINOS_MATRIZ as readonly string[]).includes(id) && !(FAMILIA.miembros as readonly string[]).includes(id)),
];

/**
 * The other homes' beds as (home, first sleeping spot of that bed): the first bed of every home before any second one, so
 * two neighbours sharing a home sleep in beds of their own (a double bed's two spots come one after the other, with the
 * same head).
 */
const PLAZAS_RESIDENCIAS: readonly (readonly [string, number])[] = (() => {
  const casas = [...CAMAS_POR_VIVIENDA.keys()].filter((v) => v !== FAMILIA.vivienda);
  const camas = new Map(
    casas.map((v) => {
      const s = CAMAS_POR_VIVIENDA.get(v)!;
      return [v, s.map((p, i) => i).filter((i) => i === 0 || Math.abs(s[i]!.a - s[i - 1]!.a) > 0.01 || Math.hypot(s[i]!.bx - s[i - 1]!.bx, s[i]!.by - s[i - 1]!.by) > 1.2)] as const;
    }),
  );
  const max = Math.max(...[...camas.values()].map((c) => c.length));
  return Array.from({ length: max }, (_, h) => casas.filter((v) => camas.get(v)!.length > h).map((v) => [v, camas.get(v)![h]!] as const)).flat();
})();

/** Each one's home: the building, the room and its bed. */
function casa(id: string): { edificio: EdificioSabana; piso: string; nombre: string; aforo: number; hueco: number; cama: Puesto } {
  const f = (FAMILIA.miembros as readonly string[]).indexOf(id);
  if (f >= 0) {
    const camas = CAMAS_POR_VIVIENDA.get(FAMILIA.vivienda)!;
    return { edificio: "residencias", piso: FAMILIA.vivienda, nombre: `su vivienda (${FAMILIA.vivienda})`, aforo: camas.length, hueco: f, cama: camas[f]! };
  }
  const r = VECINOS_RESIDENCIAS.indexOf(id);
  if (r >= 0) {
    // One to a home first, then a second one in the homes with more beds (18 homes for 24: N2's fewer, bigger domes).
    const [v, h] = PLAZAS_RESIDENCIAS[(r - FAMILIA.miembros.length) % PLAZAS_RESIDENCIAS.length]!;
    const camas = CAMAS_POR_VIVIENDA.get(v)!;
    return { edificio: "residencias", piso: v, nombre: `su vivienda (${v})`, aforo: camas.length, hueco: h, cama: camas[h]! };
  }
  const i = Math.max(0, (VECINOS_MATRIZ as readonly string[]).indexOf(id)) % CAMAS_MATRIZ.length;
  const c = CAMAS_MATRIZ[i]!;
  return { edificio: "matriz", piso: c.piso, nombre: "la residencia de la Matriz", aforo: CAMAS_MATRIZ.length, hueco: i, cama: { piso: c.piso, bx: c.bx, by: c.by, z: c.z, a: c.cabecera, ax: c.ax, ay: c.ay } };
}

/** Where each one sleeps: their home (one area per room) and their bed. */
export function dormitorioDe(id: string): { area: AreaSabana; hueco: number; puesto: Puesto } {
  const c = casa(id);
  const area = A(c.edificio === "matriz" ? "dormitorio-matriz" : `vivienda:${c.piso}`, c.edificio, c.piso, c.aforo, "dormir", c.nombre);
  return { area, hueco: c.hueco, puesto: c.cama };
}
export const COMEDOR_RESIDENCIAS = A("comedor-residencias", "residencias", "A01-N1", SILLAS_COMEDOR.length, "comer", "el comedor comunitario de las Residencias");
const SILLAS_MATRIZ: readonly Puesto[] = ASIENTOS_MATRIZ.map((s) => ({ piso: s.piso, bx: s.bx, by: s.by, z: s.z, a: s.mira, ax: s.ax, ay: s.ay }));
export const COMEDOR_MATRIZ = A("comedor-matriz", "matriz", "B-n2", SILLAS_MATRIZ.length, "comer", "la cocina comunitaria de la Matriz");
/** Where each one eats: their building's dining hall, always the same chair. */
export function comedorDe(id: string): { area: AreaSabana; hueco: number; puesto: Puesto } {
  const r = VECINOS_RESIDENCIAS.indexOf(id);
  if (r >= 0) return { area: COMEDOR_RESIDENCIAS, hueco: r, puesto: SILLAS_COMEDOR[r % SILLAS_COMEDOR.length]! };
  const i = Math.max(0, (VECINOS_MATRIZ as readonly string[]).indexOf(id));
  return { area: COMEDOR_MATRIZ, hueco: i, puesto: SILLAS_MATRIZ[i % SILLAS_MATRIZ.length]! };
}

/** Who has their own place (Cold Sanctuary's roles, as in the 1: data/jornada.ts ROLES). */
const FIJO: Readonly<Record<string, { entrenamiento?: string; tareas?: string }>> = {
  Sadhguru: { entrenamiento: "yoga", tareas: "meditacion" },
  Nevaeh: { tareas: "biblioteca" },
  Neo: { tareas: "aula", entrenamiento: "tatami" },
};

const modelo = (k: "entrenamiento" | "tareas" | "libre", areas: readonly AreaSabana[]): ModeloJornada => ({
  semilla: `sabana:${k}`,
  bloques: [0],
  areas: areas.map((a): AreaJornada => ({ id: a.id, aforo: a.aforo })),
  miembros: STAFF.map((id): MiembroJornada => {
    const f = k === "libre" ? undefined : FIJO[id]?.[k];
    return f ? { id, fijo: () => f } : { id };
  }),
});
export const JORNADA_SABANA_ENTRENO = modelo("entrenamiento", AREAS_ENTRENO_SABANA);
export const JORNADA_SABANA_TAREAS = modelo("tareas", AREAS_TAREAS_SABANA);
export const JORNADA_SABANA_LIBRE = modelo("libre", AREAS_LIBRE_SABANA);

/** Where someone is for an activity on day `dia`: the area and their place in it (0…). */
export interface PlazaSabana {
  readonly area: AreaSabana;
  readonly hueco: number;
  /** A bed or a chair of its own (lying on it, or sitting). */
  readonly puesto?: Puesto;
}

export function plazaSabana(id: string, act: Activity, dia: number): PlazaSabana {
  const n = Math.max(0, STAFF.indexOf(id));
  if (act === "dormir") return dormitorioDe(id);
  if (act === "desayuno" || act === "comida") return comedorDe(id);
  const m = act === "entrenamiento" ? JORNADA_SABANA_ENTRENO : act === "tareas" ? JORNADA_SABANA_TAREAS : JORNADA_SABANA_LIBRE;
  const p = plazaDe(m, id, 0, dia);
  const area = areaSabana(p?.area ?? m.areas[n % m.areas.length]!.id);
  // A fixed place outside the model (Sadhguru meditating) has no hole of its own there: the first one, his.
  return { area, hueco: p && p.hueco >= 0 ? p.hueco : 0 };
}
