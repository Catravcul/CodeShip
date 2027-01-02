import type * as THREE from "three";
import type { AcademiaMicro, MicroHost as MicroScene } from "./microcosmos-academia";
import type { Reward } from "@modules/sanctuary-one/data/retos";

/**
 * The microcosms' host, shared by the sanctuaries that have the great tank (docs/design/microcosmos.md): sanctuary 1
 * and sanctuary 3, whose hall holds sanctuary 1's floors as they are (Berón 2026-12-07: «He visto la lista de
 * microcosmos en la piscina y creo que ninguna ha funcionado»: only sanctuary 1 could go in). The microcosm is a chunk
 * of its own (src/microcosmos-academia.ts), loaded on the way in and let go on the way out; one is open at a time.
 * While it is open the sanctuary's loop gives it the frame (`frame`) and draws nothing of its own.
 */
export interface MicroHostSetup {
  readonly root: HTMLElement;
  readonly renderer: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  readonly walker: MicroScene["walker"];
  readonly duel: MicroScene["duel"];
  readonly sheet: MicroScene["sheet"];
  /** Her reward for a challenge inside (her needs in the sanctuary); the message to show. */
  reward(r: Reward): string;
  /** The settings (the pad's home button). */
  openSettings(): void;
  /** Berón 2026-12-16 («los controles son globales»): her grimorio inside too, the sanctuary's own. */
  readonly grimorio?: MicroScene["grimorio"];
  /** Called with the microcosm just opened (or undefined once she is out): the sanctuary hides its HUD and waits. */
  changed?(m: AcademiaMicro | undefined): void;
  /** She is back, through its portal: which one she left and whether she lived its story to the end. */
  back(left: { readonly id: string; readonly nombre: string; readonly terminada: boolean }): void;
}

type Chunk = typeof import("./microcosmos-academia");

export class MicroHost {
  private open?: AcademiaMicro;
  private chunk?: Promise<Chunk>;

  constructor(private readonly setup: MicroHostSetup) {}

  /** The microcosm open now. */
  get current(): AcademiaMicro | undefined {
    return this.open;
  }

  /** Starts downloading the chunk (while she goes into the tank: the entry takes ~9 s). */
  load(): Promise<Chunk> {
    return (this.chunk ??= import("./microcosmos-academia"));
  }

  /** Into the microcosm `id` (data/microcosmos.ts MICROS); from it, into another (Plato's mind: the Republic). */
  async enter(id: string): Promise<void> {
    const m = await this.load();
    const datos = m.MICROS[id];
    if (!datos) return;
    this.open?.dispose();
    const s = this.setup;
    // A sanctuary that walks on walls (sanctuary 3's gravity control) may have tilted the camera.
    s.camera.up.set(0, 1, 0);
    this.open = new m.AcademiaMicro(
      {
        root: s.root,
        renderer: s.renderer,
        camera: s.camera,
        walker: s.walker,
        duel: s.duel,
        sheet: s.sheet,
        reward: (r) => s.reward(r),
        exit: () => this.leave(),
        openSettings: () => s.openSettings(),
        ...(s.grimorio ? { grimorio: s.grimorio } : {}),
        enter: (next) => void this.enter(next),
      },
      datos,
    );
    s.changed?.(this.open);
  }

  /** Out (its portal, or the test hook): it is let go entirely and the sanctuary is told where she was. */
  leave(): void {
    const m = this.open;
    if (!m) return;
    const left = { id: m.datos.id, nombre: m.datos.nombre, terminada: m.terminada };
    m.dispose();
    this.open = undefined;
    this.setup.changed?.(undefined);
    this.setup.back(left);
  }

  /**
   * One frame inside: it moves and is drawn; false when none is open (the sanctuary's own frame goes on). Its portal
   * may take her out during its frame: then nothing of it is drawn (Berón 2026-11-28: «se queda colgado»).
   */
  frame(dt: number): boolean {
    const m = this.open;
    if (!m) return false;
    m.frame(dt);
    if (this.open === m) this.setup.renderer.render(m.scene, this.setup.camera);
    return true;
  }
}
