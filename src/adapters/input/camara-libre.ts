/**
 * The free camera of the third person (Berón, 2026-12-26: «en tercera persona la cámara se movería sin mando, sobre el
 * espacio libre de la pantalla»): a finger dragged on the scene turns the camera round her, two bring it closer or
 * further, and she keeps facing where her stick says. The sticks direct her; this only looks. Pure: `Walker` feeds it.
 */

/** A drag this many px across turns the camera half a turn: about a phone's width. */
export const MEDIA_VUELTA_PX = 390;
/** How fast the camera goes back behind her once she walks and no finger holds it, per second. */
export const VUELVE_S = 2.5;
const RAD_PX = Math.PI / MEDIA_VUELTA_PX;
/** Under this many px it is still a tap (a machine, an animal). */
export const TOQUE_PX = 10;

const vuelta = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

export class CamaraLibre {
  private readonly dedos = new Map<number, { x: number; y: number; x0: number; y0: number }>();
  private movido = false;
  private yaw = 0;
  private pitch = 0;

  /** A finger (or the mouse) on the scene now. */
  get cogida(): boolean {
    return this.dedos.size > 0;
  }

  baja(id: number, x: number, y: number): void {
    if (this.dedos.size === 0) this.movido = false;
    this.dedos.set(id, { x, y, x0: x, y0: y });
    if (this.dedos.size > 1) this.movido = true;
  }

  /** The finger moved. Two of them give back how much closer (>1) or further the pinch asks for. */
  mueve(id: number, x: number, y: number): number {
    const d = this.dedos.get(id);
    if (!d) return 1;
    const antes = this.abiertos();
    const [dx, dy] = [x - d.x, y - d.y];
    d.x = x;
    d.y = y;
    if (this.dedos.size > 1) {
      const ahora = this.abiertos();
      return antes > 0 && ahora > 0 ? ahora / antes : 1;
    }
    if (!this.movido && Math.hypot(x - d.x0, y - d.y0) >= TOQUE_PX) this.movido = true;
    // As the look stick: to the right looks right, up looks up.
    if (this.movido) {
      this.yaw = vuelta(this.yaw - dx * RAD_PX);
      this.pitch -= dy * RAD_PX;
    }
    return 1;
  }

  /** The finger left. True if it dragged: what comes next is not a tap. */
  sube(id: number): boolean {
    return this.dedos.delete(id) && this.movido;
  }

  /** Back behind her at once (the view changed, another place). */
  suelta(): void {
    this.dedos.clear();
    this.yaw = this.pitch = 0;
  }

  /**
   * This frame's turn over her own look (radians, added to it), her `pitch` and it together within `min`–`max`. While
   * she walks (`anda`) with no finger on the scene, it eases back behind her.
   */
  giro(dt: number, anda: boolean, pitch: number, min: number, max: number): { yaw: number; pitch: number } {
    if (anda && !this.cogida) {
      const k = Math.exp(-VUELVE_S * dt);
      this.yaw *= k;
      this.pitch *= k;
    }
    this.pitch = Math.max(min - pitch, Math.min(max - pitch, this.pitch));
    return { yaw: this.yaw, pitch: this.pitch };
  }

  private abiertos(): number {
    const [a, b] = [...this.dedos.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }
}
