import { poseEnPosadero, type PosaderoVertical } from "@modules/fauna/domain/posadero";
import type { TareaId } from "@modules/fauna/data/morfologia/insecto-humano-tareas";
import type { S3Layout } from "../data/layout";
import type { Stage } from "../data/stages";
import { FORMA_HUMANA, MAESTROS } from "../data/maestros";
import { FORMA_ABEJA, TALLA_ABEJA_HUMANA, claseDeAbeja, puestoDeAbeja, tramoAbeja, type AbejaMiembro, type TareaAbeja } from "../domain/abeja-miembro";
import { sitioDePuesto } from "./sitio-puesto";
import { asientosEnComedor, camasEnResidencia, libreEnPiso, sitioEnArea } from "./sitio-aula";
import { COMENSALES, areaDe, idAbeja } from "./rotacion";
import { AREAS_NAVE, QUE_EN_AREA, type AreaRotacion } from "../data/areas-nave";
import { CARRERA } from "../domain/carrera";
import type { P3, SitioPuesto } from "./maestros";

/**
 * LA JORNADA DE LA ABEJA HECHICERA (D34, Berón 2026-12-09: «puede transformarse en su forma humana pequeña y entrar en las
 * clases y demás pisos, y cumple una jornada»; docs/design/pupa-abeja.md). Dónde está cada abeja miembro a cada hora y en
 * qué forma: a su tamaño, como abeja, en la nave (duerme en su panal, come y descansa agarrada a la raíz de su cedro de la pared,
 * vigila y carga volando: domain/abeja-miembro.ts JORNADA_ABEJA); en sus puestos (D1: rotan, `puestoDeAbeja`) y en la clase
 * (el aula del campus, T43), en su forma humana, a 1,85 m como los maestros (D41). Para entrar en un piso vuela como abeja hasta delante de él, lanza
 * el hechizo de forma humana de los maestros (D7, magia/data/hechizos.ts FORMA_HUMANA) mientras baja a su entrada
 * encogiendo, y entra como ellos (vuela pequeña al borde del piso y anda por sus caminos hasta su sitio); al salir, al
 * revés. Puro y determinista: el mundo entra por `MundoAbeja`.
 */

/**
 * Sus velocidades (m/s): a su tamaño vuela a 30 (nuestro); pequeña, a la carrera como los maestros a talla humana y las
 * personas (D47: domain/carrera.ts): corre y vuela a la velocidad más alta del juego.
 */
export const ABEJA_VEL = { vuela: 30, chica: { anda: CARRERA.corre, vuela: CARRERA.vuela } } as const;
/** Lejos de su meta (un salto del reloj), simplemente aparece allí (m). */
const SALTO_M = 1500;

/** Lo que la escena le da: su tamaño, el agua, el centro, su panal y su tronco, el techo, las bocas de los túneles, sus puestos y su aula. */
export interface MundoAbeja {
  /** Lo que mide como abeja (m). */
  readonly largo: number;
  /** El nivel del lago (para no meterse en él delante de un piso bajo). */
  readonly agua: number;
  /** El centro de la nave (vigila alrededor). */
  readonly centro: { readonly x: number; readonly z: number };
  /** Donde duerme la abeja `n` (la cara de su panal: data/pupa-abeja.ts suenoEnPanal). */
  panal(n: number): PosaderoVertical;
  /** El tronco donde come y descansa (domain/abeja-miembro.ts troncoDeReposo), si hay árboles. */
  tronco(): PosaderoVertical | undefined;
  techo(x: number, z: number): number;
  /** Las bocas de los túneles, adonde lleva cargas. */
  readonly bocas: readonly P3[];
  /** Los puestos de la nave (los del glaciar quedan fuera). */
  readonly posts: readonly number[];
  /** Su sitio en un puesto (`sitioAbejaEnPuesto`). */
  puesto(post: number): SitioPuesto | undefined;
  /** D45: su sitio en un área de la rotación (`areaDeAbeja`: el aula, la sala de yoga, el gimnasio o la calistenia). */
  area(n: number, a: AreaRotacion, hora: number, dia: number): SitioPuesto | undefined;
  /**
   * T77 (D98: los animales emblema «al poder tomar forma humana, son categorizados como humanos y deben aprovechar todas
   * las instalaciones»): su cama en un aposento de la Residencia y su sitio en el comedor, en su forma humana. Sin ellos,
   * duerme en su panal y come en la pared, como abeja.
   */
  cama?(n: number): SitioPuesto | undefined;
  comedor?(n: number): SitioPuesto | undefined;
  /** Por dónde va de `desde` a `hacia` sin atravesar su panal (data/pupa-abeja.ts rodeoPanal); sin él, derecho. */
  rodeo?(desde: P3, hacia: P3): P3;
  /**
   * D43 (T51): los pisos flotan en esferas de cristal con su puerta: el camino volando de `desde` a `hacia` (ambos
   * incluidos), saliendo y entrando por las puertas (domain/vuelo-esferas.ts caminoDeVuelo); sin él, derecho.
   */
  vuelo?(desde: P3, hacia: P3): readonly P3[];
  /** Los puntos para salir de la esfera en que está `p` (su puerta y su porche), o ninguno. */
  salida?(p: P3): readonly P3[];
}

/** Lo que hace ahora: dónde, en qué forma y de qué talla, su tarea y su rótulo. */
export interface EstadoAbeja {
  readonly n: number;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  /** 0 volando; −π/2 agarrada cabeza arriba a una superficie vertical. */
  readonly pitch: number;
  readonly forma: "abeja" | "humana";
  /** Como abeja, su largo; como humana, su estatura (m). */
  readonly talla: number;
  readonly que: TareaAbeja;
  readonly label: string;
  /** Moviéndose volando o andando. */
  readonly vuela: boolean;
  readonly anda: boolean;
  /** Su tarea de insecto-humano (en su forma humana). */
  readonly tarea: TareaId;
  /** El hechizo que lanza ahora y por dónde va (0–1). */
  readonly hechizo?: { readonly id: string; readonly u: number };
  readonly post?: number;
  readonly sala?: "aula" | "puesto" | "area";
}

interface Pose {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly pitch: number;
}

/** Su meta a una hora: como abeja, un sitio (que puede moverse con la hora); como humana, su sitio en un piso. */
interface Meta {
  readonly key: string;
  readonly que: TareaAbeja;
  readonly label: string;
  readonly forma: "abeja" | "humana";
  readonly objetivo?: (hour: number) => Pose;
  readonly sitio?: SitioPuesto;
  readonly tarea: TareaId;
  readonly post?: number;
  readonly sala?: "aula" | "puesto" | "area";
  /** En un área: cómo se dice («la sala de yoga»). */
  readonly nombre?: string;
}

type Tramo =
  | { readonly modo: "vuela"; readonly b: P3 }
  | { readonly modo: "hechizo"; readonly a: P3; readonly b: P3; readonly dur: number; readonly hacia: "humana" | "abeja" }
  | { readonly modo: "chica"; readonly a: P3; readonly b: P3; readonly dur: number; readonly vuela: boolean; readonly entra: boolean };

interface Estado {
  pos: P3;
  yaw: number;
  pitch: number;
  forma: "abeja" | "humana";
  talla: number;
  meta?: Meta;
  ruta: Tramo[];
  e: number;
  /** Los puntos por los que entró a su piso (desde delante de él), para salir por ellos. */
  camino: P3[];
}

/**
 * Delante de un piso, en el aire: donde se transforma (su entrada, alejada media abeja más del borde del piso, y alta
 * sobre el agua: su cuerpo de abeja nunca entra en el piso).
 */
export function lejosDe(s: SitioPuesto, largo: number, agua: number): P3 {
  const v = s.via?.[0] ?? s.spot;
  const dx = s.entrada.x - v.x;
  const dz = s.entrada.z - v.z;
  const d = Math.hypot(dx, dz) || 1;
  const k = 0.6 * largo;
  return { x: s.entrada.x + (dx / d) * k, y: Math.max(s.entrada.y, agua + 0.5 * largo), z: s.entrada.z + (dz / d) * k };
}

const dist = (a: P3, b: P3) => Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
const lerp = (a: P3, b: P3, u: number): P3 => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u });

export class JornadaAbeja {
  private readonly st = new Map<number, Estado>();

  constructor(readonly mundo: MundoAbeja) {}

  /** El reloj saltó: cada una, en su siguiente paso, ya donde le pone su jornada. */
  saltar(): void {
    this.st.clear();
  }

  /** Recién nacida: está aquí (donde acabó su salida del panal), como abeja. */
  colocar(n: number, p: Pose): void {
    this.st.set(n, { pos: { x: p.x, y: p.y, z: p.z }, yaw: p.yaw, pitch: p.pitch, forma: "abeja", talla: this.mundo.largo, ruta: [], e: 0, camino: [] });
  }

  quitar(n: number): void {
    this.st.delete(n);
  }

  /** Su meta a la hora `hour` del día `dia`. */
  meta(a: AbejaMiembro, hour: number, dia: number): Meta {
    const M = this.mundo;
    const tr = tramoAbeja(hour);
    const L = M.largo;
    const reposo = (): Pose => poseEnPosadero(M.tronco() ?? M.panal(a.n));
    const enTronco = (que: TareaAbeja, label: string): Meta => {
      const p = reposo();
      return { key: `tronco|${que}`, que, label, forma: "abeja", objetivo: () => p, tarea: "volar" };
    };
    // T77 (D98): duerme en su cama de la Residencia y come en el comedor, en su forma humana.
    const humana = tr.que === "dormir" ? M.cama?.(a.n) : tr.que === "comer" ? M.comedor?.(a.n) : undefined;
    if (humana) {
      const duerme = tr.que === "dormir";
      const nombre = duerme ? "su aposento de la Residencia" : "el comedor";
      const label = duerme ? "en su forma humana, duerme en su cama de la Residencia" : `en su forma humana, ${hour < 10 ? "desayuna" : hour < 15 ? "come" : "cena"} en el comedor con los maestros`;
      return { key: `${duerme ? "cama" : "comedor"}|${tr.desde}`, que: tr.que, label, forma: "humana", sitio: humana, tarea: duerme ? "dormir" : "sentado-comer", sala: "area", nombre };
    }
    switch (tr.que) {
      case "dormir": {
        const p = poseEnPosadero(M.panal(a.n));
        return { key: "panal", que: tr.que, label: tr.label, forma: "abeja", objetivo: () => p, tarea: "dormir" };
      }
      case "comer":
      case "descansar":
      case "bailar":
        return enTronco(tr.que, tr.label);
      case "vigilar": {
        // Alrededor de la nave bajo el techo, una vuelta cada dos horas.
        const r = 220;
        const objetivo = (h: number): Pose => {
          const ang = (h / 2) * Math.PI * 2 + a.n;
          const x = M.centro.x + Math.cos(ang) * r;
          const z = M.centro.z + Math.sin(ang) * r;
          return { x, y: M.techo(x, z) - 3 * L, z, yaw: -ang, pitch: 0 };
        };
        return { key: `vigilar|${tr.desde}`, que: tr.que, label: tr.label, forma: "abeja", objetivo, tarea: "volar" };
      }
      case "cargar": {
        // De su tronco a las bocas de los túneles y vuelta, un viaje cada media hora, alto sobre el lago.
        if (!M.bocas.length) return enTronco(tr.que, tr.label);
        const objetivo = (h: number): Pose => {
          const r = reposo();
          const trip = h * 2;
          const dock = M.bocas[Math.floor(trip) % M.bocas.length]!;
          const f = trip % 1;
          const go = f < 0.5 ? f * 2 : 2 - f * 2;
          return { x: r.x + (dock.x - r.x) * go, y: r.y + (dock.y - r.y) * go + Math.sin(Math.PI * go) * 120, z: r.z + (dock.z - r.z) * go, yaw: Math.atan2(dock.x - r.x, dock.z - r.z) + (f < 0.5 ? 0 : Math.PI), pitch: 0 };
        };
        return { key: "cargar", que: tr.que, label: tr.label, forma: "abeja", objetivo, tarea: "volar" };
      }
      case "puesto": {
        const post = puestoDeAbeja(dia, hour, M.posts);
        const sitio = post !== undefined ? M.puesto(post) : undefined;
        if (post === undefined || !sitio || sitio.fuera) return enTronco(tr.que, "hoy no tiene puesto en la nave: descansa agarrada a la raíz de su cedro de la pared");
        return { key: `puesto|${post}|${Math.floor(dia)}|${hour < 11 ? 0 : hour < 14 ? 1 : 2}`, que: tr.que, label: `en su forma humana, ayuda en el puesto ${post} del entrenamiento (hoy le toca; los puestos rotan)`, forma: "humana", sitio, tarea: "senalar", post, sala: "puesto" };
      }
      case "clase": {
        // D45: el área que le da la rotación esta hora (con su grupo); en el aula enseña o aprende, en las demás entrena o hace el yoga.
        const area = areaDe(idAbeja(a.n), hour, dia);
        const sitio = area ? M.area(a.n, area, hour, dia) : undefined;
        if (!area || !sitio) return enTronco(tr.que, "sin sitio en su área: descansa agarrada a la raíz de su cedro de la pared");
        const key = `area|${area}|${Math.floor(hour)}|${Math.floor(dia)}`;
        if (area === "aula") {
          const c = claseDeAbeja(dia);
          const label = c.rol === "ensena" ? `en su forma humana, en el aula del campus (va a clase cada tarde): enseña su hechizo «${c.hechizo.nombre}»` : "en su forma humana, en el aula del campus (va a clase cada tarde): hoy es alumna y escucha";
          return { key, que: tr.que, label, forma: "humana", sitio, tarea: c.rol === "ensena" ? "senalar" : "de-pie", sala: "aula" };
        }
        const nombre = AREAS_NAVE[area].nombre;
        const yoga = QUE_EN_AREA[area] === "yoga";
        return { key, que: tr.que, label: `en su forma humana, en ${nombre} (le toca por su jornada): ${yoga ? "hace el yoga" : "entrena"}`, forma: "humana", sitio, tarea: yoga ? "tadasana" : "coger", sala: "area", nombre };
      }
    }
  }

  /** Su sitio final de una meta (donde la deja un salto del reloj) y el camino por el que entró. */
  private final(m: Meta, hour: number): Estado {
    const M = this.mundo;
    if (m.forma === "humana" && m.sitio) {
      const s = m.sitio;
      return { pos: s.spot, yaw: s.yaw, pitch: 0, forma: "humana", talla: TALLA_ABEJA_HUMANA.value, meta: m, ruta: [], e: 0, camino: [lejosDe(s, M.largo, M.agua), s.entrada, ...(s.via ?? []), s.spot] };
    }
    const p = m.objetivo!(hour);
    return { pos: { x: p.x, y: p.y, z: p.z }, yaw: p.yaw, pitch: p.pitch, forma: "abeja", talla: M.largo, meta: m, ruta: [], e: 0, camino: [] };
  }

  /** El camino de donde está a la meta nueva: si está en un piso, sale; si la meta es un piso, entra. */
  private planear(s: Estado, m: Meta): Tramo[] {
    const M = this.mundo;
    const ruta: Tramo[] = [];
    const chica = (a: P3, b: P3, vuela: boolean, entra = false): Tramo => ({ modo: "chica", a, b, vuela, entra, dur: Math.max(0.3, dist(a, b) / (vuela ? ABEJA_VEL.chica.vuela : ABEJA_VEL.chica.anda)) });
    // Donde empieza a volar como abeja (tras salir de un piso, donde vuelve a ser abeja).
    let at = s.pos;
    if (s.forma === "humana" && s.camino.length >= 2) {
      // Sale por donde entró: anda hasta el borde del piso, vuela pequeña a su entrada y, delante, vuelve a ser abeja.
      const [lejos, entrada, ...dentro] = s.camino;
      let a = s.pos;
      for (const p of [...dentro].reverse()) {
        if (dist(a, p) > 0.01) ruta.push(chica(a, p, false));
        a = p;
      }
      ruta.push(chica(a, entrada!, true));
      ruta.push({ modo: "hechizo", a: entrada!, b: lejos!, dur: FORMA_HUMANA.duracionS, hacia: "abeja" });
      at = lejos!;
    }
    if (m.forma === "humana" && m.sitio) {
      const S = m.sitio;
      const lejos = lejosDe(S, M.largo, M.agua);
      // Por las puertas de las esferas (D43), o derecho.
      for (const p of (M.vuelo?.(at, lejos) ?? [at, lejos]).slice(1)) ruta.push({ modo: "vuela", b: p });
      ruta.push({ modo: "hechizo", a: lejos, b: S.entrada, dur: FORMA_HUMANA.duracionS, hacia: "humana" });
      const pts = [S.entrada, ...(S.via ?? []), S.spot];
      for (let i = 1; i < pts.length; i++) if (dist(pts[i - 1]!, pts[i]!) > 0.01) ruta.push(chica(pts[i - 1]!, pts[i]!, i === 1, true));
    } else for (const p of M.salida?.(at) ?? []) ruta.push({ modo: "vuela", b: p });
    return ruta;
  }

  /** Un paso de `dt` s a la hora `hour` del día `dia`. */
  paso(dt: number, a: AbejaMiembro, hour: number, dia: number): EstadoAbeja {
    const M = this.mundo;
    const T = TALLA_ABEJA_HUMANA.value;
    const m = this.meta(a, hour, dia);
    let s = this.st.get(a.n);
    if (!s) {
      s = this.final(m, hour);
      this.st.set(a.n, s);
    } else if (s.meta?.key !== m.key) {
      // A medio hechizo, lo acaba ya.
      const t0 = s.ruta[0];
      if (t0?.modo === "hechizo") {
        s.pos = t0.b;
        s.forma = t0.hacia;
        s.talla = t0.hacia === "humana" ? T : M.largo;
        if (t0.hacia === "humana") s.camino = [t0.a, t0.b];
        else s.camino = [];
      }
      if (s.forma === "abeja") s.camino = [];
      s.ruta = this.planear(s, m);
      s.e = 0;
    }
    s.meta = m;
    let hechizo: { id: string; u: number } | undefined;
    let vuela = false;
    let anda = false;
    let label = m.label;
    // De viaje.
    while (s.ruta.length && dt > 0) {
      const t = s.ruta[0]!;
      if (t.modo === "vuela") {
        label = m.forma === "humana" ? (m.sala === "aula" ? "vuela al aula del campus" : m.sala === "area" ? `vuela a ${m.nombre}` : `vuela al puesto ${m.post}`) : label;
        const d = dist(s.pos, t.b);
        if (d > SALTO_M) s.pos = t.b;
        else this.vuela(s, t.b, dt);
        vuela = true;
        if (dist(s.pos, t.b) < 0.5) {
          s.pos = t.b;
          s.ruta.shift();
        }
        dt = 0;
        continue;
      }
      const resto = t.dur - s.e;
      const u = Math.min(1, (s.e + dt) / t.dur);
      if (t.modo === "hechizo") {
        s.pos = lerp(t.a, t.b, u);
        const hu = t.hacia === "humana";
        s.talla = hu ? M.largo + (T - M.largo) * u : T + (M.largo - T) * u;
        s.forma = (hu ? u >= 0.5 : u < 0.5) ? "humana" : "abeja";
        s.pitch = 0;
        hechizo = { id: FORMA_HUMANA.id, u };
        label = hu ? `lanza su hechizo de forma humana delante del ${m.sala === "aula" ? "aula" : "piso"}: se hace pequeña para entrar` : "deshace su forma humana al salir del piso: vuelve a ser abeja";
      } else {
        s.pos = lerp(t.a, t.b, u);
        if (Math.hypot(t.b.x - t.a.x, t.b.z - t.a.z) > 0.05) s.yaw = Math.atan2(t.b.x - t.a.x, t.b.z - t.a.z);
        s.talla = T;
        s.forma = "humana";
        vuela = t.vuela;
        anda = !t.vuela;
        label = t.entra ? `entra a la carrera en su forma humana en ${m.sala === "aula" ? "el aula" : m.sala === "area" ? m.nombre : `el puesto ${m.post}`}` : "sale del piso en su forma humana";
      }
      if (dt >= resto) {
        dt -= resto;
        s.e = 0;
        s.ruta.shift();
        s.pos = t.b;
        if (t.modo === "hechizo") {
          s.forma = t.hacia;
          s.talla = t.hacia === "humana" ? T : M.largo;
          // Entra: recuerda por dónde (para salir por ahí); sale: ya no está en ningún piso.
          s.camino = t.hacia === "humana" ? [t.a, t.b] : [];
        } else if (t.entra) s.camino.push(t.b);
        else if (s.camino.length > 2 && s.camino.at(-1) === t.a) s.camino.pop();
        if (!s.ruta.length) break;
      } else {
        s.e += dt;
        dt = 0;
      }
    }
    if (!s.ruta.length) {
      if (m.forma === "humana" && m.sitio) {
        // En su sitio del piso.
        s.pos = m.sitio.spot;
        s.yaw = m.sitio.yaw;
        s.pitch = 0;
        s.forma = "humana";
        s.talla = T;
      } else if (m.objetivo) {
        // Como abeja: sigue su sitio (agarrándose cabeza arriba al llegar a su tronco o su panal).
        const p = m.objetivo(hour);
        const d = dist(s.pos, p);
        if (d > SALTO_M) s.pos = { x: p.x, y: p.y, z: p.z };
        else if (d > 0.5) {
          this.vuela(s, p, dt);
          vuela = true;
        } else {
          s.pos = { x: p.x, y: p.y, z: p.z };
          s.yaw = p.yaw;
        }
        const pitchTo = dist(s.pos, p) < 2 * M.largo ? p.pitch : 0;
        s.pitch = d <= 0.5 || d > SALTO_M ? pitchTo : s.pitch + (pitchTo - s.pitch) * Math.min(1, dt * 2);
        s.forma = "abeja";
        s.talla = M.largo;
      }
    }
    const tarea: TareaId = s.forma === "humana" ? (anda ? "andar-erguido" : vuela ? "volar" : m.tarea) : "volar";
    return { n: a.n, x: s.pos.x, y: s.pos.y, z: s.pos.z, yaw: s.yaw, pitch: s.pitch, forma: s.forma, talla: s.talla, que: m.que, label, vuela, anda, tarea, ...(hechizo ? { hechizo } : {}), ...(m.post !== undefined ? { post: m.post } : {}), ...(m.sala ? { sala: m.sala } : {}) };
  }

  /** Vuela como abeja hacia `b` (rodeando su panal), a su velocidad. */
  private vuela(s: Estado, b: P3, dt: number): void {
    const w = this.mundo.rodeo?.(s.pos, b) ?? b;
    const d = dist(s.pos, w);
    if (d < 1e-6) return;
    const k = Math.min(1, (ABEJA_VEL.vuela * dt) / d);
    const dx = w.x - s.pos.x;
    const dz = w.z - s.pos.z;
    s.pos = lerp(s.pos, w, k);
    if (Math.hypot(dx, dz) > 0.1) s.yaw = Math.atan2(dx, dz);
    s.pitch += (0 - s.pitch) * Math.min(1, dt * 2);
  }
}

/**
 * Su sitio en un área de la rotación (D45; D34: «entrar en las clases»): el hueco que le da su jornada a esa hora (D148)
 * (application/sitio-aula.ts `sitioEnArea`), a su talla pequeña (para las 4 primeras abejas; si no hay, ninguno).
 */
export function areaDeAbeja(L: S3Layout, n: number, a: AreaRotacion, hora: number, dia: number): SitioPuesto | undefined {
  return sitioEnArea(L, idAbeja(n), a, hora, dia, TALLA_ABEJA_HUMANA.value);
}
/**
 * T77 (D98): la cama de la abeja `n` (la siguiente a las de los 17 maestros: application/sitio-aula.ts
 * `camasEnResidencia`) y su sitio en el comedor (el siguiente a los comensales; sin sitio libre, come en la pared).
 */
export function camaDeAbeja(L: S3Layout, n: number): SitioPuesto | undefined {
  const c = camasEnResidencia(L)[MAESTROS.length + n - 1];
  return c && { ...c, talla: TALLA_ABEJA_HUMANA.value };
}
export function comedorDeAbeja(L: S3Layout, n: number): SitioPuesto | undefined {
  const c = asientosEnComedor(L)[COMENSALES.length + n - 1];
  return c && { ...c, talla: TALLA_ABEJA_HUMANA.value };
}
/** Su sitio en el aula. */
export const aulaDeAbeja = (L: S3Layout, n: number, hora: number, dia: number): SitioPuesto | undefined => areaDeAbeja(L, n, "aula", hora, dia);

/** Lo que se aparta de los demás en su puesto (m; nuestro). */
const APARTE_M = 0.8;
/**
 * Su sitio en un puesto (D1, D34): el camino del de su encargado (application/sitio-puesto.ts) y, al final, un sitio
 * libre junto a la entrenadora, apartado de ella, de quien lleve el puesto y de los sitios de la jugadora, al que se
 * llega derecho desde el final del camino. Si no hay, el final del camino.
 */
export function sitioAbejaEnPuesto(L: S3Layout, st: Stage): SitioPuesto {
  const base = sitioDePuesto(L, st);
  const T = TALLA_ABEJA_HUMANA.value;
  const t = st.trainer;
  const via = base.via ?? [];
  const fin = via.at(-1) ?? base.entrada;
  const otros: P3[] = [t, base.spot, ...Object.values(st.her).filter((q): q is NonNullable<typeof q> => !!q)];
  const y = t.y;
  const enSuelo = (x: number, z: number) => L.world.floors.some((f) => Math.abs(f.y - y) < 0.3 && x > f.x0 + 0.25 && x < f.x1 - 0.25 && z > f.z0 + 0.25 && z < f.z1 - 0.25);
  // Al otro lado de la entrenadora que el encargado, y si no, alrededor de ella.
  const angs = [0, Math.PI, Math.PI / 2, -Math.PI / 2, Math.PI / 4, -Math.PI / 4, (3 * Math.PI) / 4, (-3 * Math.PI) / 4];
  for (const r of [0.9, 1.3, 1.8, 2.4])
    for (const da of angs) {
      // El encargado está a la izquierda de la entrenadora (−cos, +sin); ella, a su derecha.
      const ax = Math.cos(t.face + da);
      const az = -Math.sin(t.face + da);
      const q = { x: t.x + ax * r, y, z: t.z + az * r };
      if (!enSuelo(q.x, q.z) || otros.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < APARTE_M) || !libreEnPiso(L, q, q, T) || !libreEnPiso(L, fin, q, T)) continue;
      return { ...base, spot: q, yaw: t.face, talla: T };
    }
  return { ...base, spot: fin, talla: T, via: via.slice(0, -1) };
}
