/**
 * EL OFAN (plural ofanim), el ser del Sol (D167; docs/design/santuario8-sol.md §2). La forma viene de la tradición
 * antigua (ruedas dentro de ruedas, llenas de ojos: dominio público). Fase 1 (Berón 2026-12-16): el modelo sigue la
 * imagen de referencia que mandó Berón, con las alas de fuego y los anillos quietos:
 *
 * - un OJO CENTRAL grande, una esfera entera en su cuenca almendrada, sin párpado (la cuenca no se cierra);
 * - cuatro ANILLOS-ÓRBITA: bandas planas elípticas alrededor del ojo central, con los ejes mayores a 0°, 45°, 90° y 135°
 *   en el plano del frente, así sus puntas forman una ESTRELLA DE OCHO PUNTAS; cada una inclinada sobre su eje mayor
 *   (se cruzan en 3D, como órbitas) sin tocarse ni tapar el frente del ojo central;
 * - un ARO circular que envuelve las órbitas, también una banda llena de ojos;
 * - OCHO ALAS DE FUEGO detrás del aro (arriba, a los lados y abajo), con ojos entre sus plumas;
 * - los OJOS de las bandas y de las alas van EN MEDIO de la banda (la banda pasa por su mitad, asoman por una abertura
 *   almendrada) y miran POR DELANTE Y POR DETRÁS a la vez (un iris en cada polo: tiene frente y espalda);
 * - cada ojo es independiente y es una esfera completa de tres capas concéntricas: un NÚCLEO negro que lo absorbe todo
 *   (como un agujero negro), el IRIS de color y la capa BLANCA; sin nervios. La blanca se abre en la córnea, donde se
 *   ve el iris; el iris se abre en la pupila, donde se ve el núcleo.
 * - TAMAÑO DE ELEFANTE (Berón 2026-12-16): el aro mide la alzada de un elefante africano (~3,4 m) y con las alas, su
 *   largo (~7 m).
 *
 * Todo en metros, en el marco propio del ofan: el centro en el origen, el FRENTE hacia +z, arriba +y. Puro: el dibujo
 * está en adapters/three/ofanim.ts.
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

export type DondeOjo = "central" | "anillo" | "aro" | "ala";

/** Un ojo: esfera completa, independiente (sin nervios que lo unan a nada) y sin párpado. */
export interface Ojo {
  readonly centro: Vec3;
  readonly radio: number;
  /** Adónde mira su iris de delante (unitario); el de detrás, al revés. */
  readonly mira: Vec3;
  readonly donde: DondeOjo;
  /** Mira por delante y por detrás (un iris en cada polo). */
  readonly doble: boolean;
  readonly capas: readonly CapaOjo[];
  readonly parpado: false;
  readonly nervios: 0;
}

/** Un anillo-órbita: una banda plana elíptica alrededor del ojo central. */
export interface Anillo {
  readonly semiMayor: number;
  readonly semiMenor: number;
  /** El ancho de la banda, m. */
  readonly ancho: number;
  /** El ángulo de su eje mayor en el plano del frente (desde +x hacia +y), rad: sus dos puntas. */
  readonly angulo: number;
  /** Cuánto se inclina sobre su eje mayor, rad (0: de cara al frente). */
  readonly inclinacion: number;
  /** Cuánto se adelanta (+) o se atrasa su centro, m. */
  readonly desplazZ: number;
  readonly ojos: number;
}

/** El aro que envuelve las órbitas: una banda circular de cara al frente. */
export interface Aro {
  readonly radio: number;
  readonly ancho: number;
  readonly ojos: number;
}

/** Un ala de fuego: un abanico de plumas de llama que nace detrás del aro. */
export interface Ala {
  /** Hacia dónde apunta en el plano del frente (desde +x hacia +y), rad. */
  readonly angulo: number;
  /** A qué distancia del centro nace, m. */
  readonly raiz: number;
  readonly largo: number;
  /** Lo que se abre el abanico, rad (de la primera pluma a la última). */
  readonly abre: number;
  readonly plumas: number;
  readonly ojos: number;
}

export interface Ofan {
  readonly id: string;
  /** El color de sus iris (hex), el mismo en todos sus ojos: así se ve que es uno solo. */
  readonly iris: number;
  readonly ojoCentral: { readonly radio: number; readonly parpado: false; readonly cuenca: { readonly ancho: number; readonly alto: number } };
  readonly anillos: readonly Anillo[];
  readonly aro: Aro;
  readonly alas: readonly Ala[];
  /** Fase 1: los anillos no giran (como en la imagen). */
  readonly giro: 0;
}

const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / l, y: v.y / l, z: v.z / l };
};
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k });
const scale = (a: Vec3, k: number): Vec3 => ({ x: a.x * k, y: a.y * k, z: a.z * k });
const cross = (a: Vec3, b: Vec3): Vec3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const dist = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

/** La alzada de un elefante africano de sabana (macho) y su largo (real): la talla de un ofan. */
export const ELEFANTE = {
  alzadaM: [3.0, 4.0] as const,
  largoM: [6.0, 7.5] as const,
  fuente: "Larramendi 2016, Acta Palaeontologica Polonica 61 (3): 537–574 (alzada de los machos de Loxodonta africana ~3,2 m, hasta ~4 m); Wikipedia, «African bush elephant» (largo de 6 a 7,5 m)",
} as const;

export interface OpcionesOfan {
  /** El radio del aro, m (1,7 por defecto: un aro de 3,4 m, la alzada de un elefante). */
  readonly talla?: number;
}

/** Medidas de la imagen de referencia, en radios del aro (la imagen: aro de ~290 px de radio). */
const FORMA = {
  ojoCentral: 0.32,
  cuenca: { ancho: 0.84, alto: 0.36 },
  /**
   * Las cuatro órbitas (a 0°, 45°, 90° y 135°): semiejes, inclinación (rad) y cuánto se adelanta su centro (z). Buscadas
   * para que se crucen lo más separadas posible sin tapar la cuenca del ojo central (alrededor de una cuarta parte del
   * ancho de la banda de holgura donde se cruzan).
   */
  anillos: [
    { a: 0.856, b: 0.449, inc: 0.554, dz: 0.18, ojos: 14 },
    { a: 0.768, b: 0.638, inc: -0.625, dz: -0.017, ojos: 13 },
    { a: 0.699, b: 0.516, inc: -0.22, dz: -0.02, ojos: 12 },
    { a: 0.859, b: 0.576, inc: 0.645, dz: -0.128, ojos: 14 },
  ],
  anchoBanda: 0.08,
  aro: { ancho: 0.12, ojos: 28 },
  /** Arriba, a los lados (arriba y abajo) y abajo, como en la imagen: [ángulo en grados, largo]. */
  alas: [
    [74, 1.1],
    [106, 1.1],
    [22, 1.25],
    [158, 1.25],
    [-26, 1.2],
    [-154, 1.2],
    [-74, 1.05],
    [-106, 1.05],
  ] as const,
} as const;

/** Un ofan a la talla `talla` (radio del aro): la forma de la imagen de referencia, la misma para todos. */
export function crearOfan(id: string, iris: number, o: OpcionesOfan = {}): Ofan {
  const R = o.talla ?? 1.7;
  const deg = Math.PI / 180;
  return {
    id,
    iris,
    ojoCentral: { radio: FORMA.ojoCentral * R, parpado: false, cuenca: { ancho: FORMA.cuenca.ancho * R, alto: FORMA.cuenca.alto * R } },
    anillos: FORMA.anillos.map((a, i) => ({ semiMayor: a.a * R, semiMenor: a.b * R, ancho: FORMA.anchoBanda * R, angulo: i * 45 * deg, inclinacion: a.inc, desplazZ: a.dz * R, ojos: a.ojos })),
    aro: { radio: R, ancho: FORMA.aro.ancho * R, ojos: FORMA.aro.ojos },
    alas: FORMA.alas.map(([g, l]) => ({ angulo: g * deg, raiz: 0.72 * R, largo: l * 1.12 * R, abre: 44 * deg, plumas: 9, ojos: 2 })),
    giro: 0,
  };
}

/** Los ejes de un anillo: el mayor (`u`, en el plano del frente), el menor (`v`, inclinado) y su normal. */
export function ejesAnillo(a: Anillo): { readonly u: Vec3; readonly v: Vec3; readonly n: Vec3 } {
  const u = { x: Math.cos(a.angulo), y: Math.sin(a.angulo), z: 0 };
  const v0 = { x: -Math.sin(a.angulo), y: Math.cos(a.angulo), z: 0 };
  const v = add(scale(v0, Math.cos(a.inclinacion)), { x: 0, y: 0, z: 1 }, Math.sin(a.inclinacion));
  return { u, v, n: norm(cross(u, v)) };
}

/** Un punto de la línea media del anillo en el ángulo de parámetro `phi`, y la dirección de su ancho (en su plano). */
export function puntoAnillo(a: Anillo, phi: number): { readonly p: Vec3; readonly ancho: Vec3 } {
  const { u, v } = ejesAnillo(a);
  const p = add(add(scale(u, a.semiMayor * Math.cos(phi)), v, a.semiMenor * Math.sin(phi)), { x: 0, y: 0, z: a.desplazZ });
  // The ellipse's outward normal in its plane: (b cos φ, a sin φ) in the (u, v) basis.
  const nx = a.semiMenor * Math.cos(phi), ny = a.semiMayor * Math.sin(phi);
  return { p, ancho: norm(add(scale(u, nx), v, ny)) };
}

/** El radio de los ojos de una banda de ancho `ancho`: asoman por su abertura, la banda pasa por su mitad. */
export const radioOjoBanda = (ancho: number): number => ancho * 0.42;

/** Los ojos de un anillo: repartidos por la órbita, en medio de la banda, mirando por delante y por detrás. */
export function ojosDelAnillo(a: Anillo): readonly Ojo[] {
  const { n } = ejesAnillo(a);
  const mira = n.z < 0 ? scale(n, -1) : n;
  return Array.from({ length: a.ojos }, (_, k) => ({
    centro: puntoAnillo(a, ((k + 0.5) / a.ojos) * Math.PI * 2).p,
    radio: radioOjoBanda(a.ancho),
    mira,
    donde: "anillo" as const,
    doble: true,
    capas: CAPAS_OJO,
    parpado: false as const,
    nervios: 0 as const,
  }));
}

/** Los ojos del aro: de cara al frente (y a la espalda). */
export function ojosDelAro(r: Aro): readonly Ojo[] {
  return Array.from({ length: r.ojos }, (_, k) => {
    const t = ((k + 0.5) / r.ojos) * Math.PI * 2;
    return { centro: { x: Math.cos(t) * r.radio, y: Math.sin(t) * r.radio, z: 0 }, radio: radioOjoBanda(r.ancho), mira: { x: 0, y: 0, z: 1 }, donde: "aro" as const, doble: true, capas: CAPAS_OJO, parpado: false as const, nervios: 0 as const };
  });
}

/** Cuánto queda el plano de las alas por detrás del aro, en radios del aro. */
export const ALAS_DETRAS = 0.16;

/** La pluma `j` de un ala: su raíz, su punta y su largo (la del medio, la más larga). */
export function plumaDe(f: Ofan, al: Ala, j: number): { readonly raiz: Vec3; readonly dir: Vec3; readonly largo: number } {
  const z = -ALAS_DETRAS * f.aro.radio;
  const raiz = { x: Math.cos(al.angulo) * al.raiz, y: Math.sin(al.angulo) * al.raiz, z };
  const s = al.plumas > 1 ? j / (al.plumas - 1) - 0.5 : 0;
  const ang = al.angulo + s * al.abre;
  return { raiz, dir: { x: Math.cos(ang), y: Math.sin(ang), z: 0 }, largo: al.largo * (1 - 0.55 * Math.abs(s)) };
}

/** Los ojos de un ala: entre las plumas del medio, a un tercio y a dos tercios de su largo. */
export function ojosDelAla(f: Ofan, al: Ala): readonly Ojo[] {
  const r = radioOjoBanda(f.anillos[0]?.ancho ?? f.aro.ancho) * 1.05;
  return Array.from({ length: al.ojos }, (_, k) => {
    const pl = plumaDe(f, al, Math.floor(al.plumas / 2));
    const t = 0.42 + 0.3 * k;
    return { centro: add(add(pl.raiz, pl.dir, pl.largo * t), { x: 0, y: 0, z: 1 }, 0.02 * f.aro.radio), radio: r, mira: { x: 0, y: 0, z: 1 }, donde: "ala" as const, doble: true, capas: CAPAS_OJO, parpado: false as const, nervios: 0 as const };
  });
}

/** Todos los ojos del ofan: el central primero, luego los de los anillos, el aro y las alas. */
export function ojosDe(f: Ofan): readonly Ojo[] {
  return [
    { centro: { x: 0, y: 0, z: 0 }, radio: f.ojoCentral.radio, mira: { x: 0, y: 0, z: 1 }, donde: "central", doble: true, capas: CAPAS_OJO, parpado: false, nervios: 0 },
    ...f.anillos.flatMap(ojosDelAnillo),
    ...ojosDelAro(f.aro),
    ...f.alas.flatMap((a) => ojosDelAla(f, a)),
  ];
}

/** Las ocho puntas de la estrella (los extremos de los ejes mayores), en el plano del frente. */
export function puntasEstrella(f: Ofan): readonly Vec3[] {
  return f.anillos.flatMap((a) => [puntoAnillo(a, 0).p, puntoAnillo(a, Math.PI).p]);
}

/** El ancho y el alto de todo el ofan con sus alas, m (la caja en el plano del frente). */
export function medidas(f: Ofan): { readonly ancho: number; readonly alto: number } {
  let x = f.aro.radio + f.aro.ancho / 2, y = x;
  for (const al of f.alas)
    for (let j = 0; j < al.plumas; j++) {
      const p = plumaDe(f, al, j);
      const tip = add(p.raiz, p.dir, p.largo);
      x = Math.max(x, Math.abs(tip.x));
      y = Math.max(y, Math.abs(tip.y));
    }
  return { ancho: 2 * x, alto: 2 * y };
}

/** La menor distancia entre las líneas medias de dos anillos (muestreadas), m. */
export function separacionAnillos(a: Anillo, b: Anillo, n = 180): number {
  let d = Infinity;
  const pb = Array.from({ length: n }, (_, j) => puntoAnillo(b, (j / n) * Math.PI * 2).p);
  for (let i = 0; i < n; i++) {
    const p = puntoAnillo(a, (i / n) * Math.PI * 2).p;
    for (const q of pb) d = Math.min(d, dist(p, q));
  }
  return d;
}

/**
 * Lo que falla en un ofan contra su diseño (vacío: está bien). Es la prueba de D167 (fase 1) para todo ofan, Doménica
 * incluida.
 */
export function faltasOfan(f: Ofan): string[] {
  const m: string[] = [];
  if (f.ojoCentral.parpado !== false) m.push("el ojo central tiene párpado");
  if (f.anillos.length !== 4) m.push("no tiene cuatro anillos-órbita");
  if (f.giro !== 0) m.push("los anillos giran (fase 1: quietos, como la imagen)");
  // The eight tips: evenly every 45° round the front plane.
  const angs = puntasEstrella(f)
    .map((p) => {
      if (Math.abs(p.z) > 0.2 * f.aro.radio) m.push("una punta de la estrella lejos del plano del frente");
      return ((Math.atan2(p.y, p.x) * 180) / Math.PI + 360) % 360;
    })
    .sort((a, b) => a - b);
  if (angs.length !== 8 || angs.some((g, i) => Math.abs(g - i * 45) > 0.5)) m.push("las puntas no forman una estrella de ocho puntas");
  const cuenca = f.ojoCentral.cuenca;
  for (let i = 0; i < f.anillos.length; i++) {
    const a = f.anillos[i]!;
    if (a.ojos < 8) m.push(`el anillo ${i} lleva menos de 8 ojos`);
    // Envelops: every point of the band and its eyes inside the hoop's inner edge.
    if (a.semiMayor + a.ancho / 2 + 0.02 > f.aro.radio - f.aro.ancho / 2) m.push(`el anillo ${i} no cabe dentro del aro`);
    // Round the central eye without touching it, and leaving its front free: seen from the front, the band passes out
    // of the eye's socket.
    for (let k = 0; k < 120; k++) {
      const { p } = puntoAnillo(a, (k / 120) * Math.PI * 2);
      if (Math.hypot(p.x, p.y, p.z) - a.ancho / 2 < f.ojoCentral.radio + 0.02) m.push(`el anillo ${i} toca el ojo central`);
      const enCuenca = (p.x / (cuenca.ancho / 2 + a.ancho / 2)) ** 2 + (p.y / (cuenca.alto / 2 + a.ancho / 2)) ** 2 < 1;
      if (enCuenca && p.z > -0.05 * f.aro.radio) m.push(`el anillo ${i} tapa el frente del ojo central`);
    }
    for (let j = i + 1; j < f.anillos.length; j++) {
      const b = f.anillos[j]!;
      // Where two cross, their middle lines keep most of a band's width apart (the bands do not cut each other).
      if (separacionAnillos(a, b) < 0.45 * (a.ancho + b.ancho)) m.push(`los anillos ${i} y ${j} chocan`);
    }
  }
  if (f.alas.length !== 8) m.push("no tiene ocho alas de fuego");
  const { ancho, alto } = medidas(f);
  const aro = 2 * f.aro.radio;
  if (aro < ELEFANTE.alzadaM[0] || aro > ELEFANTE.alzadaM[1]) m.push(`el aro (${aro.toFixed(1)} m) no tiene la alzada de un elefante`);
  if (Math.max(ancho, alto) < ELEFANTE.largoM[0] || Math.max(ancho, alto) > ELEFANTE.largoM[1] + 0.5) m.push(`con las alas (${Math.max(ancho, alto).toFixed(1)} m) no tiene el largo de un elefante`);
  for (const o of ojosDe(f)) {
    if (o.parpado !== false || o.nervios !== 0) m.push("un ojo con párpado o nervios");
    if (o.mira.z <= 0) m.push("un ojo que no mira al frente");
    const radios = o.capas.map((c) => c.radio);
    if (radios.some((r, i) => i > 0 && r <= radios[i - 1]!) || radios[radios.length - 1] !== 1) m.push("las capas del ojo no son concéntricas de dentro afuera");
    if (o.capas[0]?.id !== "nucleo" || o.capas[0].absorbe !== 1) m.push("el núcleo del ojo no lo absorbe todo");
  }
  return [...new Set(m)];
}
