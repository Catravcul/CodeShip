import { tramoEn } from "@modules/fauna/domain/miembro-animal";
import { asiento, velocidadAndar, type TareaId } from "@modules/fauna/data/morfologia/insecto-humano-tareas";
import { TALLA } from "@modules/magia/data/hechizos";
import { JORNADA_MAESTRO, TALLA_PUESTO, guiaDelDia, maestroDeLeccion, type EscuelaPlan, type Puesto, type QueHaceMaestro } from "../data/maestros";
import { encargadoById } from "../data/encargados";
import { taskBlock } from "../domain/roster";
import { branchPerchOf, nestSites } from "../data/plantas-nave";

/**
 * LA JORNADA DE LOS MAESTROS (T11, data/maestros.ts; docs/design/maestros-s3.md). Cada maestro, a cada hora, tiene su
 * sitio y su tarea: duerme en su rama (las sociales, en un nido bajo una horquilla), desayuna, come y cena sentado a su
 * mesa, entrena con su carga en su patio, da el yoga en su esterilla (el guía del día, delante, mirando a la clase),
 * prepara en su pizarra las lecciones del pulpo y la abeja, enseña a la abeja en su posadero si le toca su lección, y
 * descansa sentado en su rama. T21: en los bloques de tareas cada uno va a su PUESTO del entrenamiento de astronauta
 * (data/encargados.ts): vuela a la entrada del piso, se encoge con su hechizo a la talla humana (`TALLA_PUESTO`) y queda
 * en su sitio de la sala; al acabar vuelve a crecer allí y se va volando. Los puestos fuera de la nave (el glaciar): sale
 * volando por el muro y no se le ve en la nave. Para cambiar de sitio ANDA de verdad (a la velocidad de su zancada: el pie que pisa no
 * resbala; por la fila de delante para cambiar de calle) y VUELA entre la escuela y las ramas, en arco. Puro y
 * determinista: el mundo entra en el plan y las perchas, el estado se queda aquí.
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
/** El entrenamiento (s): 20 s levantando su carga y 22 de guerrero, una y otra vez. */
export function entrenoEn(e: number): { tarea: TareaId; tt: number } {
  const u = ((e % 42) + 42) % 42;
  return u < 20 ? { tarea: "coger", tt: u } : { tarea: "virabhadrasana-1", tt: u - 20 };
}

/** Las perchas de cada maestro, repartidas: una rama distinta cerca de la escuela; las sociales, un nido cada una. */
export function perchasDe(plan: EscuelaPlan): Map<string, Perchas> {
  const out = new Map<string, Perchas>();
  const usadas = new Set<string>();
  const nidos = [...nestSites()];
  const c = { x: (plan.tarima.x0 + plan.tarima.x1) / 2, z: plan.tarima.z1 };
  nidos.sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z));
  plan.puestos.forEach((p, i) => {
    let rama: P3 | undefined;
    for (let k = 0; k < 40 && !rama; k++) {
      const r = branchPerchOf(p.x, p.patio.z, i * 41 + k * 7);
      if (r && !usadas.has(`${r.x},${r.z}`)) {
        usadas.add(`${r.x},${r.z}`);
        rama = { x: r.x, y: r.y, z: r.z };
      }
    }
    rama ??= { x: p.patio.x, y: plan.y, z: p.patio.z };
    const n = p.def.nido ? nidos.shift() : undefined;
    out.set(p.def.id, { rama, cama: n ? { x: n.x, y: n.y, z: n.z, nido: true } : { ...rama, nido: false } });
  });
  return out;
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
  /** Lanzando su hechizo de talla (T23): cuánto lleva de su animación, de 0 a 1 (el efecto que se dibuja). */
  readonly hechizo?: { readonly id: string; readonly u: number };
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
  readonly entrada?: P3;
  readonly via?: readonly P3[];
  readonly talla?: number;
  readonly oculto?: boolean;
}

interface Tramo {
  readonly modo: "anda" | "vuela" | "encoge" | "crece";
  readonly a: P3;
  readonly b: P3;
  readonly dur: number;
  /** A talla humana (encogido con su hechizo): esa talla, m. */
  readonly chico?: number;
  /** Saliendo de su puesto (a talla humana). */
  readonly sale?: boolean;
}

interface Estado {
  pos: P3;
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
/** A talla humana anda como una persona y vuela despacio (m/s; nuestro). */
const CHICO = { anda: 1.3, vuela: 3 } as const;
/** Lo más que anda de una vez entre sus sitios de la escuela (s); más lejos, vuela (en desarrollo: nuestro). */
const ANDAR_MAX_S = 10;

/** Lo que la abeja aprende ahora (su lección pendiente), si hay una abeja despierta aprendiendo. */
export interface Alumna {
  readonly leccion: string;
}

/** Los maestros de la escuela, con su jornada: `paso` cada fotograma. */
export class Maestros {
  private readonly st = new Map<string, Estado>();
  /** Velocidad de su marcha (m/s, la de su zancada) y de su vuelo (m/s). */
  readonly vel = new Map<string, { anda: number; vuela: number }>();

  constructor(
    readonly plan: EscuelaPlan,
    readonly perchas: Map<string, Perchas>,
    private readonly segHora = 60,
    /** El sitio de cada puesto en la nave (aerial-sanctuary.ts, de data/stages.ts); sin él, en sus tareas da clase. */
    public puestoEn?: (post: number, quien?: string) => SitioPuesto | undefined,
  ) {
    for (const p of plan.puestos) this.vel.set(p.def.id, { anda: velocidadAndar(p.m) * p.escala, vuela: Math.min(60, Math.max(20, 3 * p.est)) });
  }

  puesto(id: string): Puesto {
    return this.plan.puestos.find((p) => p.def.id === id)!;
  }

  /** Dónde y qué, para un maestro a una hora (sin el viaje). */
  private meta(p: Puesto, hour: number, day: number, alumna: Alumna | undefined): Meta {
    const P = this.plan;
    const tr = tramoEn(JORNADA_MAESTRO, hour);
    const per = this.perchas.get(p.def.id)!;
    const de = `${p.def.nombre[0]!.toUpperCase()}${p.def.nombre.slice(1)}, ${p.def.nombre.startsWith("el ") ? "maestro" : "maestra"} de ${p.def.materia}`.replace(/ de el /, " del ");
    const fijo = (t: TareaId) => (e: number) => ({ tarea: t, tt: e });
    switch (tr.que) {
      case "dormir": {
        const c = per.cama;
        // En el nido, acurrucado dentro, colgado bajo la horquilla.
        const at = c.nido ? { x: c.x, y: c.y - p.est * 0.55, z: c.z } : c;
        return { key: `dormir|${c.x}|${c.z}`, at, yaw: 0, rama: true, label: `${de}: ${c.nido ? "duerme en un nido colgado bajo una horquilla de la glicinia" : tr.label}`, tarea: fijo("dormir") };
      }
      case "descanso": {
        const r = per.rama;
        const at = { x: r.x, y: r.y - asiento(p.m, "descansar").y * p.escala, z: r.z };
        return { key: `rama|${r.x}|${r.z}`, at, yaw: 0, rama: true, label: `${de}: ${tr.label}`, tarea: fijo("descansar") };
      }
      case "desayuno":
      case "comida":
      case "cena":
        return { key: "mesa", at: { x: p.sentado.x, y: P.y, z: p.sentado.z }, yaw: Math.PI, rama: false, label: `${de}: ${tr.label}`, tarea: fijo("sentado-comer") };
      case "entrenar":
        return { key: "patio", at: { x: p.patio.x, y: P.y, z: p.patio.z }, yaw: Math.PI, rama: false, label: `${de}: ${tr.label}`, tarea: (e) => entrenoEn(e) };
      case "yoga": {
        const guia = guiaDelDia(day).id === p.def.id;
        if (guia) return { key: "guia", at: { x: P.guia.x, y: 0, z: P.guia.z }, yaw: 0, rama: false, label: `${de}: guía hoy la clase de yoga`, tarea: (_e, c) => yogaEn(c) };
        const E = p.esterilla;
        return { key: "esterilla", at: { x: (E.x0 + E.x1) / 2, y: P.y, z: (E.z0 + E.z1) / 2 }, yaw: Math.PI, rama: false, label: `${de}: ${tr.label} (la guía ${guiaDelDia(day).nombre})`, tarea: (_e, c) => yogaEn(c) };
      }
      case "puesto": {
        const blk = taskBlock(hour);
        const post = blk ? encargadoById(p.def.id)?.shift[blk] : undefined;
        const sit = post !== undefined ? this.puestoEn?.(post, p.def.id) : undefined;
        if (post !== undefined && sit) {
          const key = `puesto|${post}`;
          if (sit.fuera) return { key, at: sit.entrada, yaw: 0, rama: false, post, entrada: sit.entrada, oculto: true, label: `${de}: dirige el puesto ${post}, fuera de la nave`, tarea: fijo("tadasana") };
          return { key, at: sit.spot, yaw: sit.yaw, rama: false, post, entrada: sit.entrada, ...(sit.via ? { via: sit.via } : {}), ...(sit.talla ? { talla: sit.talla } : {}), label: `${de}: encargado del puesto ${post}`, tarea: fijo("senalar") };
        }
        // Sin puesto en este bloque: prepara sus lecciones (o enseña a la abeja), como en la clase.
        const m = alumna ? maestroDeLeccion(alumna.leccion) : undefined;
        if (m?.id === p.def.id) return { key: "alumna", at: { x: P.alumna.x, y: P.alumna.y, z: P.alumna.z }, yaw: Math.PI, rama: false, label: `${de}: enseña a la abeja en su posadero (${alumna!.leccion})`, tarea: fijo("senalar") };
        return { key: "pizarra", at: { x: p.ante.x, y: P.y, z: p.ante.z }, yaw: 0, rama: false, label: `${de}: sin turno en su puesto, prepara en su pizarra las lecciones del pulpo y la abeja`, tarea: fijo("senalar") };
      }
      case "clase": {
        const m = alumna ? maestroDeLeccion(alumna.leccion) : undefined;
        if (m?.id === p.def.id) return { key: "alumna", at: { x: P.alumna.x, y: P.alumna.y, z: P.alumna.z }, yaw: Math.PI, rama: false, label: `${de}: enseña a la abeja en su posadero (${alumna!.leccion})`, tarea: fijo("senalar") };
        return { key: "pizarra", at: { x: p.ante.x, y: P.y, z: p.ante.z }, yaw: 0, rama: false, label: `${de}: ${tr.label}`, tarea: fijo("senalar") };
      }
    }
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

  /** El camino de `a` a la meta: andando por la escuela (por la fila de delante si cambia de calle), volando a las ramas. */
  private ruta(p: Puesto, a: P3, enRama: boolean, m: Meta, desde?: Meta): Tramo[] {
    const v = this.vel.get(p.def.id)!;
    const P = this.plan;
    const anda = (pts: P3[]): Tramo[] => {
      const out: Tramo[] = [];
      for (let i = 1; i < pts.length; i++) {
        const d = Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.z - pts[i - 1]!.z);
        if (d > 0.01) out.push({ modo: "anda", a: pts[i - 1]!, b: pts[i]!, dur: d / v.anda });
      }
      return out;
    };
    const vuela = (x: P3, y: P3): Tramo => ({ modo: "vuela", a: x, b: y, dur: Math.max(2, Math.hypot(y.x - x.x, y.y - x.y, y.z - x.z) / v.vuela) });
    const patio = { x: p.patio.x, y: P.y, z: p.patio.z };
    const enCalle = (q: P3) => q.x >= p.calle.x0 && q.x <= p.calle.x1 && q.z >= P.tarima.z0 && q.z <= P.tarima.z1;
    const aPie = (x: P3, y: P3): Tramo[] => {
      if (enCalle(x) && enCalle(y)) return anda([x, y]);
      const fx = { x: x.x, y: enCalle(x) ? P.y : x.y, z: P.frente };
      const fy = { x: y.x, y: enCalle(y) ? P.y : y.y, z: P.frente };
      // Fuera de la tarima (el guía, el posadero): por el pasillo del medio.
      const cx = (P.pasillo.x0 + P.pasillo.x1) / 2;
      const pts: P3[] = [x];
      if (!enCalle(x)) pts.push({ x: cx, y: 0, z: x.z }, { x: cx, y: P.y, z: P.frente });
      else pts.push(fx);
      if (!enCalle(y)) pts.push({ x: cx, y: P.y, z: P.frente }, { x: cx, y: 0, z: y.z });
      else pts.push(fy);
      pts.push(y);
      return anda(pts);
    };
    // Andando a su paso, el pequeño (la mosca, 1,2 m) tardaría más que la clase en cruzar una escuela medida para la
    // mantis (30 m): si a pie es más que un rato, vuela (PX-51, CI 47889530684).
    const porTierra = (x: P3, y: P3): Tramo[] => {
      const r = aPie(x, y);
      return r.reduce((t, q) => t + q.dur, 0) > ANDAR_MAX_S ? [vuela(x, y)] : r;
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
    // Sale de su puesto: a talla humana hasta la entrada, crece allí (los de fuera vuelven por ella) y se va volando.
    const pre: Tramo[] = [];
    if (desde?.entrada) {
      if (!desde.oculto) {
        const t = desde.talla ?? TALLA_PUESTO;
        pre.push(...chico([a, ...[...(desde.via ?? [])].reverse(), desde.entrada], t, true), { modo: "crece", a: desde.entrada, b: desde.entrada, dur: MAGIA_S, chico: t });
      }
      a = desde.entrada;
      enRama = true;
    }
    if (m.entrada) {
      const ida = enRama ? [vuela(a, m.entrada)] : [...porTierra(a, patio), vuela(patio, m.entrada)];
      if (m.oculto) return [...pre, ...ida];
      const t = m.talla ?? TALLA_PUESTO;
      return [...pre, ...ida, { modo: "encoge" as const, a: m.entrada, b: m.entrada, dur: MAGIA_S, chico: t }, ...chico([m.entrada, ...(m.via ?? []), m.at], t, false)];
    }
    if (m.rama) return [...pre, ...(enRama ? [vuela(a, m.at)] : [...porTierra(a, patio), vuela(patio, m.at)])];
    if (enRama) return [...pre, vuela(a, patio), ...porTierra(patio, m.at)];
    return porTierra(a, m.at);
  }

  /**
   * Un paso de `dt` s a la hora `hour` del día `day` (el reloj del santuario). `alumna`: la lección pendiente de la
   * abeja que aprende, si la hay (su maestro va a enseñarle en las horas de clase).
   */
  paso(dt: number, hour: number, day: number, alumna?: Alumna): Hace[] {
    const tr = tramoEn(JORNADA_MAESTRO, hour);
    // El reloj de la clase de yoga, el mismo para todos: los segundos desde que empezó su tramo.
    const clase = ((((hour - tr.desde) % 24) + 24) % 24) * this.segHora;
    return this.plan.puestos.map((p) => {
      const m = this.meta(p, hour, day, alumna);
      let s = this.st.get(p.def.id);
      if (!s) {
        // Al empezar, ya en su sitio.
        s = { pos: m.at, yaw: m.yaw, meta: m, ruta: [], i: 0, e: 0, quieto: 0 };
        this.st.set(p.def.id, s);
      } else if (s.meta?.key !== m.key) {
        // En su rama (o volando hacia ella): sale volando. En su puesto (ya llegado): crece y sale por la entrada.
        const llego = s.i >= s.ruta.length;
        const modo = llego ? undefined : s.ruta[s.i]!.modo;
        let enRama = (!!s.meta?.rama && (llego || modo === "vuela")) || modo === "vuela" || modo === "encoge" || modo === "crece";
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
        s.ruta = [...antes, ...this.ruta(p, desde, enRama, m, llego && s.meta?.entrada ? s.meta : undefined)];
        s.meta = m;
        s.i = 0;
        s.e = 0;
        s.quieto = 0;
      }
      s.meta = m;
      // De viaje.
      while (s.i < s.ruta.length) {
        const t = s.ruta[s.i]!;
        if (s.e + dt <= t.dur) break;
        dt -= t.dur - s.e;
        s.e = 0;
        s.pos = t.b;
        s.i++;
      }
      if (s.i < s.ruta.length) {
        const t = s.ruta[s.i]!;
        s.e += dt;
        const u = Math.min(1, s.e / t.dur);
        const D = Math.hypot(t.b.x - t.a.x, t.b.z - t.a.z);
        const arco = t.modo === "vuela" ? Math.min(60, Math.hypot(D, t.b.y - t.a.y) * 0.15) * Math.sin(Math.PI * u) : 0;
        const quien = m.label.split(":")[0];
        if (t.modo === "encoge" || t.modo === "crece") {
          // Su hechizo de talla, en la entrada del piso, cerniéndose.
          s.pos = t.a;
          const h = t.chico ?? TALLA_PUESTO;
          const talla = t.modo === "encoge" ? p.est + (h - p.est) * u : h + (p.est - h) * u;
          const verbo = t.modo === "encoge" ? "se encoge a la talla humana con su hechizo para entrar en su puesto" : "recupera su tamaño al salir de su puesto";
          return { id: p.def.id, x: t.a.x, y: t.a.y, z: t.a.z, yaw: s.yaw, tarea: "volar", tt: s.e, label: `${quien}: ${verbo}`, que: tr.que, anda: false, vuela: true, talla, oculto: false, hechizo: { id: TALLA.id, u }, ...(m.post !== undefined ? { post: m.post } : {}) };
        }
        s.pos = { x: t.a.x + (t.b.x - t.a.x) * u, y: t.a.y + (t.b.y - t.a.y) * u + arco, z: t.a.z + (t.b.z - t.a.z) * u };
        if (D > 0.05) s.yaw = Math.atan2(t.b.x - t.a.x, t.b.z - t.a.z);
        const vuela = t.modo === "vuela";
        const verbo = t.chico !== undefined ? (!t.sale ? `entra a talla humana en su puesto ${m.post ?? ""}` : "sale de su puesto a talla humana") : vuela ? (m.entrada ? `vuela a su puesto ${m.post}` : m.rama ? "vuela a su rama" : "vuela a la escuela") : "anda a su sitio";
        // Andando, el reloj de la marcha es el del tramo: la zancada y lo que avanza van juntos.
        return { id: p.def.id, x: s.pos.x, y: s.pos.y, z: s.pos.z, yaw: s.yaw, tarea: vuela ? "volar" : "andar-erguido", tt: s.e, label: `${quien}: ${verbo}`, que: tr.que, anda: !vuela, vuela, talla: t.chico ?? p.est, oculto: false, ...(m.post !== undefined ? { post: m.post } : {}) };
      }
      s.quieto += dt;
      s.pos = m.at;
      s.yaw = m.yaw;
      const q = m.tarea(s.quieto, clase);
      const enPuesto = m.entrada && !m.oculto;
      return { id: p.def.id, x: m.at.x, y: m.at.y, z: m.at.z, yaw: m.yaw, tarea: q.tarea, tt: q.tt, label: m.label, que: tr.que, anda: false, vuela: false, talla: enPuesto ? (m.talla ?? TALLA_PUESTO) : p.est, oculto: !!m.oculto, ...(m.post !== undefined ? { post: m.post } : {}) };
    });
  }
}
