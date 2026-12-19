import * as THREE from "three";

/**
 * O3 (Berón 2026-12-16 17:37: «Todos los emblemas deben nacer de esferas, donde se desarrollan»): THE WOMB SPHERE of an
 * emblem, shared by every sanctuary (the pig's water sphere and the bee's white sphere came first; the blobfish's and the
 * dove's now too). A translucent membrane, faintly glowing, with a softer fluid inside where the young one grows; it
 * breathes slowly, and at birth (`abre` 0 → 1) it thins out and fades as the newborn leaves. The young one's figure is
 * the caller's (put it in `interior`). Nuestro.
 */
export class EsferaVientre {
  readonly root = new THREE.Group();
  /** Where the caller puts the young one (the sphere's middle). */
  readonly interior = new THREE.Group();
  private readonly piel: THREE.MeshPhysicalMaterial;
  private readonly fluido: THREE.MeshBasicMaterial;
  private readonly brillo: THREE.MeshBasicMaterial;
  private readonly cascara: THREE.Mesh;

  constructor(
    readonly radio: number,
    color = 0xf4e6ff,
    nombre = "esfera-vientre",
  ) {
    this.root.name = nombre;
    this.piel = new THREE.MeshPhysicalMaterial({ color, roughness: 0.15, metalness: 0, transparent: true, opacity: 0.28, emissive: color, emissiveIntensity: 0.25, side: THREE.DoubleSide, depthWrite: false });
    this.cascara = new THREE.Mesh(new THREE.SphereGeometry(radio, 48, 32), this.piel);
    this.cascara.name = `${nombre}-membrana`;
    this.cascara.renderOrder = 2;
    this.fluido = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.08, depthWrite: false });
    const fl = new THREE.Mesh(new THREE.SphereGeometry(radio * 0.97, 32, 20), this.fluido);
    fl.renderOrder = 1;
    // The halo round it (it glows faintly in the dark: the emblem growing inside is a sorcerer's).
    this.brillo = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.1, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const halo = new THREE.Mesh(new THREE.SphereGeometry(radio * 1.12, 32, 20), this.brillo);
    this.root.add(this.cascara, fl, halo, this.interior);
  }

  /** At time `t` (s): it breathes; `abre` (0 closed → 1 gone) thins and fades it at the birth. */
  update(t: number, abre = 0): void {
    const a = Math.max(0, Math.min(1, abre));
    const late = 1 + 0.015 * Math.sin(t * 0.8);
    this.cascara.scale.setScalar(late * (1 + 0.15 * a));
    this.piel.opacity = 0.28 * (1 - a);
    this.fluido.opacity = 0.08 * (1 - a);
    this.brillo.opacity = 0.1 * (1 - a) * (0.8 + 0.2 * Math.sin(t * 1.3));
    this.root.visible = a < 1;
  }
}
