import { tramoEn } from "@modules/fauna/domain/miembro-animal";
import { asiento, velocidadAndar, type TareaId } from "@modules/fauna/data/morfologia/insecto-humano-tareas";
import { JORNADA_MAESTRO, guiaDelDia, maestroDeLeccion, type EscuelaPlan, type Puesto, type QueHaceMaestro } from "../data/maestros";
import { branchPerchOf, nestSites } from "../data/plantas-nave";

/**
 * LA JORNADA DE LOS MAESTROS (T11, data/maestros.ts; docs/design/maestros-s3.md). Cada maestro, a cada hora, tiene su
 * sitio y su tarea: duerme en su rama (las sociales, en un nido bajo una horquilla), desayuna, come y cena sentado a su
 * mesa, entrena con su carga en su patio, da el yoga en su esterilla (el guía del día, delante, mirando a la clase),
 * prepara en su pizarra las lecciones del pulpo y la abeja, enseña a la abeja en su posadero si le toca su lección, y
 * descansa sentado en su rama. Para cambiar de sitio ANDA de verdad (a la velocidad de su zancada: el pie que pisa no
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
}

interface Tramo {
  readonly modo: "anda" | "vuela";
  readonly a: P3;
  readonly b: P3;
  readonly dur: number;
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

/** Lo que la abeja aprende ahora (su lección pendiente), si hay una abeja despierta aprendiendo. */
export interface Alumna {
  readonly leccion: string;
}

/** Los maestros de la escuela, con su jornada: `paso` cada fotograma. */
export class Maestros {
  private readonly st = new Map<string, Estado>();
  /** Velocidad de su marcha (m/s, la de su zancada) y de su vuelo (m/s). */
  readonly vel = new Map<string, { anda: number; vuela: number }>();

  constructor(readonly plan: EscuelaPlan, readonly perchas: Map<string, Perchas>, private readonly segHora = 60) {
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
      case "clase": {
        const m = alumna ? maestroDeLeccion(alumna.leccion) : undefined;
        if (m?.id === p.def.id) return { key: "alumna", at: { x: P.alumna.x, y: P.alumna.y, z: P.alumna.z }, yaw: Math.PI, rama: false, label: `${de}: enseña a la abeja en su posadero (${alumna!.leccion})`, tarea: fijo("senalar") };
        return { key: "pizarra", at: { x: p.ante.x, y: P.y, z: p.ante.z }, yaw: 0, rama: false, label: `${de}: ${tr.label}`, tarea: fijo("senalar") };
      }
    }
  }

  /** El camino de `a` a la meta: andando por la escuela (por la fila de delante si cambia de calle), volando a las ramas. */
  private ruta(p: Puesto, a: P3, enRama: boolean, m: Meta): Tramo[] {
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
    const porTierra = (x: P3, y: P3): Tramo[] => {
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
    if (m.rama) return enRama ? [vuela(a, m.at)] : [...porTierra(a, patio), vuela(patio, m.at)];
    if (enRama) return [vuela(a, patio), ...porTierra(patio, m.at)];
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
        // En su rama (o volando hacia ella): sale volando.
        const enRama = !!s.meta?.rama && (s.i >= s.ruta.length || s.ruta[s.i]!.modo === "vuela");
        s.ruta = this.ruta(p, s.pos, enRama, m);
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
        s.pos = { x: t.a.x + (t.b.x - t.a.x) * u, y: t.a.y + (t.b.y - t.a.y) * u + arco, z: t.a.z + (t.b.z - t.a.z) * u };
        if (D > 0.05) s.yaw = Math.atan2(t.b.x - t.a.x, t.b.z - t.a.z);
        const vuela = t.modo === "vuela";
        const verbo = vuela ? (m.rama ? "vuela a su rama" : "vuela a la escuela") : "anda a su sitio";
        // Andando, el reloj de la marcha es el del tramo: la zancada y lo que avanza van juntos.
        return { id: p.def.id, x: s.pos.x, y: s.pos.y, z: s.pos.z, yaw: s.yaw, tarea: vuela ? "volar" : "andar-erguido", tt: s.e, label: `${m.label.split(":")[0]}: ${verbo}`, que: tr.que, anda: !vuela, vuela };
      }
      s.quieto += dt;
      s.pos = m.at;
      s.yaw = m.yaw;
      const q = m.tarea(s.quieto, clase);
      return { id: p.def.id, x: m.at.x, y: m.at.y, z: m.at.z, yaw: m.yaw, tarea: q.tarea, tt: q.tt, label: m.label, que: tr.que, anda: false, vuela: false };
    });
  }
}
