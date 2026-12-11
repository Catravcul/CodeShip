/**
 * LOS ELEMENTALES: FUEGO, AGUA, AIRE Y TIERRA (T31; Berón 2026-12-08, D7: «con los recién llegados de la iniciación
 * salen juntos a enseñarles hechizos en el aire, sobre el mar: fuego, agua, aire y tierra», «para evitar que afecten a
 * la montaña»; D1: «todos los integrantes deben saber hacer todo», también enseñar hechizos). docs/design/grimorio.md
 * §Elementales. FICCIÓN (nuestro, licencia de juego): Cold Sanctuary cuenta la reserva mágica en julios y elementos
 * (`magic-metabolism-progression.md`); aquí cada elemental es un hechizo del grimorio que cualquiera lanza si lo conoce.
 *
 * Cómo es uno: **nace** en las manos de quien lo lanza, **vuela** recto hacia donde mira hasta su alcance (o hasta lo
 * primero que toca: una pared, el suelo, el agua; `trayecto`) y **se abre** (el fuego en llamarada, el agua en lluvia, el
 * aire en torbellino, la tierra en una roca); lo que cae de él (la lluvia, la roca) cae **al suelo o al agua de debajo**
 * y se queda encima: nada atraviesa nada.
 *
 * **Se lanza en cualquier sitio** (Berón 2026-12-10, D38: «los hechizos no tienen restricciones de lanzarse sobre el
 * agua; solo te dije la lógica que usaban los maestros para enseñar los hechizos de ese modo»). Lo del mar es la
 * **costumbre de los maestros** al enseñarlos (D7, «para evitar que afecten a la montaña»): `sobreElMar` les dice dónde
 * hacer la clase (aerial-sanctuary/application/clase-elementales.ts); no es una regla del hechizo.
 *
 * LA API para quien lo lance (la jugadora, un maestro insecto, una entrenadora humana: da igual, D1): un `Lanzador`
 * (dónde tiene las manos y hacia dónde mira), el mundo de su escena (`Mar`: su agua y lo sólido), `trayecto(l, e, mundo)`
 * y `new ElementalVivo(l, e, mundo)` con su `tick(dt)`; enseñar es `ensenar(maestro, alumno, id)` entre dos grimorios. El
 * dibujo: adapters/three/elementales.ts (`ElementalesVista.lanzar`). Puro y determinista.
 */
import type { Grimorio } from "./grimorio";

export type Elemento = "fuego" | "agua" | "aire" | "tierra";
export const ELEMENTOS: readonly Elemento[] = ["fuego", "agua", "aire", "tierra"];

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** Quien lo lanza: cualquier integrante (humano o insecto, D1). */
export interface Lanzador {
  readonly id: string;
  /** Dónde nace: sus manos (m, en la escena). */
  readonly desde: Vec3;
  /** Hacia dónde mira: adelante es (−sin rumbo, −cos rumbo), como la cámara y los cuerpos del juego. */
  readonly rumbo: number;
  /** Cuánto mira arriba (+) o abajo (−), rad; 0 si falta. */
  readonly inclinacion?: number;
}

/** El mundo de una escena para los elementales: dónde hay agua y qué altura tiene lo sólido (la montaña, un piso). */
export interface Mar {
  /** La altura del agua en (x, z), o undefined si allí no hay agua (tierra, una isla, la montaña). */
  agua(x: number, z: number): number | undefined;
  /**
   * La altura de lo sólido más alto en (x, z) (el fondo bajo el mar; la tierra fuera de él). Con `y`: solo lo que empieza
   * a esa altura o por debajo (lo de encima, un techo o un piso de arriba, no cuenta); si da más que `y`, (x, y, z) está
   * dentro de algo sólido.
   */
  suelo(x: number, z: number, y?: number): number;
}

/** Cómo es cada elemental (nuestro). */
export interface ElementalDef {
  readonly elemento: Elemento;
  readonly nombre: string;
  /** Su hechizo en el grimorio: la opción del «Elemental» (data/hechizos.ts `ELEMENTAL`; T56: «elemental:fuego»). */
  readonly hechizo: string;
  /** Segundos que tarda en formarse en las manos. */
  readonly naceS: number;
  readonly velocidadMS: number;
  /** Hasta dónde vuela antes de abrirse, m. */
  readonly alcanceM: number;
  /** Su tamaño al volar y al abrirse, m. */
  readonly radioM: number;
  readonly abiertoRadioM: number;
  /** Segundos que dura abierto. */
  readonly abiertoS: number;
  /** Lo que cae de él al abrirse (la lluvia, la roca), m bajo donde se abre; 0 si nada cae. */
  readonly caeM: number;
  /** El radio de lo que cae (la roca entera; la lluvia, 0): se queda esto sobre el suelo o el agua, m. */
  readonly restoM: number;
  /** El color (hex) y lo que se ve. */
  readonly color: number;
  readonly como: string;
}

export const ELEMENTALES: Readonly<Record<Elemento, ElementalDef>> = {
  fuego: { elemento: "fuego", nombre: "Fuego", hechizo: "elemental:fuego", naceS: 0.5, velocidadMS: 20, alcanceM: 40, radioM: 1.2, abiertoRadioM: 8, abiertoS: 1.4, caeM: 0, restoM: 0, color: 0xff6a10, como: "una bola de fuego que se abre en llamarada" },
  agua: { elemento: "agua", nombre: "Agua", hechizo: "elemental:agua", naceS: 0.6, velocidadMS: 15, alcanceM: 32, radioM: 1.4, abiertoRadioM: 6, abiertoS: 1.6, caeM: 1e9, restoM: 0, color: 0x2f9bff, como: "una esfera de agua que se deshace en lluvia" },
  aire: { elemento: "aire", nombre: "Aire", hechizo: "elemental:aire", naceS: 0.4, velocidadMS: 24, alcanceM: 45, radioM: 1.3, abiertoRadioM: 6, abiertoS: 2, caeM: 0, restoM: 0, color: 0xcff4ff, como: "un remolino que se abre en torbellino" },
  tierra: { elemento: "tierra", nombre: "Tierra", hechizo: "elemental:tierra", naceS: 0.9, velocidadMS: 12, alcanceM: 25, radioM: 1.6, abiertoRadioM: 2.6, abiertoS: 3.5, caeM: 1e9, restoM: 1.5, color: 0x8a6a45, como: "una roca que se forma en las manos y cae" },
};

/**
 * T82 (Berón 2026-12-11, D107: «las esferas elementales, intensidad + alcance»): un elemental a la medida de sus ranges:
 * `intensidad` multiplica su tamaño (al volar, abierto y lo que cae) y `alcanceM` es hasta dónde vuela. Puro.
 */
export function escalarElemental(def: ElementalDef, a: { readonly intensidad?: number; readonly alcanceM?: number } = {}): ElementalDef {
  const k = a.intensidad !== undefined && a.intensidad > 0 ? a.intensidad : 1;
  const alcanceM = a.alcanceM !== undefined && a.alcanceM > 0 ? a.alcanceM : def.alcanceM;
  if (k === 1 && alcanceM === def.alcanceM) return def;
  return { ...def, alcanceM, radioM: def.radioM * k, abiertoRadioM: def.abiertoRadioM * k, restoM: def.restoM * k };
}

/** La costumbre de los maestros (D7: «para evitar que afecten a la montaña»): lo mínimo sobre el agua y lejos de lo sólido. */
export const SOBRE_EL_MAR = {
  /** Altura mínima sobre el agua de todo el camino, m: en el aire. */
  sobreAguaM: 4,
  /** Distancia a lo sólido (en vertical, bajo cada punto) además de su radio, m. */
  margenM: 6,
  /** Cada cuánto se mira el camino, m. */
  pasoM: 2,
} as const;

/** Por qué un sitio no vale para la clase de los maestros (no por qué no se lanza: se lanza en cualquier sitio, D38). */
export type NoSobreElMar = "no-sobre-el-mar" | "muy-bajo" | "cerca-de-tierra";

/** Adelante desde el lanzador (unitario). */
export function adelante(l: Lanzador): Vec3 {
  const p = l.inclinacion ?? 0;
  return { x: -Math.sin(l.rumbo) * Math.cos(p), y: Math.sin(p), z: -Math.cos(l.rumbo) * Math.cos(p) };
}

/** Donde se abre: su alcance hacia donde mira. */
export function destino(l: Lanzador, e: Elemento, def: ElementalDef = ELEMENTALES[e]): Vec3 {
  const d = adelante(l);
  const a = def.alcanceM;
  return { x: l.desde.x + d.x * a, y: l.desde.y + d.y * a, z: l.desde.z + d.z * a };
}

/**
 * La costumbre de los maestros al enseñarlo (D7; ya no es una regla del hechizo, D38): todo el camino (de las manos a
 * donde se abre), cada `pasoM`, sobre el mar, a `sobreAguaM` o más sobre el agua y con lo sólido de debajo a más de su
 * radio abierto y `margenM`; y lo que cae de él al abrirse (la lluvia, la roca) cae al mar.
 */
export function sobreElMar(l: Lanzador, e: Elemento, mar: Mar): { readonly ok: true } | { readonly ok: false; readonly por: NoSobreElMar } {
  const def = ELEMENTALES[e];
  const S = SOBRE_EL_MAR;
  const a = l.desde;
  const b = destino(l, e);
  const n = Math.max(1, Math.ceil(def.alcanceM / S.pasoM));
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = a.x + (b.x - a.x) * u;
    const y = a.y + (b.y - a.y) * u;
    const z = a.z + (b.z - a.z) * u;
    const w = mar.agua(x, z);
    if (w === undefined) return { ok: false, por: "no-sobre-el-mar" };
    if (y - w < S.sobreAguaM) return { ok: false, por: "muy-bajo" };
    // El radio crece del de vuelo al abierto en el último tramo.
    const r = u < 1 ? def.radioM : def.abiertoRadioM;
    if (y - mar.suelo(x, z) < r + S.margenM) return { ok: false, por: "cerca-de-tierra" };
  }
  // Lo que cae al abrirse (la lluvia, la roca), hasta el agua: tiene que caer al mar.
  if (def.caeM > 0 && mar.agua(b.x, b.z) === undefined) return { ok: false, por: "no-sobre-el-mar" };
  return { ok: true };
}

/** Cada cuánto se mira su camino para ver si toca algo, m. */
const PASO_TRAYECTO_M = 0.5;

/**
 * Su camino en este mundo (D38: en cualquier sitio): de las manos hacia donde mira hasta su alcance o hasta lo primero
 * que toca (lo sólido, una pared, el suelo, el agua), y allí se abre, a su radio de lo que toca (`choca`). `bajo`: la
 * altura del suelo o del agua bajo donde se abre (a donde cae lo que cae).
 */
export function trayecto(l: Lanzador, e: Elemento, mundo: Mar, def: ElementalDef = ELEMENTALES[e]): { readonly hasta: Vec3; readonly choca: boolean; readonly bajo: number } {
  const a = l.desde;
  const d = adelante(l);
  const n = Math.max(1, Math.ceil(def.alcanceM / PASO_TRAYECTO_M));
  const en = (t: number): Vec3 => ({ x: a.x + d.x * t, y: a.y + d.y * t, z: a.z + d.z * t });
  // Lanzado bajo el agua (la nave llena de agua del santuario 2; Berón 2026-12-11: «dentro de la nave… todas han ido
  // hacia arriba»), el agua no es lo que toca: va por ella hacia donde mira y solo la para lo sólido.
  const w0 = mundo.agua(a.x, a.z);
  const sumergida = w0 !== undefined && a.y < w0;
  const agua = (x: number, z: number) => (sumergida ? undefined : mundo.agua(x, z));
  const toca = (p: Vec3) => {
    const w = agua(p.x, p.z);
    return p.y < mundo.suelo(p.x, p.z, p.y) || (w !== undefined && p.y < w);
  };
  let hasta = en(def.alcanceM);
  let choca = false;
  for (let i = 1; i <= n; i++) {
    const t = (i / n) * def.alcanceM;
    if (!toca(en(t))) continue;
    // Se abre antes de tocarlo, a su radio de vuelo (y nunca detrás de las manos), y por encima del suelo o del agua
    // (a ras de suelo no se abre medio enterrado).
    const q = en(Math.max(0, t - PASO_TRAYECTO_M - def.radioM));
    const w = agua(q.x, q.z);
    const encima = Math.max(mundo.suelo(q.x, q.z, q.y + def.radioM), w ?? -Infinity) + def.radioM;
    hasta = { ...q, y: Math.max(q.y, encima) };
    choca = true;
    break;
  }
  const w = agua(hasta.x, hasta.z);
  const bajo = Math.max(mundo.suelo(hasta.x, hasta.z, hasta.y), w ?? -Infinity);
  return { hasta, choca, bajo: Math.min(bajo, hasta.y) };
}

export type Fase = "nace" | "vuela" | "abierto" | "fin";

/** Un elemental lanzado: su fase, dónde está, su tamaño y, al abrirse, lo que cae. */
export class ElementalVivo {
  readonly def: ElementalDef;
  readonly desde: Vec3;
  readonly hasta: Vec3;
  /** Si se abre antes de su alcance porque toca algo (D38). */
  readonly choca: boolean;
  /** Segundos desde que se lanzó. */
  t = 0;
  /** Lo que ha caído desde que se abrió, m (la lluvia, la roca), hasta el agua. */
  caida = 0;
  private vy = 0;

  /** La altura del suelo o del agua bajo donde se abre (a donde cae lo que cae); sin mundo, cae `def.caeM` como mucho. */
  private readonly aguaBajo: number | undefined;

  constructor(
    readonly quien: Lanzador,
    readonly elemento: Elemento,
    /** El mundo de la escena: se abre en lo primero que toca y lo que cae, cae a su suelo o a su agua (D38). */
    mundo?: Mar,
    /** T82 (D107): su tamaño y su alcance, los de sus ranges (`escalarElemental`); sin ellos, los suyos. */
    ajuste?: { readonly intensidad?: number; readonly alcanceM?: number },
  ) {
    this.def = escalarElemental(ELEMENTALES[elemento], ajuste);
    this.desde = quien.desde;
    const t = mundo ? trayecto(quien, elemento, mundo, this.def) : undefined;
    this.hasta = t?.hasta ?? destino(quien, elemento, this.def);
    this.choca = t?.choca ?? false;
    this.aguaBajo = t?.bajo;
  }

  /** Lo que vuela: hasta donde se abre. */
  private get recorrido(): number {
    return Math.hypot(this.hasta.x - this.desde.x, this.hasta.y - this.desde.y, this.hasta.z - this.desde.z);
  }

  /**
   * Lo que cae como mucho: hasta el suelo o el agua de debajo, quedándose su radio encima (si se abre más cerca del
   * suelo que su radio, negativo: la roca sube hasta quedar apoyada, nunca medio enterrada).
   */
  get caidaMax(): number {
    const d = this.def;
    return this.aguaBajo !== undefined ? Math.min(d.caeM, this.hasta.y - this.aguaBajo - d.restoM) : d.caeM;
  }

  /** Lo que tarda en volar a su destino. */
  get vueloS(): number {
    return Math.max(0.05, this.recorrido / this.def.velocidadMS);
  }

  /** Lo que dura abierto: lo suyo, o lo que tarda en caer al agua lo que cae (la roca, la lluvia). */
  get abiertoS(): number {
    const d = this.def;
    if (!(d.caeM > 0) || this.aguaBajo === undefined) return d.abiertoS;
    return Math.max(d.abiertoS, Math.sqrt((2 * Math.max(0, this.caidaMax)) / 9.81) + 0.4);
  }

  get fase(): Fase {
    const d = this.def;
    if (this.t < d.naceS) return "nace";
    if (this.t < d.naceS + this.vueloS) return "vuela";
    if (this.t < d.naceS + this.vueloS + this.abiertoS) return "abierto";
    return "fin";
  }

  /** Lo que lleva de su fase (0–1). */
  get u(): number {
    const d = this.def;
    const f = this.fase;
    if (f === "nace") return this.t / d.naceS;
    if (f === "vuela") return (this.t - d.naceS) / this.vueloS;
    if (f === "abierto") return (this.t - d.naceS - this.vueloS) / this.abiertoS;
    return 1;
  }

  /** Dónde está su centro ahora. */
  get pos(): Vec3 {
    const f = this.fase;
    if (f === "nace") return this.desde;
    if (f === "vuela") {
      const u = this.u;
      return { x: this.desde.x + (this.hasta.x - this.desde.x) * u, y: this.desde.y + (this.hasta.y - this.desde.y) * u, z: this.desde.z + (this.hasta.z - this.desde.z) * u };
    }
    return this.hasta;
  }

  /** Su tamaño ahora: crece al nacer, vuela a su radio y se abre a su radio abierto. */
  get radio(): number {
    const d = this.def;
    const f = this.fase;
    if (f === "nace") return d.radioM * Math.max(0.15, this.u);
    if (f === "vuela") return d.radioM;
    if (f === "abierto") return d.radioM + (d.abiertoRadioM - d.radioM) * Math.min(1, this.u * 2.5);
    return 0;
  }

  /** Pasa el tiempo; abierto, lo que cae cae (con la gravedad, 9,81 m/s²) hasta el suelo o el agua, o su `caeM`. */
  tick(dt: number): Fase {
    if (!(dt > 0)) return this.fase;
    this.t += dt;
    if (this.fase === "abierto" && this.def.caeM > 0) {
      this.vy += 9.81 * dt;
      this.caida = Math.min(this.caidaMax, Math.max(0, this.caida) + this.vy * dt);
    }
    return this.fase;
  }

  get acabado(): boolean {
    return this.fase === "fin";
  }
}

/**
 * Enseñar un hechizo (D1: cualquier integrante, humano o insecto, enseña lo que sabe): el alumno lo aprende si el
 * maestro lo conoce.
 */
export function ensenar(maestro: Grimorio, alumno: Grimorio, id: string): "aprendido" | "ya-lo-sabe" | "no-lo-sabe" {
  if (!maestro.conoce(id)) return "no-lo-sabe";
  if (alumno.conoce(id)) return "ya-lo-sabe";
  return alumno.aprender(id) ? "aprendido" : "no-lo-sabe";
}
