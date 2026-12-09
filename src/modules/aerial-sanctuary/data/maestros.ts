import type { Rect } from "../domain/walk";
import type { AreaDef } from "./layout";
import type { Tramo } from "@modules/fauna/domain/miembro-animal";
import { morfologia } from "@modules/fauna/data/morfologia";
import { bloquesMundo, estatura, insectoHumano, marcos } from "@modules/fauna/data/morfologia/insecto-humano";
import { asiento } from "@modules/fauna/data/morfologia/insecto-humano-tareas";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";
import { INSECT_LENGTH, INSECT_SCALE } from "./bioma";
import { TARIMA } from "./fixtures";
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
 * Su escuela está en la tarima que flota en el centro del lago (sin isla desde T35, D18), al norte del posadero de la abeja: una tarima con una calle por maestro, de
 * ancho y fondo a su tamaño (`escuelaPlan`), y un pasillo libre hasta el posadero, donde enseñan a la abeja. Descansan y
 * duermen en las ramas de los árboles colosales (las sociales, en los nidos bajo sus horquillas: plantas-nave.ts).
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
  { desde: 0, que: "dormir", label: "duerme en su rama de la glicinia" },
  { desde: 6, que: "desayuno", label: "desayuna sentado a su mesa de la escuela" },
  { desde: 7, que: "yoga", label: "clase de yoga en su esterilla" },
  { desde: 8, que: "entrenar", label: "entrena: levanta su carga y hace el guerrero" },
  { desde: 9, que: "puesto", label: "dirige su puesto del entrenamiento de astronauta" },
  { desde: 11, que: "comida", label: "come sentado a su mesa" },
  { desde: 12, que: "puesto", label: "dirige su puesto del entrenamiento de astronauta" },
  { desde: 14, que: "entrenar", label: "entrena: levanta su carga y hace el guerrero" },
  { desde: 15, que: "puesto", label: "dirige su puesto del entrenamiento de astronauta" },
  { desde: 16, que: "clase", label: "prepara en su pizarra las lecciones del pulpo y la abeja" },
  { desde: 18, que: "yoga", label: "yoga de la tarde en su esterilla" },
  { desde: 19, que: "cena", label: "cena sentado a su mesa" },
  { desde: 20, que: "libre", label: "tiempo libre fuera de la montaña" },
  { desde: 21.5, que: "descanso", label: "descansa sentado en su rama" },
  { desde: 22, que: "dormir", label: "duerme en su rama de la glicinia" },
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

/**
 * LA MEDIDA HUMANA de los muebles, escalada a cada maestro por su estatura / 1,7 m (nuestro). Real: la esterilla de
 * yoga de 183 × 61 cm (la medida corriente), el asiento a la altura de su muslo sentado (como una silla de 45 cm) y la
 * mesa 29 cm por encima (una de 74 cm).
 */
export const MEDIDA = {
  humano: 1.7,
  esterilla: { largo: 1.83, ancho: 0.61, grueso: 0.006 },
  mesa: { ancho: 1.2, fondo: 0.6, sobreAsiento: 0.29 },
  taburete: { lado: 0.4 },
  pizarra: { ancho: 1.2, alto: 1.0, desde: 0.9, grueso: 0.05 },
  carga: { lado: 0.3 },
} as const;
export const MEDIDA_FUENTE = fact(1.83, "real", "esterilla de yoga corriente de 183 × 61 cm; silla de 45 cm y mesa de 74 cm (escaladas a cada maestro: nuestro)");

/**
 * LAS REGLAS DE LA ESCUELA (nuestro; reglas.md §2.5, «al menos 2 m entre elementos», escalado a gigantes): entre dos
 * calles, al menos 2 m o un tercio de la estatura del mayor de los dos; el pasillo hasta el posadero, tan ancho como el
 * maestro más ancho y 2 m a cada lado; delante de las esterillas, un paso de un tercio del mayor.
 */
export const ESCUELA = { pasoMin: 2, pasoEst: 1 / 3, anchoEst: 0.5, margen: 4, frenteGarden: 4 } as const;

/** Un maestro, su tamaño y su calle de la escuela (m, en el mundo). Todos miran al sur, al posadero de la abeja. */
export interface Puesto {
  readonly def: MaestroDef;
  /** Su morfología de insecto-humano y cuántos metros mide un L de ella. */
  readonly m: Morfologia;
  readonly escala: number;
  /** Su estatura (m) y su escala humana (estatura / 1,7 m). */
  readonly est: number;
  readonly k: number;
  /** Su calle (la tarima entera de norte a sur, de su ancho). */
  readonly calle: Rect;
  readonly x: number;
  readonly esterilla: Rect;
  /** Donde aterriza y despega, y entrena con su carga (entre la esterilla y la mesa). */
  readonly patio: { readonly x: number; readonly z: number };
  readonly carga: { readonly x: number; readonly z: number; readonly lado: number };
  readonly mesa: Rect & { readonly alto: number };
  readonly taburete: Rect & { readonly alto: number };
  /** Dónde queda su cuerpo sentado a la mesa (mirando al sur, los muslos sobre el taburete). */
  readonly sentado: { readonly x: number; readonly z: number };
  readonly pizarra: { readonly x: number; readonly z: number; readonly ancho: number; readonly alto: number; readonly y0: number; readonly grueso: number };
  /** Ante su pizarra, mirándola (al norte). */
  readonly ante: { readonly x: number; readonly z: number };
}

export interface EscuelaPlan {
  readonly puestos: readonly Puesto[];
  /** La tarima de la escuela y su altura. */
  readonly tarima: Rect;
  readonly y: number;
  /** El pasillo libre desde la escuela hasta el posadero (sin plantas). */
  readonly pasillo: Rect;
  /** La fila de delante (z) por donde se va de una calle a otra. */
  readonly frente: number;
  /** Donde el guía del yoga se pone, mirando a la clase (al norte), y donde se enseña a la abeja (mirando al sur). */
  readonly guia: { readonly x: number; readonly z: number };
  readonly alumna: { readonly x: number; readonly z: number; readonly y: number };
}

export const ESCUELA_AREA = "entrenamiento:maestros";
export const ESCUELA_POINT = `${ESCUELA_AREA}:frente`;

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

let PLAN: { key: string; plan: EscuelaPlan } | undefined;
/**
 * La escuela al norte del posadero (`posadero`: su tarima; `jardin`: el jardín de helechos alrededor): una calle por
 * maestro, los menores junto al pasillo del medio y los mayores a los lados (oeste, este, oeste…); en cada calle, de
 * sur a norte: la esterilla, el patio con su carga, la mesa, el taburete y la pizarra, todo a su medida.
 */
export function escuelaPlan(posadero: Rect, jardin: Rect, galleryY: number): EscuelaPlan {
  const key = `${posadero.x0},${posadero.z1},${jardin.z1}`;
  if (PLAN?.key === key) return PLAN.plan;
  const E = ESCUELA;
  const T = MEDIDA;
  const cx = (posadero.x0 + posadero.x1) / 2;
  const datos = MAESTROS.map((def) => ({ def, ...maestroMorf(def.id) }));
  const mayor = Math.max(...datos.map((d) => d.est));
  const pasilloAncho = mayor * E.anchoEst + 2 * E.margen;
  const frente0 = jardin.z1 + E.frenteGarden;
  const aisle = mayor * E.pasoEst;
  const zEst = frente0 + aisle;
  const y = TARIMA.rise;
  const orden = [...datos].sort((a, b) => a.est - b.est);
  let oeste = cx - pasilloAncho / 2;
  let este = cx + pasilloAncho / 2;
  let fondo = zEst;
  const puestos: Puesto[] = orden.map((d, i) => {
    const k = d.est / T.humano;
    const paso = Math.max(E.pasoMin, d.est * E.pasoEst);
    const ancho = Math.max(T.mesa.ancho * k, T.pizarra.ancho * k, d.est * E.anchoEst) + paso;
    const alEste = i % 2 === 1;
    const x0 = alEste ? este : oeste - ancho;
    if (alEste) este += ancho;
    else oeste -= ancho;
    const x = x0 + ancho / 2;
    // De sur a norte.
    let z = zEst;
    const esterilla = { x0: x - (T.esterilla.ancho * k) / 2, x1: x + (T.esterilla.ancho * k) / 2, z0: z, z1: z + T.esterilla.largo * k };
    z = esterilla.z1 + d.est * 0.5;
    const patio = { x, z: (esterilla.z1 + z) / 2 };
    const carga = { x: x + ancho * 0.3, z: patio.z, lado: T.carga.lado * k };
    const as = asiento(d.m);
    const alto = as.y * d.escala;
    const mesa = { x0: x - (T.mesa.ancho * k) / 2, x1: x + (T.mesa.ancho * k) / 2, z0: z, z1: z + T.mesa.fondo * k, alto: alto + T.mesa.sobreAsiento * k };
    // El taburete bajo sus muslos: sentado mirando al sur, los muslos quedan `as.z` al sur de su cuerpo.
    const tz = mesa.z1 + (T.taburete.lado * k) / 2 + 0.05 * k;
    const taburete = { x0: x - (T.taburete.lado * k) / 2, x1: x + (T.taburete.lado * k) / 2, z0: tz - (T.taburete.lado * k) / 2, z1: tz + (T.taburete.lado * k) / 2, alto };
    const sentado = { x, z: tz + as.z * d.escala };
    z = Math.max(taburete.z1, sentado.z) + d.est * 0.45;
    const ante = { x, z };
    const pizarra = { x, z: z + d.est * 0.3, ancho: T.pizarra.ancho * k, alto: T.pizarra.alto * k, y0: y + T.pizarra.desde * k, grueso: T.pizarra.grueso * k };
    fondo = Math.max(fondo, pizarra.z + paso);
    return { def: d.def, m: d.m, escala: d.escala, est: d.est, k, calle: { x0, x1: x0 + ancho, z0: frente0, z1: 0 }, x, esterilla, patio, carga, mesa, taburete, sentado, pizarra, ante };
  });
  const tarima = { x0: oeste, x1: este, z0: frente0, z1: fondo };
  const listos = puestos.map((p) => ({ ...p, calle: { ...p.calle, z1: fondo } }));
  // El orden de MAESTROS (el de los datos), no el de las calles.
  const porId = new Map(listos.map((p) => [p.def.id, p]));
  const plan: EscuelaPlan = {
    puestos: MAESTROS.map((d) => porId.get(d.id)!),
    tarima,
    y,
    pasillo: { x0: cx - pasilloAncho / 2, x1: cx + pasilloAncho / 2, z0: posadero.z1, z1: frente0 },
    frente: frente0 + aisle / 2,
    guia: { x: cx, z: frente0 - mayor * 0.2 },
    alumna: { x: cx, z: posadero.z1 - 2, y: galleryY },
  };
  PLAN = { key, plan };
  return plan;
}

/** Lo que la escuela pone en la nave (data/montana.ts la llama tras la isla). */
export interface EscuelaBuilder {
  floor(area: string, y: number, r: Rect, id?: string): void;
  block(look: string, s: Rect & { y0: number; y1: number }, solid?: boolean): void;
  solid(s: Rect & { y0: number; y1: number }): void;
  point(id: string, x: number, y: number, z: number): string;
  link(...ids: string[]): void;
  area(a: AreaDef): void;
  walkCheck(c: { id: string; pts: readonly { x: number; y: number; z: number }[] }): void;
}

/**
 * La escuela en la nave: su tarima (madera, 0,18 m: data/fixtures.ts TARIMA), el pasillo hasta el posadero (hierba sin
 * plantas), las mesas, taburetes y pizarras como sólidos (las esterillas y las cargas se pisan), su área en el Mapa y su
 * punto; y la comprobación de que se llega andando desde el jardín.
 */
export function buildEscuela(b: EscuelaBuilder, posadero: Rect, jardin: Rect, galleryY: number, linkTo: string): EscuelaPlan {
  const P = escuelaPlan(posadero, jardin, galleryY);
  const T = P.tarima;
  b.floor(ESCUELA_AREA, P.y, T);
  // T35 (sin isla, D18): la tarima flota en el lago con el posadero de la abeja (data/montana.ts CENTRE_DECK).
  b.block("tarima", { ...T, y0: -0.6, y1: P.y - 0.02 }, false);
  // El pasillo hasta el posadero: tablas de la misma tarima, a ras de la del posadero (antes, hierba de la isla).
  b.floor(ESCUELA_AREA, 0, P.pasillo, `${ESCUELA_AREA}:pasillo`);
  b.block("tarima", { ...P.pasillo, y0: -0.6, y1: -0.26 }, false);
  for (const p of P.puestos) {
    b.solid({ ...p.mesa, y0: P.y, y1: P.y + p.mesa.alto });
    b.solid({ ...p.taburete, y0: P.y, y1: P.y + p.taburete.alto });
    const w = p.pizarra.ancho / 2;
    b.solid({ x0: p.pizarra.x - w, x1: p.pizarra.x + w, z0: p.pizarra.z - p.pizarra.grueso / 2, z1: p.pizarra.z + p.pizarra.grueso / 2, y0: P.y, y1: p.pizarra.y0 + p.pizarra.alto });
  }
  const cx = (T.x0 + T.x1) / 2;
  const pt = b.point(ESCUELA_POINT, cx, P.y, T.z0 + 1);
  b.link(pt, linkTo);
  b.area({
    id: ESCUELA_AREA,
    island: "entrenamiento",
    label: "Escuela de los maestros",
    desc: `La escuela de los ${MAESTROS.length} maestros del santuario: insectos gigantes artificiales con inteligencia humana, que ya saben lo que se enseña al pulpo y a la abeja. Cada uno tiene su calle a su medida (esterilla de yoga, patio con su carga, mesa, taburete y pizarra) y todos miran al posadero de la abeja, su alumna; un pasillo libre lleva hasta él`,
    reality: "ficcion",
    centre: { x: cx, y: P.y + 1, z: (T.z0 + T.z1) / 2 },
    half: { x: (T.x1 - T.x0) / 2, y: 1, z: (T.z1 - T.z0) / 2 },
    point: pt,
    floorY: P.y,
  });
  b.walkCheck({ id: "La escuela de los maestros: de la tarima de la abeja a la suya", pts: [{ x: cx, y: 0, z: P.pasillo.z0 + 2 }, { x: cx, y: 0, z: T.z0 - 1 }, { x: cx, y: P.y, z: T.z0 + 1 }] });
  return P;
}
