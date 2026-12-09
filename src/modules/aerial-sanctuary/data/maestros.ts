import type { Tramo } from "@modules/fauna/domain/miembro-animal";
import { morfologia } from "@modules/fauna/data/morfologia";
import { bloquesMundo, estatura, insectoHumano, marcos } from "@modules/fauna/data/morfologia/insecto-humano";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";
import { INSECT_LENGTH, INSECT_SCALE } from "./bioma";
import { fact } from "./sources";
import { TALLA_HUMANA, type Proporcion } from "@modules/magia/domain/talla";

/**
 * LOS MAESTROS DEL SANTUARIO 3 (Berón, 2026-12-07: «los insectos de sanctuary3 son artificiales con inteligencia
 * humana, ya saben lo que se le enseñará al pulpo, y son los maestros de sanctuary3… deberías adaptar las instalaciones
 * para que puedan realizar las tareas y desplazarse entre los objetos; tienen su jornada, su entrenamiento, comida y
 * descanso»). FICCIÓN: cada insecto gigante de la nave (uno por especie, ×400) es un insecto-humano artificial
 * (fauna/data/morfologia/insecto-humano.ts) que enseña. Lo real: cada materia sale de lo que su especie hace de verdad
 * (con su fuente), las posturas de yoga (Iyengar 1966) y los muebles a la medida humana escalados a su estatura.
 *
 * Sin escuela propia desde D34 (T43; antes, una tarima en el centro del lago): viven en las ramas de los cedros (comen,
 * entrenan, hacen yoga, descansan y duermen en ellas; las sociales duermen en los nidos bajo sus horquillas:
 * plantas-nave.ts), dan sus clases en el piso de clase del campus, a talla humana (application/sitio-aula.ts), y enseñan a
 * la abeja junto a su tronco (`maestrosPlan`).
 * Docs: docs/design/maestros-s3.md.
 */

/** Un maestro: su especie, qué enseña y por qué (lo real de su especie), y las lecciones del pulpo y la abeja que da. */
export interface MaestroDef {
  /** La especie (data/bioma.ts, y su morfología de fauna/data/morfologia). */
  readonly id: string;
  /** Cómo se le llama («la abeja»). */
  readonly nombre: string;
  /** Su materia (además del yoga, que enseñan todos por turnos). */
  readonly materia: string;
  /** Lo que su especie hace de verdad y que la hace maestra de eso, con su fuente. */
  readonly porque: string;
  /** Las lecciones del pulpo (sanctuary-one/data/pulpo-lecciones.ts) y la abeja (data/abeja-lecciones.ts) que da. */
  readonly lecciones: readonly string[];
  /** Duerme en un nido colgado bajo una horquilla (las sociales) o posada en una rama. */
  readonly nido?: boolean;
}

const W = (p: string) => `Wikipedia, ${p}`;
const M = (id: string, nombre: string, materia: string, porque: string, lecciones: readonly string[], nido = false): MaestroDef => ({ id, nombre, materia, porque, lecciones, ...(nido ? { nido } : {}) });

/** Los 17 maestros, uno por insecto gigante de la nave (data/bioma.ts S3_PER_HUMAN). */
export const MAESTROS: readonly MaestroDef[] = [
  M("drosophila", "la mosca de la fruta", "hablar: el balbuceo", `el macho canta a la hembra vibrando un ala (${W("Drosophila melanogaster")})`, ["pul-balbuceo", "abe-balbuceo"]),
  M("saltamontes", "la langosta", "hablar: palabras y frases", `canta frotando las patas contra las alas (estridulación: ${W("Locust")})`, ["pul-palabras", "abe-palabras", "pul-frases", "abe-frases"]),
  M("hormiga", "la hormiga", "conversar y contar", `se habla con las antenas y se pasa la comida boca a boca; las hormigas del desierto cuentan sus pasos (Wittlinger, Wehner y Wolf 2006, Science 312)`, ["pul-conversar", "abe-conversar", "abe-contar"], true),
  M("mariposa", "la mariposa apolo", "dibujar: garabatos", `sus alas se pintan con escamas de colores (${W("Lepidoptera")})`, ["pul-garabatos", "abe-garabatos"]),
  M("mariquita", "la mariquita", "las formas y la tinta", `sus puntos simétricos; suelta un líquido amarillo de las patas para defenderse (sangrado reflejo: ${W("Coccinellidae")})`, ["pul-formas", "abe-formas", "pul-tinta"]),
  M("crisopa", "la crisopa", "dibujar del natural", `nuestro: sus alas de encaje, dibujadas vena a vena`, ["pul-ballena", "abe-flor"]),
  M("abeja", "la abeja", "la danza", `dice dónde hay flores bailando la danza del meneo (von Frisch 1967)`, ["abe-danza"], true),
  M("abejorro", "el abejorro", "polinizar", `suelta el polen haciendo vibrar la flor (polinización por vibración: ${W("Bumblebee")})`, ["abe-polinizar"], true),
  M("pelotero", "el escarabajo pelotero", "llevar cargas", `los peloteros están entre los insectos más fuertes por su peso (Knell y Allen 2004, Onthophagus taurus)`, ["abe-cargar"]),
  M("avispon", "el avispón", "vigilar", `conoce el otro lado del «te he visto» de las abejas asiáticas (Tan et al. 2012)`, ["abe-vigilar"], true),
  M("mantis", "la mantis", "el camuflaje", `se balancea como una hoja al moverse y acecha inmóvil (${W("European mantis")})`, ["pul-camuflaje"]),
  M("cucaracha", "la cucaracha", "abrir y explorar", `explora cada rendija con sus antenas (${W("American cockroach")})`, ["pul-frasco"]),
  M("asilido", "el asílido", "coordinar las patas", `caza al vuelo atrapando con las seis patas (${W("Asilidae")})`, ["pul-brazos"]),
  M("libelula", "la libélula", "salir del agua", `su ninfa vive en el agua y sale de ella para hacerse adulta (${W("Dragonfly")})`, ["pul-fuera"]),
  M("mosca", "la mosca", "el aseo y el autocuidado", `se limpia frotando las patas, la cabeza y las alas (${W("Housefly")})`, []),
  M("sirfido", "el sírfido", "el equilibrio", `se cierne inmóvil en el aire y sale disparado (${W("Episyrphus balteatus")})`, []),
  M("carronero", "el escarabajo enterrador", "cuidar de las crías", `la pareja cuida y alimenta a sus larvas (${W("Nicrophorus")})`, []),
];

/** El maestro de una lección del pulpo o de la abeja, si la da uno. */
export const maestroDeLeccion = (leccion: string): MaestroDef | undefined => MAESTROS.find((m) => m.lecciones.includes(leccion));

/** Lo que hace a cada hora. */
export type QueHaceMaestro = "dormir" | "desayuno" | "entrenar" | "yoga" | "clase" | "comida" | "descanso" | "cena" | "puesto" | "libre";

/**
 * SU JORNADA (licencia: las horas son nuestras, sobre el día de la tripulación de la ISS: unas 8,5 h de sueño, ~2 h de
 * ejercicio y las comidas juntos; NASA, «Daily life aboard the ISS»). El yoga lo guía cada día uno, por turnos.
 * T21 (Berón 14:57, «son los encargados del sanctuary3… realizan jornadas»): sus horas de trabajo son las de la jornada
 * de los miembros (domain/roster.ts, la de las entrenadoras): entrenamiento 8–9 y 14–15, tareas 9–11, 12–14 y 15–16 y
 * comida 11–12. En las tareas cada uno va a su **puesto** del entrenamiento de astronauta si tiene turno en ese bloque
 * (data/encargados.ts); si no, prepara en su pizarra las lecciones del pulpo y la abeja. De 16 a 18 enseña a la abeja
 * (lo de T11) o, si le toca, los elementales sobre el mar a los recién llegados (D7: application/clase-elementales.ts).
 * D7 (Berón 2026-12-08: «en su tiempo libre salen a volar, explorar y jugar con los animales»): de 20 a 21:30, su tiempo
 * libre, fuera de la montaña, en su forma de insecto (`FORMA_HUMANA`).
 */
export const JORNADA_MAESTRO: readonly Tramo<QueHaceMaestro>[] = [
  { desde: 0, que: "dormir", label: "duerme en su rama del cedro" },
  { desde: 6, que: "desayuno", label: "desayuna sentado en su rama" },
  { desde: 7, que: "yoga", label: "yoga en su rama, todos a la vez" },
  { desde: 8, que: "entrenar", label: "entrena en su rama: se agacha, se levanta y hace el guerrero" },
  { desde: 9, que: "puesto", label: "dirige su puesto del entrenamiento de astronauta" },
  { desde: 11, que: "comida", label: "come sentado en su rama" },
  { desde: 12, que: "puesto", label: "dirige su puesto del entrenamiento de astronauta" },
  { desde: 14, que: "entrenar", label: "entrena en su rama: se agacha, se levanta y hace el guerrero" },
  { desde: 15, que: "puesto", label: "dirige su puesto del entrenamiento de astronauta" },
  { desde: 16, que: "clase", label: "en el aula (el piso de clase), a talla humana, prepara las lecciones del pulpo y la abeja" },
  { desde: 18, que: "yoga", label: "yoga de la tarde en su rama" },
  { desde: 19, que: "cena", label: "cena sentado en su rama" },
  { desde: 20, que: "libre", label: "tiempo libre fuera de la montaña" },
  { desde: 21.5, que: "descanso", label: "descansa sentado en su rama" },
  { desde: 22, que: "dormir", label: "duerme en su rama del cedro" },
];
export const JORNADA_FUENTE = fact(1, "licencia", "nuestro: las horas de la jornada de los maestros, sobre el día de la tripulación de la ISS (NASA: ~8,5 h de sueño, ~2 h de ejercicio diario, comidas juntos) y, desde T21, los bloques de tareas de la jornada de los miembros (WorkRoster de Cold Sanctuary)");

/**
 * SU TALLA EN LOS PUESTOS (ficción, T21: «en el sanctuary3 ya hay magia disponible»): las salas del entrenamiento son a
 * la medida humana, así que al entrar en su puesto cada encargado se encoge con su hechizo a la talla de una persona
 * alta (la mosca de la fruta, que ya mide 1,2 m, crece hasta ella) y al salir vuelve a su tamaño.
 */
export const TALLA_PUESTO = TALLA_HUMANA.value;

/** Su ancho por metro de estatura, erguido y sin antenas (para su hechizo de talla: magia/domain/talla.ts). */
export function proporcionMaestro(id: string): Proporcion {
  const { m } = maestroMorf(id);
  const bs = bloquesMundo(m.esqueleto, marcos(m.esqueleto)).filter((b) => !b.id.startsWith("antena"));
  const xs = bs.flatMap((b) => b.esquinas.map((e) => e[0]));
  return { ancho: (Math.max(...xs) - Math.min(...xs)) / estatura(m) };
}

/**
 * SU FORMA HUMANA (ficción, D7, Berón 2026-12-08: «tienen forma humana por un hechizo que desactivan al salir de la
 * montaña»; fuera son insectos normales). Dentro de la montaña son insecto-humanos (erguidos, con brazos y manos:
 * fauna/data/morfologia/insecto-humano.ts); al salir por una compuerta deshacen el hechizo y quedan con la forma de su
 * especie (su morfología de fauna, al mismo tamaño), y al volver lo lanzan de nuevo antes de entrar.
 */
export const FORMA_HUMANA = { id: "forma-humana", nombre: "Forma humana", duracionS: 1.5, realidad: "ficcion" } as const;

/** Lo que hace en su tiempo libre fuera (D7): vuela alrededor de la montaña, la explora a pie o juega con sus animales. */
export type Libre = "vuela" | "explora" | "juega";
export const LIBRE_TEXTO: Readonly<Record<Libre, string>> = {
  vuela: "vuela alrededor de la montaña",
  explora: "explora la montaña a pie",
  juega: "juega con los animales de la montaña",
};
/** Qué hace en su tiempo libre el día `day` (por turnos: cada día otra cosa, y no todos lo mismo). */
export const libreDe = (id: string, day: number): Libre => {
  const i = MAESTROS.findIndex((m) => m.id === id);
  const k = (((i + Math.floor(day)) % 3) + 3) % 3;
  return (["vuela", "explora", "juega"] as const)[k]!;
};

/** El maestro que guía el yoga el día `day` (por turnos). */
export const guiaDelDia = (day: number): MaestroDef => MAESTROS[((Math.floor(day) % MAESTROS.length) + MAESTROS.length) % MAESTROS.length]!;

/** Un maestro y su tamaño (m, en el mundo). */
export interface Puesto {
  readonly def: MaestroDef;
  /** Su morfología de insecto-humano y cuántos metros mide un L de ella. */
  readonly m: Morfologia;
  readonly escala: number;
  /** Su estatura (m) y su escala humana (estatura / 1,7 m). */
  readonly est: number;
  readonly k: number;
}

/**
 * Junto a quién enseñan a la abeja (D34, T43: sin posadero en el centro): donde ella se agarra al tronco de su cedro
 * (domain/abeja-miembro.ts troncoDeReposo), la normal de la corteza y lo que ella mide.
 */
export interface JuntoAbeja {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly nx: number;
  readonly nz: number;
  readonly largo: number;
}

/**
 * LOS MAESTROS EN LA NAVE (D34, T43; Berón 2026-12-09: «no recuerdo haber pedido que den clases en una tarima de la isla;
 * se supone que ya tenemos un piso de clase»): sin escuela propia. Viven en las ramas de los cedros (comen, entrenan y
 * hacen yoga en su rama, a su tamaño), dan clase en el piso de clase a talla humana (application/sitio-aula.ts) y enseñan
 * a la abeja junto a su tronco (`abeja`).
 */
export interface MaestrosPlan {
  readonly puestos: readonly Puesto[];
  /** Donde está la abeja que aprende (en su tronco), si la hay. */
  readonly abeja?: JuntoAbeja;
}

/** La estatura humana con que se mide su escala humana (estatura / 1,7 m; nuestro). */
const HUMANO_M = 1.7;

const MORF = new Map<string, { m: Morfologia; est: number; escala: number }>();
/** La morfología de insecto-humano de una especie, su escala (m por L) y su estatura (m). Una vez por especie. */
export function maestroMorf(id: string): { m: Morfologia; est: number; escala: number } {
  let r = MORF.get(id);
  if (!r) {
    const m = insectoHumano(morfologia(id)!);
    const escala = INSECT_LENGTH[id]!.value * INSECT_SCALE.value;
    r = { m, escala, est: estatura(m) * escala };
    MORF.set(id, r);
  }
  return r;
}

/** Los 17 maestros con su tamaño (en el orden de MAESTROS) y, si la hay, la abeja junto a la que enseñan. */
export function maestrosPlan(abeja?: JuntoAbeja): MaestrosPlan {
  const puestos = MAESTROS.map((def) => {
    const d = maestroMorf(def.id);
    return { def, m: d.m, escala: d.escala, est: d.est, k: d.est / HUMANO_M };
  });
  return { puestos, ...(abeja ? { abeja } : {}) };
}
