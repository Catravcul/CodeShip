import * as THREE from "three";

/**
 * The beam of light and the turning gem over the place of the current mission (the mission guide, docs/design/
 * guia-de-misiones.md; first made for the microcosm of Plato's Academy). `size` scales it (1: the microcosm's).
 */
export class GuideBeacon {
  readonly root = new THREE.Group();
  private readonly gem: THREE.Mesh;
  constructor(size = 1) {
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 40, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc04a, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.y = 20;
    this.gem = new THREE.Mesh(new THREE.OctahedronGeometry(1.2), new THREE.MeshBasicMaterial({ color: 0xffb02a }));
    this.gem.position.y = 9;
    this.root.add(beam, this.gem);
    this.root.scale.setScalar(size);
    this.root.visible = false;
  }
  /** Over `at` (or hidden with undefined); call every frame to turn the gem. */
  update(dt: number, at?: { x: number; y: number; z: number }): void {
    this.root.visible = !!at;
    if (!at) return;
    this.root.position.set(at.x, at.y, at.z);
    this.gem.rotation.y += dt * 1.5;
  }
}
