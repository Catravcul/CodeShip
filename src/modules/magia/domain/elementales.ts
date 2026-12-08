/**
 * LOS ELEMENTALES: FUEGO, AGUA, AIRE Y TIERRA (T31; Berón 2026-12-08, D7: «con los recién llegados de la iniciación
 * salen juntos a enseñarles hechizos en el aire, sobre el mar: fuego, agua, aire y tierra», «para evitar que afecten a
 * la montaña»; D1: «todos los integrantes deben saber hacer todo», también enseñar hechizos). docs/design/grimorio.md
 * §Elementales. FICCIÓN (nuestro, licencia de juego): Cold Sanctuary cuenta la reserva mágica en julios y elementos
 * (`magic-metabolism-progression.md`); aquí cada elemental es un hechizo del grimorio que cualquiera lanza si lo conoce.
 *
 * Cómo es uno: **nace** en las manos de quien lo lanza, **vuela** recto hacia donde mira hasta su alcance y **se abre**
 * (el fuego en llamarada, el agua en lluvia que cae al mar, el aire en torbellino, la tierra en una roca que cae al mar).
 * **Solo se lanza en el aire, sobre el mar** (`seguro`): todo su camino y lo que cae de él, sobre agua, alto sobre ella y
 * lejos de la tierra; si no, no se lanza y no cuesta nada.
 *
 * LA API para quien lo lance (la jugadora, un maestro insecto, una entrenadora humana: da igual, D1): un `Lanzador`
 * (dónde tiene las manos y hacia dónde mira), el `Mar` de su escena, `seguro(l, e, mar)` y `new ElementalVivo(l, e)`
 * con su `tick(dt)`; enseñar es `ensenar(maestro, alumno, id)` entre dos grimorios. El dibujo:
 * adapters/three/elementales.ts (`ElementalesVista.lanzar`). Puro y determinista.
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

/** El mar de una escena: dónde hay agua y qué altura tiene lo que no es agua (la montaña, las islas). */
export interface Mar {
  /** La altura del agua en (x, z), o undefined si allí no hay mar (tierra, una isla, la montaña). */
  agua(x: number, z: number): number | undefined;
  /** La altura de lo sólido más alto en (x, z) (el fondo bajo el mar; la tierra fuera de él). */
  suelo(x: number, z: number): number;
}

/** Cómo es cada elemental (nuestro). */
export interface ElementalDef {
  readonly elemento: Elemento;
  readonly nombre: string;
  /** El id de su hechizo en el grimorio (data/hechizos.ts `HECHIZOS_ELEMENTALES`). */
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
  /** El color (hex) y lo que se ve. */
  readonly color: number;
  readonly como: string;
}

export const ELEMENTALES: Readonly<Record<Elemento, ElementalDef>> = {
  fuego: { elemento: "fuego", nombre: "Fuego", hechizo: "fuego", naceS: 0.5, velocidadMS: 20, alcanceM: 40, radioM: 1.2, abiertoRadioM: 8, abiertoS: 1.4, caeM: 0, color: 0xff6a10, como: "una bola de fuego que se abre en llamarada" },
  agua: { elemento: "agua", nombre: "Agua", hechizo: "agua", naceS: 0.6, velocidadMS: 15, alcanceM: 32, radioM: 1.4, abiertoRadioM: 6, abiertoS: 1.6, caeM: 1e9, color: 0x2f9bff, como: "una esfera de agua que se deshace en lluvia sobre el mar" },
  aire: { elemento: "aire", nombre: "Aire", hechizo: "aire", naceS: 0.4, velocidadMS: 24, alcanceM: 45, radioM: 1.3, abiertoRadioM: 6, abiertoS: 2, caeM: 0, color: 0xcff4ff, como: "un remolino que se abre en torbellino" },
  tierra: { elemento: "tierra", nombre: "Tierra", hechizo: "tierra", naceS: 0.9, velocidadMS: 12, alcanceM: 25, radioM: 1.6, abiertoRadioM: 2.6, abiertoS: 1.8, caeM: 1e9, color: 0x8a6a45, como: "una roca que se forma en las manos y cae al mar" },
};

/** Lo mínimo sobre el agua y lejos de lo sólido (D7: «para evitar que afecten a la montaña»). */
export const ELEMENTAL_SEGURO = {
  /** Altura mínima sobre el agua de todo el camino, m: en el aire. */
  sobreAguaM: 4,
  /** Distancia a lo sólido (en vertical, bajo cada punto) además de su radio, m. */
  margenM: 6,
  /** Cada cuánto se mira el camino, m. */
  pasoM: 2,
} as const;

export type NoSeguro = "no-sobre-el-mar" | "muy-bajo" | "cerca-de-tierra";
export const NO_SEGURO_TEXTO: Readonly<Record<NoSeguro, string>> = {
  "no-sobre-el-mar": "los elementales solo se lanzan sobre el mar, para no dañar la montaña ni las islas",
  "muy-bajo": "sube al aire: los elementales se lanzan en el aire sobre el mar",
  "cerca-de-tierra": "hay tierra demasiado cerca en su camino: apunta mar adentro",
};

/** Adelante desde el lanzador (unitario). */
export function adelante(l: Lanzador): Vec3 {
  const p = l.inclinacion ?? 0;
  return { x: -Math.sin(l.rumbo) * Math.cos(p), y: Math.sin(p), z: -Math.cos(l.rumbo) * Math.cos(p) };
}

/** Donde se abre: su alcance hacia donde mira. */
export function destino(l: Lanzador, e: Elemento): Vec3 {
  const d = adelante(l);
  const a = ELEMENTALES[e].alcanceM;
  return { x: l.desde.x + d.x * a, y: l.desde.y + d.y * a, z: l.desde.z + d.z * a };
}

/**
 * ¿Se puede lanzar aquí? Todo el camino (de las manos a donde se abre), cada `pasoM`: sobre el mar, a `sobreAguaM` o
 * más sobre el agua y con lo sólido de debajo a más de su radio abierto y `margenM`; y lo que cae de él al abrirse (la
 * lluvia, la roca) cae al mar.
 */
export function seguro(l: Lanzador, e: Elemento, mar: Mar): { readonly ok: true } | { readonly ok: false; readonly por: NoSeguro } {
  const def = ELEMENTALES[e];
  const S = ELEMENTAL_SEGURO;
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

export type Fase = "nace" | "vuela" | "abierto" | "fin";

/** Un elemental lanzado: su fase, dónde está, su tamaño y, al abrirse, lo que cae. */
export class ElementalVivo {
  readonly def: ElementalDef;
  readonly desde: Vec3;
  readonly hasta: Vec3;
  /** Segundos desde que se lanzó. */
  t = 0;
  /** Lo que ha caído desde que se abrió, m (la lluvia, la roca), hasta el agua. */
  caida = 0;
  private vy = 0;

  constructor(
    readonly quien: Lanzador,
    readonly elemento: Elemento,
    /** La altura del agua bajo donde se abre (para la caída); sin ella, cae `def.caeM` como mucho. */
    private readonly aguaBajo?: number,
  ) {
    this.def = ELEMENTALES[elemento];
    this.desde = quien.desde;
    this.hasta = destino(quien, elemento);
  }

  /** Lo que tarda en volar a su destino. */
  get vueloS(): number {
    return this.def.alcanceM / this.def.velocidadMS;
  }

  /** Lo que dura abierto: lo suyo, o lo que tarda en caer al agua lo que cae (la roca, la lluvia). */
  get abiertoS(): number {
    const d = this.def;
    if (!(d.caeM > 0) || this.aguaBajo === undefined) return d.abiertoS;
    const h = Math.min(d.caeM, Math.max(0, this.hasta.y - this.aguaBajo));
    return Math.max(d.abiertoS, Math.sqrt((2 * h) / 9.81) + 0.4);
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

  /** Pasa el tiempo; abierto, lo que cae cae (con la gravedad, 9,81 m/s²) hasta el agua o su `caeM`. */
  tick(dt: number): Fase {
    if (!(dt > 0)) return this.fase;
    this.t += dt;
    if (this.fase === "abierto" && this.def.caeM > 0) {
      const tope = Math.min(this.def.caeM, this.aguaBajo !== undefined ? this.hasta.y - this.aguaBajo : this.def.caeM);
      this.vy += 9.81 * dt;
      this.caida = Math.min(tope, this.caida + this.vy * dt);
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
