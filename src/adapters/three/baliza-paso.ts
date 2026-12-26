import * as THREE from "three";

/**
 * THE LIGHT OF A BUILDING'S DOOR, where the button is offered (Berón 2026-12-25: «se debería colocar una luz o similar en los
 * puntos de entrada y salida»; 2026-12-26: «solo dejaríamos el aro luminoso de la entrada al edificio y el de salida»): a
 * ring on the floor and a shaft of light rising from it, orange, the colour of the «Entrar» and «Salir» button. One outside,
 * at its way in, and one inside, at its way out; between rooms one walks. No real lamp: nothing to light per pixel.
 */
const COLOR = 0xff9a2e;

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
    x: number,
    y: number,
    z: number,
    alto = 2.6,
  ) {
    this.aro = new THREE.MeshBasicMaterial({ color: COLOR, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
    const suelo = new THREE.MeshBasicMaterial({ color: COLOR, transparent: true, opacity: 0.22, depthWrite: false });
    this.haz = new THREE.MeshBasicMaterial({ color: COLOR, vertexColors: true, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
    const haz = new THREE.Mesh(HAZ, this.haz);
    haz.scale.y = alto;
    this.g.add(new THREE.Mesh(ARO, this.aro), new THREE.Mesh(DISCO, suelo), haz);
    this.g.name = "baliza";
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
