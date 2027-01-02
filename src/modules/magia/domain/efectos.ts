/**
 * LO QUE HACEN LOS HECHIZOS (T31; Berón 2026-12-08, D10: «los hechizos deben tener efecto»; docs/design/grimorio.md
 * §Efectos). Cada hechizo del grimorio tiene dos efectos: uno **en el mundo** (`EfectoMundo`: lo que cambia alrededor de
 * quien lo lanza o en su cuerpo) y otro **en el duelo amistoso** (`EfectoDuelo`: una respuesta mágica, la de
 * duelo-amistoso/domain/duelo.ts `hechizo`). Como en Cold Sanctuary (`spell-genesis-and-sanctuary-progression.md`: «todo
 * hechizo es una acción natural llevada al extremo»): cada efecto sale de lo que la especie que lo enseña hace de verdad.
 *
 * FICCIÓN (los números son nuestros, licencia de juego), salvo lo que mide un hechizo de medir (el aire, abajo: real).
 * Puro: los adaptadores (src/grimorio-jugadora.ts, adapters/three/hechizo-marcas.ts) lo dibujan y lo aplican.
 */
import type { Elemento } from "./elementales";

/** Lo que revela un hechizo de revelar: personas (los integrantes: humanos e insectos), animales o todos. */
export type Revela = "personas" | "animales" | "seres";
/** Lo que se cuida con un hechizo de cuidar (crew/domain/crew-member.ts): la calma, la compañía, la forma. */
export type Cuida = "calma" | "compania" | "forma" | "hambre";

export type EfectoMundo =
  /** Cambia la talla de quien lo lanza (domain/talla.ts); T82 (D107): a `altoM` exactos, el valor de su range. */
  | { readonly tipo: "talla"; readonly altoM?: number }
  /**
   * Marca a los seres de `que` a menos de `radioM` durante `segundos`, y dice cuántos y el más cercano. T82 (D107):
   * `filtro`, solo los de esas clases (`claseDe`: «personas», «animal:Pingüino», o «animales», todos los animales).
   */
  | { readonly tipo: "revelar"; readonly que: Revela; readonly radioM: number; readonly segundos: number; readonly filtro?: readonly string[] }
  /** Mide el aire donde está (la presión y el oxígeno a su altura, `aireA`). */
  | { readonly tipo: "medir"; readonly que: "aire" }
  /** Enseña el rumbo y la distancia a su misión durante `segundos`. */
  | { readonly tipo: "rumbo"; readonly segundos: number }
  /**
   * Cuida su cuerpo: una necesidad (crew-member: descanso, compañía, ejercicio; T82, el hambre: «Nutrir»). T82 (D107):
   * `ques`, todas las que llena a la vez, y `cantidad` (0–1), cuánto llena cada una (domain/ajustes.ts `cuidarCuerpo`).
   */
  | { readonly tipo: "cuidar"; readonly que: Cuida; readonly ques?: readonly Cuida[]; readonly cantidad?: number }
  /** Su cuerpo, durante `segundos`: anda (`paso`) o nada (`nado`) más deprisa. */
  | { readonly tipo: "cuerpo"; readonly paso?: number; readonly nado?: number; readonly segundos: number }
  /**
   * Un elemental (domain/elementales.ts): en cualquier sitio (D38). T82 (D107): `elementos`, los que lanza a la vez;
   * `intensidad`, su tamaño (×), y `alcanceM`, hasta dónde vuela (`escalarElemental`).
   */
  | { readonly tipo: "elemental"; readonly elemento: Elemento; readonly elementos?: readonly Elemento[]; readonly intensidad?: number; readonly alcanceM?: number }
  /** T45 (D35), T48 (D40): volar, sin cambio de gravedad: despegar, y otra vez, posarse (domain/vuelo.ts). */
  | { readonly tipo: "volar" }
  /** T44 (D7, D34): un insecto gigante toma la forma humana o la deshace; en quien ya es humana no cambia nada. */
  | { readonly tipo: "forma" }
  /**
   * T48 (D39, «Seis manos»): le salen `brazos` brazos de luz durante `segundos`, y con ellos hace varias cosas a la vez:
   * trepa a la vez con todas (hasta `trepaM` m en vez de 2,6, `trepaX` veces más deprisa) y, en el duelo, bloquean
   * solos mientras ella juega (EfectoDuelo «manos»).
   */
  | { readonly tipo: "manos"; readonly brazos: number; readonly trepaM: number; readonly trepaX: number; readonly segundos: number }
  /**
   * T105 (D137): de estado, respira el agua y aguanta la presión y el frío del fondo (domain/abismo.ts, los peligros
   * reales que contrarresta).
   */
  | { readonly tipo: "abismo" }
  /**
   * T105 (D137): de estado, luz que alumbra hasta `radioM` (la oscuridad del fondo). D10 (Berón 2026-12-15): sale de sus
   * ojos, dos conos hacia donde mira; `intensidad`, × la de los focos del submarino (1 = la misma; ajustes.ts).
   */
  | { readonly tipo: "luz"; readonly radioM: number; readonly intensidad?: number }
  /**
   * D10: de estado, ve por eco (ecolocalización, domain/eco.ts): pulsos que, al volver, encienden el fondo y los animales
   * a menos de `alcanceM` como puntos que se apagan; `intensidad`, × su brillo y lo que tardan en apagarse.
   */
  | { readonly tipo: "eco"; readonly alcanceM: number; readonly intensidad?: number };

/**
 * Lo que hace un hechizo en el duelo amistoso (duelo-amistoso/domain/duelo.ts `hechizo`): se lanza en cualquier
 * momento, también con un ataque en el aire; lo paga la energía mágica del grimorio, no la del duelo.
 */
export type EfectoDuelo =
  /** Ve venir sus ataques: los tres siguientes avisan con más tiempo (y el que carga ahora, también). */
  | "presagio"
  /** Los dos siguientes golpes que entren hacen mucho menos daño. */
  | "escudo"
  /** Esquiva sola el ataque que viene (o el siguiente), hacia el lado bueno. */
  | "esquiva"
  /** La calma: baja su excitación y su frustración. */
  | "calma"
  /** Sube el vínculo. */
  | "vinculo"
  /** Un juego mágico que caza (como una luz para un gatito): descarga su tensión y la excita. */
  | "descarga"
  /** Recupera tu energía del duelo. */
  | "aliento"
  /** T48 (D39): brazos de luz que bloquean solos los siguientes ataques y juegan a la vez (y ella acaricia o juega mientras). */
  | "manos";

/** Lo que dice cada efecto del duelo, para la pantalla y la tarjeta. */
export const EFECTO_DUELO_TEXTO: Readonly<Record<EfectoDuelo, string>> = {
  presagio: "ves venir sus ataques: avisan con más tiempo",
  escudo: "los próximos golpes apenas te hacen daño",
  esquiva: "esquivas sola su ataque",
  calma: "se calma: menos excitación y frustración",
  vinculo: "os une: sube el vínculo",
  descarga: "un juego de luz que caza: descarga su tensión",
  aliento: "recuperas energía",
  manos: "te salen cuatro brazos de luz: bloquean solos sus próximos ataques y juegan a la vez, mientras tú la acaricias o juegas",
};

// --- Los efectos en el mundo que duran (cuerpo, revelar, rumbo) -----------------------------------------------------

interface Activo {
  readonly id: string;
  readonly ef: EfectoMundo;
  queda: number;
}

/**
 * Los efectos que duran sobre quien los lanzó: su paso y su nado (el mayor de los activos: no se multiplican, para que
 * dos hechizos no la disparen), lo que revela y el rumbo. Relanzar uno lo renueva.
 */
export class EfectosActivos {
  private readonly activos: Activo[] = [];

  /** Empieza (o renueva) el efecto de un hechizo; los que no duran no se guardan. */
  poner(id: string, ef: EfectoMundo): void {
    const s = duracionDe(ef);
    if (!(s > 0)) return;
    const a = this.activos.find((x) => x.id === id);
    if (a) a.queda = s;
    else this.activos.push({ id, ef, queda: s });
  }

  tick(dt: number): void {
    if (!(dt > 0)) return;
    for (const a of this.activos) a.queda -= dt;
    for (let i = this.activos.length - 1; i >= 0; i--) if (this.activos[i]!.queda <= 1e-9) this.activos.splice(i, 1);
  }

  /** Lo que se multiplica su paso andando (1 sin hechizo). */
  get paso(): number {
    return Math.max(1, ...this.activos.map((a) => (a.ef.tipo === "cuerpo" ? (a.ef.paso ?? 1) : 1)));
  }

  /** Lo que se multiplica su nado (1 sin hechizo). */
  get nado(): number {
    return Math.max(1, ...this.activos.map((a) => (a.ef.tipo === "cuerpo" ? (a.ef.nado ?? 1) : 1)));
  }

  /** Lo que revela ahora (el de mayor alcance de cada clase; T82: de cada filtro). */
  get revela(): { readonly id: string; readonly que: Revela; readonly radioM: number; readonly filtro?: readonly string[] }[] {
    const out = new Map<string, { id: string; que: Revela; radioM: number; filtro?: readonly string[] }>();
    for (const a of this.activos) {
      if (a.ef.tipo !== "revelar") continue;
      const k = `${a.ef.que}|${a.ef.filtro?.join(",") ?? ""}`;
      const o = out.get(k);
      if (!o || a.ef.radioM > o.radioM) out.set(k, { id: a.id, que: a.ef.que, radioM: a.ef.radioM, ...(a.ef.filtro ? { filtro: a.ef.filtro } : {}) });
    }
    return [...out.values()];
  }

  /** T48: los brazos de luz de «Seis manos» si están (cuántos, hasta dónde trepa y cuánto más deprisa), y lo que les queda. */
  get manos(): { readonly id: string; readonly brazos: number; readonly trepaM: number; readonly trepaX: number; readonly queda: number } | undefined {
    for (const a of this.activos) if (a.ef.tipo === "manos") return { id: a.id, brazos: a.ef.brazos, trepaM: a.ef.trepaM, trepaX: a.ef.trepaX, queda: a.queda };
    return undefined;
  }

  /** ¿Enseña el rumbo a su misión? */
  get rumbo(): boolean {
    return this.activos.some((a) => a.ef.tipo === "rumbo");
  }

  /** Los activos y lo que les queda (s), para el mando o la esquina. */
  get lista(): { readonly id: string; readonly queda: number }[] {
    return this.activos.map((a) => ({ id: a.id, queda: a.queda }));
  }
}

/** Lo que dura un efecto en el mundo (0: es de un momento). */
export function duracionDe(ef: EfectoMundo): number {
  return ef.tipo === "revelar" || ef.tipo === "rumbo" || ef.tipo === "cuerpo" || ef.tipo === "manos" ? ef.segundos : 0;
}

/** Un ser que se puede revelar: dónde está, su nombre y si es persona (integrante, humano o insecto) o animal. */
export interface Ser {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly nombre: string;
  readonly clase: "persona" | "animal";
  /** T82: su especie (un animal), para el botón de Rastrear; sin ella, su nombre. */
  readonly especie?: string;
}

/** T82 (D107): la clase de un ser para el filtro de Rastrear: «personas», o «animal:» y su especie. */
export const claseDe = (s: Ser): string => (s.clase === "persona" ? "personas" : `animal:${s.especie ?? s.nombre}`);

/**
 * Los seres de `que` a menos de `radioM` de `p` (en 3D), del más cercano al más lejano, con su distancia. T82: con
 * `filtro`, solo los de esas clases (`claseDe`; «animales», todos los animales).
 */
export function revelados<S extends Ser>(seres: readonly S[], p: { x: number; y: number; z: number }, que: Revela, radioM: number, filtro?: readonly string[]): (S & { readonly d: number })[] {
  return seres
    .filter((s) => que === "seres" || (que === "personas") === (s.clase === "persona"))
    .filter((s) => !filtro || filtro.includes(claseDe(s)) || (s.clase === "animal" && filtro.includes("animales")))
    .map((s) => ({ ...s, d: Math.hypot(s.x - p.x, s.y - p.y, s.z - p.z) }))
    .filter((s) => s.d <= radioM)
    .sort((a, b) => a.d - b.d);
}

// --- Medir el aire (Aire de las cumbres): REAL ------------------------------------------------------------------------

/**
 * El aire a `alturaM` sobre el mar: la presión (kPa) y el oxígeno que se respira, como si al nivel del mar fuera
 * este tanto por ciento (la fracción de O₂ no cambia, 20,95 %; baja la presión). REAL: la atmósfera estándar de EE. UU.
 * de 1976 en la troposfera (hasta 11 km): p = 101,325 · (1 − 2,25577·10⁻⁵ · h)^5,25588 kPa.
 */
export const AIRE_FUENTE = "U.S. Standard Atmosphere 1976 (NOAA/NASA/USAF), troposfera; O₂ 20,95 % del aire seco";
export function aireA(alturaM: number): { readonly kPa: number; readonly oxigenoComoMar: number } {
  const h = Math.min(11000, Math.max(-400, alturaM));
  const kPa = 101.325 * (1 - 2.25577e-5 * h) ** 5.25588;
  return { kPa, oxigenoComoMar: 20.95 * (kPa / 101.325) };
}
