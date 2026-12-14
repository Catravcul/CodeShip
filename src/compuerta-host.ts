import type * as THREE from "three";
import type { Walker } from "./adapters/input/walker";
import { compuerta, type CompuertaS2, type DestinoCompuerta } from "@modules/aerial-sanctuary/data/compuertas";
import type { Procedure } from "@modules/sanctuary-one/data/retos";
import type { Marchas, MedioMarcha } from "@modules/aerial-sanctuary/domain/gears";
import type { PadSetup } from "./ui/game-pad";
import { gearMoves } from "./ui/gear-pad";

/**
 * EL ANFITRIÓN DE LAS COMPUERTAS (D124, T96; docs/design/santuario2.md «Las compuertas»): una compuerta de la nave lleva
 * directo a otra escena, sin túnel. La escena es un trozo aparte (`import()`, como los microcosmos: src/micro-host.ts),
 * se carga al cruzar y se suelta al volver; mientras está abierta, el bucle del santuario le da el fotograma (`frame`)
 * y no dibuja nada suyo. Una sola abierta a la vez.
 *
 * Para añadir un destino (T97, la planta nuclear): su fila en data/compuertas.ts y aquí su `import()` en
 * `ESCENAS_COMPUERTA`; su módulo exporta `crearEscena(host: CompuertaEscenaHost, c: CompuertaS2): EscenaCompuerta`.
 * En la nave, quien la cruza llama a `compuertaHost.enter(id)`; al volver se llama a `back`.
 *
 * EL MANDO ENTERO (T119, D157; Berón 2026-12-14: «he entrado en la planta nuclear por el mapa primero y luego he salido y
 * entrado por la compuerta y parece que he perdido todos los botones solo dejando los joysticks… se puso en 3ra persona y
 * creo que desapareció la opción de cambio de vista»): la escena no toma el mando por su cuenta; lo pide al anfitrión
 * (`host.mando(quien, propio)`), que le pone lo común de toda escena tras compuerta (Acercar/Alejar, Ajustes, Vista con
 * el cambio 1.ª/3.ª persona de la nave, las marchas L/R con las de la nave) y lo suelta al salir. La vista es la de la
 * nave (`terceraPersona`, primera por defecto) y la nave, al abrirse la escena, cierra lo suyo que tapa el mando
 * (`changed`: la tarjeta de la máquina, el Mapa, el viaje). Prueba: src/compuerta-host.test.ts.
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
   * T119 (D157): the pad, with what every scene behind a gate has (zoom, Ajustes, Vista, the gears L/R) and the scene's
   * own (`propio`: its list on «+», its Mapa on «−», its moves); released by the host when she leaves.
   */
  mando(quien: unknown, propio: MandoEscena): void;
  /** T119 (D157): the ship's view: true in third person (first by default); Vista changes it. */
  terceraPersona(): boolean;
  /** T119: her pace in `m` now: ×1 walking (or swimming), more in the gears above (domain/gears.ts Marchas). */
  ritmo(m: MedioMarcha): number;
}

/** T119: what a scene puts on the pad itself: its list on «+» and its Mapa on «−» always, its moves, its medium. */
export interface MandoEscena extends Pick<PadSetup, "moves" | "paused" | "grimorio"> {
  readonly plus: NonNullable<PadSetup["plus"]>;
  areas(): void;
  /** Where she moves there (the gears' medium): on foot in the plant, in the water on the trench floor. */
  readonly medio: MedioMarcha;
}

/** T119: the ship's one pad (ui/game-pad.ts GamePad), a double in the tests. */
export interface PadPort {
  use(root: HTMLElement, who: unknown, s: PadSetup): unknown;
  release(who: unknown): void;
}

/** T119: a run on foot is a sprint (6,5 m/s, domain/effort.ts) against a walk of ~1,4 m/s: ×4,6 her pace, × the gear. */
export const CORRER_X = 6.5 / 1.4;

/** Una escena tras una compuerta. */
export interface EscenaCompuerta {
  readonly scene: THREE.Scene;
  frame(dt: number): void;
  dispose(): void;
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

export interface CompuertaHostSetup extends Omit<CompuertaEscenaHost, "exit" | "aNado" | "destino" | "mando" | "ritmo"> {
  /** T119: the ship's pad. */
  readonly pad: PadPort;
  /** T119: the ship's Vista (1.ª ↔ 3.ª persona). */
  cambiarVista(): void;
  /** T119: the ship's gears (the same she had on board: they go on with her). */
  readonly marchas: Marchas;
  /** The scenes' modules (`ESCENAS_COMPUERTA`; doubles in the tests). */
  readonly escenas?: Partial<Record<DestinoCompuerta, () => Promise<ModuloEscena>>>;
  /** Con la escena recién abierta (o undefined al salir): la nave oculta su HUD. */
  changed?(e: EscenaCompuerta | undefined): void;
  /** De vuelta en la nave por la compuerta `c` (T105: `aNado`, nadando, sin el submarino). */
  back(c: CompuertaS2, aNado: boolean): void;
}

export class CompuertaHost {
  private open?: { readonly c: CompuertaS2; readonly e: EscenaCompuerta; readonly aNado: boolean };
  /** T119: who has the pad now (a scene behind a gate), and its own part. */
  private conMando?: { readonly quien: unknown; readonly propio: MandoEscena };

  constructor(private readonly setup: CompuertaHostSetup) {}

  get current(): EscenaCompuerta | undefined {
    return this.open?.e;
  }

  /** Empieza a descargar la escena de la compuerta `id` (mientras pasa la esclusa). */
  load(id: string): Promise<ModuloEscena> | undefined {
    const c = compuerta(id);
    return c ? (this.setup.escenas ?? ESCENAS_COMPUERTA)[c.destino]?.() : undefined;
  }

  /** Cruza la compuerta `id`: abre su escena (T105: `aNado`, nadando en vez de en el submarino). */
  async enter(id: string, o: { readonly aNado?: boolean; readonly destino?: string } = {}): Promise<boolean> {
    const c = compuerta(id);
    const m = c && (await this.load(id));
    if (!c || !m) return false;
    this.cerrarAbierta();
    const s = this.setup;
    s.camera.up.set(0, 1, 0);
    const e = m.crearEscena({ root: s.root, renderer: s.renderer, camera: s.camera, walker: s.walker, openSettings: () => s.openSettings(), hora: () => s.hora(), reto: (q, beat, done) => s.reto(q, beat, done), exit: () => this.leave(), aNado: !!o.aNado, ...(o.destino ? { destino: o.destino } : {}), hechizosActivos: () => s.hechizosActivos?.() ?? [], mando: (quien, propio) => this.mando(quien, propio), terceraPersona: () => s.terceraPersona(), ritmo: (md) => this.ritmo(md) }, c);
    this.open = { c, e, aNado: !!o.aNado };
    s.changed?.(e);
    return true;
  }

  /** Vuelve por la misma compuerta: la escena se suelta entera. */
  leave(): void {
    const o = this.open;
    if (!o) return;
    this.cerrarAbierta();
    this.open = undefined;
    this.setup.changed?.(undefined);
    this.setup.back(o.c, o.aNado);
  }

  /** The open scene let go, and the pad with it (whatever the scene's own dispose did). */
  private cerrarAbierta(): void {
    this.open?.e.dispose();
    if (this.conMando) this.setup.pad.release(this.conMando.quien);
    this.conMando = undefined;
  }

  /** T119 (D157): the pad for the scene: the common part and its own; again after each gear (its tag over the stick). */
  private mando(quien: unknown, propio: MandoEscena): void {
    const s = this.setup;
    this.conMando = { quien, propio };
    s.pad.use(s.root, quien, {
      zoom: (dir) => s.walker.holdZoom(dir),
      home: () => s.openSettings(),
      view: () => s.cambiarVista(),
      ...propio,
      moves: [...(propio.moves ?? []), ...gearMoves((dir) => this.marcha(dir))],
    });
    s.walker.moveTag(s.marchas.etiqueta(propio.medio));
  }

  private marcha(dir: 1 | -1): void {
    const m = this.conMando;
    if (!m || !this.setup.marchas.shift(m.propio.medio, dir)) return;
    this.setup.walker.moveTag(this.setup.marchas.etiqueta(m.propio.medio));
  }

  private ritmo(m: MedioMarcha): number {
    const g = this.setup.marchas;
    return g.corre(m) ? CORRER_X * g.gear(m) : 1;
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
