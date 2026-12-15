import { tramoEn } from "@modules/fauna/domain/miembro-animal";
import { asiento, velocidadAndar, type TareaId } from "@modules/fauna/data/morfologia/insecto-humano-tareas";
import { TALLA } from "@modules/magia/data/hechizos";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import type { Elemento } from "@modules/magia/domain/elementales";
import { FORMA_HUMANA, JORNADA_MAESTRO, TALLA_PUESTO, libreDe, maestroDef, textosDe, type MaestrosPlan, type Libre, type Puesto, type QueHaceMaestro, type TextosMaestros } from "../data/maestros";
import { AREAS_NAVE, COMEDOR_NAVE, QUE_EN_AREA, type AreaRotacion } from "../data/areas-nave";
import { CARRERA } from "../domain/carrera";
import { HOLLOW } from "../data/montana";
import { taskBlock } from "../domain/roster";
import { areaDe, companerosEnArea, encargadoDelDia, huecoDe } from "./rotacion";

/** D148: con quién está en su área (los dos primeros, por su nombre), para su rótulo. */
function conQuien(ids: readonly string[]): string {
  const ns = ids.map((id) => maestroDef(id)?.nombre).filter((n): n is string => !!n);
  if (!ns.length) return "";
  const a = ns.slice(0, 2).join(" y ");
  return ` (hoy con ${a}${ns.length > 2 ? ` y ${ns.length - 2} más` : ""})`;
}
import { lanzaEntre, profesoresDelDia, sitioEnClase } from "./clase-elementales";
import { branchPerchOf, nestSites } from "../data/plantas-nave";

/**
 * LA JORNADA DE LOS MAESTROS (T11, data/maestros.ts; docs/design/maestros-s3.md). Cada maestro, a cada hora, tiene su
 * sitio y su tarea: duerme y descansa en su rama (las sociales duermen en un nido bajo una horquilla). D46 (T53: «se
 * supone que usan las mismas construcciones humanas»): desayuna, come y cena en el comedor (`comedorEn`), y hace el yoga,
 * entrena y da clase en el área que le da la rotación (D45, application/rotacion.ts `areaDe`: la sala de yoga, el
 * gimnasio, la calistenia o el aula; `areaEn`, application/sitio-aula.ts), a talla humana como en su puesto. D47: a sus
 * puestos y áreas va a la carrera (domain/carrera.ts): vuela a toda velocidad y, a talla humana, corre. La abeja ya no aprende de
 * ellos (D34, T44: nace hechicera de nivel 3; su jornada, application/abeja-jornada.ts). T21: en los bloques de tareas cada uno va a su PUESTO del entrenamiento de astronauta
 * (data/encargados.ts): vuela a la entrada del piso, se encoge con su hechizo a la talla humana (`TALLA_PUESTO`) y queda
 * en su sitio de la sala; al acabar vuelve a crecer allí y se va volando. Los puestos fuera de la nave (el glaciar): sale
 * volando por el muro y no se le ve en la nave. A su tamaño, de un sitio a otro VUELA en arco (no hay escuela por la que
 * andar); a talla humana, dentro de un piso, ANDA por sus caminos.
 * D7 (Berón 2026-12-08): FUERA DE LA MONTAÑA son insectos. En su tiempo libre (20–21:30) y, si les toca, en la clase de
 * elementales sobre el mar (16–18, application/clase-elementales.ts) salen volando por una compuerta (`Fuera.salidas`):
 * cruzan su túnel, deshacen su hechizo de forma humana (`FORMA_HUMANA`) al otro lado y siguen con la forma de su especie;
 * al volver, lo lanzan de nuevo antes de entrar. Fuera vuelan alrededor de la montaña, la exploran a pie o juegan con
 * sus animales (`libreDe`). D1: los puestos rotan cada día (application/rotacion.ts). Puro y determinista: el mundo
 * entra en el plan, las perchas y `fuera`; el estado se queda aquí.
 * T64 (D64, D68): la misma jornada para los maestros del 2 (las criaturas acuáticas, `plan.nivel` 2): allí «fuera» es el
 * agua de la nave, fuera de las burbujas (aerial-sanctuary.ts `planFuera`), donde son la criatura de su especie; sus
 * rótulos, los de su santuario (data/maestros.ts `textosDe`).
 */
export interface P3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** Donde descansa (una rama de un árbol colosal) y donde duerme (la misma, o un nido colgado para las sociales). */
export interface Perchas {
  readonly rama: P3;
  readonly cama: P3 & { readonly nido: boolean };
  /** D56: sin árboles, dónde están (dicho tras «duerme» o «descansa»), en vez de su rama. */
  readonly donde?: string;
}

/** La serie de yoga de la clase (s): el upa-yoga de cuello y hombros y las cuatro asanas (insecto-humano-tareas.ts). */
export const SERIE_YOGA: readonly { readonly tarea: TareaId; readonly s: number }[] = [
  { tarea: "cuello-flexion", s: 16 },
  { tarea: "cuello-giro", s: 16 },
  { tarea: "cuello-lado", s: 16 },
  { tarea: "cuello-rueda", s: 16 },
  { tarea: "hombros-rueda", s: 16 },
  { tarea: "tadasana", s: 22 },
  { tarea: "vrksasana", s: 22 },
  { tarea: "virabhadrasana-1", s: 22 },
  { tarea: "balasana", s: 22 },
];
const SERIE_S = SERIE_YOGA.reduce((a, x) => a + x.s, 0);
/** La postura de la serie a los `e` s de la clase, y cuánto lleva en ella. */
export function yogaEn(e: number): { tarea: TareaId; tt: number } {
  let u = ((e % SERIE_S) + SERIE_S) % SERIE_S;
  for (const x of SERIE_YOGA) {
    if (u < x.s) return { tarea: x.tarea, tt: u };
    u -= x.s;
  }
  return { tarea: "tadasana", tt: 0 };
}
/**
 * El entrenamiento (s): 20 s levantando su carga y 22 trotando en el sitio, una y otra vez. T77 (D98: «he visto a los
 * maestros haciendo yoga en pisos que no son el de yoga»): ya sin el guerrero (Virabhadrasana), que es del yoga.
 */
export function entrenoEn(e: number): { tarea: TareaId; tt: number } {
  const u = ((e % 42) + 42) % 42;
  return u < 20 ? { tarea: "coger", tt: u } : { tarea: "andar-erguido", tt: u - 20 };
}

/**
 * Las perchas de cada maestro, repartidas por los cedros (cada uno hacia su lado de la nave, por su orden): una rama
 * distinta; las sociales, un nido cada una (los más cerca del centro). D56 (T57: sin árboles colosales por ahora): sin
 * rama, cada uno el más cercano libre de los `sinArboles` (los rellanos de las esferas-piso; sin ellos, en el aire).
 * D62 (el 3 sobre las nubes): los `sinArboles` son sitios en la cima de la nube de cada piso, y `donde` lo dice.
 */
export function perchasDe(plan: MaestrosPlan, sinArboles: readonly P3[] = [], donde = "en el rellano de una esfera-piso (sin árboles colosales)"): Map<string, Perchas> {
  const out = new Map<string, Perchas>();
  const usadas = new Set<string>();
  const nidos = [...nestSites()];
  const c = { x: HOLLOW.x, z: HOLLOW.z };
  nidos.sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z));
  const n = plan.puestos.length;
  plan.puestos.forEach((p, i) => {
    const az = (2 * Math.PI * i) / n;
    const hacia = { x: c.x + Math.cos(az) * 320, z: c.z + Math.sin(az) * 320 };
    let rama: P3 | undefined;
    for (let k = 0; k < 40 && !rama; k++) {
      const r = branchPerchOf(hacia.x, hacia.z, i * 41 + k * 7);
      if (r && !usadas.has(`${r.x},${r.z}`)) {
        usadas.add(`${r.x},${r.z}`);
        rama = { x: r.x, y: r.y, z: r.z };
      }
    }
    if (!rama) {
      const libres = sinArboles.filter((q) => !usadas.has(`${q.x},${q.z}`));
      const q = libres.reduce<P3 | undefined>((a, b) => (!a || Math.hypot(b.x - hacia.x, b.z - hacia.z) < Math.hypot(a.x - hacia.x, a.z - hacia.z) ? b : a), undefined);
      if (q) usadas.add(`${q.x},${q.z}`);
      rama = q ? { x: q.x, y: q.y, z: q.z } : { x: hacia.x, y: 200, z: hacia.z };
    }
    const nd = p.def.nido ? nidos.shift() : undefined;
    const enRellano = sinArboles.some((q) => q.x === rama!.x && q.y === rama!.y && q.z === rama!.z);
    out.set(p.def.id, { rama, cama: nd ? { x: nd.x, y: nd.y, z: nd.z, nido: true } : { ...rama, nido: false }, ...(enRellano ? { donde } : {}) });
  });
  return out;
}

/**
 * LO DE FUERA DE LA MONTAÑA (D7), en las coordenadas de las islas (la nave está aparte, montana-hueca.md): las
 * compuertas, sitios del suelo de la montaña para explorar, el cielo donde vuelan, el suelo, los animales con que juegan
 * (sus sitios ahora) y el centro de la clase de elementales sobre el mar.
 */
export interface Fuera {
  /**
   * Cada compuerta: su boca en la nave (en el aire, sobre su muelle) y fuera (delante de la cara de la montaña); D62 (el
   * 3 sobre las nubes, sin compuertas): delante de la nube de cada piso, donde cambian de forma, y `s`, lo que tardan en
   * pasar (sin túnel: un instante).
   */
  readonly salidas: readonly { readonly dentro: P3; readonly fuera: P3; readonly s?: number }[];
  /** Sitios del suelo de la montaña para explorar a pie. */
  readonly sitios: readonly P3[];
  /** Por donde vuelan: alrededor de este centro, a este radio (m) y por encima de esta altura. */
  readonly cielo: P3 & { readonly r: number };
  /** La altura del suelo fuera (para andar). */
  suelo(x: number, z: number): number;
  /** Los animales de fuera, donde están ahora. */
  animales(): readonly P3[];
  /** El centro de la clase de elementales, en el aire sobre el mar (application/clase-elementales.ts). */
  readonly clase?: P3;
}

/** Cómo se mueve en su sitio (fuera: volando en círculos, andando, alrededor de un animal, en el corro de la clase). */
interface Mov {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly tarea: TareaId;
  readonly gesto: GestoId;
  readonly tt: number;
}

/** Lo que un maestro hace ahora: dónde está, hacia dónde mira, su tarea (y cuánto lleva en ella) y qué dice su rótulo. */
export interface Hace {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly tarea: TareaId;
  readonly tt: number;
  readonly label: string;
  readonly que: QueHaceMaestro;
  readonly anda: boolean;
  readonly vuela: boolean;
  /** Su estatura dibujada (m): la suya, o la humana en su puesto (y entre las dos al encogerse o crecer). */
  readonly talla: number;
  /** En un puesto fuera de la nave: no se le dibuja aquí. */
  readonly oculto: boolean;
  /** El puesto que dirige ahora, si está en él (o va hacia él). */
  readonly post?: number;
  /** Lanzando su hechizo de talla (T23) o el de su forma humana (D7): cuánto lleva de su animación, de 0 a 1. */
  readonly hechizo?: { readonly id: string; readonly u: number };
  /** D7: fuera de la montaña (se dibuja con las islas), y con qué forma: la humana (dentro) o la de su especie (fuera; T64: en el 2, la criatura en el agua). */
  readonly fuera: boolean;
  readonly forma: "humana" | "especie";
  /** Con la forma de su especie: su gesto natural (fauna/data/morfologia/gestos.ts). */
  readonly gesto?: GestoId;
  /** En la clase de elementales: el que enseña, y si lo lanza en este paso. */
  readonly ensena?: Elemento;
  readonly lanza?: Elemento;
  /** En la clase: su sitio del corro (0–3). */
  readonly slot?: number;
}

/** El sitio de un puesto para su encargado: dónde se queda en la sala (a talla humana), y por dónde entra volando. */
export interface SitioPuesto {
  readonly spot: P3;
  readonly yaw: number;
  /** Delante del piso del puesto, en el aire (o la salida de la nave, para los de fuera). */
  readonly entrada: P3;
  /** Fuera de la nave (el glaciar): se va y no se le ve. */
  readonly fuera: boolean;
  /**
   * T23: su camino a talla humana desde la entrada hasta su sitio (por el borde del piso, la puerta de la sala y entre
   * los muebles), sin la entrada ni el sitio. Sin él, va derecho.
   */
  readonly via?: readonly P3[];
  /** T23: la talla a la que encoge para entrar (la que cabe por la puerta y bajo el techo de su sala). */
  readonly talla?: number;
}

interface Meta {
  readonly key: string;
  readonly at: P3;
  readonly yaw: number;
  /** En una rama o un nido (se llega volando). */
  readonly rama: boolean;
  readonly label: string;
  /** La tarea a los `e` s del tramo (o de la clase, sincronizada: `clase`). */
  readonly tarea: (e: number, clase: number) => { tarea: TareaId; tt: number };
  /** Su puesto: entra volando por `entrada` y allí se encoge (si no es de fuera). */
  readonly post?: number;
  /** Adónde entra a talla humana, para su rótulo («en su puesto 5», «en el aula»). */
  readonly sala?: string;
  readonly entrada?: P3;
  readonly via?: readonly P3[];
  readonly talla?: number;
  readonly oculto?: boolean;
  /** D7: fuera de la montaña. */
  readonly fuera?: boolean;
  /** Fuera: cómo se mueve en su sitio, a los `e` s de llegar (o de la clase: `clase`). */
  readonly mueve?: (e: number, clase: number) => Mov;
  /** En la clase de elementales: su elemento y su sitio del corro. */
  readonly ensena?: { readonly elemento: Elemento; readonly slot: number };
  /** D45: lo que hace en su área (yoga, entrenar o clase), si no es lo de su tramo. */
  readonly que?: QueHaceMaestro;
}

interface Tramo {
  /** «cruza»: el túnel de una compuerta (no se le ve); «forma»: su hechizo de forma humana, fuera, delante de ella. */
  readonly modo: "anda" | "vuela" | "encoge" | "crece" | "cruza" | "forma";
  readonly a: P3;
  readonly b: P3;
  readonly dur: number;
  /** A talla humana (encogido con su hechizo): esa talla, m. */
  readonly chico?: number;
  /** Saliendo de su puesto (a talla humana). */
  readonly sale?: boolean;
  /** D7: fuera de la montaña (en «cruza», el lado al que llega). */
  readonly fuera?: boolean;
  /** «forma»: deshace su forma humana (sale) o la recupera (entra). */
  readonly quita?: boolean;
}

interface Estado {
  pos: P3;
  /** D7: fuera de la montaña, y su forma. */
  fuera: boolean;
  forma: "humana" | "especie";
  /** Donde llegó a su sitio (para unir el viaje con cómo se mueve allí). */
  llegada?: P3;
  yaw: number;
  meta?: Meta;
  ruta: Tramo[];
  i: number;
  e: number;
  /** Segundos en su sitio (el reloj de su tarea). */
  quieto: number;
}

/** Lo que tarda su hechizo de talla (s, su animación: magia/data/hechizos.ts): encogerse al entrar en su puesto o crecer al salir. */
export const MAGIA_S = TALLA.duracionS;
/** A talla humana, a la carrera como las personas (D47, domain/carrera.ts): corre y vuela a la velocidad más alta del juego (m/s). */
const CHICO = { anda: CARRERA.corre, vuela: CARRERA.vuela } as const;
/** Lo que tarda en cruzar el túnel de una compuerta (s; no se le ve). */
export const TUNEL_S = 3;
/** Explorando: cada cuánto cambia de sitio (s), y lo más que vuela entre dos (s). */
const EXPLORA_S = 40;
/** Al llegar a su sitio de fuera, lo que tarda en pasar del viaje a moverse allí (s). */
const UNE_S = 2;
/** Por fuera y de la nave a una compuerta vuelan al menos así (m/s, nuestro): la clase dura dos horas (dos minutos). */
const VUELA_LEJOS = 45;
const h01 = (id: string, k: number): number => {
  let h = 2166136261 ^ k;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 10007) / 10007;
};

/**
 * CADA CUÁNTOS FOTOGRAMAS se mueven y se dibujan de nuevo (T32 midió 3–12 ms de CPU por fotograma en los maestros, lo más
 * caro tras el render): si el más cercano a la cámara está a `d` m (descontada su talla), cada fotograma de cerca, cada 2
 * a media distancia y cada 4 de lejos; entretanto se dibujan donde estaban (su jornada no pierde tiempo: el paso siguiente
 * lleva el tiempo de los que se saltaron). Nuestro.
 */
export const MAESTROS_LOD = { cercaM: 60, medioM: 250 } as const;
export function cadaCuantosFotogramas(d: number): 1 | 2 | 4 {
  return d < MAESTROS_LOD.cercaM ? 1 : d < MAESTROS_LOD.medioM ? 2 : 4;
}

/** Dónde está un maestro a una hora (sin el viaje ni el sitio): lo que la jornada y las rotaciones le dan. */
export type LugarMaestro =
  | { readonly en: "rama" }
  | { readonly en: "fuera" }
  | { readonly en: "comedor" }
  | { readonly en: "elementales" }
  | { readonly en: "puesto"; readonly post: number }
  | { readonly en: "area"; readonly area: AreaRotacion };

/**
 * DÓNDE ESTÁ CADA MAESTRO (D45, D46; puro: la escena y la prueba del aforo lo comparten). Duerme y descansa en su rama;
 * come en el comedor; en su bloque de tareas, en su puesto si tiene turno (D1: rotan); de 16 a 18, en la clase de
 * elementales sobre el mar si hoy le toca (`elementales`: hay mar); y si no, en el área que le da la rotación. Su tiempo
 * libre, fuera de la montaña (`fuera`: hay fuera) o en su rama.
 */
export function lugarDeMaestro(id: string, hour: number, day: number, o: { readonly fuera?: boolean; readonly elementales?: boolean } = {}): LugarMaestro {
  const tr = tramoEn(JORNADA_MAESTRO, hour);
  switch (tr.que) {
    case "dormir":
    case "descanso":
      return { en: "rama" };
    case "libre":
      return o.fuera ? { en: "fuera" } : { en: "rama" };
    case "desayuno":
    case "comida":
    case "cena":
      return { en: "comedor" };
    case "puesto": {
      const blk = taskBlock(hour);
      const post = blk ? encargadoDelDia(id, day)?.shift[blk] : undefined;
      if (post !== undefined) return { en: "puesto", post };
      break;
    }
    case "clase":
      if (o.elementales && profesoresDelDia(day).some((q) => q.quien.tipo === "insecto" && q.quien.id === id)) return { en: "elementales" };
      break;
    default:
      break;
  }
  return { en: "area", area: areaDe(id, hour, day) ?? "aula" };
}

/** Los maestros de la nave, con su jornada: `paso` cada fotograma. */
export class Maestros {
  private readonly st = new Map<string, Estado>();
  /** T64: lo que dicen sus rótulos en su santuario. */
  readonly textos: TextosMaestros;
  /** Donde se le dibujó por última vez moviéndose en su sitio de fuera. */
  private readonly ultimo = new Map<string, P3>();
  /** Velocidad de su marcha (m/s, la de su zancada) y de su vuelo (m/s). */
  readonly vel = new Map<string, { anda: number; vuela: number }>();

  /**
   * D45, D46: su sitio en el área de la rotación (la sala de yoga, el gimnasio, la calistenia o el aula:
   * application/sitio-aula.ts `huecosEnArea`); sin él, lo hace en su rama, a su tamaño (como antes de T53).
   */
  areaEn?: (id: string, area: AreaRotacion, hora: number, dia: number) => SitioPuesto | undefined;
  /** D46: su sitio en el comedor (application/sitio-aula.ts `asientosEnComedor`); sin él, come en su rama. */
  comedorEn?: (id: string) => SitioPuesto | undefined;
  /**
   * T77 (D98): su cama en un aposento de la Residencia (application/sitio-aula.ts `camasEnResidencia`): duerme y descansa
   * en ella a talla humana, en su forma humana; sin ella, en su rama (o su rellano, o la nube de un piso).
   */
  camaEn?: (id: string) => SitioPuesto | undefined;
  /**
   * D43 (T51): los pisos flotan en esferas de cristal con su puerta: el camino volando de un punto a otro de la nave
   * (ambos incluidos), por las puertas (domain/vuelo-esferas.ts caminoDeVuelo). Sin él, derecho.
   */
  vuelo?: (a: P3, b: P3) => readonly P3[];
  /**
   * T121 (D158): el desalojo al lanzar (application/rotacion.ts `desalojadoDe`): su sitio en el refugio, fuera de la
   * distancia de seguridad, mientras dura; allí se queda en el aire. Sin él (o undefined), su jornada de siempre.
   */
  refugio?: (id: string, hour: number, day: number) => P3 | undefined;

  constructor(
    readonly plan: MaestrosPlan,
    readonly perchas: Map<string, Perchas>,
    private readonly segHora = 60,
    /** El sitio de cada puesto en la nave (aerial-sanctuary.ts, de data/stages.ts); sin él, en sus tareas da clase. */
    public puestoEn?: (post: number, quien?: string) => SitioPuesto | undefined,
    /** D7: lo de fuera de la montaña; sin él, no salen (el tiempo libre lo pasan en su rama, y la clase, en la pizarra). */
    public fuera?: Fuera,
  ) {
    this.textos = textosDe(plan.nivel);
    for (const p of plan.puestos) this.vel.set(p.def.id, { anda: velocidadAndar(p.m) * p.escala, vuela: Math.min(60, Math.max(20, 3 * p.est)) });
  }

  /**
   * El reloj saltó (dormir, la hora de una prueba): cada uno, en el siguiente paso, ya donde le pone su jornada (no
   * recorre las horas que pasaron: como las entrenadoras, s3-trainers.ts `jumped`).
   */
  saltar(): void {
    this.st.clear();
    this.ultimo.clear();
  }

  puesto(id: string): Puesto {
    return this.plan.puestos.find((p) => p.def.id === id)!;
  }

  /** Dónde y qué, para un maestro a una hora (sin el viaje). */
  private meta(p: Puesto, hour: number, day: number): Meta {
    const P = this.plan;
    const tr = tramoEn(JORNADA_MAESTRO, hour);
    const per = this.perchas.get(p.def.id)!;
    // T101 (D130): el emblema del 2 en su forma humana no es maestro: lo dice.
    const de = p.def.emblema ? `${p.def.nombre[0]!.toUpperCase()}${p.def.nombre.slice(1)}, el emblema del santuario, en su forma humana` : `${p.def.nombre[0]!.toUpperCase()}${p.def.nombre.slice(1)}, ${p.def.nombre.startsWith("el ") ? "maestro" : "maestra"} de ${p.def.materia}`.replace(/ de el /, " del ");
    const fijo = (t: TareaId) => (e: number) => ({ tarea: t, tt: e });
    const ref = this.refugio?.(p.def.id, hour, day);
    if (ref) {
      const mov = (e: number): Mov => ({ x: ref.x, y: ref.y + Math.sin(e * 0.8 + ref.x) * 0.8, z: ref.z, yaw: 0, tarea: "volar", gesto: "cernirse", tt: e });
      return { key: `refugio|${ref.x}|${ref.z}`, at: ref, yaw: 0, rama: true, label: `${de}: desalojado por el lanzamiento, lejos de la torre (la regla de distancia)`, tarea: fijo("volar"), mueve: (e) => mov(e) };
    }
    // T77 (D98): duerme y descansa en su cama de la Residencia, a talla humana (entra como en su puesto).
    const cama = tr.que === "dormir" || tr.que === "descanso" || (tr.que === "libre" && p.def.emblema) ? this.camaEn?.(p.def.id) : undefined;
    // D172 (T133): in its free time the emblem is its protector's apprentice: it goes to its room's door, leaves its human
    // form there (it is not seen) and, in its adult crab's body, swims the kraken's round in its wake (s2-emblema.ts).
    if (cama && tr.que === "libre") return { key: "aprendiz", at: cama.entrada, yaw: cama.yaw, rama: false, sala: "su aposento de la Residencia", entrada: cama.entrada, oculto: true, label: `${de}: en su tiempo libre deja su forma humana en su aposento y, en su forma de cangrejo adulto, hace la ronda de aprendiz con el kraken`, tarea: fijo("descansar") };
    if (cama) {
      const duerme = tr.que === "dormir";
      const hace = duerme ? "duerme en su cama de la Residencia, a talla humana" : "descansa en su cama de la Residencia antes de dormir";
      return { key: `cama|${tr.que}`, at: cama.spot, yaw: cama.yaw, rama: false, sala: "su aposento de la Residencia", entrada: cama.entrada, ...(cama.via ? { via: cama.via } : {}), ...(cama.talla ? { talla: cama.talla } : {}), label: `${de}: ${hace}`, tarea: fijo(duerme ? "dormir" : "descansar") };
    }
    switch (tr.que) {
      case "dormir": {
        const c = per.cama;
        // En el nido, acurrucado dentro, colgado bajo la horquilla.
        const at = c.nido ? { x: c.x, y: c.y - p.est * 0.55, z: c.z } : c;
        return { key: `dormir|${c.x}|${c.z}`, at, yaw: 0, rama: true, label: `${de}: ${c.nido ? "duerme en un nido colgado bajo un brazo del cedro" : per.donde ? `duerme ${per.donde}` : tr.label}`, tarea: fijo("dormir") };
      }
      case "libre":
        if (this.fuera) return this.libre(p, day, de);
      // falls through: sin lo de fuera, descansa en su rama.
      case "descanso": {
        const r = per.rama;
        const at = { x: r.x, y: r.y - asiento(p.m, "descansar").y * p.escala, z: r.z };
        return { key: `rama|${r.x}|${r.z}`, at, yaw: 0, rama: true, label: `${de}: ${per.donde ? `descansa ${per.donde}` : tr.que === "libre" ? "descansa sentado en su rama" : tr.label}`, tarea: fijo("descansar") };
      }
      case "desayuno":
      case "comida":
      case "cena": {
        // D46: en el comedor, a talla humana; sin él, sentado en su rama (las piernas colgando).
        const sit = this.comedorEn?.(p.def.id);
        if (sit) return { key: `comedor|${tr.desde}`, at: sit.spot, yaw: sit.yaw, rama: false, sala: COMEDOR_NAVE.nombre, entrada: sit.entrada, ...(sit.via ? { via: sit.via } : {}), ...(sit.talla ? { talla: sit.talla } : {}), label: `${de}: ${tr.label}`, tarea: fijo("sentado-comer") };
        const r = per.rama;
        const at = { x: r.x, y: r.y - asiento(p.m).y * p.escala, z: r.z };
        return { key: `come|${r.x}|${r.z}`, at, yaw: 0, rama: true, label: `${de}: ${per.donde ? `come ${per.donde}` : "come sentado en su rama"} (sin comedor)`, tarea: fijo("sentado-comer") };
      }
      case "area":
      case "entrenar":
      case "yoga":
        return this.area(p, hour, day, de);
      case "puesto": {
        const lu = lugarDeMaestro(p.def.id, hour, day);
        const post = lu.en === "puesto" ? lu.post : undefined;
        const sit = post !== undefined ? this.puestoEn?.(post, p.def.id) : undefined;
        if (post !== undefined && sit) {
          const key = `puesto|${post}`;
          if (sit.fuera) return { key, at: sit.entrada, yaw: 0, rama: false, post, entrada: sit.entrada, oculto: true, label: `${de}: dirige el puesto ${post}, fuera de la nave`, tarea: fijo("de-pie") };
          return { key, at: sit.spot, yaw: sit.yaw, rama: false, post, sala: `su puesto ${post}`, entrada: sit.entrada, ...(sit.via ? { via: sit.via } : {}), ...(sit.talla ? { talla: sit.talla } : {}), label: `${de}: encargado del puesto ${post}`, tarea: fijo("senalar") };
        }
        // D45: sin puesto en este bloque, al área que le da la rotación (se junta a la rotación de tareas).
        return this.area(p, hour, day, de);
      }
      case "clase": {
        // D7: si hoy le toca, enseña su elemental a los recién llegados en el aire, sobre el mar.
        const prof = this.fuera?.clase ? profesoresDelDia(day).find((q) => q.quien.tipo === "insecto" && q.quien.id === p.def.id) : undefined;
        if (prof && this.fuera?.clase) {
          const s = sitioEnClase(this.fuera.clase, prof.slot);
          const nombre = { fuego: "el fuego", agua: "el agua", aire: "el aire", tierra: "la tierra" }[prof.elemento];
          const mov = (e: number): Mov => ({ x: s.at.x, y: s.at.y + Math.sin(e * 0.9 + prof.slot) * 0.6, z: s.at.z, yaw: s.yaw, tarea: "volar", gesto: "cernirse", tt: e });
          return { key: `elementales|${prof.slot}|${Math.floor(day)}`, at: s.at, yaw: s.yaw, rama: true, fuera: true, label: `${de}: enseña ${nombre} a los recién llegados, en el aire sobre el mar`, tarea: fijo("volar"), mueve: (_e, c) => mov(c), ensena: { elemento: prof.elemento, slot: prof.slot } };
        }
        return this.area(p, hour, day, de);
      }
    }
  }

  /**
   * D45, D46: el área que le da la rotación a esta hora (application/rotacion.ts `areaDe`), a talla humana: en la sala de
   * yoga hace la serie (quien tiene el primer sitio, en la tarima, la guía), en el gimnasio y la calistenia entrena, en
   * el aula prepara las lecciones del pulpo y enseña o aprende hechizos (D1). Sin sitio en ella, lo hace en su rama.
   */
  private area(p: Puesto, hour: number, day: number, de: string): Meta {
    const fijo = (t: TareaId) => (e: number) => ({ tarea: t, tt: e });
    const a = areaDe(p.def.id, hour, day) ?? "aula";
    const que = QUE_EN_AREA[a];
    const tarea = que === "yoga" ? (_e: number, c: number) => yogaEn(c) : que === "entrenar" ? (e: number) => entrenoEn(e) : fijo("senalar");
    const nombre = AREAS_NAVE[a].nombre;
    const sit = this.areaEn?.(p.def.id, a, hour, day);
    const hace = que === "yoga" ? (huecoDe(p.def.id, hour, day) === 0 && !p.def.emblema ? "guía el yoga desde la tarima" : "hace el yoga en su esterilla") : que === "clase" && p.def.emblema ? "aprende en el aula: escucha a los maestros y practica" : que === "entrenar" ? "entrena: se agacha, se levanta y hace el guerrero" : `prepara ${this.plan.nivel === 2 ? "sus clases" : "las lecciones del pulpo"} y enseña o aprende hechizos`;
    if (sit) return { key: `area|${a}|${Math.floor(hour)}|${Math.floor(day)}`, at: sit.spot, yaw: sit.yaw, rama: false, sala: nombre, entrada: sit.entrada, ...(sit.via ? { via: sit.via } : {}), ...(sit.talla ? { talla: sit.talla } : {}), label: `${de}: su jornada de hoy le da ${nombre}, a talla humana: ${hace}${conQuien(companerosEnArea(p.def.id, hour, day))}`, tarea, que };
    // T77 (D98): sin sitio en su área no hace el yoga ni entrena fuera de ella: descansa en su rama (o prepara sus lecciones).
    const r = this.perchas.get(p.def.id)!.rama;
    if (que === "clase") return { key: `rama-${que}|${r.x}|${r.z}`, at: r, yaw: 0, rama: true, label: `${de}: sin sitio en ${nombre}, prepara sus lecciones en su rama`, tarea, que };
    return { key: `rama-${que}|${r.x}|${r.z}`, at: r, yaw: 0, rama: true, label: `${de}: sin sitio en ${nombre}, no ${que === "yoga" ? "hace el yoga" : "entrena"} fuera de él: descansa en su rama`, tarea: fijo("descansar"), que };
  }

  /** D7: su tiempo libre fuera de la montaña, en su forma de insecto: vuela, explora o juega con los animales. */
  private libre(p: Puesto, day: number, de: string): Meta {
    const F = this.fuera!;
    const id = p.def.id;
    const v = this.vel.get(id)!;
    let que: Libre = libreDe(id, day);
    if (que === "juega" && !F.animales().length) que = "explora";
    if (que === "explora" && F.sitios.length < 2) que = "vuela";
    const key = `libre|${que}|${Math.floor(day)}`;
    const label = `${de}: ${this.textos.tiempoLibre}: ${this.textos.libre[que]}`;
    const fijo = (t: TareaId) => () => ({ tarea: t, tt: 0 });
    if (que === "vuela") {
      const C = F.cielo;
      const r = C.r * (0.7 + 0.3 * h01(id, 1));
      const y = C.y + 90 * h01(id, 2);
      const a0 = Math.PI * 2 * h01(id, 3);
      const dir = h01(id, 4) < 0.5 ? -1 : 1;
      const w = (dir * v.vuela) / r;
      const mov = (e: number): Mov => {
        const a = a0 + w * e;
        return { x: C.x + Math.sin(a) * r, y: y + Math.sin(e * 0.25) * 8, z: C.z + Math.cos(a) * r, yaw: Math.atan2(dir * Math.cos(a), -dir * Math.sin(a)), tarea: "volar", gesto: "volar", tt: e };
      };
      const m0 = mov(0);
      return { key, at: m0, yaw: m0.yaw, rama: true, fuera: true, label, tarea: fijo("volar"), mueve: (e) => mov(e) };
    }
    if (que === "juega") {
      const A = F.animales();
      const k = Math.floor(h01(id, 5) * 9973);
      const R = Math.max(4, p.est * 1.2);
      const mov = (e: number): Mov => {
        const L = F.animales();
        const q = L.length ? L[k % L.length]! : A[k % A.length]!;
        const a = e * 0.45 + h01(id, 6) * 6;
        const x = q.x + Math.sin(a) * R;
        const z = q.z + Math.cos(a) * R;
        const salto = Math.abs(Math.sin(e * 1.3)) * p.est * 0.4;
        const posado = Math.sin(e * 0.21) > 0.55;
        const y = posado ? F.suelo(x, z) : Math.max(F.suelo(x, z), q.y) + p.est * 0.5 + salto;
        return { x, y, z, yaw: Math.atan2(q.x - x, q.z - z), tarea: posado ? "andar-erguido" : "volar", gesto: posado ? "alerta" : salto > p.est * 0.25 ? "volar" : "cernirse", tt: e };
      };
      const m0 = mov(0);
      return { key, at: m0, yaw: m0.yaw, rama: true, fuera: true, label, tarea: fijo("volar"), mueve: (e) => mov(e) };
    }
    // Explora: de un sitio de la montaña a otro, andando un rato en cada uno.
    const S = F.sitios;
    // Cada uno empieza en otro sitio (repartidos por el orden de los maestros).
    const k0 = (Math.max(0, this.plan.puestos.indexOf(p)) * 5) % S.length;
    const R = Math.max(3, p.est * 0.8);
    const sitio = (j: number) => S[(((k0 + j) % S.length) + S.length) % S.length]!;
    const mov = (e: number): Mov => {
      const j = Math.floor(e / EXPLORA_S);
      const u = e - j * EXPLORA_S;
      const a = sitio(j - 1);
      const b = sitio(j);
      const D = Math.hypot(b.x - a.x, b.z - a.z);
      const fdur = j === 0 ? 0 : Math.min(EXPLORA_S / 2, Math.max(3, D / v.vuela));
      if (u < fdur) {
        const f = u / fdur;
        // Del borde del círculo de un sitio al del otro, en arco.
        const x = a.x + (b.x - a.x) * f;
        const z = a.z + (b.z - a.z) * f;
        const y = a.y + (b.y - a.y) * f + Math.min(80, D * 0.2) * Math.sin(Math.PI * f);
        return { x, y, z, yaw: Math.atan2(b.x - a.x, b.z - a.z), tarea: "volar", gesto: "volar", tt: u };
      }
      const w = v.anda / R;
      const t = (u - fdur) * w + h01(id, 8) * 6;
      const x = b.x + Math.sin(t) * R;
      const z = b.z + Math.cos(t) * R;
      return { x, y: F.suelo(x, z), z, yaw: Math.atan2(Math.cos(t), -Math.sin(t)), tarea: "andar-erguido", gesto: "andar", tt: u - fdur };
    };
    const m0 = mov(0);
    return { key, at: m0, yaw: m0.yaw, rama: true, fuera: true, label, tarea: fijo("andar-erguido"), mueve: (e) => mov(e) };
  }

  /** La compuerta más cerca de `a`, por su boca de dentro o de fuera. */
  private salidaCerca(a: P3, lado: "dentro" | "fuera"): { dentro: P3; fuera: P3; s?: number } | undefined {
    const S = this.fuera?.salidas ?? [];
    return [...S].sort((x, y) => Math.hypot(x[lado].x - a.x, x[lado].z - a.z) - Math.hypot(y[lado].x - a.x, y[lado].z - a.z))[0];
  }

  /**
   * El camino de `a` (dentro o fuera de la montaña: `fuera`) a la meta. Entre dentro y fuera, por la compuerta más
   * cerca: vuela a su boca, cruza el túnel y, fuera, deshace su forma humana (o la recupera antes de entrar).
   */
  private planear(p: Puesto, a: P3, enRama: boolean, m: Meta, desde: Meta | undefined, fuera: boolean): Tramo[] {
    const v = Math.max(VUELA_LEJOS, this.vel.get(p.def.id)!.vuela);
    const vuelaFuera = (x: P3, y: P3): Tramo => ({ modo: "vuela", a: x, b: y, dur: Math.max(2, Math.hypot(y.x - x.x, y.y - x.y, y.z - x.z) / v), fuera: true });
    const quiere = !!m.fuera;
    if (fuera && quiere) return [vuelaFuera(a, m.at)];
    if (!fuera && !quiere) return this.ruta(p, a, enRama, m, desde);
    if (!fuera) {
      const g = this.salidaCerca(a, "dentro");
      if (!g) return this.ruta(p, a, enRama, { ...m, fuera: false }, desde);
      const boca: Meta = { key: "salida", at: g.dentro, yaw: 0, rama: true, label: m.label, tarea: m.tarea };
      return [
        ...this.ruta(p, a, enRama, boca, desde, true),
        { modo: "cruza", a: g.dentro, b: g.fuera, dur: g.s ?? TUNEL_S, fuera: true },
        { modo: "forma", a: g.fuera, b: g.fuera, dur: FORMA_HUMANA.duracionS, fuera: true, quita: true },
        vuelaFuera(g.fuera, m.at),
      ];
    }
    const g = this.salidaCerca(a, "fuera");
    if (!g) return [vuelaFuera(a, m.at)];
    return [vuelaFuera(a, g.fuera), { modo: "forma", a: g.fuera, b: g.fuera, dur: FORMA_HUMANA.duracionS, fuera: true, quita: false }, { modo: "cruza", a: g.fuera, b: g.dentro, dur: g.s ?? TUNEL_S }, ...this.ruta(p, g.dentro, true, m, undefined, true)];
  }

  /**
   * T23: la salida de su puesto a medio camino (en el tramo `i` de `ruta`, en `pos`, a talla `talla`): volviendo por los
   * tramos a talla humana que ya hizo hasta la entrada (o, saliendo ya, lo que le queda), y crece allí.
   */
  private salida(ruta: readonly Tramo[], i: number, pos: P3, talla: number): Tramo[] {
    const t = ruta[i]!;
    const k = ruta.findIndex((q, j) => j >= i && q.modo === "crece");
    if ((t.sale || t.modo === "crece") && k >= 0) return [...(t.modo === "crece" ? [] : [{ ...t, a: pos, dur: Math.max(0.3, Math.hypot(t.b.x - pos.x, t.b.y - pos.y, t.b.z - pos.z) / (t.modo === "vuela" ? CHICO.vuela : CHICO.anda)) }]), ...ruta.slice(i + 1, k), { ...ruta[k]!, dur: MAGIA_S }];
    // Entrando: los puntos por los que vino, al revés, hasta la entrada (el principio de su hechizo).
    let j0 = i;
    while (j0 > 0 && ruta[j0 - 1]!.chico !== undefined && ruta[j0]!.modo !== "encoge") j0--;
    const pts: P3[] = [pos];
    for (let j = i; j > j0; j--) pts.push(ruta[j]!.a);
    const entrada = ruta[j0]!.a;
    if (pts.at(-1) !== entrada) pts.push(entrada);
    const out: Tramo[] = [];
    for (let j = 1; j < pts.length; j++) {
      const x = pts[j - 1]!;
      const y = pts[j]!;
      const d = Math.hypot(y.x - x.x, y.y - x.y, y.z - x.z);
      const vuelo = j === pts.length - 1;
      if (d > 0.01) out.push({ modo: vuelo ? "vuela" : "anda", a: x, b: y, dur: Math.max(0.5, d / (vuelo ? CHICO.vuela : CHICO.anda)), chico: talla, sale: true });
    }
    return [...out, { modo: "crece", a: entrada, b: entrada, dur: MAGIA_S, chico: talla }];
  }

  /**
   * El camino de `a` a la meta: a su tamaño, volando en arco (D34: no hay escuela por la que andar); a talla humana,
   * dentro de un piso (su puesto, el aula), andando por su camino.
   */
  private ruta(p: Puesto, a: P3, _enRama: boolean, m: Meta, desde?: Meta, lejos = false): Tramo[] {
    const v0 = this.vel.get(p.def.id)!;
    // De una compuerta o a ella (D7), deprisa; a su puesto, su área o el comedor, a toda velocidad (D47).
    const v = m.entrada ? Math.max(CARRERA.vuela, v0.vuela) : lejos ? Math.max(VUELA_LEJOS, v0.vuela) : v0.vuela;
    const vuela1 = (x: P3, y: P3): Tramo => ({ modo: "vuela", a: x, b: y, dur: Math.max(2, Math.hypot(y.x - x.x, y.y - x.y, y.z - x.z) / v) });
    // Por las puertas de las esferas de los pisos (D43), tramo a tramo; sin ellas, derecho.
    const vuela = (x: P3, y: P3): Tramo[] => {
      const w = this.vuelo?.(x, y) ?? [x, y];
      return w.slice(1).map((q, i) => vuela1(w[i]!, q));
    };
    // A talla humana, entre la entrada y su sitio: el primer tramo volando (de la entrada, en el aire, al borde del
    // piso), el resto andando por su camino (T23: así no atraviesa muros, puertas ni muebles).
    const chico = (pts: P3[], t: number, sale: boolean): Tramo[] => {
      const out: Tramo[] = [];
      for (let i = 1; i < pts.length; i++) {
        const x = pts[i - 1]!;
        const y = pts[i]!;
        const d = Math.hypot(y.x - x.x, y.y - x.y, y.z - x.z);
        const vuelo = sale ? i === pts.length - 1 : i === 1;
        if (d > 0.01) out.push({ modo: vuelo ? "vuela" : "anda", a: x, b: y, dur: Math.max(0.5, d / (vuelo ? CHICO.vuela : CHICO.anda)), chico: t, ...(sale ? { sale } : {}) });
      }
      return out;
    };
    // Sale de su puesto (o del aula): a talla humana hasta la entrada, crece allí (los de fuera vuelven por ella) y se va volando.
    const pre: Tramo[] = [];
    if (desde?.entrada) {
      if (!desde.oculto) {
        const t = desde.talla ?? TALLA_PUESTO;
        pre.push(...chico([a, ...[...(desde.via ?? [])].reverse(), desde.entrada], t, true), { modo: "crece", a: desde.entrada, b: desde.entrada, dur: MAGIA_S, chico: t });
      }
      a = desde.entrada;
    }
    if (m.entrada) {
      const ida = vuela(a, m.entrada);
      if (m.oculto) return [...pre, ...ida];
      const t = m.talla ?? TALLA_PUESTO;
      return [...pre, ...ida, { modo: "encoge" as const, a: m.entrada, b: m.entrada, dur: MAGIA_S, chico: t }, ...chico([m.entrada, ...(m.via ?? []), m.at], t, false)];
    }
    return [...pre, ...vuela(a, m.at)];
  }

  /** Un paso de `dt` s a la hora `hour` del día `day` (el reloj del santuario). */
  paso(dt0: number, hour: number, day: number): Hace[] {
    const tr = tramoEn(JORNADA_MAESTRO, hour);
    // El reloj de la clase de yoga, el mismo para todos: los segundos desde que empezó su tramo.
    const clase = ((((hour - tr.desde) % 24) + 24) % 24) * this.segHora;
    return this.plan.puestos.map((p) => {
      // Cada uno con su paso entero (T53: antes el viaje de uno gastaba el `dt` de los siguientes).
      let dt = dt0;
      const m = this.meta(p, hour, day);
      let s = this.st.get(p.def.id);
      if (!s) {
        // Al empezar, ya en su sitio (fuera, con la forma de su especie).
        s = { pos: m.at, fuera: !!m.fuera, forma: m.fuera ? "especie" : "humana", yaw: m.yaw, meta: m, ruta: [], i: 0, e: 0, quieto: 0 };
        this.st.set(p.def.id, s);
      } else if (s.meta?.key !== m.key) {
        // A medio túnel o a medio hechizo de forma: los acaba ya.
        const t0 = s.i < s.ruta.length ? s.ruta[s.i]! : undefined;
        if (t0?.modo === "cruza") {
          s.pos = t0.b;
          s.fuera = !!t0.fuera;
          s.i++;
        } else if (t0?.modo === "forma") {
          s.forma = t0.quita ? "especie" : "humana";
          s.pos = t0.a;
          s.i++;
        } else if (s.i >= s.ruta.length && s.meta?.mueve && s.llegada) {
          // Fuera, moviéndose en su sitio: sale de donde está ahora.
          s.pos = this.ultimo.get(p.def.id) ?? s.pos;
        }
        // Su forma va con el lado: fuera, la de su especie; dentro, la humana (el hechizo a medias se acaba).
        if (t0?.modo === "cruza" || t0?.modo === "forma") s.forma = s.fuera ? "especie" : "humana";
        // En su rama (o volando hacia ella): sale volando. En su puesto (ya llegado): crece y sale por la entrada.
        const llego = s.i >= s.ruta.length;
        const modo = llego ? undefined : s.ruta[s.i]!.modo;
        let enRama = s.fuera || (!!s.meta?.rama && (llego || modo === "vuela")) || modo === "vuela" || modo === "encoge" || modo === "crece" || modo === "cruza" || modo === "forma";
        // T23: a talla humana, a medio entrar o a medio salir de su puesto: primero sale por donde entró y crece en la
        // entrada (nunca crece dentro de la sala ni sale de ella a su tamaño).
        const t = llego ? undefined : s.ruta[s.i]!;
        let antes: Tramo[] = [];
        let desde = s.pos;
        if (t?.chico !== undefined) {
          antes = this.salida(s.ruta, s.i, s.pos, t.chico);
          desde = antes.at(-1)!.a;
          enRama = true;
        }
        // Lo de antes de la nueva meta: dentro, si sale de su puesto (encoge, crece); fuera, nada.
        if (s.i < s.ruta.length && s.ruta[s.i]!.modo !== "cruza" && s.ruta[s.i]!.modo !== "forma" && s.ruta[s.i]!.fuera !== undefined) s.fuera = !!s.ruta[s.i]!.fuera;
        s.ruta = [...antes, ...this.planear(p, desde, enRama, m, llego && s.meta?.entrada ? s.meta : undefined, s.fuera)];
        s.meta = m;
        s.i = 0;
        s.e = 0;
        s.quieto = 0;
        s.llegada = undefined;
      }
      s.meta = m;
      // De viaje.
      while (s.i < s.ruta.length) {
        const t = s.ruta[s.i]!;
        if (s.e + dt <= t.dur) break;
        dt -= t.dur - s.e;
        s.e = 0;
        s.pos = t.b;
        if (t.modo === "forma") s.forma = t.quita ? "especie" : "humana";
        else s.fuera = !!t.fuera;
        s.i++;
      }
      if (s.i < s.ruta.length) {
        const t = s.ruta[s.i]!;
        s.e += dt;
        const u = Math.min(1, s.e / t.dur);
        const D = Math.hypot(t.b.x - t.a.x, t.b.z - t.a.z);
        const arco = t.modo === "vuela" ? Math.min(60, Math.hypot(D, t.b.y - t.a.y) * 0.15) * Math.sin(Math.PI * u) : 0;
        const quien = m.label.split(":")[0];
        const comun = { id: p.def.id, que: m.que ?? tr.que, ...(m.post !== undefined ? { post: m.post } : {}) };
        if (t.modo === "cruza") {
          s.pos = t.a;
          return { ...comun, x: t.a.x, y: t.a.y, z: t.a.z, yaw: s.yaw, tarea: "volar", tt: s.e, label: `${quien}: ${this.textos.cruza}`, anda: false, vuela: true, talla: p.est, oculto: true, fuera: s.fuera, forma: s.forma };
        }
        if (t.modo === "forma") {
          // Su hechizo de forma humana, delante de la compuerta, cerniéndose: a la mitad cambia de forma.
          s.pos = t.a;
          const forma = (t.quita ? u < 0.5 : u >= 0.5) ? "humana" : "especie";
          const verbo = t.quita ? this.textos.sale : this.textos.vuelve;
          return { ...comun, x: t.a.x, y: t.a.y, z: t.a.z, yaw: s.yaw, tarea: "volar", gesto: "cernirse", tt: s.e, label: `${quien}: ${verbo}`, anda: false, vuela: true, talla: p.est, oculto: false, fuera: true, forma, hechizo: { id: FORMA_HUMANA.id, u } };
        }
        if (t.modo === "encoge" || t.modo === "crece") {
          // Su hechizo de talla, en la entrada del piso, cerniéndose.
          s.pos = t.a;
          const h = t.chico ?? TALLA_PUESTO;
          const talla = t.modo === "encoge" ? p.est + (h - p.est) * u : h + (p.est - h) * u;
          const verbo = t.modo === "encoge" ? `se encoge a la talla humana con su hechizo para entrar en ${m.sala ?? "su puesto"}` : "recupera su tamaño al salir del piso";
          return { ...comun, x: t.a.x, y: t.a.y, z: t.a.z, yaw: s.yaw, tarea: "volar", tt: s.e, label: `${quien}: ${verbo}`, anda: false, vuela: true, talla, oculto: false, hechizo: { id: TALLA.id, u }, fuera: false, forma: "humana" };
        }
        s.pos = { x: t.a.x + (t.b.x - t.a.x) * u, y: t.a.y + (t.b.y - t.a.y) * u + arco, z: t.a.z + (t.b.z - t.a.z) * u };
        if (D > 0.05) s.yaw = Math.atan2(t.b.x - t.a.x, t.b.z - t.a.z);
        const vuela = t.modo === "vuela";
        const sale = m.fuera && !t.fuera;
        const verbo = t.chico !== undefined ? (!t.sale ? `entra a la carrera, a talla humana, en ${m.sala ?? "su puesto"}` : "sale a talla humana") : vuela ? (sale ? this.textos.aSalir : t.fuera && !m.fuera ? this.textos.aVolver : m.ensena ? "vuela con los recién llegados a la clase sobre el mar" : m.fuera ? this.textos.porFuera : m.entrada ? (m.post !== undefined ? `vuela a toda velocidad a su puesto ${m.post}` : `vuela a toda velocidad a ${m.sala ?? "su piso"}`) : m.key.startsWith("refugio|") ? "vuela al refugio, lejos de la torre: desalojo por el lanzamiento" : "vuela a su rama") : "anda a su sitio";
        // Andando, el reloj de la marcha es el del tramo: la zancada y lo que avanza van juntos.
        return { ...comun, x: s.pos.x, y: s.pos.y, z: s.pos.z, yaw: s.yaw, tarea: vuela ? "volar" : "andar-erguido", tt: s.e, label: `${quien}: ${verbo}`, anda: !vuela, vuela, talla: t.chico ?? p.est, oculto: false, fuera: !!t.fuera, forma: s.forma, ...(s.forma === "especie" ? { gesto: vuela ? "volar" : "andar" } : {}) };
      }
      const e0 = s.quieto;
      s.quieto += dt;
      if (m.mueve) {
        // Fuera: se mueve en su sitio (volando en círculos, andando, jugando, en el corro), unido a donde llegó.
        s.llegada ??= s.pos;
        const q = m.mueve(s.quieto, clase);
        const f = Math.min(1, s.quieto / UNE_S);
        const L = s.llegada;
        const at = { x: L.x + (q.x - L.x) * f, y: L.y + (q.y - L.y) * f, z: L.z + (q.z - L.z) * f };
        this.ultimo.set(p.def.id, at);
        s.yaw = q.yaw;
        const lanza = m.ensena && lanzaEntre(m.ensena.slot, clase - (s.quieto - e0), clase) ? m.ensena.elemento : undefined;
        return { id: p.def.id, ...at, yaw: q.yaw, tarea: q.tarea, tt: q.tt, label: m.label, que: m.que ?? tr.que, anda: q.tarea === "andar-erguido", vuela: q.tarea === "volar", talla: p.est, oculto: false, fuera: s.fuera, forma: s.forma, gesto: q.gesto, ...(m.ensena ? { ensena: m.ensena.elemento, slot: m.ensena.slot } : {}), ...(lanza ? { lanza } : {}) };
      }
      s.pos = m.at;
      s.yaw = m.yaw;
      const q = m.tarea(s.quieto, clase);
      const enPuesto = m.entrada && !m.oculto;
      return { id: p.def.id, x: m.at.x, y: m.at.y, z: m.at.z, yaw: m.yaw, tarea: q.tarea, tt: q.tt, label: m.label, que: m.que ?? tr.que, anda: false, vuela: false, talla: enPuesto ? (m.talla ?? TALLA_PUESTO) : p.est, oculto: !!m.oculto, fuera: s.fuera, forma: s.forma, ...(m.post !== undefined ? { post: m.post } : {}) };
    });
  }
}
