import type * as THREE from "three";
import type { Walker } from "./adapters/input/walker";
import { compuerta, type CompuertaS2, type DestinoCompuerta } from "@modules/aerial-sanctuary/data/compuertas";
import type { Procedure } from "@modules/sanctuary-one/data/retos";
import type { PadSetup } from "./ui/game-pad";

/**
 * EL ANFITRIÓN DE LAS COMPUERTAS (D124, T96; docs/design/santuario2.md «Las compuertas»): una compuerta de la nave lleva
 * directo a otra escena, sin túnel. La escena es un trozo aparte (`import()`, como los microcosmos: src/micro-host.ts),
 * se carga al cruzar y se suelta al volver; mientras está abierta, el bucle del santuario le da el fotograma (`frame`)
 * y no dibuja nada suyo. Una sola abierta a la vez.
 *
 * Para añadir un destino (T97, la planta nuclear): su fila en data/compuertas.ts y aquí su `import()` en
 * `ESCENAS_COMPUERTA`; su módulo exporta `crearEscena(host: CompuertaEscenaHost, c: CompuertaS2): EscenaCompuerta`.
 * En la nave, quien la cruza llama a `compuertaHost.enter(id)`; al volver se llama a `back`.
 */

/** Lo que la nave le da a la escena. */
export interface CompuertaEscenaHost {
  readonly root: HTMLElement;
  readonly renderer: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  readonly walker: Walker;
  /** Vuelve a la nave por la misma compuerta. */
  exit(): void;
  openSettings(): void;
  /** T97: the ship's board clock, hours (0–24 and on), for who is at work there. */
  hora(): number;
  /**
   * T97: a machine's challenge on the ship's sheet (the same as the plant of self-sufficiency's): `beat(index, part)` at
   * each step answered right (to act it out), `done(ok, texto)` when it closes, with what she won.
   */
  reto(q: Procedure, beat: (index: number, part: number) => void, done: (ok: boolean, texto: string) => void): void;
  /** T105 (D137): she went through swimming (with «Abismo» and «Luz» on), not in the submarine. */
  readonly aNado?: boolean;
  /** T108 (D138): the place she was going to from the ship's Mapa (a room of the plant, a place of the trench floor). */
  readonly destino?: string;
  /** T105: her state spells on now (id and name), for the scene's corner. */
  hechizosActivos?(): readonly { readonly id: string; readonly nombre: string }[];
  /**
   * T117 (D154: «el fondo marino es igual a cualquier otro entorno»): lo que el mando de la nave comparte con la escena
   * (los hechizos, Misiones, el Mapa, Ajustes); la escena lo junta con lo suyo (application/nado-fondo.ts `mandoDeEscena`).
   */
  mando?(): PadSetup;
}

/** Una escena tras una compuerta. */
export interface EscenaCompuerta {
  readonly scene: THREE.Scene;
  frame(dt: number): void;
  dispose(): void;
  /** T117 (D154): el Mapa lleva a un sitio de la escena (su id sin el prefijo); false si no lo tiene. */
  ir?(sitio: string): boolean;
  /** Para las pruebas en vivo. */
  readonly debug?: unknown;
}

export interface ModuloEscena {
  crearEscena(host: CompuertaEscenaHost, c: CompuertaS2): EscenaCompuerta;
}

/** Un `import()` por destino: el trozo se descarga solo al cruzar. */
export const ESCENAS_COMPUERTA: Partial<Record<DestinoCompuerta, () => Promise<ModuloEscena>>> = {
  "fondo-hadal": () => import("./fondo-hadal"),
  "planta-nuclear": () => import("./planta-nuclear"),
};

export interface CompuertaHostSetup extends Omit<CompuertaEscenaHost, "exit" | "aNado" | "destino"> {
  /** Con la escena recién abierta (o undefined al salir): la nave oculta su HUD. */
  changed?(e: EscenaCompuerta | undefined): void;
  /** De vuelta en la nave por la compuerta `c` (T105: `aNado`, nadando, sin el submarino). */
  back(c: CompuertaS2, aNado: boolean): void;
}

export class CompuertaHost {
  private open?: { readonly c: CompuertaS2; readonly e: EscenaCompuerta; readonly aNado: boolean };

  constructor(private readonly setup: CompuertaHostSetup) {}

  get current(): EscenaCompuerta | undefined {
    return this.open?.e;
  }

  /** T117: el id de la compuerta cuya escena está abierta. */
  get gate(): string | undefined {
    return this.open?.c.id;
  }

  /** Empieza a descargar la escena de la compuerta `id` (mientras pasa la esclusa). */
  load(id: string): Promise<ModuloEscena> | undefined {
    const c = compuerta(id);
    return c ? ESCENAS_COMPUERTA[c.destino]?.() : undefined;
  }

  /** Cruza la compuerta `id`: abre su escena (T105: `aNado`, nadando en vez de en el submarino). */
  async enter(id: string, o: { readonly aNado?: boolean; readonly destino?: string } = {}): Promise<boolean> {
    const c = compuerta(id);
    const m = c && (await this.load(id));
    if (!c || !m) return false;
    this.open?.e.dispose();
    const s = this.setup;
    s.camera.up.set(0, 1, 0);
    const e = m.crearEscena({ root: s.root, renderer: s.renderer, camera: s.camera, walker: s.walker, openSettings: () => s.openSettings(), hora: () => s.hora(), reto: (q, beat, done) => s.reto(q, beat, done), exit: () => this.leave(), aNado: !!o.aNado, ...(o.destino ? { destino: o.destino } : {}), hechizosActivos: () => s.hechizosActivos?.() ?? [], ...(s.mando ? { mando: () => s.mando!() } : {}) }, c);
    this.open = { c, e, aNado: !!o.aNado };
    s.changed?.(e);
    return true;
  }

  /** Vuelve por la misma compuerta: la escena se suelta entera. */
  leave(): void {
    const o = this.open;
    if (!o) return;
    o.e.dispose();
    this.open = undefined;
    this.setup.changed?.(undefined);
    this.setup.back(o.c, o.aNado);
  }

  /** Un fotograma dentro; false si no hay ninguna abierta. */
  frame(dt: number): boolean {
    const o = this.open;
    if (!o) return false;
    o.e.frame(dt);
    if (this.open === o) this.setup.renderer.render(o.e.scene, this.setup.camera);
    return true;
  }
}
