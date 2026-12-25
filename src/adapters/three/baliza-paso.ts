import * as THREE from "three";

/**
 * THE LIGHT OF A POINT where the button is offered (Berón 2026-12-25: «para facilitar la entrada y salida se debería
 * colocar una luz o similar en los puntos de entrada y salida y en los puntos para pasar a otras salas sería de otro
 * color»): a ring on the floor and a shaft of light rising from it, seen across a room and from a deck away. The way in
 * and out, orange (the colour of the «Entrar» and «Salir» button); a door to another room, cyan. No real lamp: nothing
 * to light per pixel. Common to every tree-building, inside (escena-interior.ts) and outside (its doors in the savanna).
 */
export type TipoBaliza = "salida" | "paso";
export const COLOR_BALIZA: Readonly<Record<TipoBaliza, number>> = { salida: 0xff9a2e, paso: 0x2ed3ff };

const ARO = new THREE.RingGeometry(0.95, 1.25, 40).rotateX(-Math.PI / 2);
const DISCO = new THREE.CircleGeometry(0.95, 32).rotateX(-Math.PI / 2);
/** The shaft: an open tube, bright at the floor and gone at its top (its colours fade; it is drawn adding). */
const HAZ = (() => {
  const g = new THREE.CylinderGeometry(0.8, 1.1, 1, 28, 1, true).translate(0, 0.5, 0);
  const y = g.getAttribute("position");
  const c = new Float32Array(y.count * 3);
  for (let i = 0; i < y.count; i++) c.fill(y.getY(i) > 0.5 ? 0 : 1, 3 * i, 3 * i + 3);
  g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return g;
})();

export class BalizaPaso {
  readonly g = new THREE.Group();
  private readonly haz: THREE.MeshBasicMaterial;
  private readonly aro: THREE.MeshBasicMaterial;

  /** At (x, y, z) of the scene, on that floor; alto: how high its shaft rises, m. */
  constructor(
    readonly tipo: TipoBaliza,
    x: number,
    y: number,
    z: number,
    alto = 2.6,
  ) {
    const color = COLOR_BALIZA[tipo];
    this.aro = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
    const suelo = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, depthWrite: false });
    this.haz = new THREE.MeshBasicMaterial({ color, vertexColors: true, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
    const haz = new THREE.Mesh(HAZ, this.haz);
    haz.scale.y = alto;
    this.g.add(new THREE.Mesh(ARO, this.aro), new THREE.Mesh(DISCO, suelo), haz);
    this.g.name = `baliza-${tipo}`;
    this.g.position.set(x, y + 0.06, z);
    this.g.renderOrder = 3; // over the floor's glass and the room's panes
  }

  /** It breathes (t, seconds). */
  frame(t: number): void {
    const k = 0.5 + 0.5 * Math.sin(t * 2.4);
    this.haz.opacity = 0.34 + 0.3 * k;
    this.aro.opacity = 0.75 + 0.25 * k;
  }

  quitar(): void {
    this.g.removeFromParent();
    for (const m of this.g.children) ((m as THREE.Mesh).material as THREE.Material).dispose();
  }
}
