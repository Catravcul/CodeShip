import * as THREE from "three";
import { pose, type Pose } from "@modules/fauna/data/morfologia/gestos";
import { esGesto, gestoDeAccion, poseAccion } from "@modules/fauna/data/morfologia/conductas-poses";
import type { AccionExtra } from "@modules/fauna/data/morfologia/conductas";
import type { AccionEscena } from "@modules/fauna/domain/gesto-conducta";
import type { GestoId, Morfologia } from "@modules/fauna/data/morfologia/tipos";
import { AnimalHerd, type HerdModel } from "./animal-bodies";

/**
 * LA LIBRERÍA DE MORFOLOGÍA EN LAS ESCENAS (T9b, docs/design/morfologia.md §En las escenas). Cerca de la cámara, cada
 * animal de una especie que tiene morfología se dibuja con su esqueleto de bloques (cara, ojos, antenas, piezas bucales,
 * patas por segmentos, alas) haciendo el gesto de lo que hace; lejos, con su figura simple de antes (`animal-bodies.ts`).
 *
 * Rendimiento: TODOS los bloques cercanos de una escena van en dos mallas instanciadas (opacos y alas translúcidas: dos
 * llamadas de dibujo en total, sea cual sea el número de especies), con el color por instancia. Las matrices se componen
 * en la CPU como en `FiguraMorfologica` (articulación → reposo + giro del gesto → bloque), y la pose de cada especie y
 * gesto se calcula una vez por fotograma y por «fase» (`FASES`): los animales de la misma especie y gesto comparten las
 * matrices locales y solo cambia dónde están. A lo sumo `MAX_CERCA` animales por escena: si en un fotograma piden más
 * dentro de su distancia, la distancia se acorta para el siguiente (y vuelve a crecer si sobran): se quedan los más
 * cercanos.
 */
/** Fases de cada gesto (los animales no baten ni pisan todos a la vez). */
const FASES = 4;
/** Animales con esqueleto a la vez, por escena. */
export const MAX_CERCA = 24;
/** Cerca: a menos de 30 m más 8 largos de su cuerpo (una ballena se ve entera más lejos que un petrel). */
export const cercaM = (largo: number): number => 30 + 8 * largo;

interface Esq {
  readonly n: number;
  readonly padre: Int16Array;
  readonly translucido: Uint8Array;
  readonly nAlas: number;
  readonly color: Float32Array;
}

const ESQ = new Map<string, Esq>();
function esqueleto(m: Morfologia): Esq {
  let e = ESQ.get(m.id);
  if (!e) {
    const idx = new Map(m.esqueleto.map((h, i) => [h.id, i]));
    const c = new THREE.Color();
    const color = new Float32Array(m.esqueleto.length * 3);
    m.esqueleto.forEach((h, i) => {
      c.setHex(m.paleta[h.color] ?? 0xff00ff);
      color.set([c.r, c.g, c.b], i * 3);
    });
    e = {
      n: m.esqueleto.length,
      padre: Int16Array.from(m.esqueleto.map((h) => (h.padre ? idx.get(h.padre)! : -1))),
      translucido: Uint8Array.from(m.esqueleto.map((h) => (h.translucido ? 1 : 0))),
      nAlas: m.esqueleto.filter((h) => h.translucido).length,
      color,
    };
    ESQ.set(m.id, e);
  }
  return e;
}

const E = new THREE.Euler();
const T = new THREE.Matrix4();
const R = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const V = new THREE.Vector3();
const S = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

/** Las matrices de los bloques de una especie en un gesto e instante, en el marco del animal (en L). */
function locales(m: Morfologia, g: GestoId, t: number, tempo: number): Float32Array {
  return localesDe(m, pose(m, g, t, tempo));
}

/** Las matrices de los bloques de una pose dada (T11: las tareas de los maestros, `poseTarea`). */
export function localesDe(m: Morfologia, p: Pose): Float32Array {
  const e = esqueleto(m);
  const nodos: THREE.Matrix4[] = [];
  const out = new Float32Array(e.n * 16);
  const cuerpo = new THREE.Matrix4().makeRotationFromEuler(E.set(p.cuerpo.pitch, 0, p.cuerpo.roll)).setPosition(0, p.cuerpo.y, 0);
  m.esqueleto.forEach((h, i) => {
    const d = p.giro[h.id];
    const pa = e.padre[i]!;
    const n = new THREE.Matrix4().multiplyMatrices(pa < 0 ? cuerpo : nodos[pa]!, T.makeTranslation(h.en[0], h.en[1], h.en[2]));
    n.multiply(R.makeRotationFromEuler(E.set(h.reposo[0] + (d?.[0] ?? 0), h.reposo[1] + (d?.[1] ?? 0), h.reposo[2] + (d?.[2] ?? 0))));
    nodos.push(n);
    const k = p.escala[h.id];
    const b = T.copy(n).multiply(R.makeTranslation(h.centro[0], h.centro[1], h.centro[2]));
    b.multiply(R.makeScale(h.tam[0] * (k?.[0] ?? h.plegado ?? 1), h.tam[1] * (k?.[1] ?? 1), h.tam[2] * (k?.[2] ?? 1)));
    b.toArray(out, i * 16);
  });
  return out;
}

/** Los bloques cercanos de una escena: dos mallas instanciadas que se llenan cada fotograma (`empezar` … `terminar`). */
export class PoolMorfologico {
  readonly opacos: THREE.InstancedMesh;
  readonly alas: THREE.InstancedMesh;
  private nO = 0;
  private nA = 0;
  private animales = 0;
  private cam: THREE.Vector3 | undefined;
  private t = 0;
  /** La distancia de cerca, por `cercaM` (se acorta cuando piden más de `MAX_CERCA`). */
  private k = 1;
  private pedidos = 0;
  /** Apagado: todos con su figura simple (para comparar en vivo, antes y después). */
  apagado = false;
  private readonly cache = new Map<string, Float32Array>();
  private static readonly W = new THREE.Matrix4();
  private static readonly B = new THREE.Matrix4();

  constructor(name: string, capOpacos = MAX_CERCA * 75, capAlas = MAX_CERCA * 4) {
    const box = new THREE.BoxGeometry(1, 1, 1);
    this.opacos = new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, metalness: 0 }), capOpacos);
    this.alas = new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }), capAlas);
    for (const [mesh, k] of [[this.opacos, "opacos"], [this.alas, "alas"]] as const) {
      mesh.name = `morfologia-${name}-${k}`;
      mesh.userData = { morfologia: true };
      mesh.frustumCulled = false;
      mesh.count = 0;
      mesh.visible = false;
      mesh.setColorAt(0, new THREE.Color(0xffffff));
    }
  }

  /** Al empezar el fotograma: dónde está la cámara (sin cámara, nadie cerca) y el tiempo (s). */
  empezar(cam: THREE.Vector3 | undefined, t: number): void {
    if (this.pedidos > MAX_CERCA) this.k = Math.max(0.05, this.k * 0.8);
    else if (this.pedidos < MAX_CERCA * 0.7) this.k = Math.min(1, this.k * 1.05);
    this.pedidos = 0;
    this.cam = cam;
    this.t = t;
    this.nO = 0;
    this.nA = 0;
    this.animales = 0;
    this.nuevas = 0;
    this.cache.clear();
  }

  /** ¿Está cerca y cabe uno más? (cuenta lo que se pide, para acortar la distancia si piden demasiados). */
  private cabe(x: number, y: number, z: number, largo: number): boolean {
    const c = this.cam;
    if (!c || largo <= 0 || this.apagado) return false;
    const r = cercaM(largo) * this.k;
    const dx = x - c.x;
    const dy = y - c.y;
    const dz = z - c.z;
    if (dx * dx + dy * dy + dz * dz > r * r) return false;
    this.pedidos++;
    return this.animales < MAX_CERCA;
  }

  /**
   * T28: un animal haciendo una acción de las conductas de la galería (`conductas-poses.ts`: amenazar, embestir,
   * saltar fuera del agua, dar coletazos, escupir aceite…), `tA` segundos después de empezarla. Como `poner`: solo
   * cerca y si cabe. Las poses se guardan por especie, acción e instante redondeado (8 por segundo; las que se repiten,
   * en un ciclo de 10 s). Al saltar, la altura la pone la escena (su arco), no la pose.
   */
  ponerAccion(m: Morfologia, a: AccionExtra, tA: number, fase: number, x: number, y: number, z: number, yaw: number, largo: number): boolean {
    if (!this.cabe(x, y, z, largo)) return false;
    const unaVez = a === "saltar" || a === "abalanzarse";
    const q = unaVez ? Math.round(Math.min(Math.max(0, tA), 3) * 8) : Math.round(((Math.max(0, tA) + (fase % FASES) * 0.61) % 10) * 8);
    return this.ponerPose(m, `${m.id}|${a}|${q}`, () => {
      const p = poseAccion(m, a, q / 8);
      return a === "saltar" ? { ...p, cuerpo: { ...p.cuerpo, y: 0 } } : p;
    }, x, y, z, yaw, largo);
  }

  /** ¿Se dibuja con su esqueleto? Si cabe y está cerca, pone sus bloques y dice que sí. */
  poner(m: Morfologia, x: number, y: number, z: number, yaw: number, largo: number, g: GestoId, fase: number, tempo: number): boolean {
    if (!this.cabe(x, y, z, largo)) return false;
    const e = esqueleto(m);
    const alas = e.nAlas;
    if (this.nO + e.n - alas > this.opacos.instanceMatrix.count || this.nA + alas > this.alas.instanceMatrix.count) return false;
    const f = fase % FASES;
    const key = `${m.id}|${g}|${f}`;
    let L = this.cache.get(key);
    if (!L) {
      L = locales(m, g, this.t + f * 0.61, tempo);
      this.cache.set(key, L);
    }
    const { W, B } = PoolMorfologico;
    W.compose(V.set(x, y, z), Q.setFromAxisAngle(UP, yaw), S.set(largo, largo, largo));
    const cO = this.opacos.instanceColor!.array as Float32Array;
    const cA = this.alas.instanceColor!.array as Float32Array;
    for (let i = 0; i < e.n; i++) {
      B.fromArray(L, i * 16).premultiply(W);
      if (e.translucido[i]) {
        this.alas.setMatrixAt(this.nA, B);
        cA.set(e.color.subarray(i * 3, i * 3 + 3), this.nA * 3);
        this.nA++;
      } else {
        this.opacos.setMatrixAt(this.nO, B);
        cO.set(e.color.subarray(i * 3, i * 3 + 3), this.nO * 3);
        this.nO++;
      }
    }
    this.animales++;
    return true;
  }

  /**
   * Un animal en una pose dada (T11, los maestros): sus matrices locales se guardan por `key` entre fotogramas (la
   * pose de una tarea a un instante redondeado), así que cada pose se calcula una vez. Siempre se dibuja (sin
   * distancia ni tope): quien llama decide cuántos. Falso si no cabe.
   */
  ponerPose(m: Morfologia, key: string, poseDe: () => Pose, x: number, y: number, z: number, yaw: number, largo: number): boolean {
    const e = esqueleto(m);
    if (this.nO + e.n - e.nAlas > this.opacos.instanceMatrix.count || this.nA + e.nAlas > this.alas.instanceMatrix.count) return false;
    let L = this.guardadas.get(key);
    if (!L) {
      if (this.guardadas.size > 900) this.guardadas.clear();
      L = localesDe(m, poseDe());
      this.guardadas.set(key, L);
      this.nuevas++;
    }
    this.ponerMatrices(e, L, x, y, z, yaw, largo);
    return true;
  }
  private readonly guardadas = new Map<string, Float32Array>();
  /** Poses calculadas en este fotograma (`ponerPose`): quien llama limita las nuevas por fotograma. */
  nuevas = 0;
  /** ¿Tiene ya esa pose? */
  tiene(key: string): boolean {
    return this.guardadas.has(key);
  }

  private ponerMatrices(e: Esq, L: Float32Array, x: number, y: number, z: number, yaw: number, largo: number): void {
    const { W, B } = PoolMorfologico;
    W.compose(V.set(x, y, z), Q.setFromAxisAngle(UP, yaw), S.set(largo, largo, largo));
    const cO = this.opacos.instanceColor!.array as Float32Array;
    const cA = this.alas.instanceColor!.array as Float32Array;
    for (let i = 0; i < e.n; i++) {
      B.fromArray(L, i * 16).premultiply(W);
      if (e.translucido[i]) {
        this.alas.setMatrixAt(this.nA, B);
        cA.set(e.color.subarray(i * 3, i * 3 + 3), this.nA * 3);
        this.nA++;
      } else {
        this.opacos.setMatrixAt(this.nO, B);
        cO.set(e.color.subarray(i * 3, i * 3 + 3), this.nO * 3);
        this.nO++;
      }
    }
    this.animales++;
  }

  /** Al terminar: cuántos se dibujan (sin ninguno, ni una llamada). */
  terminar(): void {
    for (const [mesh, n] of [[this.opacos, this.nO], [this.alas, this.nA]] as const) {
      mesh.count = n;
      mesh.visible = n > 0;
      if (n > 0) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor!.needsUpdate = true;
      }
    }
  }

  /** Cuántos animales llevan esqueleto en este fotograma (las pruebas en vivo lo leen). */
  get cerca(): number {
    return this.animales;
  }
}

/**
 * Un rebaño de una especie con morfología: lejos, su figura simple (`AnimalHerd`); cerca, su esqueleto en el pool de la
 * escena, haciendo su gesto. Se usa igual que `AnimalHerd` (`pose` con el gesto al final).
 */
export class RebanoMorfologico extends AnimalHerd {
  constructor(
    d: HerdModel,
    capacity: number,
    readonly m: Morfologia,
    private readonly pool: PoolMorfologico,
    /** Ritmo de los gestos: más lento en los gigantes (×400: un aleteo de 12 Hz en una abeja de 4 m se ve frenético). */
    private readonly tempo: number,
    tint?: number,
    opts: { merged?: boolean; variante?: (scale: number) => Morfologia } = {},
  ) {
    super(d, capacity, tint, opts);
    this.variante = opts.variante;
  }

  /** T19b: la morfología de cada copia por su tamaño (los machos de las cabras, mayores, con sus cuernos grandes). */
  private readonly variante: ((scale: number) => Morfologia) | undefined;

  /** Se posa cada copia cercana en cada fotograma (el pool se rehace en cada uno: una copia sin posar no se vería). */
  readonly siempre = true;

  /** `gesto`: un gesto o (T28) una acción de la galería, hecha desde hace `tAccion` s. */
  override pose(i: number, x: number, y: number, z: number, yaw: number, t: number, moving: boolean, scale = 1, gesto?: GestoId | AccionEscena, tAccion = 0): void {
    const g = gesto ?? (moving ? "andar" : "calma");
    // El largo L: el mayor del modelo (en los pingüinos, erguidos, es el alto); la variante por su tamaño (T19b).
    const m = this.variante?.(scale) ?? this.m;
    const largo = Math.max(this.d.size.z, this.d.size.y) * scale;
    if (esGesto(g) ? this.pool.poner(m, x, y, z, yaw, largo, g, i, this.tempo) : this.pool.ponerAccion(m, g, tAccion, i, x, y, z, yaw, largo)) {
      this.hide(i);
      return;
    }
    super.pose(i, x, y, z, yaw, t, moving, scale, gestoDeAccion(g));
  }
}

/** El ritmo de los gestos para un animal dibujado `veces` su tamaño real. */
export const tempoDe = (veces: number): number => (veces > 10 ? 0.35 : 1);
