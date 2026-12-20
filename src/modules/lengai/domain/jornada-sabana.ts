import { STAFF } from "@modules/sanctuary-one/data/site";
import { plazaDe, type AreaJornada, type MiembroJornada, type ModeloJornada } from "@modules/jornada/domain/reparto";
import type { Activity } from "@modules/sanctuary-one/domain/motion";

/**
 * LA JORNADA DE LOS HUMANOS EN LA SABANA (Berón 2026-12-20: «agrega a los humanos a la nueva sabana, imagino que allí no
 * podrán realizar jornadas?»). Sí pueden: la sabana tiene sus dos edificios-árbol, el centro de entrenamiento y la escuela,
 * así que su día es el del santuario 1 (motion.ts WORKDAY: desayuno, entrenamiento, tareas, comida, libre, dormir) con la
 * jornada diaria aleatoria común (D148, modules/jornada): cada día a cada uno le toca otra sala, mezclado con otros.
 *
 * - **Entrenamiento**, en las salas del centro de entrenamiento (yoga, meditación, gimnasio, artes marciales y sus discos
 *   y terrazas de práctica).
 * - **Tareas**, en la escuela: sus laboratorios, el invernadero, la biblioteca, el aula, las terrazas y el observatorio.
 * - **Libre**, en los miradores y jardines de los dos edificios.
 * - **Desayuno y comida**, en corro en la gran plataforma descubierta del centro; **dormir**, en el área de descanso de la
 *   torre (tumbonas y fuente). Nuestro: la sabana aún no tiene comedor ni residencia con camas (pendientes.md).
 *
 * Los aforos (cuántos a la vez) son nuestros, de lo que cabe en cada sala con 1,2 m entre uno y otro (prueba). Lo fijo:
 * Sadhguru da yoga (como en el 1, data/jornada.ts ROLES) y en las tareas medita; la Magnate, la maestra del santuario,
 * enseña en la biblioteca; Neo, el niño, va al aula. Puro.
 */
export type EdificioSabana = "centro" | "escuela";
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
];
/** Where everyone eats (in a ring on the open platform) and sleeps (the tower's rest area): one place each. */
export const COMEDOR_SABANA = A("comedor", "centro", "plataforma", STAFF.length, "comer", "la plataforma central");
export const DORMITORIO_SABANA = A("dormitorio", "centro", "descanso", STAFF.length, "dormir", "el área de descanso de la torre");

export const AREAS_SABANA: readonly AreaSabana[] = [...AREAS_ENTRENO_SABANA, ...AREAS_TAREAS_SABANA, ...AREAS_LIBRE_SABANA, COMEDOR_SABANA, DORMITORIO_SABANA];
export const areaSabana = (id: string): AreaSabana => AREAS_SABANA.find((a) => a.id === id)!;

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
}

export function plazaSabana(id: string, act: Activity, dia: number): PlazaSabana {
  const n = Math.max(0, STAFF.indexOf(id));
  if (act === "dormir") return { area: DORMITORIO_SABANA, hueco: n };
  if (act === "desayuno" || act === "comida") return { area: COMEDOR_SABANA, hueco: n };
  const m = act === "entrenamiento" ? JORNADA_SABANA_ENTRENO : act === "tareas" ? JORNADA_SABANA_TAREAS : JORNADA_SABANA_LIBRE;
  const p = plazaDe(m, id, 0, dia);
  const area = areaSabana(p?.area ?? m.areas[n % m.areas.length]!.id);
  // A fixed place outside the model (Sadhguru meditating) has no hole of its own there: the first one, his.
  return { area, hueco: p && p.hueco >= 0 ? p.hueco : 0 };
}
