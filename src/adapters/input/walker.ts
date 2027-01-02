import { VirtualStick, curve } from "./stick";
import { CamaraLibre } from "./camara-libre";
import { addZoomButtons, cameraStep } from "./camera-stick";
import { AYUDA_SEGUIR, PALABRA_SEGUIR } from "@modules/tasks/application/seguir";

/**
 * The on-screen controls of a first- or third-person area. The look stick («Mirar») turns her: left, right, up or down,
 * with «+» and «−» beside it to zoom. In third person a finger dragged on the free part of the screen turns the camera
 * round her and two zoom (`libre`; reglas.md §5.7, camara-libre.ts). Only an area with gravity or water
 * (core/realism.ts `moveJoystick`: sanctuary 3) also gets the stick that moves her (left) and WASD; in zero g she
 * moves by herself (arrows, routes, «Ir», taps). Arrow keys and Q/E look around.
 */
export class Walker {
  private readonly keys = new Set<string>();
  private readonly moveStick: VirtualStick | undefined;
  private zoomDir: -1 | 0 | 1 = 0;
  /** The camera the zoom buttons act on (its `zoom`, 1 = the area's own view). */
  camera?: { zoom: number; updateProjectionMatrix(): void };
  private readonly lookStick: VirtualStick;
  enabled = false;
  private readonly dedo = new CamaraLibre();
  /** When a third-person view last asked for the free camera: only then the scene's fingers are its own, ms. */
  private pedida = -Infinity;
  /** Whether the arrow keys look around (off in zero g, where they hop: arrow-pad.ts). */
  arrowsLook = true;

  /** Stick classes and label can change so another mode (the EVA) gets its own pair. */
  constructor(
    root: HTMLElement,
    sticks = { move: "walk-stick", look: "look-stick", moveLabel: "Caminar" },
    /** An area with gravity or water (core/realism.ts `moveJoystick`): only then a stick moves her. */
    private readonly moves = false,
  ) {
    window.addEventListener("keydown", (e) => this.enabled && this.keys.add(e.code));
    window.addEventListener("keyup", (e) => this.keys.delete(e.code));
    window.addEventListener("blur", () => this.keys.clear());
    this.moveStick = moves ? new VirtualStick(root, sticks.move, sticks.moveLabel) : undefined;
    this.lookStick = new VirtualStick(root, sticks.look, "Mirar");
    addZoomButtons(this.lookStick.el, (dir) => (this.zoomDir = dir));
    this.escena(root);
  }

  /** The fingers on the scene itself (its canvas, the free part of the screen), while a third-person view is on. */
  private escena(root: HTMLElement): void {
    root.addEventListener("pointerdown", (e) => {
      const t = e.target as HTMLElement;
      if (this.enabled && this.mirando && t.tagName === "CANVAS" && t.parentElement === root) this.dedo.baja(e.pointerId, e.clientX, e.clientY);
    });
    window.addEventListener("pointermove", (e) => {
      const k = this.dedo.mueve(e.pointerId, e.clientX, e.clientY);
      if (k !== 1) this.acerca(k);
    });
    const alza = (e: PointerEvent) => {
      if (!this.dedo.sube(e.pointerId)) return;
      // The click that ends a drag is not a tap on what is under it.
      const para = (c: MouseEvent) => c.stopPropagation();
      window.addEventListener("click", para, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", para, true), 60);
    };
    window.addEventListener("pointerup", alza);
    window.addEventListener("pointercancel", alza);
    window.addEventListener("blur", () => this.dedo.suelta());
  }

  private get mirando(): boolean {
    return performance.now() - this.pedida < 1000;
  }

  private acerca(k: number): void {
    const cam = this.camera;
    if (!cam) return;
    cam.zoom = Math.max(0.6, Math.min(3, cam.zoom * k));
    cam.updateProjectionMatrix();
  }

  /**
   * Third person only, once a frame: what the finger on the scene adds to her look (`pitch`, kept with it within
   * `min`–`max`) to place the camera round her. Her own look and her way do not change; walking brings it back behind,
   * and so does going by herself (`va`: a hop in 0 g, a route), which the stick does not say.
   */
  libre(dt: number, pitch = 0, min = -1.2, max = 1.2, va = false): { yaw: number; pitch: number } {
    if (!this.mirando) this.dedo.suelta();
    this.pedida = performance.now();
    const m = this.move();
    return this.dedo.giro(dt, va || m.forward !== 0 || m.right !== 0, pitch, min, max);
  }

  /** A short word over the moving stick (VirtualStick.tag: the flying gear), or none. */
  moveTag(text: string | undefined): void {
    this.moveStick?.tag(text);
  }

  /**
   * O16: while she follows someone (tasks/application/seguir.ts `Seguimiento`): the moving stick says so in its middle,
   * in another colour, until she moves it (every scene that follows calls this each frame with `activo`).
   */
  sigue(activo: boolean): void {
    this.moveStick?.sigue(activo ? PALABRA_SEGUIR : undefined, AYUDA_SEGUIR);
  }

  /** Hold the zoom from another control (the Switch pad's D-pad ↑ / ↓): +1 closer, −1 further, 0 let go. */
  holdZoom(dir: -1 | 0 | 1): void {
    this.zoomDir = dir;
  }

  /** Movement intent: forward (+) / right (+), each −1..1. */
  move(): { forward: number; right: number } {
    if (!this.moves || !this.moveStick) return { forward: 0, right: 0 };
    const k = (c: string) => (this.keys.has(c) ? 1 : 0);
    const s = this.moveStick.value;
    return {
      forward: Math.max(-1, Math.min(1, k("KeyW") - k("KeyS") - s.y)),
      right: Math.max(-1, Math.min(1, k("KeyD") - k("KeyA") + s.x)),
    };
  }

  /** Look change since last call, radians (yaw: + turns left; pitch: + looks up). */
  look(dt: number): { yaw: number; pitch: number } {
    const k = (c: string) => (this.keys.has(c) ? 1 : 0);
    const s = this.lookStick.value;
    const ar = (c: string) => (this.arrowsLook ? k(c) : 0);
    if (this.zoomDir) this.acerca(cameraStep({ x: 0, y: 0 }, this.zoomDir, dt).zoom ** -1);
    return {
      yaw: (ar("ArrowLeft") - ar("ArrowRight") + k("KeyQ") - k("KeyE") - curve(s.x)) * 2.0 * dt,
      pitch: (ar("ArrowUp") - ar("ArrowDown") - curve(s.y)) * 1.4 * dt,
    };
  }
}
