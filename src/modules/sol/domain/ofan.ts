/**
 * EL OFAN (plural ofanim), el ser del Sol (D167; docs/design/santuario8-sol.md §2). La forma viene de la tradición
 * antigua (ruedas dentro de ruedas, llenas de ojos: dominio público); este diseño es nuestro:
 *
 * - un OJO CENTRAL que es una esfera entera, sin párpado;
 * - ANILLOS entrelazados que giran alrededor de él, cada uno sobre su eje (ruedas dentro de ruedas), sin alas;
 * - en cada anillo, OJOS por las dos caras: unos miran hacia dentro (al ojo central), otros hacia fuera;
 * - cada ojo es independiente y es una esfera completa en capas concéntricas: un NÚCLEO negro que lo absorbe todo
 *   (como un agujero negro), una capa de COLOR (el iris) y una capa BLANCA; sin nervios.
 *
 * Todo en metros, en el marco propio del ofan (su centro en el origen). Puro: el dibujo está en adapters/three/ofanim.ts.
 */

export type Vec3 = { readonly x: number; readonly y: number; readonly z: number };

export type CapaOjoId = "nucleo" | "iris" | "blanca";

/** Una capa del ojo: su radio (fracción del radio del ojo) y cuánto de lo que le llega absorbe (0–1). */
export interface CapaOjo {
  readonly id: CapaOjoId;
  readonly radio: number;
  readonly absorbe: number;
}

/** Las tres capas, de dentro afuera: el núcleo negro absorbe todo, el iris parte y la blanca casi nada (la refleja). */
export const CAPAS_OJO: readonly CapaOjo[] = [
  { id: "nucleo", radio: 0.4, absorbe: 1 },
  { id: "iris", radio: 0.72, absorbe: 0.6 },
  { id: "blanca", radio: 1, absorbe: 0.12 },
];

/** Un ojo: esfera completa, independiente (sin nervios que lo unan a nada) y sin párpado. */
export interface Ojo {
  readonly centro: Vec3;
  readonly radio: number;
  /** Adónde mira (unitario); el central mira a todas partes (undefined). */
  readonly mira?: Vec3;
  readonly cara: "central" | "dentro" | "fuera";
  readonly capas: readonly CapaOjo[];
  readonly parpado: false;
  readonly nervios: 0;
}

/** Un anillo (una rueda): su radio medio, su grosor, el eje sobre el que gira y cuántos ojos lleva en cada cara. */
export interface Anillo {
  readonly radio: number;
  readonly grosor: number;
  /** El eje de su giro (unitario): la normal del plano del anillo. */
  readonly eje: Vec3;
  /** Vueltas por segundo (rad/s; el signo, el sentido). */
  readonly giro: number;
  readonly ojosPorCara: number;
  /** El ángulo del primer ojo, rad. */
  readonly fase: number;
}

export interface Ofan {
  readonly id: string;
  /** El color de sus iris (hex), el mismo en todos sus ojos: así se ve que es uno solo. */
  readonly iris: number;
  readonly ojoCentral: { readonly radio: number; readonly parpado: false };
  readonly anillos: readonly Anillo[];
  readonly alas: 0;
}

const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / l, y: v.y / l, z: v.z / l };
};
const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a: Vec3, b: Vec3): Vec3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });

/** Dos vectores unitarios que con `eje` forman una base (el plano del anillo). */
export function planoDe(eje: Vec3): readonly [Vec3, Vec3] {
  const n = norm(eje);
  const ref = Math.abs(n.y) < 0.9 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
  const u = norm(cross(ref, n));
  return [u, cross(n, u)];
}

/** Las medidas de un ofan de talla `talla` (radio del anillo mayor, m). */
export interface OpcionesOfan {
  readonly talla?: number;
  /** Cuántos anillos (2–4; 3 por defecto). */
  readonly anillos?: number;
  readonly ojosPorCara?: number;
  /** Para variar giros y fases entre individuos (0–1). */
  readonly semilla?: number;
}

/**
 * Un ofan: anillos anidados (cada uno más pequeño que el de fuera por más de dos grosores, para que giren cruzados sin
 * tocarse: ruedas dentro de ruedas) con los ejes repartidos (se cruzan: entrelazados) y el ojo central dentro de todos.
 */
export function crearOfan(id: string, iris: number, o: OpcionesOfan = {}): Ofan {
  const talla = o.talla ?? 3;
  const n = Math.max(2, Math.min(4, o.anillos ?? 3));
  const s = o.semilla ?? 0.37;
  const grosor = talla * 0.09;
  // The axes: spread like a gyroscope's gimbals (x, y, z for three; tilted for four).
  const ejes: Vec3[] = [
    { x: 0, y: 1, z: 0 },
    { x: 1, y: 0, z: 0 },
    { x: 0, y: 0, z: 1 },
    { x: 1, y: 1, z: 1 },
  ].map((e, i) => norm({ x: e.x + 0.18 * Math.sin(7 * s + i), y: e.y + 0.18 * Math.cos(5 * s + i), z: e.z }));
  const anillos = Array.from({ length: n }, (_, i): Anillo => ({
    radio: talla * (1 - i * 0.22),
    grosor,
    eje: ejes[i]!,
    giro: (i % 2 ? -1 : 1) * (0.35 + 0.25 * ((s * 13 + i * 0.37) % 1)),
    ojosPorCara: o.ojosPorCara ?? 10 - i,
    fase: (s * 6.28 + i) % 6.28,
  }));
  const menor = anillos[n - 1]!;
  // The central eye as big as fits inside the smallest ring and its inner eyes.
  return { id, iris, ojoCentral: { radio: (menor.radio - menor.grosor - 2 * radioOjoAnillo(menor)) * 0.92, parpado: false }, anillos, alas: 0 };
}

/** El radio de los ojos de un anillo: caben en su grosor. */
export const radioOjoAnillo = (a: Anillo): number => a.grosor * 0.62;

/**
 * Los ojos de un anillo en su postura de reposo (el giro lo aplica `anilloGirado`): en cada sitio, uno en la cara de
 * dentro mirando al ojo central y otro en la de fuera mirando afuera, alternados para que no se tapen.
 */
export function ojosDelAnillo(a: Anillo): readonly Ojo[] {
  const [u, v] = planoDe(a.eje);
  const r = radioOjoAnillo(a);
  const out: Ojo[] = [];
  for (let k = 0; k < a.ojosPorCara * 2; k++) {
    const ang = a.fase + (k * Math.PI) / a.ojosPorCara;
    const dir = norm({ x: u.x * Math.cos(ang) + v.x * Math.sin(ang), y: u.y * Math.cos(ang) + v.y * Math.sin(ang), z: u.z * Math.cos(ang) + v.z * Math.sin(ang) });
    const cara = k % 2 ? "fuera" : "dentro";
    // Half of the eye out of the ring's face: the inner ones stand out towards the centre, the outer ones outwards.
    const rr = cara === "dentro" ? a.radio - a.grosor * 0.55 : a.radio + a.grosor * 0.55;
    out.push({
      centro: { x: dir.x * rr, y: dir.y * rr, z: dir.z * rr },
      radio: r,
      mira: cara === "dentro" ? { x: -dir.x, y: -dir.y, z: -dir.z } : dir,
      cara,
      capas: CAPAS_OJO,
      parpado: false,
      nervios: 0,
    });
  }
  return out;
}

/** Todos los ojos del ofan en reposo: el central primero. */
export function ojosDe(f: Ofan): readonly Ojo[] {
  return [{ centro: { x: 0, y: 0, z: 0 }, radio: f.ojoCentral.radio, cara: "central", capas: CAPAS_OJO, parpado: false, nervios: 0 }, ...f.anillos.flatMap(ojosDelAnillo)];
}

/** El ángulo girado por el anillo `i` en el instante `t` (s). */
export const anguloAnillo = (f: Ofan, i: number, t: number): number => (f.anillos[i]?.giro ?? 0) * t;

/**
 * Lo que falla en un ofan contra su diseño (vacío: está bien). Es la prueba de D167 para todo ofan, Doménica incluida.
 */
export function faltasOfan(f: Ofan): string[] {
  const m: string[] = [];
  if (f.alas !== 0) m.push("tiene alas");
  if (f.ojoCentral.parpado !== false) m.push("el ojo central tiene párpado");
  if (f.anillos.length < 2) m.push("menos de dos anillos: no hay ruedas dentro de ruedas");
  for (let i = 0; i < f.anillos.length; i++) {
    const a = f.anillos[i]!;
    if (a.giro === 0) m.push(`el anillo ${i} no gira`);
    if (a.ojosPorCara < 4) m.push(`el anillo ${i} lleva menos de 4 ojos por cara`);
    if (f.ojoCentral.radio >= a.radio - a.grosor - 2 * radioOjoAnillo(a)) m.push(`el ojo central no cabe dentro del anillo ${i} y sus ojos`);
    for (let j = i + 1; j < f.anillos.length; j++) {
      const b = f.anillos[j]!;
      const cos = Math.abs(dot(norm(a.eje), norm(b.eje)));
      if (cos > Math.cos((30 * Math.PI) / 180)) m.push(`los anillos ${i} y ${j} casi paralelos: no se entrelazan`);
      // Spinning on crossed axes, two rings only miss each other if one is inside the other with room for its eyes.
      const hueco = Math.abs(a.radio - b.radio) - (a.grosor + b.grosor) / 2 - radioOjoAnillo(a) - radioOjoAnillo(b);
      if (hueco < 0) m.push(`los anillos ${i} y ${j} chocan al girar`);
    }
    const ojos = ojosDelAnillo(a);
    const dentro = ojos.filter((o) => o.cara === "dentro").length;
    if (dentro === 0 || dentro !== ojos.length - dentro) m.push(`el anillo ${i} no mira igual hacia dentro y hacia fuera`);
  }
  for (const o of ojosDe(f)) {
    if (o.parpado !== false || o.nervios !== 0) m.push("un ojo con párpado o nervios");
    const radios = o.capas.map((c) => c.radio);
    if (radios.some((r, i) => i > 0 && r <= radios[i - 1]!) || radios[radios.length - 1] !== 1) m.push("las capas del ojo no son concéntricas de dentro afuera");
    if (o.capas[0]?.id !== "nucleo" || o.capas[0].absorbe !== 1) m.push("el núcleo del ojo no lo absorbe todo");
  }
  return m;
}
