import { FreeWalk } from "./free-walk";
import { Marchas } from "../domain/gears";
import type { Body, WalkWorld } from "../domain/walk";
import { ACCELERATE_X } from "@modules/sanctuary-one/domain/effort";
import { LIMITES_FONDO } from "../data/limites-fondo";
import { dentroDelTope, empujeBorde, radioTope, techoTope, type LimiteNatural } from "../domain/limites-fondo";

/**
 * NADAR EN EL FONDO DE LA FOSA COMO EN LA NAVE (T117, D154; Berón 2026-12-14: «he entrado en el fondo marino y me ha
 * parecido que la movilidad era reducida… se supone que el fondo marino es igual a cualquier otro entorno»). A nado, el
 * fondo usa **la misma física de nado** que la nave del 2 (application/free-walk.ts: «Moverse» la lleva hacia donde mira,
 * mirar arriba o abajo la sube o la baja; L y R, las marchas del agua: nadar, crol, x3…; domain/gears.ts `Marchas`) y,
 * además, A sube y X baja en vertical, a su paso de ahora. El agua es una sola columna, del sedimento al techo de la
 * escena; el sedimento y las paredes (la altura de la fosa, `suelo`) la paran por abajo.
 *
 * Los bordes (Berón 2026-12-16 13:31: «rompe el diseño, se ve irreal… fenómenos naturales exagerados para que hagan de
 * verdaderos limitantes»): ya no hay rectángulo ni techo seco. La corriente de los torbellinos (de lado) y la gran ola
 * interna (arriba) la empujan de vuelta, más cuanto más entra (domain/limites-fondo.ts, data/limites-fondo.ts); el
 * tope, por si acaso, queda donde ninguna marcha llega.
 */

/** El nado en la nave (src/aerial-sanctuary.ts `SWIM_MS`): 0,9 m/s, un nadador tranquilo (real, effort.ts). */
export const NADO_FONDO_MS = 0.9;
/** El tope de arriba (m sobre el datum del fondo): donde la gran ola interna vale más que cualquier marcha. */
export const TECHO_FONDO_M = techoTope(LIMITES_FONDO);
/** Lo que su cuerpo deja entre los pies y el sedimento, m. */
export const SOBRE_SUELO_M = 0.4;

/** El agua del fondo: una sola columna, del sedimento (bajo el datum, por las hondonadas) al tope. */
export function mundoFondo(L: LimiteNatural = LIMITES_FONDO): WalkWorld {
  const R = radioTope(L) + 50;
  return {
    floors: [],
    solids: [],
    waters: [{ id: "fosa-agua", x0: L.centro.x - R, x1: L.centro.x + R, z0: L.centro.z - R, z1: L.centro.z + R, yBottom: -20, yTop: techoTope(L) + 2, area: "fondo", open: true }],
  };
}

export interface MandoNado {
  /** «Moverse»: adelante (+) y a la derecha (+), −1..1. */
  readonly forward: number;
  readonly right: number;
  /** Hacia donde mira la cámara (rumbo y cabeceo), como en la nave. */
  readonly yaw: number;
  readonly pitch: number;
  /** A (+1) sube, X (−1) baja, 0 nada. */
  readonly sube: number;
}

export class NadoFondo {
  private readonly walk: FreeWalk;
  body: Body;

  constructor(
    /** La altura del sedimento o la pared en (x, z) (src/fondo-hadal.ts `alturaFosa`). */
    private readonly suelo: (x: number, z: number) => number,
    x: number,
    y: number,
    z: number,
    yaw = 0,
    /** Las marchas (T119: las de la nave, que L y R del mando cambian también tras la compuerta). */
    readonly marchas = new Marchas(),
    /** Los bordes naturales del sitio (los torbellinos y la gran ola). */
    readonly limite: LimiteNatural = LIMITES_FONDO,
  ) {
    const w = mundoFondo(limite);
    this.walk = new FreeWalk(() => w, { walk: NADO_FONDO_MS, swim: NADO_FONDO_MS }, yaw);
    this.body = this.dentro({ x, y, z, motion: "agua", area: "fondo" });
  }

  /** Su velocidad de nado ahora, m/s (la marcha y el crol, como en la nave). */
  get velocidad(): number {
    return NADO_FONDO_MS * (this.marchas.corre("agua") ? ACCELERATE_X : 1) * this.marchas.gear("agua");
  }

  /** Lo que dice sobre el joystick («nadar», «crol», «x3»…). */
  get etiqueta(): string {
    return this.marchas.etiqueta("agua");
  }

  /** Una marcha más (+1) o menos (−1); true si cambió. */
  marcha(dir: 1 | -1): boolean {
    if (!this.marchas.shift("agua", dir)) return false;
    this.walk.swimGear = this.marchas.gear("agua");
    return true;
  }

  /**
   * Un paso: el joystick (la física de nado de la nave), A/X en vertical y la corriente de los bordes, que la devuelve;
   * nunca bajo el sedimento.
   */
  paso(dt: number, m: MandoNado): Body {
    if (!(dt > 0)) return this.body;
    this.walk.swimGear = this.marchas.gear("agua");
    let b = this.walk.move(dt, this.body, { forward: m.forward, right: m.right, yaw: m.yaw, pitch: m.pitch, run: this.marchas.corre("agua") });
    if (m.sube) b = { ...b, y: b.y + Math.sign(m.sube) * this.velocidad * dt };
    const e = empujeBorde(this.limite, b.x, b.y, b.z);
    b = { ...b, x: b.x + e.x * dt, y: b.y + e.y * dt, z: b.z + e.z * dt };
    this.body = this.dentro(b);
    return this.body;
  }

  /** La pone en (x, y, z) (el Mapa, las pruebas). */
  poner(x: number, y: number, z: number): Body {
    this.body = this.dentro({ ...this.body, x, y, z });
    return this.body;
  }

  /** El rumbo de su cuerpo (hacia donde nada). */
  get rumbo(): number {
    return this.walk.facing;
  }

  private dentro(b: Body): Body {
    const q = dentroDelTope(this.limite, b.x, b.y, b.z);
    const y = Math.max(this.suelo(q.x, q.z) + SOBRE_SUELO_M, q.y);
    return { ...b, x: q.x, y, z: q.z, motion: "agua" };
  }
}

/**
 * EL MANDO DE UN ENTORNO (T117, D154): lo que la nave comparte con toda escena tras una compuerta (los hechizos, Misiones
 * en «+», el Mapa en «−», Ajustes en Inicio) y lo de la escena (sus botones de moverse, el zoom, la Vista). Lo de la
 * escena gana; lo compartido no se pierde. Estructural: vale para el `PadSetup` del mando (ui/game-pad.ts).
 */
export interface MandoEntorno {
  readonly grimorio?: unknown;
  readonly plus?: unknown;
  areas?(): void;
  home?(): void;
  view?(): void;
  zoom?(dir: -1 | 0 | 1): void;
  readonly moves?: readonly { readonly letter: string }[];
}
export function mandoDeEscena<T extends MandoEntorno>(nave: T | undefined, propio: T): T {
  const comun: MandoEntorno = nave ? { ...(nave.grimorio ? { grimorio: nave.grimorio } : {}), ...(nave.plus ? { plus: nave.plus } : {}), ...(nave.areas ? { areas: nave.areas } : {}), ...(nave.home ? { home: nave.home } : {}) } : {};
  return { ...comun, ...propio } as T;
}
/** Los botones que tiene un mando: los generales y las letras de sus movimientos. */
export function botonesDe(m: MandoEntorno): string[] {
  const out: string[] = [];
  if (m.grimorio) out.push("hechizos");
  if (m.plus) out.push("+");
  if (m.areas) out.push("-");
  if (m.view) out.push("vista");
  if (m.home) out.push("inicio");
  if (m.zoom) out.push("zoom");
  for (const x of m.moves ?? []) out.push(x.letter);
  return out;
}
/** Las letras del nado en el fondo: A sube, X baja, L y R las marchas (como en la nave: A, X, L, R). */
export const LETRAS_NADO_FONDO = ["A", "X", "L", "R"] as const;
